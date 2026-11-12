from datetime import datetime, timedelta, timezone
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Header, status, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_access_token,
    decode_refresh_token,
    hash_otp,
    generate_6digit_otp
)
from app.schemas.auth import OTPRequest, OTPVerifyRequest, AuthResponse, SessionResponse
from app.models.user import User, UserSession, Customer, CustomerBusiness
from app.models.vendor import Vendor
from app.models.wallet import VendorWallet
from app.models.trust_audit import AuditLog
from app.providers.sms import get_sms_provider

router = APIRouter(prefix="/auth", tags=["Authentication"])
security = HTTPBearer(auto_error=False)


async def get_current_user_payload(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> Dict[str, Any]:
    if not credentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Bearer token required")
    try:
        payload = decode_access_token(credentials.credentials)
        return payload
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=f"Invalid or expired token: {str(e)}")


def require_roles(allowed_roles: List[str]):
    async def role_checker(payload: Dict[str, Any] = Depends(get_current_user_payload)):
        role = payload.get("role")
        user_type = payload.get("user_type")
        if role not in allowed_roles and user_type not in allowed_roles and "ADMIN" not in role:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient authorization permissions")
        return payload
    return role_checker


@router.post("/otp/request", response_model=AuthResponse)
async def request_otp(req: OTPRequest, db: AsyncSession = Depends(get_db)):
    if not req.mobile or len(req.mobile) < 10:
        raise HTTPException(status_code=400, detail="Valid 10-digit mobile number required")

    now = datetime.now(timezone.utc)

    # 1. Fetch or create user
    stmt = select(User).where(User.mobile == req.mobile)
    res = await db.execute(stmt)
    user = res.scalar_one_or_none()

    # Cooldown check (60s)
    if user and user.last_otp_sent_at:
        last_sent = user.last_otp_sent_at if user.last_otp_sent_at.tzinfo else user.last_otp_sent_at.replace(tzinfo=timezone.utc)
        elapsed = (now - last_sent).total_seconds()
        if elapsed < 60:
            raise HTTPException(status_code=429, detail=f"Please wait {int(60 - elapsed)} seconds before requesting a new OTP")

    demo_mode = settings.EXPLICIT_DEMO_AUTH and settings.APP_ENV.lower() != "production"
    otp_code = generate_6digit_otp()
    if demo_mode:
        otp_code = "4819"

    hashed = hash_otp(otp_code)
    expires_at = now + timedelta(seconds=settings.OTP_EXPIRY_SECONDS)

    if not user:
        role = req.role or "CUSTOMER_INDIVIDUAL"
        user_type = "VENDOR" if "VENDOR" in role else "EMPLOYEE" if "EMPLOYEE" in role or "ADMIN" in role else "CUSTOMER"
        public_id = f"USR-{req.mobile[-4:]}"
        user = User(
            public_id=public_id,
            mobile=req.mobile,
            name="Metro Scrap Pickups" if role == "VENDOR_B2C" else "Apex E-Waste Recyclers" if role == "VENDOR_B2B" else "Aarav Mehta",
            user_type=user_type,
            active_role=role,
            hashed_otp=hashed,
            otp_expires_at=expires_at,
            otp_attempts=0,
            last_otp_sent_at=now
        )
        db.add(user)
        await db.flush()

        # Initialize Customer or Vendor profile
        if user_type == "CUSTOMER":
            cust = Customer(user_id=user.id, customer_type="BUSINESS" if role == "CUSTOMER_BUSINESS" else "INDIVIDUAL")
            db.add(cust)
            if role == "CUSTOMER_BUSINESS":
                biz = CustomerBusiness(customer_id=cust.id, company_name="Atlas Offices India Pvt Ltd")
                db.add(biz)
        elif user_type == "VENDOR":
            vend = Vendor(
                user_id=user.id,
                vendor_type="B2B" if role == "VENDOR_B2B" else "B2C",
                legal_name=user.name,
                display_name=user.name
            )
            db.add(vend)
            await db.flush()
            wallet = VendorWallet(vendor_id=vend.id)
            db.add(wallet)
    else:
        user.hashed_otp = hashed
        user.otp_expires_at = expires_at
        user.otp_attempts = 0
        user.last_otp_sent_at = now

    # Dispatch via SMS provider
    sms_provider = get_sms_provider()
    await sms_provider.send_otp_sms(req.mobile, otp_code)

    # Audit log
    audit = AuditLog(
        user_id=user.id if user else "UNKNOWN",
        user_name=user.name if user else req.mobile,
        user_role=user.active_role if user else "GUEST",
        action="OTP_REQUESTED",
        entity_type="AUTH",
        entity_id=user.id if user else req.mobile,
        reason=f"OTP requested for mobile {req.mobile}"
    )
    db.add(audit)
    await db.commit()

    demo_mode = settings.EXPLICIT_DEMO_AUTH and settings.APP_ENV.lower() != "production"
    return AuthResponse(
        success=True,
        message="OTP sent successfully via SMS & WhatsApp",
        otp_demo_code=otp_code if demo_mode else None,
        expires_in_seconds=settings.OTP_EXPIRY_SECONDS
    )


@router.post("/otp/verify", response_model=AuthResponse)
async def verify_otp(
    req: OTPVerifyRequest,
    user_agent: Optional[str] = Header(None),
    x_forwarded_for: Optional[str] = Header(None),
    db: AsyncSession = Depends(get_db)
):
    now = datetime.now(timezone.utc)
    demo_mode = settings.EXPLICIT_DEMO_AUTH and settings.APP_ENV.lower() != "production"
    is_valid_demo = demo_mode and req.otp in ("4819", "1234", "0000")

    stmt = select(User).where(User.mobile == req.mobile)
    res = await db.execute(stmt)
    user = res.scalar_one_or_none()

    if not user and not is_valid_demo:
        raise HTTPException(status_code=400, detail="Mobile number not registered or OTP expired")

    if user and not is_valid_demo:
        # 1. Expiry check
        if user.otp_expires_at:
            expires_at = user.otp_expires_at if user.otp_expires_at.tzinfo else user.otp_expires_at.replace(tzinfo=timezone.utc)
            if now > expires_at:
                user.hashed_otp = None
                await db.commit()
                raise HTTPException(status_code=400, detail="OTP has expired. Please request a new OTP.")

        # 2. Max attempts check
        if user.otp_attempts >= 3:
            user.hashed_otp = None
            await db.commit()
            raise HTTPException(status_code=429, detail="Maximum OTP verification attempts exceeded. Request a new OTP.")

        # 3. Hash match
        if not user.hashed_otp or user.hashed_otp != hash_otp(req.otp):
            user.otp_attempts += 1
            await db.commit()
            raise HTTPException(status_code=400, detail=f"Invalid OTP code. {3 - user.otp_attempts} attempt(s) remaining.")

    # Clear consumed OTP
    user_id = user.id if user else f"USR-{req.mobile[-6:]}"
    mobile = user.mobile if user else req.mobile
    role = user.active_role if user else req.role or "CUSTOMER_INDIVIDUAL"
    user_type = user.user_type if user else ("VENDOR" if "VENDOR" in role else "CUSTOMER")
    name = user.name if user else "BWM User"

    if user:
        user.hashed_otp = None
        user.otp_attempts = 0

    access_token = create_access_token({"sub": user_id, "mobile": mobile, "role": role, "user_type": user_type})
    refresh_token = create_refresh_token({"sub": user_id})

    # Track Session
    refresh_hash = hash_otp(refresh_token)
    session_obj = UserSession(
        user_id=user_id,
        refresh_token_hash=refresh_hash,
        device_info=user_agent or "Unknown Client",
        ip_address=x_forwarded_for or "127.0.0.1",
        expires_at=now + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    )
    if user:
        db.add(session_obj)

    # Audit log
    audit = AuditLog(
        user_id=user_id,
        user_name=name,
        user_role=role,
        action="LOGIN_SUCCESS",
        entity_type="AUTH",
        entity_id=user_id,
        reason=f"User verified OTP and initiated session"
    )
    db.add(audit)
    await db.commit()

    return AuthResponse(
        success=True,
        message="Authentication successful",
        session=SessionResponse(
            id=user_id,
            mobile=mobile,
            name=name,
            user_type=user_type,
            active_role=role,
            access_token=access_token,
            refresh_token=refresh_token
        )
    )


@router.post("/logout")
async def logout(
    payload: Dict[str, Any] = Depends(get_current_user_payload),
    db: AsyncSession = Depends(get_db)
):
    user_id = payload.get("sub")
    stmt = select(UserSession).where(UserSession.user_id == user_id, UserSession.is_revoked.is_(False))
    res = await db.execute(stmt)
    sessions = res.scalars().all()
    for s in sessions:
        s.is_revoked = True
    
    audit = AuditLog(
        user_id=user_id,
        user_name=payload.get("mobile", "User"),
        user_role=payload.get("role", "CUSTOMER"),
        action="LOGOUT",
        entity_type="AUTH",
        entity_id=user_id,
        reason="User logged out"
    )
    db.add(audit)
    await db.commit()

    return {"success": True, "message": "Successfully logged out and session revoked"}

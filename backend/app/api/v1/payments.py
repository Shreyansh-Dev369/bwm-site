from decimal import Decimal
from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Request, Body, Header
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.config import settings
from app.core.database import get_db
from app.providers.payments import get_payment_provider
from app.models.wallet import Payment, VendorWallet
from app.engines.wallet_engine import WalletEngine

router = APIRouter(prefix="/payments", tags=["Razorpay Payment Gateway"])


@router.post("/razorpay/create-order")
async def create_razorpay_order(
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    amount = Decimal(str(body.get("amount", 5000)))
    if amount <= Decimal("0.00"):
        raise HTTPException(status_code=400, detail="Payment order amount must be positive")
    receipt = body.get("receipt", "rcpt_wallet_recharge")

    provider = get_payment_provider()
    order_data = await provider.create_order(amount=amount, currency="INR", receipt=receipt)

    payment = Payment(
        booking_id=body.get("booking_id"),
        vendor_id=body.get("vendor_id"),
        payment_type=body.get("payment_type", "WALLET_RECHARGE"),
        amount=amount,
        status="CREATED",
        gateway_order_id=order_data.get("order_id")
    )
    db.add(payment)
    await db.commit()

    return {
        "success": True,
        "order": order_data
    }


@router.post("/razorpay/webhook")
async def handle_razorpay_webhook(
    request: Request,
    x_razorpay_signature: Optional[str] = Header(None),
    db: AsyncSession = Depends(get_db)
):
    raw_body = await request.body()
    provider = get_payment_provider()

    # Signature verification (mandatory whenever webhook secret is configured or in production)
    requires_sig = bool(settings.RAZORPAY_WEBHOOK_SECRET) or settings.APP_ENV.lower() == "production"
    if requires_sig and not x_razorpay_signature:
        raise HTTPException(status_code=400, detail="Missing X-Razorpay-Signature header")
    if x_razorpay_signature and not await provider.verify_webhook_signature(raw_body, x_razorpay_signature):
        raise HTTPException(status_code=400, detail="Invalid Razorpay webhook signature")

    payload = await request.json()
    event = payload.get("event", "")
    entity = payload.get("payload", {}).get("payment", {}).get("entity", {})

    order_id = entity.get("order_id")
    payment_id = entity.get("id")
    amount = Decimal(str(entity.get("amount", 0))) / Decimal("100") if entity.get("amount") else Decimal("0.00")

    if event == "payment.captured":
        # Process payment idempotently
        stmt = select(Payment).where(Payment.gateway_order_id == order_id)
        res = await db.execute(stmt)
        payment = res.scalar_one_or_none()

        if payment and payment.status != "CAPTURED":
            payment.status = "CAPTURED"
            payment.gateway_payment_id = payment_id

            # If wallet recharge, recharge vendor wallet
            if payment.vendor_id:
                await WalletEngine.recharge_wallet(
                    db,
                    payment.vendor_id,
                    payment.amount,
                    payment_id,
                    idempotency_key=f"WEBHOOK-{payment_id}"
                )
            await db.commit()

    return {"status": "ok", "event_processed": event}

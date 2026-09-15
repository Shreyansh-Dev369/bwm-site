from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.trust_audit import AuditLog, FraudFlag
from app.models.vendor import Vendor, VendorDocument
from app.models.user import User

router = APIRouter(prefix="/admin", tags=["Internal Operations & Admin"])


@router.get("/audit-logs")
async def get_audit_logs(db: AsyncSession = Depends(get_db)):
    stmt = select(AuditLog).order_by(AuditLog.timestamp.desc()).limit(50)
    res = await db.execute(stmt)
    logs = res.scalars().all()

    result = []
    for l in logs:
        result.append({
            "id": l.id,
            "user_id": l.user_id,
            "user_name": l.user_name,
            "user_role": l.user_role,
            "action": l.action,
            "entity_type": l.entity_type,
            "entity_id": l.entity_id,
            "reason": l.reason,
            "timestamp": l.timestamp.isoformat()
        })

    return {"success": True, "count": len(result), "audit_logs": result}


@router.post("/vendor-status")
async def update_vendor_operational_status(body: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    vendor_id = body.get("vendorId")
    new_status = body.get("status")  # ACTIVE, RESTRICTED, FROZEN, SUSPENDED
    reason = body.get("reason", "Admin operational decision")

    if not vendor_id or new_status not in ("ACTIVE", "RESTRICTED", "FROZEN", "SUSPENDED"):
        raise HTTPException(status_code=400, detail="vendorId and valid status (ACTIVE/RESTRICTED/FROZEN/SUSPENDED) required")

    stmt = select(Vendor).where(Vendor.id == vendor_id)
    res = await db.execute(stmt)
    v = res.scalar_one_or_none()

    if not v:
        raise HTTPException(status_code=404, detail="Vendor not found")

    old_status = v.operational_status
    v.operational_status = new_status

    audit = AuditLog(
        user_id="ADMIN_OPERATIONS",
        user_name="Ops Administrator",
        user_role="ADMIN",
        action="VENDOR_STATUS_UPDATED",
        entity_type="VENDOR",
        entity_id=v.id,
        old_value={"status": old_status},
        new_value={"status": new_status},
        reason=reason
    )
    db.add(audit)
    await db.commit()

    return {"success": True, "message": f"Vendor status updated from {old_status} to {new_status}", "vendor_id": v.id}

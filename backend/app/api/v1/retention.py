from decimal import Decimal
from typing import Dict, Any, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.qc_retention import RetentionCase
from app.models.booking import Booking, BookingStatusHistory
from app.engines.booking_state_machine import BookingStateMachine

router = APIRouter(prefix="/retention", tags=["Retention Management"])


@router.get("/cases")
async def get_retention_cases(db: AsyncSession = Depends(get_db)):
    stmt = select(RetentionCase).order_by(RetentionCase.created_at.desc())
    res = await db.execute(stmt)
    cases = res.scalars().all()

    result = []
    for c in cases:
        result.append({
            "id": c.id,
            "booking_id": c.booking_id,
            "booking_number": c.booking_number,
            "customer_name": c.customer_name,
            "customer_phone": c.customer_phone,
            "vendor_name": c.vendor_name,
            "original_estimate": float(c.original_estimate),
            "qc_price": float(c.qc_price),
            "latest_revised_offer": float(c.latest_revised_offer) if c.latest_revised_offer else None,
            "status": c.status,
            "assigned_staff_id": c.assigned_staff_id,
            "assigned_staff_name": c.assigned_staff_name,
            "sla_expires_at": c.sla_expires_at.isoformat(),
            "notes": c.notes_json or [],
            "revisions": c.revisions_json or [],
            "created_at": c.created_at.isoformat()
        })

    return {"success": True, "count": len(result), "cases": result}


@router.post("/counter-offer")
async def submit_counter_offer(body: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    case_id = body.get("retentionCaseId")
    revised_amount = Decimal(str(body.get("revisedAmount", 0)))
    proposed_by = body.get("proposedBy", "Retention Executive")
    reason = body.get("reason", "Strategic customer retention offer adjustment")

    if not case_id or revised_amount <= Decimal("0.00"):
        raise HTTPException(status_code=400, detail="retentionCaseId and positive revisedAmount are required")

    stmt = select(RetentionCase).where(RetentionCase.id == case_id)
    res = await db.execute(stmt)
    case_obj = res.scalar_one_or_none()

    if not case_obj:
        raise HTTPException(status_code=404, detail="Retention case not found")

    now = datetime.now(timezone.utc)
    case_obj.latest_revised_offer = revised_amount
    case_obj.status = "REVISED_OFFER_PROPOSED"

    revisions = case_obj.revisions_json or []
    revisions.append({
        "proposed_by": proposed_by,
        "offer_amount": float(revised_amount),
        "reason": reason,
        "timestamp": now.isoformat()
    })
    case_obj.revisions_json = revisions

    # Also update booking final value to revised offer for customer view
    b_stmt = select(Booking).where(Booking.id == case_obj.booking_id)
    b_res = await db.execute(b_stmt)
    booking = b_res.scalar_one_or_none()
    if booking:
        booking.final_value = revised_amount

    await db.commit()
    return {"success": True, "message": f"Revised offer of ₹{revised_amount:.2f} proposed to customer", "case": {"id": case_obj.id, "status": case_obj.status}}


@router.post("/respond")
async def respond_to_retention_offer(body: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    case_id = body.get("retentionCaseId")
    decision = body.get("decision")  # ACCEPT or DECLINE

    if not case_id or decision not in ("ACCEPT", "DECLINE"):
        raise HTTPException(status_code=400, detail="retentionCaseId and valid decision (ACCEPT/DECLINE) required")

    stmt = select(RetentionCase).where(RetentionCase.id == case_id)
    res = await db.execute(stmt)
    case_obj = res.scalar_one_or_none()

    if not case_obj:
        raise HTTPException(status_code=404, detail="Retention case not found")

    b_stmt = select(Booking).where(Booking.id == case_obj.booking_id)
    b_res = await db.execute(b_stmt)
    booking = b_res.scalar_one_or_none()

    if decision == "ACCEPT":
        case_obj.status = "ACCEPTED"
        if booking:
            old_status = booking.status
            booking.status = "CUSTOMER_ACCEPTED"
            history = BookingStatusHistory(
                booking_id=booking.id,
                from_status=old_status,
                to_status="CUSTOMER_ACCEPTED",
                changed_by=booking.customer_name,
                changed_by_role="CUSTOMER",
                reason=f"Customer accepted revised retention offer of ₹{case_obj.latest_revised_offer:.2f}"
            )
            db.add(history)
    else:
        case_obj.status = "DECLINED_CLOSED"
        if booking:
            old_status = booking.status
            booking.status = "CLOSED"
            history = BookingStatusHistory(
                booking_id=booking.id,
                from_status=old_status,
                to_status="CLOSED",
                changed_by=booking.customer_name,
                changed_by_role="CUSTOMER",
                reason="Customer declined revised retention offer. Booking closed."
            )
            db.add(history)

    await db.commit()
    return {"success": True, "message": f"Retention case marked {case_obj.status}", "case_id": case_obj.id}

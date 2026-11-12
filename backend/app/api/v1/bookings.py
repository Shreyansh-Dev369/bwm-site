from typing import Optional, List, Dict, Any
from decimal import Decimal
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func
import secrets
from app.core.config import settings
from app.models.b2c_dispatch import BookingDispatchMeta, VendorVehicle
from app.models.lead import Lead
from app.models.trust_audit import Notification
from app.engines.pickup_estimation_engine import PickupEstimationEngine
from app.engines.classification_engine import ClassificationEngine
from app.engines.matching_engine import MatchingEngine
from app.engines.lead_distribution_engine import LeadDistributionEngine
from app.services.realtime import ws_manager
from app.core.database import get_db
from app.models.booking import Booking, BookingItem, BookingStatusHistory
from app.models.qc_retention import QCInspection
from app.engines.booking_state_machine import BookingStateMachine
from app.engines.retention_engine import RetentionEngine
from app.engines.wallet_engine import WalletEngine
from app.schemas.booking import (
    BookingCreateRequest,
    BookingTransitionRequest,
    ArrivalOTPVerifyRequest,
    PriceDecisionRequest,
    QCInspectionRequest
)

from app.core.privacy import PrivacyDTO

router = APIRouter(prefix="/bookings", tags=["Bookings"])


async def _serialize_booking_full(db: AsyncSession, b: Booking, role: Optional[str] = None) -> Dict[str, Any]:
    item_stmt = select(BookingItem).where(BookingItem.booking_id == b.id)
    items = (await db.execute(item_stmt)).scalars().all()

    his_stmt = select(BookingStatusHistory).where(BookingStatusHistory.booking_id == b.id).order_by(BookingStatusHistory.timestamp)
    history = (await db.execute(his_stmt)).scalars().all()

    meta = await db.get(BookingDispatchMeta, b.id)
    lead_res = await db.execute(select(Lead).where(Lead.booking_id == b.id))
    lead = lead_res.scalar_one_or_none()

    b_dict = {
        "id": b.id,
        "booking_number": b.booking_number,
        "customer_id": b.customer_id,
        "customer_name": b.customer_name,
        "customer_phone": b.customer_phone,
        "customer_email": b.customer_email,
        "customer_type": b.customer_type,
        "commercial_model": b.commercial_model,
        "assigned_vendor_id": b.assigned_vendor_id,
        "assigned_vendor_name": b.assigned_vendor_name,
        "assigned_vendor_phone": b.assigned_vendor_phone,
        "status": b.status,
        "stage_info": BookingStateMachine.get_stage_info(b.status),
        "scheduled_date": b.scheduled_date,
        "scheduled_slot": b.scheduled_slot,
        "pincode": b.pincode,
        "pickup_address": b.pickup_address_json,
        "estimated_value": float(b.estimated_value or 0.0),
        "final_value": float(b.final_value) if b.final_value is not None else None,
        "arrival_otp": None if role == "VENDOR" else b.arrival_otp,
        "arrival_otp_verified_at": b.arrival_otp_verified_at.isoformat() if b.arrival_otp_verified_at else None,
        "payment_status": b.payment_status,
        "settlement_status": "SETTLED" if b.payment_status in ("COMPLETED", "PAID") else b.payment_status,
        "created_at": b.created_at.isoformat(),
        "updated_at": b.updated_at.isoformat(),
        "lead_id": lead.id if lead else None,
        "dispatch_meta": {
            "pickup_estimate": meta.pickup_estimate_json if meta else None,
            "estimated_weight_kg": meta.estimated_weight_kg if meta else 0.0,
            "estimated_volume_liters": meta.estimated_volume_liters if meta else 0.0,
            "required_vehicle_types": meta.required_vehicle_types if meta else [],
            "handling_requirements": meta.handling_requirements if meta else [],
            "assigned_vehicle_id": meta.assigned_vehicle_id if meta else None,
            "assigned_vehicle_type": meta.assigned_vehicle_type if meta else None,
            "assigned_vehicle_label": meta.assigned_vehicle_label if meta else None,
            "assigned_vehicle_reg": meta.assigned_vehicle_reg if meta else None,
            "assigned_driver_id": meta.assigned_driver_id if meta else None,
            "assigned_driver_name": meta.assigned_driver_name if meta else None,
            "assigned_driver_masked_phone": meta.assigned_driver_masked_phone if meta else None,
            "live_location_available": bool(meta.driver_share_location and meta.driver_lat is not None and meta.driver_lng is not None) if meta else False,
            "driver_lat": meta.driver_lat if (meta and meta.driver_share_location) else None,
            "driver_lng": meta.driver_lng if (meta and meta.driver_share_location) else None,
            "driver_location_updated_at": meta.driver_location_updated_at.isoformat() if (meta and meta.driver_location_updated_at) else None,
            "current_wave": meta.current_wave if meta else 1,
            "wave_radius_km": meta.wave_radius_km if meta else 5.0,
            "wave_expires_at": meta.wave_expires_at.isoformat() if (meta and meta.wave_expires_at) else None,
            "verified_weight_kg": meta.verified_weight_kg if meta else None,
            "inspection_photos": meta.inspection_photos_json if meta else [],
            "inspection_notes": meta.inspection_notes if meta else None,
            "cancellation_reason": meta.cancellation_reason if meta else None,
        } if meta else None,
        "items": [
            {
                "id": item.id,
                "category_id": item.category_id,
                "category_name": item.category_name,
                "product_name": item.product_name,
                "variant_name": item.variant_name,
                "declared_quantity": item.declared_quantity,
                "declared_condition": item.declared_condition,
                "estimated_unit_price": float(item.estimated_unit_price or 0.0),
                "estimated_total_price": float(item.estimated_total_price or 0.0),
                "verified_quantity": item.verified_quantity,
                "verified_condition": item.verified_condition,
                "verified_unit_price": float(item.verified_unit_price) if item.verified_unit_price is not None else None,
                "verified_total_price": float(item.verified_total_price) if item.verified_total_price is not None else None,
                "photos": item.photos or [],
            }
            for item in items
        ],
        "status_history": [
            {
                "id": h.id,
                "booking_id": h.booking_id,
                "from_status": h.from_status,
                "to_status": h.to_status,
                "changed_by": h.changed_by,
                "changed_by_role": h.changed_by_role,
                "reason": h.reason,
                "timestamp": h.timestamp.isoformat(),
            }
            for h in history
        ],
    }

    if role == "VENDOR":
        return PrivacyDTO.sanitize_booking_for_vendor(b_dict, workflow_state=b.status)
    if role == "CUSTOMER":
        return PrivacyDTO.sanitize_booking_for_customer(b_dict)
    return b_dict


@router.post("/estimate")
async def estimate_pickup_requirements(body: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    """Compute physical pickup estimation, required vehicle tier, and nearby eligible online B2C partners."""
    items = body.get("items") or []
    pincode = body.get("pincode")
    lat = float(body.get("lat") or 19.1197)
    lng = float(body.get("lng") or 72.9051)

    estimate = await PickupEstimationEngine.estimate_pickup(db=db, items=items, pincode=pincode)
    matched = await MatchingEngine.find_capacity_matched_b2c_vendors(
        db=db,
        booking_lat=lat,
        booking_lng=lng,
        booking_pincode=pincode or "",
        pickup_estimate=estimate,
        lead_fee=Decimal("0.00"),
        wave_radius_km=25.0,
        require_registered_vehicle=True,
    )
    estimate["nearby_matching_vendors_count"] = len(matched)
    estimate["serviceable_now"] = len(matched) > 0 and not estimate.get("has_blocked_items")
    estimate["nearest_eta_minutes"] = min((m["eta_minutes"] for m in matched), default=None)
    return {"success": True, "estimate": estimate}


@router.get("")
async def get_bookings(
    role: Optional[str] = None,
    customer_id: Optional[str] = None,
    vendor_id: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Booking)
    if customer_id:
        stmt = stmt.where(Booking.customer_id == customer_id)
    if vendor_id:
        stmt = stmt.where(Booking.assigned_vendor_id == vendor_id)
    stmt = stmt.order_by(desc(Booking.created_at))

    res = await db.execute(stmt)
    bookings = res.scalars().all()
    result = [await _serialize_booking_full(db, b, role=role) for b in bookings]
    return {"success": True, "count": len(result), "bookings": result}


@router.get("/{booking_id}")
async def get_booking_detail(booking_id: str, role: Optional[str] = "CUSTOMER", db: AsyncSession = Depends(get_db)):
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    return {"success": True, "booking": await _serialize_booking_full(db, booking, role=role)}


@router.post("")
async def create_booking(req: BookingCreateRequest, db: AsyncSession = Depends(get_db)):
    import random
    b_num = f"BM-{random.randint(10000, 99999)}"
    generated_otp = f"{secrets.randbelow(9000) + 1000}"

    estimate_inputs = [
        {
            "material_code": item.material_code or item.category_id,
            "category_key": item.category_id,
            "label": item.product_name,
            "quantity": item.declared_quantity,
            "condition": item.declared_condition,
            "approx_weight_kg": item.approx_weight_kg,
        }
        for item in req.items
    ]
    pickup_estimate = await PickupEstimationEngine.estimate_pickup(
        db=db, items=estimate_inputs, pincode=req.pickup_address.pincode
    )
    if pickup_estimate.get("has_blocked_items"):
        blocked_titles = ", ".join(b["label"] for b in pickup_estimate["blocked_items"])
        raise HTTPException(
            status_code=400,
            detail=f"Restricted or hazardous items ({blocked_titles}) cannot be scheduled in standard B2C pickups.",
        )

    total_est = sum(Decimal(str(item.estimated_total_price or 0)) for item in req.items)
    if total_est <= Decimal("0.00") and pickup_estimate.get("indicative_value_min") is not None:
        mid_est = ((pickup_estimate["indicative_value_min"] or 0) + (pickup_estimate["indicative_value_max"] or 0)) / 2.0
        total_est = Decimal(str(round(mid_est, 2)))

    # Enforce B2B pause rule: B2C individual pickups stay in B2C dispatch pools
    ClassificationEngine.classify_active_b2c(
        category_code=req.items[0].category_id if req.items else "GEN",
        total_estimated_value=total_est,
        total_weight_kg=pickup_estimate.get("estimated_weight_kg", 5.0),
        total_items_count=pickup_estimate.get("total_item_count", 1),
        customer_type=req.customer_type,
        b2b_enabled=settings.B2B_EXPERIENCE_ENABLED,
    )

    booking = Booking(
        booking_number=b_num,
        customer_id=req.customer_id,
        customer_name=req.customer_name,
        customer_phone=req.customer_phone,
        customer_email=req.customer_email,
        customer_type="INDIVIDUAL" if not settings.B2B_EXPERIENCE_ENABLED else req.customer_type,
        commercial_model=req.commercial_model,
        status="VENDOR_SEARCHING",
        scheduled_date=req.scheduled_date,
        scheduled_slot=req.scheduled_slot,
        pickup_address_json=req.pickup_address.model_dump(),
        pincode=req.pickup_address.pincode,
        lat=req.pickup_address.lat,
        lng=req.pickup_address.lng,
        estimated_value=total_est,
        arrival_otp=generated_otp,
    )
    db.add(booking)
    await db.flush()

    for item in req.items:
        bi = BookingItem(
            booking_id=booking.id,
            category_id=item.category_id,
            category_name=item.category_name,
            product_name=item.product_name,
            variant_name=item.variant_name,
            declared_quantity=item.declared_quantity,
            declared_condition=item.declared_condition,
            estimated_unit_price=item.estimated_unit_price,
            estimated_total_price=item.estimated_total_price,
            photos=item.photos,
            brand=item.brand,
            model=item.model,
            serial_number=item.serial_number,
        )
        db.add(bi)

    meta = BookingDispatchMeta(
        booking_id=booking.id,
        pickup_estimate_json=pickup_estimate,
        estimated_weight_kg=float(pickup_estimate.get("estimated_weight_kg") or 0.0),
        estimated_volume_liters=float(pickup_estimate.get("estimated_volume_liters") or 0.0),
        required_vehicle_types=pickup_estimate.get("eligible_vehicle_types") or [],
        handling_requirements=pickup_estimate.get("special_handling_requirements") or [],
        ai_execution_id=req.ai_execution_id,
    )
    db.add(meta)

    history = BookingStatusHistory(
        booking_id=booking.id,
        from_status="DRAFT",
        to_status="VENDOR_SEARCHING",
        changed_by=req.customer_name,
        changed_by_role="CUSTOMER",
        reason=req.pickup_notes or "Customer confirmed items & requested on-demand B2C pickup",
    )
    db.add(history)
    await db.flush()

    dispatch_result = None
    veh_count = (await db.execute(select(func.count()).select_from(VendorVehicle))).scalar_one()
    if req.auto_dispatch and veh_count > 0:
        dispatch_result = await LeadDistributionEngine.dispatch_b2c_progressive(
            db=db,
            booking=booking,
            pickup_estimate=pickup_estimate,
            wave_number=1,
            lead_fee=Decimal("0.00"),
        )

    await db.commit()

    if dispatch_result and dispatch_result.get("notified_vendor_ids"):
        await ws_manager.broadcast_event(
            "NEW_PICKUP_REQUEST",
            {
                "booking_id": booking.id,
                "booking_number": booking.booking_number,
                "lead_id": dispatch_result.get("lead_id"),
                "wave": dispatch_result.get("wave"),
                "pincode": booking.pincode,
            },
            target_roles=["VENDOR"],
            target_entities=dispatch_result["notified_vendor_ids"],
        )

    return {
        "success": True,
        "booking": {
            "id": booking.id,
            "booking_number": booking.booking_number,
            "status": booking.status,
            "arrival_otp": booking.arrival_otp,
            "estimated_value": float(booking.estimated_value or 0.0),
        },
        "estimate": pickup_estimate,
        "dispatch": dispatch_result,
    }


@router.post("/state")
async def handle_booking_state_action(body: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    action = body.get("action")

    if action == "TRANSITION":
        booking_id = body["bookingId"]
        to_status = body["toStatus"]
        changed_by = body.get("changedBy", "System")
        role = body.get("role", "SYSTEM")
        reason = body.get("reason", "Status transition update")

        stmt = select(Booking).where(Booking.id == booking_id)
        res = await db.execute(stmt)
        booking = res.scalar_one_or_none()

        if not booking:
            raise HTTPException(status_code=404, detail="Booking not found")

        BookingStateMachine.validate_transition(booking.status, to_status, role)
        
        old_status = booking.status
        booking.status = to_status
        history = BookingStatusHistory(
            booking_id=booking.id,
            from_status=old_status,
            to_status=to_status,
            changed_by=changed_by,
            changed_by_role=role,
            reason=reason
        )
        db.add(history)
        await db.commit()
        return {"success": True, "booking": {"id": booking.id, "status": booking.status}}

    if action == "VERIFY_ARRIVAL_OTP":
        booking_id = body["bookingId"]
        otp = body.get("otp")
        changed_by = body.get("changedBy", "Vendor")
        role = body.get("role", "VENDOR_B2C")

        stmt = select(Booking).where(Booking.id == booking_id)
        res = await db.execute(stmt)
        booking = res.scalar_one_or_none()

        if not booking:
            raise HTTPException(status_code=404, detail="Booking not found")

        if not booking.arrival_otp or str(booking.arrival_otp).strip() != str(otp or "").strip():
            raise HTTPException(status_code=400, detail="Incorrect arrival OTP code")

        booking.arrival_otp_verified_at = datetime.now(timezone.utc)
        old_status = booking.status
        booking.status = "ARRIVED"

        history = BookingStatusHistory(
            booking_id=booking.id,
            from_status=old_status,
            to_status="ARRIVED",
            changed_by=changed_by,
            changed_by_role=role,
            reason="Arrival OTP verified on site"
        )
        db.add(history)
        await db.commit()
        return {"success": True, "message": "Arrival OTP verified!", "booking": {"id": booking.id, "status": booking.status}}

    if action == "RESPOND_PRICE":
        booking_id = body["bookingId"]
        decision = body.get("decision")  # ACCEPT or REJECT
        changed_by = body.get("changedBy", "Customer")
        reason = body.get("reason", "")

        stmt = select(Booking).where(Booking.id == booking_id)
        res = await db.execute(stmt)
        booking = res.scalar_one_or_none()

        if not booking:
            raise HTTPException(status_code=404, detail="Booking not found")

        if decision == "ACCEPT":
            old_status = booking.status
            booking.status = "CUSTOMER_ACCEPTED"
            booking.payment_status = "HOLD_PLACED"
            history = BookingStatusHistory(
                booking_id=booking.id,
                from_status=old_status,
                to_status="CUSTOMER_ACCEPTED",
                changed_by=changed_by,
                changed_by_role="CUSTOMER",
                reason=f"Customer accepted final price offer of ₹{booking.final_value or booking.estimated_value}"
            )
            db.add(history)
            await db.commit()
            return {"success": True, "message": "Offer accepted! Proceeding to payout/pickup completion.", "booking": {"id": booking.id, "status": booking.status}}

        elif decision == "REJECT":
            old_status = booking.status
            booking.status = "CUSTOMER_REJECTED"
            history = BookingStatusHistory(
                booking_id=booking.id,
                from_status=old_status,
                to_status="CUSTOMER_REJECTED",
                changed_by=changed_by,
                changed_by_role="CUSTOMER",
                reason=f"Customer rejected final offer. Reason: {reason}"
            )
            db.add(history)
            
            # Create automated retention case
            rc = await RetentionEngine.create_retention_case_on_rejection(
                db, booking, booking.estimated_value, booking.final_value or booking.estimated_value
            )
            await db.commit()
            return {"success": True, "message": "Offer rejected. Retention team notified.", "retention_case_id": rc.id}

    raise HTTPException(status_code=400, detail="Unsupported booking action")


@router.post("/{booking_id}/escalate-dispatch")
async def escalate_booking_dispatch(booking_id: str, db: AsyncSession = Depends(get_db)):
    """Advance progressive dispatch to wider radius wave or mark NO_VENDOR_AVAILABLE."""
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    if booking.status not in ("VENDOR_SEARCHING", "NO_VENDOR_AVAILABLE", "CREATED"):
        return {"success": True, "skipped": True, "status": booking.status}

    meta = await db.get(BookingDispatchMeta, booking.id)
    next_wave = (meta.current_wave + 1) if (meta and booking.status == "VENDOR_SEARCHING") else 1
    res = await LeadDistributionEngine.dispatch_b2c_progressive(
        db=db,
        booking=booking,
        pickup_estimate=(meta.pickup_estimate_json if meta and meta.pickup_estimate_json else {}),
        wave_number=next_wave,
        lead_fee=Decimal("0.00"),
    )
    await db.commit()
    if res.get("notified_vendor_ids"):
        await ws_manager.broadcast_event(
            "NEW_PICKUP_REQUEST",
            {"booking_id": booking.id, "wave": res.get("wave"), "lead_id": res.get("lead_id")},
            target_roles=["VENDOR"],
            target_entities=res["notified_vendor_ids"],
        )
    return {"success": True, "dispatch": res, "status": booking.status}


@router.post("/{booking_id}/cancel")
async def cancel_b2c_booking(booking_id: str, body: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    reason = body.get("reason") or "Cancelled by customer"
    old_status = booking.status
    if old_status in ("COMPLETED", "CLOSED"):
        raise HTTPException(status_code=400, detail="Completed bookings cannot be cancelled.")

    assigned_vid = booking.assigned_vendor_id
    booking.status = "CANCELLED"
    meta = await db.get(BookingDispatchMeta, booking.id)
    if meta:
        meta.cancellation_reason = reason
    await LeadDistributionEngine.release_assigned_capacity(db, booking.id)

    db.add(
        BookingStatusHistory(
            booking_id=booking.id,
            from_status=old_status,
            to_status="CANCELLED",
            changed_by=body.get("changed_by", booking.customer_name),
            changed_by_role=body.get("role", "CUSTOMER"),
            reason=reason,
        )
    )
    await db.commit()
    await ws_manager.broadcast_event(
        "BOOKING_CANCELLED",
        {"booking_id": booking.id, "status": "CANCELLED", "reason": reason},
        booking_id=booking.id,
        target_entities=[booking.customer_id] + ([assigned_vid] if assigned_vid else []),
    )
    return {"success": True, "status": booking.status}


@router.post("/{booking_id}/reschedule")
async def reschedule_b2c_booking(booking_id: str, body: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    new_date = body.get("scheduled_date") or booking.scheduled_date
    new_slot = body.get("scheduled_slot") or booking.scheduled_slot
    reason = body.get("reason") or "Customer rescheduled pickup window"
    old_status = booking.status

    await LeadDistributionEngine.release_assigned_capacity(db, booking.id)
    booking.assigned_vendor_id = None
    booking.assigned_vendor_name = None
    booking.scheduled_date = new_date
    booking.scheduled_slot = new_slot
    booking.status = "VENDOR_SEARCHING"

    meta = await db.get(BookingDispatchMeta, booking.id)
    if meta:
        meta.rescheduled_date = new_date
        meta.rescheduled_slot = new_slot
        meta.reschedule_reason = reason
        meta.excluded_vendor_ids = []
        meta.current_wave = 1

    db.add(
        BookingStatusHistory(
            booking_id=booking.id,
            from_status=old_status,
            to_status="VENDOR_SEARCHING",
            changed_by=booking.customer_name,
            changed_by_role="CUSTOMER",
            reason=f"Rescheduled to {new_date} ({new_slot}): {reason}",
        )
    )
    if meta and meta.pickup_estimate_json:
        await LeadDistributionEngine.dispatch_b2c_progressive(
            db=db,
            booking=booking,
            pickup_estimate=meta.pickup_estimate_json,
            wave_number=1,
            lead_fee=Decimal("0.00"),
        )
    await db.commit()
    return {"success": True, "status": booking.status, "scheduled_date": new_date, "scheduled_slot": new_slot}


@router.post("/{booking_id}/customer-decision")
async def customer_final_offer_decision(
    booking_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
):
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    decision = str(body.get("decision") or "").upper()
    reason = body.get("reason", "")
    if decision not in ("ACCEPT", "REJECT"):
        raise HTTPException(status_code=400, detail="decision must be ACCEPT or REJECT")

    old_status = booking.status
    if decision == "ACCEPT":
        booking.status = "CUSTOMER_ACCEPTED"
        booking.payment_status = "APPROVED_FOR_HANDOVER"
        db.add(
            BookingStatusHistory(
                booking_id=booking.id,
                from_status=old_status,
                to_status="CUSTOMER_ACCEPTED",
                changed_by=booking.customer_name,
                changed_by_role="CUSTOMER",
                reason=f"Customer accepted final valuation ₹{float(booking.final_value or booking.estimated_value):.2f}",
            )
        )
        if booking.assigned_vendor_id:
            db.add(
                Notification(
                    user_id=booking.assigned_vendor_id,
                    channel="IN_APP",
                    event_type="OFFER_ACCEPTED",
                    title="Offer Accepted by Customer",
                    message=f"Customer approved ₹{float(booking.final_value or 0):.2f} for {booking.booking_number}. Proceed with handover & settlement.",
                )
            )
        await db.commit()
        await ws_manager.broadcast_event(
            "OFFER_ACCEPTED",
            {"booking_id": booking.id, "status": "CUSTOMER_ACCEPTED", "final_value": float(booking.final_value or 0.0)},
            booking_id=booking.id,
            target_entities=[booking.customer_id] + ([booking.assigned_vendor_id] if booking.assigned_vendor_id else []),
        )
        return {"success": True, "status": booking.status}

    booking.status = "CUSTOMER_REJECTED"
    db.add(
        BookingStatusHistory(
            booking_id=booking.id,
            from_status=old_status,
            to_status="CUSTOMER_REJECTED",
            changed_by=booking.customer_name,
            changed_by_role="CUSTOMER",
            reason=f"Customer declined final valuation. Reason: {reason or 'Price lower than expected'}",
        )
    )
    rc = await RetentionEngine.create_retention_case_on_rejection(
        db, booking, booking.estimated_value, booking.final_value or booking.estimated_value
    )
    await db.commit()
    await ws_manager.broadcast_event(
        "OFFER_REJECTED",
        {"booking_id": booking.id, "status": "CUSTOMER_REJECTED", "retention_case_id": rc.id},
        booking_id=booking.id,
        target_entities=[booking.customer_id] + ([booking.assigned_vendor_id] if booking.assigned_vendor_id else []),
    )
    return {"success": True, "status": booking.status, "retention_case_id": rc.id}

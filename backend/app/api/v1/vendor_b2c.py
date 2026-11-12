"""
B2C Partner / Vendor & Collector Field Operations API.
Mobile-first, capacity-aware dispatch workflow: online toggle, vehicle & driver CRUD,
incoming request countdown, atomic accept/reject, arrival/OTP/inspection/handover, opt-in live tracking.
"""
from datetime import datetime, timezone
from decimal import Decimal
from typing import Dict, Any, Optional, List
from fastapi import APIRouter, Depends, HTTPException, Body, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.core.database import get_db
from app.core.privacy import PrivacyDTO
from app.core.exceptions import BWMDomainError
from app.models.vendor import Vendor
from app.models.wallet import VendorWallet, VendorSettlement, CustomerPayout, Payment
from app.models.booking import Booking, BookingItem, BookingStatusHistory
from app.models.lead import Lead, LeadRecipient
from app.models.trust_audit import Notification
from app.models.b2c_dispatch import VendorVehicle, DriverProfile, BookingDispatchMeta
from app.engines.booking_state_machine import BookingStateMachine
from app.engines.lead_distribution_engine import LeadDistributionEngine
from app.engines.vehicle_catalog import VEHICLE_SPECS
from app.services.realtime import ws_manager

router = APIRouter(prefix="/vendor/b2c", tags=["B2C Vendor & Collector Field Ops"])


def _mask_phone(phone: str) -> str:
    digits = "".join(ch for ch in (phone or "") if ch.isdigit())
    if len(digits) >= 4:
        return f"+91 *** ** {digits[-4:]}"
    return "[BWM MASKED]"


async def _serialize_booking_for_vendor(db: AsyncSession, booking: Booking) -> Dict[str, Any]:
    items_res = await db.execute(select(BookingItem).where(BookingItem.booking_id == booking.id))
    items = items_res.scalars().all()
    meta = await db.get(BookingDispatchMeta, booking.id)

    raw = {
        "id": booking.id,
        "booking_number": booking.booking_number,
        "customer_id": booking.customer_id,
        "customer_name": booking.customer_name,
        "customer_phone": booking.customer_phone,
        "customer_email": booking.customer_email,
        "status": booking.status,
        "stage_info": BookingStateMachine.get_stage_info(booking.status),
        "scheduled_date": booking.scheduled_date,
        "scheduled_slot": booking.scheduled_slot,
        "pincode": booking.pincode,
        "pickup_address": booking.pickup_address_json or {},
        "estimated_value": float(booking.estimated_value or 0.0),
        "final_value": float(booking.final_value) if booking.final_value is not None else None,
        "payment_status": booking.payment_status,
        "settlement_status": "SETTLED" if booking.payment_status in ("COMPLETED", "PAID") else booking.payment_status,
        "created_at": booking.created_at.isoformat() if booking.created_at else None,
        "items": [
            {
                "id": it.id,
                "category_name": it.category_name,
                "product_name": it.product_name,
                "variant_name": it.variant_name,
                "declared_quantity": it.declared_quantity,
                "declared_condition": it.declared_condition,
                "verified_quantity": it.verified_quantity,
                "verified_condition": it.verified_condition,
                "verified_total_price": float(it.verified_total_price) if it.verified_total_price is not None else None,
                "estimated_total_price": float(it.estimated_total_price or 0.0),
            }
            for it in items
        ],
        "dispatch_meta": {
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
            "driver_share_location": meta.driver_share_location if meta else False,
            "driver_lat": meta.driver_lat if meta else None,
            "driver_lng": meta.driver_lng if meta else None,
            "verified_weight_kg": meta.verified_weight_kg if meta else None,
            "inspection_photos": meta.inspection_photos_json if meta else [],
            "inspection_notes": meta.inspection_notes if meta else None,
        },
    }
    return PrivacyDTO.sanitize_booking_for_vendor(raw, workflow_state=booking.status)


@router.get("/{vendor_id}/workspace")
async def get_b2c_vendor_workspace(vendor_id: str, db: AsyncSession = Depends(get_db)):
    """Single cohesive endpoint loading B2C vendor operational workspace."""
    vendor = await db.get(Vendor, vendor_id)
    if not vendor:
        raise HTTPException(status_code=404, detail="B2C partner profile not found")

    if vendor.vendor_type != "B2C":
        raise HTTPException(status_code=403, detail="Only B2C partner accounts are active in this workspace.")

    veh_res = await db.execute(select(VendorVehicle).where(VendorVehicle.vendor_id == vendor_id))
    vehicles = veh_res.scalars().all()

    drv_res = await db.execute(select(DriverProfile).where(DriverProfile.vendor_id == vendor_id))
    drivers = drv_res.scalars().all()

    w_res = await db.execute(select(VendorWallet).where(VendorWallet.vendor_id == vendor_id))
    wallet = w_res.scalar_one_or_none()

    # Incoming requests pending for this vendor
    rec_res = await db.execute(
        select(LeadRecipient, Lead)
        .join(Lead, LeadRecipient.lead_id == Lead.id)
        .where(
            LeadRecipient.vendor_id == vendor_id,
            LeadRecipient.status == "NOTIFIED",
            Lead.status == "BROADCASTED",
        )
        .order_by(desc(Lead.created_at))
    )
    incoming_requests: List[Dict[str, Any]] = []
    now = datetime.now(timezone.utc)
    for rec, lead in rec_res.all():
        booking = await db.get(Booking, lead.booking_id)
        meta = await db.get(BookingDispatchMeta, lead.booking_id)
        if not booking:
            continue
        addr = booking.pickup_address_json or {}
        expires_iso = (meta.wave_expires_at if meta and meta.wave_expires_at else lead.expires_at)
        seconds_left = 0
        if expires_iso:
            exp_dt = expires_iso if expires_iso.tzinfo else expires_iso.replace(tzinfo=timezone.utc)
            seconds_left = max(0, int((exp_dt - now).total_seconds()))

        lead_dict = PrivacyDTO.sanitize_lead_for_vendor({
            "lead_id": lead.id,
            "booking_id": booking.id,
            "booking_number": lead.booking_number,
            "area_name": lead.area_name,
            "pincode": lead.pincode,
            "city": addr.get("city", "Mumbai"),
            "approx_distance_km": lead.approx_distance_km,
            "eta_minutes": max(5, int(round((lead.approx_distance_km or 2.5) * 3.5 + 4))),
            "scheduled_date": lead.scheduled_date,
            "scheduled_slot": lead.scheduled_slot,
            "estimated_value": float(lead.estimated_value or 0.0),
            "category_summary": lead.category_summary,
            "estimated_weight_kg": meta.estimated_weight_kg if meta else 0.0,
            "estimated_volume_liters": meta.estimated_volume_liters if meta else 0.0,
            "required_vehicle_types": meta.required_vehicle_types if meta else [],
            "recommended_vehicle_label": (meta.pickup_estimate_json or {}).get("recommended_vehicle_label") if meta else "Pickup Carrier",
            "handling_requirements": meta.handling_requirements if meta else [],
            "current_wave": meta.current_wave if meta else 1,
            "expires_at": expires_iso.isoformat() if expires_iso else None,
            "seconds_remaining": seconds_left,
            "status": rec.status,
        })
        incoming_requests.append(lead_dict)

    # Assigned bookings split into active vs completed
    b_res = await db.execute(
        select(Booking)
        .where(Booking.assigned_vendor_id == vendor_id)
        .order_by(desc(Booking.updated_at))
    )
    all_vendor_bookings = b_res.scalars().all()
    active_jobs = []
    completed_jobs = []
    completed_states = {"COMPLETED", "CLOSED", "PAYMENT_COMPLETED", "PICKUP_COMPLETED", "CANCELLED", "FAILED"}
    total_payout_handled = 0.0

    for bk in all_vendor_bookings:
        serialized = await _serialize_booking_for_vendor(db, bk)
        if bk.status in completed_states:
            completed_jobs.append(serialized)
            if bk.status not in ("CANCELLED", "FAILED"):
                total_payout_handled += float(bk.final_value or bk.estimated_value or 0.0)
        else:
            active_jobs.append(serialized)

    notif_res = await db.execute(
        select(Notification)
        .where(Notification.user_id == vendor_id)
        .order_by(desc(Notification.created_at))
        .limit(15)
    )
    notifs = notif_res.scalars().all()

    return {
        "success": True,
        "vendor": {
            "id": vendor.id,
            "vendor_type": vendor.vendor_type,
            "display_name": vendor.display_name,
            "legal_name": vendor.legal_name,
            "approval_status": vendor.approval_status,
            "operational_status": vendor.operational_status,
            "online_status": str(vendor.online_status).upper() in ("ONLINE", "TRUE", "1"),
            "trust_score": float(vendor.trust_score or 95.0),
            "performance_score": float(vendor.performance_score or 95.0),
            "capacity": int(vendor.capacity or 5),
            "current_load": int(vendor.current_load or 0),
            "service_radius_km": float(vendor.service_radius_km or 12.0),
            "service_pincodes": vendor.service_pincodes or [],
            "lat": vendor.lat,
            "lng": vendor.lng,
        },
        "vehicles": [
            {
                "id": vh.id,
                "vehicle_type": vh.vehicle_type,
                "vehicle_type_label": VEHICLE_SPECS.get(vh.vehicle_type, {}).get("label", vh.vehicle_type),
                "display_name": vh.display_name,
                "registration_number": vh.registration_number,
                "max_payload_kg": vh.max_payload_kg,
                "current_load_kg": vh.current_load_kg,
                "remaining_payload_kg": round(max(0.0, vh.max_payload_kg - vh.current_load_kg), 1),
                "usable_volume_liters": vh.usable_volume_liters,
                "current_load_volume_liters": vh.current_load_volume_liters,
                "cargo_length_cm": vh.cargo_length_cm,
                "cargo_width_cm": vh.cargo_width_cm,
                "cargo_height_cm": vh.cargo_height_cm,
                "supported_categories": vh.supported_categories or [],
                "operational_restrictions": vh.operational_restrictions or {},
                "assigned_driver_id": vh.assigned_driver_id,
                "assigned_driver_name": vh.assigned_driver_name,
                "driver_available": vh.driver_available,
                "is_active": vh.is_active,
                "availability_status": vh.availability_status,
            }
            for vh in vehicles
        ],
        "drivers": [
            {
                "id": d.id,
                "name": d.name,
                "masked_phone": d.masked_phone,
                "availability_status": d.availability_status,
                "is_active": d.is_active,
                "current_booking_id": d.current_booking_id,
                "share_live_location": d.share_live_location,
            }
            for d in drivers
        ],
        "incoming_requests": incoming_requests,
        "active_jobs": active_jobs,
        "completed_jobs": completed_jobs,
        "wallet": {
            "available_balance": float(wallet.available_balance or 0.0) if wallet else 0.0,
            "blocked_balance": float(wallet.blocked_balance or 0.0) if wallet else 0.0,
            "total_settled_value": round(total_payout_handled, 2),
        },
        "notifications": [
            {
                "id": n.id,
                "title": n.title,
                "body": n.message,
                "is_read": n.is_read,
                "created_at": n.created_at.isoformat() if n.created_at else None,
            }
            for n in notifs
        ],
        "vehicle_catalog": VEHICLE_SPECS,
    }


@router.post("/{vendor_id}/online-status")
async def update_vendor_online_status(
    vendor_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
):
    vendor = await db.get(Vendor, vendor_id)
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")

    online = bool(body.get("online", True))
    if online:
        veh_res = await db.execute(
            select(VendorVehicle).where(VendorVehicle.vendor_id == vendor_id, VendorVehicle.is_active == True)
        )
        active_vehs = veh_res.scalars().all()
        if not active_vehs:
            raise HTTPException(
                status_code=400,
                detail="Register and activate at least one pickup vehicle with an available driver before going online.",
            )

    vendor.online_status = "ONLINE" if online else "OFFLINE"
    await db.commit()
    await ws_manager.broadcast_event(
        "VENDOR_STATUS_CHANGED",
        {"vendor_id": vendor_id, "online_status": online},
        target_roles=["VENDOR"],
        target_entities=[vendor_id],
    )
    return {"success": True, "vendor_id": vendor_id, "online_status": online}


@router.post("/{vendor_id}/vehicles")
async def add_or_update_vendor_vehicle(
    vendor_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
):
    vendor = await db.get(Vendor, vendor_id)
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")

    vtype = str(body.get("vehicle_type") or "EV_THREE_WHEELER").upper()
    if vtype not in VEHICLE_SPECS:
        raise HTTPException(status_code=400, detail=f"Unsupported vehicle type '{vtype}'")

    spec = VEHICLE_SPECS[vtype]
    vehicle_id = body.get("vehicle_id")
    veh = await db.get(VendorVehicle, vehicle_id) if vehicle_id else None

    if veh and veh.vendor_id != vendor_id:
        raise HTTPException(status_code=403, detail="Vehicle does not belong to this vendor")

    driver_name = body.get("assigned_driver_name") or vendor.display_name
    driver_phone = body.get("assigned_driver_phone") or "+91 98200 00000"

    if not veh:
        drv = DriverProfile(
            vendor_id=vendor_id,
            name=driver_name,
            phone=driver_phone,
            masked_phone=_mask_phone(driver_phone),
            availability_status="AVAILABLE",
            is_active=True,
        )
        db.add(drv)
        await db.flush()

        veh = VendorVehicle(
            vendor_id=vendor_id,
            vehicle_type=vtype,
            display_name=body.get("display_name") or spec["label"],
            registration_number=body.get("registration_number"),
            max_payload_kg=float(body.get("max_payload_kg") or spec["default_max_payload_kg"]),
            usable_volume_liters=float(body.get("usable_volume_liters") or spec["default_volume_liters"]),
            cargo_length_cm=float(body.get("cargo_length_cm") or spec["default_dims_cm"][0]),
            cargo_width_cm=float(body.get("cargo_width_cm") or spec["default_dims_cm"][1]),
            cargo_height_cm=float(body.get("cargo_height_cm") or spec["default_dims_cm"][2]),
            supported_categories=body.get("supported_categories") or ["PAPER", "PLASTIC", "METAL", "EWASTE", "APPLIANCES"],
            operational_restrictions=body.get("operational_restrictions") or {},
            assigned_driver_id=drv.id,
            assigned_driver_name=driver_name,
            assigned_driver_phone=driver_phone,
            driver_available=bool(body.get("driver_available", True)),
            is_active=bool(body.get("is_active", True)),
            availability_status=str(body.get("availability_status") or "AVAILABLE").upper(),
        )
        db.add(veh)
    else:
        for field in (
            "display_name", "registration_number", "max_payload_kg",
            "usable_volume_liters", "cargo_length_cm", "cargo_width_cm", "cargo_height_cm",
            "supported_categories", "operational_restrictions", "assigned_driver_name",
            "driver_available", "is_active", "availability_status",
        ):
            if field in body and body[field] is not None:
                setattr(veh, field, body[field])
        veh.vehicle_type = vtype
        if veh.assigned_driver_id and "driver_available" in body:
            drv = await db.get(DriverProfile, veh.assigned_driver_id)
            if drv:
                drv.availability_status = "AVAILABLE" if body["driver_available"] else "OFF_DUTY"

    await db.commit()
    return {"success": True, "vehicle_id": veh.id}


@router.patch("/{vendor_id}/profile-settings")
async def update_vendor_service_settings(
    vendor_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
):
    vendor = await db.get(Vendor, vendor_id)
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    if "service_radius_km" in body and body["service_radius_km"] is not None:
        vendor.service_radius_km = max(1.0, min(50.0, float(body["service_radius_km"])))
    if "capacity" in body and body["capacity"] is not None:
        vendor.capacity = max(1, min(20, int(body["capacity"])))
    if "service_pincodes" in body and isinstance(body["service_pincodes"], list):
        vendor.service_pincodes = body["service_pincodes"]
    await db.commit()
    return {"success": True}


@router.post("/requests/{lead_id}/accept")
async def accept_b2c_pickup_request(
    lead_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
):
    vendor_id = body.get("vendor_id")
    vendor_name = body.get("vendor_name")
    vehicle_id = body.get("vehicle_id")
    if not vendor_id:
        raise HTTPException(status_code=400, detail="vendor_id is required")

    vendor = await db.get(Vendor, vendor_id)
    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")
    if str(vendor.online_status).upper() not in ("ONLINE", "TRUE", "1"):
        raise HTTPException(status_code=400, detail="Vendor must be Online to accept pickups.")

    try:
        booking = await LeadDistributionEngine.accept_lead_atomic(
            db=db,
            lead_id=lead_id,
            vendor_id=vendor_id,
            vendor_name=vendor_name or vendor.display_name,
            vehicle_id=vehicle_id,
        )
        await db.commit()
    except BWMDomainError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)

    meta = await db.get(BookingDispatchMeta, booking.id)
    await ws_manager.broadcast_event(
        "PICKUP_ASSIGNED",
        {
            "booking_id": booking.id,
            "booking_number": booking.booking_number,
            "status": booking.status,
            "stage": BookingStateMachine.get_stage_info(booking.status),
            "vendor_id": vendor_id,
            "vendor_name": booking.assigned_vendor_name,
            "driver_name": meta.assigned_driver_name if meta else None,
            "vehicle_label": meta.assigned_vehicle_label if meta else None,
            "vehicle_reg": meta.assigned_vehicle_reg if meta else None,
        },
        booking_id=booking.id,
        target_entities=[booking.customer_id, vendor_id],
    )
    return {
        "success": True,
        "booking_id": booking.id,
        "booking_number": booking.booking_number,
        "status": booking.status,
        "assigned_vehicle": meta.assigned_vehicle_label if meta else None,
        "assigned_driver": meta.assigned_driver_name if meta else None,
    }


@router.post("/requests/{lead_id}/reject")
async def reject_b2c_pickup_request(
    lead_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
):
    vendor_id = body.get("vendor_id")
    reason = body.get("reason", "Driver busy / declined")
    if not vendor_id:
        raise HTTPException(status_code=400, detail="vendor_id is required")

    res = await LeadDistributionEngine.reject_lead_atomic(db=db, lead_id=lead_id, vendor_id=vendor_id, reason=reason)
    await db.commit()

    esc = res.get("escalation")
    if esc and esc.get("notified_vendor_ids"):
        await ws_manager.broadcast_event(
            "NEW_PICKUP_REQUEST",
            {"lead_id": esc.get("lead_id"), "wave": esc.get("wave")},
            target_roles=["VENDOR"],
            target_entities=esc["notified_vendor_ids"],
        )
    return res


@router.post("/bookings/{booking_id}/start-journey")
async def start_driver_journey(
    booking_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
):
    vendor_id = body.get("vendor_id")
    booking = await db.get(Booking, booking_id)
    if not booking or (vendor_id and booking.assigned_vendor_id != vendor_id):
        raise HTTPException(status_code=404, detail="Assigned booking not found")

    try:
        BookingStateMachine.validate_transition(booking.status, "VENDOR_EN_ROUTE", actor_role="VENDOR")
    except BWMDomainError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)

    old_status = booking.status
    booking.status = "VENDOR_EN_ROUTE"
    db.add(
        BookingStatusHistory(
            booking_id=booking.id,
            from_status=old_status,
            to_status="VENDOR_EN_ROUTE",
            changed_by=booking.assigned_vendor_name or "Vendor",
            changed_by_role="VENDOR",
            reason="Driver dispatched and en route to customer location",
        )
    )
    meta = await db.get(BookingDispatchMeta, booking.id)
    if meta and meta.assigned_driver_id:
        drv = await db.get(DriverProfile, meta.assigned_driver_id)
        if drv:
            drv.availability_status = "EN_ROUTE"

    db.add(
        Notification(
            user_id=booking.customer_id,
            channel="IN_APP",
            event_type="DRIVER_EN_ROUTE",
            title="Driver En Route",
            message=f"{(meta.assigned_driver_name if meta else None) or booking.assigned_vendor_name} is on the way for pickup {booking.booking_number}.",
        )
    )
    await db.commit()
    await ws_manager.broadcast_event(
        "DRIVER_EN_ROUTE",
        {"booking_id": booking.id, "status": booking.status, "stage": BookingStateMachine.get_stage_info(booking.status)},
        booking_id=booking.id,
        target_entities=[booking.customer_id, booking.assigned_vendor_id],
    )
    return {"success": True, "status": booking.status}


@router.post("/bookings/{booking_id}/driver-location")
async def share_driver_location(
    booking_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
):
    """Explicit opt-in GPS coordinate sharing from driver device. Never fabricates motion when disabled."""
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    vendor_id = body.get("vendor_id")
    if vendor_id and booking.assigned_vendor_id != vendor_id:
        raise HTTPException(status_code=403, detail="Booking is not assigned to this vendor")

    meta = await db.get(BookingDispatchMeta, booking_id)
    if not meta:
        meta = BookingDispatchMeta(booking_id=booking_id)
        db.add(meta)

    sharing_enabled = bool(body.get("sharing_enabled", True))
    meta.driver_share_location = sharing_enabled
    if sharing_enabled and body.get("lat") is not None and body.get("lng") is not None:
        meta.driver_lat = float(body["lat"])
        meta.driver_lng = float(body["lng"])
        meta.driver_location_updated_at = datetime.now(timezone.utc)
        if meta.assigned_driver_id:
            drv = await db.get(DriverProfile, meta.assigned_driver_id)
            if drv:
                drv.share_live_location = True
                drv.last_known_lat = meta.driver_lat
                drv.last_known_lng = meta.driver_lng
                drv.location_updated_at = meta.driver_location_updated_at
    elif not sharing_enabled:
        meta.driver_lat = None
        meta.driver_lng = None

    await db.commit()
    await ws_manager.broadcast_event(
        "DRIVER_LOCATION_UPDATE",
        {
            "booking_id": booking_id,
            "sharing_enabled": meta.driver_share_location,
            "lat": meta.driver_lat,
            "lng": meta.driver_lng,
            "updated_at": meta.driver_location_updated_at.isoformat() if meta.driver_location_updated_at else None,
        },
        booking_id=booking_id,
        target_entities=[booking.customer_id],
    )
    return {"success": True, "sharing_enabled": meta.driver_share_location}


@router.post("/bookings/{booking_id}/mark-arrived")
async def mark_driver_arrived(
    booking_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
):
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    vendor_id = body.get("vendor_id")
    if vendor_id and booking.assigned_vendor_id != vendor_id:
        raise HTTPException(status_code=403, detail="Booking is not assigned to this vendor")

    try:
        BookingStateMachine.validate_transition(booking.status, "ARRIVED", actor_role="VENDOR")
    except BWMDomainError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)

    old_status = booking.status
    booking.status = "ARRIVED"
    db.add(
        BookingStatusHistory(
            booking_id=booking.id,
            from_status=old_status,
            to_status="ARRIVED",
            changed_by=booking.assigned_vendor_name or "Vendor",
            changed_by_role="VENDOR",
            reason="Driver arrived at pickup location — awaiting customer Arrival OTP",
        )
    )
    db.add(
        Notification(
            user_id=booking.customer_id,
            channel="IN_APP",
            event_type="DRIVER_ARRIVED",
            title="Driver Has Arrived!",
            message=f"Share your 4-digit OTP ({booking.arrival_otp}) with the collector to begin weighing & inspection.",
        )
    )
    await db.commit()
    await ws_manager.broadcast_event(
        "DRIVER_ARRIVED",
        {"booking_id": booking.id, "status": booking.status, "stage": BookingStateMachine.get_stage_info(booking.status)},
        booking_id=booking.id,
        target_entities=[booking.customer_id, booking.assigned_vendor_id],
    )
    return {"success": True, "status": booking.status}


@router.post("/bookings/{booking_id}/verify-otp-and-start")
async def verify_otp_and_begin_inspection(
    booking_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
):
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    vendor_id = body.get("vendor_id")
    if vendor_id and booking.assigned_vendor_id != vendor_id:
        raise HTTPException(status_code=403, detail="Booking is not assigned to this vendor")

    entered_otp = str(body.get("otp") or "").strip()
    if not booking.arrival_otp or entered_otp != str(booking.arrival_otp).strip():
        raise HTTPException(status_code=400, detail="Invalid Arrival OTP. Please ask the customer for the 4-digit OTP shown in their app.")

    try:
        BookingStateMachine.validate_transition(booking.status, "QC_STARTED", actor_role="VENDOR")
    except BWMDomainError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message)

    old_status = booking.status
    booking.status = "QC_STARTED"
    booking.arrival_otp_verified_at = datetime.now(timezone.utc)
    db.add(
        BookingStatusHistory(
            booking_id=booking.id,
            from_status=old_status,
            to_status="QC_STARTED",
            changed_by=booking.assigned_vendor_name or "Vendor",
            changed_by_role="VENDOR",
            reason="Arrival OTP verified; physical weighing and item inspection started",
        )
    )
    await db.commit()
    await ws_manager.broadcast_event(
        "INSPECTION_STARTED",
        {"booking_id": booking.id, "status": booking.status, "stage": BookingStateMachine.get_stage_info(booking.status)},
        booking_id=booking.id,
        target_entities=[booking.customer_id, booking.assigned_vendor_id],
    )
    return {"success": True, "status": booking.status, "otp_verified": True}


@router.post("/bookings/{booking_id}/submit-inspection")
async def submit_physical_inspection_and_offer(
    booking_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
):
    """
    Physical doorstep inspection & verified weight settlement proposal.
    Never auto-settles without customer confirmation of final offer.
    """
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    vendor_id = body.get("vendor_id")
    if vendor_id and booking.assigned_vendor_id != vendor_id:
        raise HTTPException(status_code=403, detail="Booking is not assigned to this vendor")

    if booking.status not in ("QC_STARTED", "PICKUP_IN_PROGRESS", "CUSTOMER_REJECTED"):
        raise HTTPException(status_code=400, detail=f"Cannot submit inspection in state '{booking.status}'")

    verified_weight_kg = float(body.get("verified_weight_kg") or 0.0)
    if verified_weight_kg <= 0:
        raise HTTPException(status_code=400, detail="Verified physical weight (kg) must be greater than 0")

    final_offer_amount = body.get("final_offer_amount")
    item_updates = body.get("items") or []
    inspection_photos = body.get("inspection_photos") or []
    notes = body.get("notes") or "Physical doorstep weighing and grade check complete"

    items_res = await db.execute(select(BookingItem).where(BookingItem.booking_id == booking.id))
    db_items = items_res.scalars().all()

    computed_total = Decimal("0.00")
    updates_by_id = {u.get("id"): u for u in item_updates if u.get("id")}
    for idx, it in enumerate(db_items):
        upd = updates_by_id.get(it.id) or (item_updates[idx] if idx < len(item_updates) else {})
        if upd:
            it.verified_quantity = int(upd.get("verified_quantity") or it.declared_quantity)
            it.verified_condition = str(upd.get("verified_condition") or it.declared_condition)
            v_total = Decimal(str(upd.get("verified_total_price") or upd.get("offered_total") or it.estimated_total_price or 0))
            it.verified_total_price = v_total
            it.verified_unit_price = (v_total / max(1, it.verified_quantity)).quantize(Decimal("0.01"))
        else:
            it.verified_quantity = it.declared_quantity
            it.verified_condition = it.declared_condition
            it.verified_total_price = it.estimated_total_price or Decimal("0.00")
            it.verified_unit_price = it.estimated_unit_price or Decimal("0.00")
        computed_total += it.verified_total_price or Decimal("0.00")

    authoritative_offer = Decimal(str(final_offer_amount)) if final_offer_amount is not None else computed_total
    if authoritative_offer < Decimal("0.00"):
        raise HTTPException(status_code=400, detail="Final offer cannot be negative")

    old_status = booking.status
    booking.final_value = authoritative_offer
    booking.status = "PRICE_SUBMITTED"

    meta = await db.get(BookingDispatchMeta, booking.id)
    if not meta:
        meta = BookingDispatchMeta(booking_id=booking.id)
        db.add(meta)
    meta.verified_weight_kg = verified_weight_kg
    meta.inspection_photos_json = inspection_photos
    meta.inspection_notes = notes
    meta.final_offer_submitted_at = datetime.now(timezone.utc)

    db.add(
        BookingStatusHistory(
            booking_id=booking.id,
            from_status=old_status,
            to_status="PRICE_SUBMITTED",
            changed_by=booking.assigned_vendor_name or "Vendor",
            changed_by_role="VENDOR",
            reason=f"Verified weight {verified_weight_kg} kg. Final offer ₹{float(authoritative_offer):.2f} awaiting customer approval.",
        )
    )
    db.add(
        Notification(
            user_id=booking.customer_id,
            channel="IN_APP",
            event_type="FINAL_OFFER_READY",
            title="Final Inspection & Valuation Ready",
            message=f"Verified weight: {verified_weight_kg} kg. Partner offered ₹{float(authoritative_offer):.2f}. Review & accept to hand over.",
        )
    )
    await db.commit()
    await ws_manager.broadcast_event(
        "FINAL_OFFER_READY",
        {
            "booking_id": booking.id,
            "status": booking.status,
            "verified_weight_kg": verified_weight_kg,
            "final_value": float(authoritative_offer),
            "stage": BookingStateMachine.get_stage_info(booking.status),
        },
        booking_id=booking.id,
        target_entities=[booking.customer_id, booking.assigned_vendor_id],
    )
    return {
        "success": True,
        "status": booking.status,
        "verified_weight_kg": verified_weight_kg,
        "final_offer_amount": float(authoritative_offer),
    }


@router.post("/bookings/{booking_id}/confirm-handover")
async def confirm_handover_and_settle(
    booking_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db),
):
    """After Customer accepts the final valuation, vendor confirms physical handover & completes settlement."""
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    vendor_id = body.get("vendor_id")
    if vendor_id and booking.assigned_vendor_id != vendor_id:
        raise HTTPException(status_code=403, detail="Booking is not assigned to this vendor")

    existing_payout_res = await db.execute(
        select(CustomerPayout).where(CustomerPayout.booking_id == booking.id)
    )
    existing_payout = existing_payout_res.scalar_one_or_none()
    if existing_payout:
        return {
            "success": True,
            "idempotent": True,
            "status": booking.status,
            "settled_amount": float(existing_payout.amount or 0.0),
            "payout_mode": str(body.get("payout_mode") or "UPI_INSTANT").upper(),
            "settlement_ref": f"STL-{booking.booking_number}",
        }

    if booking.status not in ("CUSTOMER_ACCEPTED", "PAYMENT_PROCESSING", "PICKUP_IN_PROGRESS"):
        raise HTTPException(
            status_code=400,
            detail=f"Customer must accept the final offer before handover (current status: {booking.status})",
        )

    payout_mode = str(body.get("payout_mode") or "UPI_INSTANT").upper()
    payout_ref = f"STL-{booking.booking_number}"
    final_amt = booking.final_value or booking.estimated_value or Decimal("0.00")

    old_status = booking.status
    booking.status = "COMPLETED"
    booking.payment_status = "COMPLETED"

    meta = await db.get(BookingDispatchMeta, booking.id)
    if meta:
        meta.handover_confirmed_at = datetime.now(timezone.utc)

    # Record deterministic payout & settlement ledger entries
    db.add(
        CustomerPayout(
            booking_id=booking.id,
            customer_id=booking.customer_id,
            amount=final_amt,
            payout_status="PAID",
            gateway_reference=f"{payout_mode}:{payout_ref}",
            idempotency_key=f"PAYOUT-{booking.id}",
        )
    )
    if booking.assigned_vendor_id:
        db.add(
            VendorSettlement(
                vendor_id=booking.assigned_vendor_id,
                gross_amount=final_amt,
                commission_deducted=Decimal("0.00"),
                lead_fees_deducted=Decimal("0.00"),
                net_settlement_amount=final_amt,
                status="SETTLED",
                gateway_reference=payout_ref,
            )
        )

    await LeadDistributionEngine.release_assigned_capacity(db, booking.id)

    db.add(
        BookingStatusHistory(
            booking_id=booking.id,
            from_status=old_status,
            to_status="COMPLETED",
            changed_by=booking.assigned_vendor_name or "Vendor",
            changed_by_role="VENDOR",
            reason=f"Items handed over. Customer settled ₹{float(final_amt):.2f} via {payout_mode} ({payout_ref}).",
        )
    )
    db.add(
        Notification(
            user_id=booking.customer_id,
            channel="IN_APP",
            event_type="PICKUP_SETTLED",
            title="Pickup Complete & Payment Settled",
            message=f"₹{float(final_amt):.2f} credited via {payout_mode} for pickup {booking.booking_number}.",
        )
    )
    await db.commit()
    await ws_manager.broadcast_event(
        "PICKUP_SETTLED",
        {
            "booking_id": booking.id,
            "status": booking.status,
            "final_value": float(final_amt),
            "payout_mode": payout_mode,
            "settlement_ref": payout_ref,
            "stage": BookingStateMachine.get_stage_info(booking.status),
        },
        booking_id=booking.id,
        target_entities=[booking.customer_id, booking.assigned_vendor_id],
    )
    return {
        "success": True,
        "status": booking.status,
        "settled_amount": float(final_amt),
        "payout_mode": payout_mode,
        "settlement_ref": payout_ref,
    }

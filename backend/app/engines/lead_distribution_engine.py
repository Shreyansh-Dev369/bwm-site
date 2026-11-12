import asyncio
import weakref
from typing import Dict, Any, Optional
from decimal import Decimal
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.booking import Booking, BookingStatusHistory
from app.models.lead import Lead, LeadRecipient
from app.models.b2c_dispatch import VendorVehicle, DriverProfile, BookingDispatchMeta, DispatchWaveLog
from app.models.trust_audit import Notification
from app.engines.matching_engine import MatchingEngine
from app.models.vendor import Vendor
from app.models.wallet import VendorWallet, WalletTransaction, WalletHold
from app.core.exceptions import LeadAlreadyAllocatedError, InsufficientWalletBalanceError, NotFoundError

# Per-event-loop lock table for async coroutine safety across ASGI servers and test suites
_loop_locks: "weakref.WeakKeyDictionary[asyncio.AbstractEventLoop, asyncio.Lock]" = weakref.WeakKeyDictionary()


def _get_accept_lock() -> asyncio.Lock:
    loop = asyncio.get_running_loop()
    lock = _loop_locks.get(loop)
    if lock is None:
        lock = asyncio.Lock()
        _loop_locks[loop] = lock
    return lock


class LeadDistributionEngine:
    @staticmethod
    async def accept_lead_atomic(
        db: AsyncSession,
        lead_id: str,
        vendor_id: str,
        vendor_name: str,
        vehicle_id: Optional[str] = None,
    ) -> Booking:
        """
        Database-atomic lead acceptance with process lock & SQL row-level locking (with_for_update).
        Ensures exactly ONE vendor wins concurrent acceptance requests across both async tasks and DB processes.
        """
        async with _get_accept_lock():
            # 1. Lock lead row
            lead_stmt = select(Lead).where(Lead.id == lead_id).with_for_update()
            lead_result = await db.execute(lead_stmt)
            lead = lead_result.scalar_one_or_none()

            if not lead:
                raise NotFoundError("Lead record not found")

            if lead.accepted_vendor_id or lead.status == "ACCEPTED":
                raise LeadAlreadyAllocatedError("This lead has already been accepted by another vendor.")

            # 2. Lock booking row
            booking_stmt = select(Booking).where(Booking.id == lead.booking_id).with_for_update()
            booking_result = await db.execute(booking_stmt)
            booking = booking_result.scalar_one_or_none()

            if not booking:
                raise NotFoundError("Associated booking not found")

            if booking.assigned_vendor_id or booking.status not in ("CREATED", "VENDOR_SEARCHING"):
                raise LeadAlreadyAllocatedError("This booking is no longer available for lead acceptance.")

            # 2b. Verify vendor active-job limit
            v_check_res = await db.execute(select(Vendor).where(Vendor.id == vendor_id).with_for_update())
            v_check = v_check_res.scalar_one_or_none()
            if v_check and (v_check.current_load or 0) >= (v_check.capacity or 5):
                raise InsufficientWalletBalanceError(
                    required=float((v_check.current_load or 0) + 1),
                    available=float(v_check.capacity or 5),
                )

            # 3. Lock vendor wallet row (skip balance deduction when lead_fee == 0)
            lead_fee = Decimal(str(lead.lead_fee)) if lead.lead_fee is not None else Decimal("250.00")
            wallet_stmt = select(VendorWallet).where(VendorWallet.vendor_id == vendor_id).with_for_update()
            wallet_result = await db.execute(wallet_stmt)
            wallet = wallet_result.scalar_one_or_none()

            if lead_fee > Decimal("0.00"):
                if not wallet:
                    raise NotFoundError("Vendor wallet not found")
                if wallet.available_balance < lead_fee:
                    raise InsufficientWalletBalanceError(
                        required=float(lead_fee),
                        available=float(wallet.available_balance)
                    )

                # 4. Perform atomic state & wallet mutation
                # A) Wallet hold creation
                wallet.available_balance -= lead_fee
                wallet.blocked_balance += lead_fee

                hold = WalletHold(
                    wallet_id=wallet.id,
                    vendor_id=vendor_id,
                    booking_id=booking.id,
                    amount=lead_fee,
                    status="ACTIVE"
                )
                db.add(hold)

            if wallet is not None:
                tx = WalletTransaction(
                    wallet_id=wallet.id,
                    vendor_id=vendor_id,
                    transaction_type="LEAD_HOLD",
                    amount=lead_fee,
                    balance_after=wallet.available_balance,
                    hold_balance_after=wallet.blocked_balance,
                    reference_id=booking.booking_number,
                    description=f"Lead fee hold placed for booking {booking.booking_number}"
                )
                db.add(tx)

            # B) Vendor assignment on booking
            old_status = booking.status
            booking.assigned_vendor_id = vendor_id
            booking.assigned_vendor_name = vendor_name
            booking.status = "VENDOR_ASSIGNED"

            # C) Update lead & recipients
            lead.status = "ACCEPTED"
            lead.accepted_vendor_id = vendor_id

            # Update recipients: winner -> ACCEPTED, others -> LOST
            recipients_stmt = select(LeadRecipient).where(LeadRecipient.lead_id == lead.id)
            rec_result = await db.execute(recipients_stmt)
            recipients = rec_result.scalars().all()

            now = datetime.now(timezone.utc)
            for r in recipients:
                if r.vendor_id == vendor_id:
                    r.status = "ACCEPTED"
                    r.responded_at = now
                else:
                    r.status = "LOST"

            # D) Record booking status history
            history = BookingStatusHistory(
                booking_id=booking.id,
                from_status=old_status,
                to_status="VENDOR_ASSIGNED",
                changed_by=vendor_name,
                changed_by_role="VENDOR",
                reason=f"Lead accepted by vendor {vendor_name}"
            )
            db.add(history)

            # Increment vendor workload and assign eligible B2C vehicle + driver
            vendor_stmt = select(Vendor).where(Vendor.id == vendor_id)
            v_res = await db.execute(vendor_stmt)
            v_obj = v_res.scalar_one_or_none()
            if v_obj:
                v_obj.current_load = (v_obj.current_load or 0) + 1

            meta_res = await db.execute(
                select(BookingDispatchMeta).where(BookingDispatchMeta.booking_id == booking.id)
            )
            meta = meta_res.scalar_one_or_none()
            req_weight = float(meta.estimated_weight_kg) if meta else 2.0
            req_vol = float(meta.estimated_volume_liters) if meta else 10.0

            veh_res = await db.execute(
                select(VendorVehicle).where(
                    VendorVehicle.vendor_id == vendor_id,
                    VendorVehicle.is_active == True,
                    VendorVehicle.availability_status == "AVAILABLE",
                )
            )
            candidate_vehs = veh_res.scalars().all()
            chosen_veh = None
            if vehicle_id:
                chosen_veh = next((cv for cv in candidate_vehs if cv.id == vehicle_id), None)
            if not chosen_veh and meta and meta.required_vehicle_types:
                for cv in candidate_vehs:
                    if cv.vehicle_type in meta.required_vehicle_types:
                        chosen_veh = cv
                        break
            if not chosen_veh and candidate_vehs:
                chosen_veh = candidate_vehs[0]

            if chosen_veh:
                chosen_veh.current_load_kg = round(float(chosen_veh.current_load_kg or 0.0) + req_weight, 2)
                chosen_veh.current_load_volume_liters = round(float(chosen_veh.current_load_volume_liters or 0.0) + req_vol, 2)
                driver_masked = None
                if chosen_veh.assigned_driver_id:
                    drv = await db.get(DriverProfile, chosen_veh.assigned_driver_id)
                    if drv:
                        drv.availability_status = "ASSIGNED"
                        drv.current_booking_id = booking.id
                        driver_masked = drv.masked_phone
                if not meta:
                    meta = BookingDispatchMeta(booking_id=booking.id)
                    db.add(meta)
                meta.assigned_vehicle_id = chosen_veh.id
                meta.assigned_vehicle_type = chosen_veh.vehicle_type
                meta.assigned_vehicle_label = chosen_veh.display_name
                meta.assigned_vehicle_reg = chosen_veh.registration_number
                meta.assigned_driver_id = chosen_veh.assigned_driver_id
                meta.assigned_driver_name = chosen_veh.assigned_driver_name or vendor_name
                meta.assigned_driver_masked_phone = driver_masked or "+91 8000-BWM-DRV"

            wave_logs_res = await db.execute(
                select(DispatchWaveLog).where(
                    DispatchWaveLog.lead_id == lead.id,
                    DispatchWaveLog.status == "ACTIVE",
                )
            )
            for wl in wave_logs_res.scalars().all():
                wl.status = "ACCEPTED"

            # Persist customer notification & sibling vendor notifications
            db.add(
                Notification(
                    user_id=booking.customer_id,
                    channel="IN_APP",
                    event_type="PICKUP_ASSIGNED",
                    title="Partner Assigned for Your Pickup",
                    message=f"{vendor_name} accepted pickup {booking.booking_number}. Check your OTP before inspection.",
                )
            )
            for r in recipients:
                if r.vendor_id != vendor_id:
                    db.add(
                        Notification(
                            user_id=r.vendor_id,
                            channel="IN_APP",
                            event_type="PICKUP_CLAIMED",
                            title="Pickup Request Claimed",
                            message=f"Pickup {booking.booking_number} was accepted by another nearby partner.",
                        )
                    )

            await db.flush()
            return booking

    @staticmethod
    async def broadcast_lead(
        db: AsyncSession,
        booking: Booking,
        eligible_vendors: list,
        lead_fee: Decimal = Decimal("250.00"),
        expiry_minutes: int = 30
    ) -> Lead:
        now = datetime.now(timezone.utc)
        expires_at = now + timedelta(minutes=expiry_minutes)

        try:
            items_len = len(booking.items)
        except Exception:
            items_len = 1

        area = (
            booking.pickup_address_json.get("area")
            or booking.pickup_address_json.get("city", "Mumbai")
        ) if isinstance(booking.pickup_address_json, dict) else "Mumbai"

        lead = Lead(
            booking_id=booking.id,
            booking_number=booking.booking_number,
            category_summary=f"Pickup of {items_len} item(s)",
            area_name=area,
            pincode=booking.pincode,
            approx_distance_km=eligible_vendors[0].get("approx_distance_km", 3.0) if eligible_vendors else 0.0,
            scheduled_date=booking.scheduled_date,
            scheduled_slot=booking.scheduled_slot,
            estimated_value=booking.estimated_value,
            lead_fee=lead_fee,
            status="BROADCASTED",
            expires_at=expires_at
        )
        db.add(lead)
        await db.flush()

        for v in eligible_vendors[:5]:  # Broadcast to top 5 ranked vendors
            recipient = LeadRecipient(
                lead_id=lead.id,
                vendor_id=v["id"],
                vendor_name=v.get("display_name", v.get("name", "Vendor")),
                status="NOTIFIED"
            )
            db.add(recipient)

        await db.flush()
        return lead

    @staticmethod
    async def dispatch_b2c_progressive(
        db: AsyncSession,
        booking: Booking,
        pickup_estimate: Dict[str, Any],
        wave_number: int = 1,
        lead_fee: Decimal = Decimal("0.00"),
    ) -> Dict[str, Any]:
        """
        Rapido-style progressive wave dispatch:
        - Filters only active online B2C partners with suitable vehicle, payload/volume headroom, and available driver
        - Broadcasts first to tight wave radius, widening across configured radius steps if empty
        - Persists DispatchWaveLog, BookingDispatchMeta, Lead, LeadRecipients, and Notifications
        """
        from app.core.config import settings

        addr = booking.pickup_address_json or {}
        lat = float(addr.get("lat") or 19.1197)
        lng = float(addr.get("lng") or 72.9051)

        meta = await db.get(BookingDispatchMeta, booking.id)
        if not meta:
            meta = BookingDispatchMeta(
                booking_id=booking.id,
                pickup_estimate_json=pickup_estimate,
                estimated_weight_kg=float(pickup_estimate.get("estimated_weight_kg") or 0.0),
                estimated_volume_liters=float(pickup_estimate.get("estimated_volume_liters") or 0.0),
                required_vehicle_types=pickup_estimate.get("eligible_vehicle_types") or [],
                handling_requirements=pickup_estimate.get("special_handling_requirements") or [],
            )
            db.add(meta)

        excluded = set(meta.excluded_vendor_ids or [])
        radius_steps = settings.DISPATCH_RADIUS_STEPS_KM or [5.0, 12.0, 25.0]
        wave_size = settings.DISPATCH_WAVE_SIZE or 3
        window_seconds = settings.DISPATCH_RESPONSE_WINDOW_SECONDS or 90

        matched: list = []
        used_wave = max(1, wave_number)
        used_radius = float(radius_steps[min(used_wave - 1, len(radius_steps) - 1)])

        for step_idx in range(used_wave - 1, len(radius_steps)):
            candidate_radius = float(radius_steps[step_idx])
            candidates = await MatchingEngine.find_capacity_matched_b2c_vendors(
                db=db,
                booking_lat=lat,
                booking_lng=lng,
                booking_pincode=booking.pincode,
                pickup_estimate=pickup_estimate,
                lead_fee=lead_fee,
                wave_radius_km=candidate_radius,
                excluded_vendor_ids=excluded,
                require_registered_vehicle=True,
            )
            if candidates:
                matched = candidates[:wave_size]
                used_wave = step_idx + 1
                used_radius = candidate_radius
                break

        now = datetime.now(timezone.utc)
        expires_at = now + timedelta(seconds=window_seconds)

        # Find existing lead or create new lead
        lead_res = await db.execute(select(Lead).where(Lead.booking_id == booking.id))
        lead = lead_res.scalar_one_or_none()

        if not matched:
            booking.status = "NO_VENDOR_AVAILABLE"
            meta.current_wave = used_wave
            meta.wave_radius_km = used_radius
            if lead and lead.status == "BROADCASTED":
                lead.status = "EXPIRED"
            db.add(
                Notification(
                    user_id=booking.customer_id,
                    channel="IN_APP",
                    event_type="NO_VENDOR_AVAILABLE",
                    title="No Nearby Partner Available Right Now",
                    message=f"No online partner with a {pickup_estimate.get('recommended_vehicle_label', 'suitable vehicle')} responded for {booking.booking_number}. You can retry or pick a scheduled slot.",
                )
            )
            await db.flush()
            return {
                "dispatched": False,
                "wave": used_wave,
                "radius_km": used_radius,
                "notified_vendor_ids": [],
                "lead_id": lead.id if lead else None,
                "status": "NO_VENDOR_AVAILABLE",
            }

        if not lead:
            lead = await LeadDistributionEngine.broadcast_lead(
                db=db,
                booking=booking,
                eligible_vendors=matched,
                lead_fee=lead_fee,
                expiry_minutes=max(2, window_seconds // 60 + 1),
            )
            # broadcast_lead loops over up to 5 and adds NOTIFIED; keep recipients cleanly synced
        else:
            existing_rec_res = await db.execute(select(LeadRecipient).where(LeadRecipient.lead_id == lead.id))
            existing_by_v = {r.vendor_id: r for r in existing_rec_res.scalars().all()}
            for v in matched:
                if v["id"] not in existing_by_v:
                    db.add(
                        LeadRecipient(
                            lead_id=lead.id,
                            vendor_id=v["id"],
                            vendor_name=v.get("display_name", "Vendor"),
                            status="NOTIFIED",
                        )
                    )
            lead.status = "BROADCASTED"
            lead.expires_at = expires_at

        booking.status = "VENDOR_SEARCHING"
        meta.current_wave = used_wave
        meta.wave_radius_km = used_radius
        meta.wave_started_at = now
        meta.wave_expires_at = expires_at

        notified_ids = [v["id"] for v in matched]
        db.add(
            DispatchWaveLog(
                lead_id=lead.id,
                booking_id=booking.id,
                wave_number=used_wave,
                radius_km=used_radius,
                vendor_ids_notified=notified_ids,
                status="ACTIVE",
                expires_at=expires_at,
            )
        )
        for v in matched:
            db.add(
                Notification(
                    user_id=v["id"],
                    channel="IN_APP",
                    event_type="NEW_PICKUP_REQUEST",
                    title="New On-Demand Pickup Nearby",
                    message=(
                        f"{pickup_estimate.get('total_item_count', 1)} item(s) • "
                        f"~{pickup_estimate.get('estimated_weight_kg', 0):.1f} kg • "
                        f"{v.get('approx_distance_km', 0):.1f} km away ({v.get('eta_minutes', 10)} min ETA)"
                    ),
                )
            )
        await db.flush()
        return {
            "dispatched": True,
            "wave": used_wave,
            "radius_km": used_radius,
            "expires_at": expires_at.isoformat(),
            "notified_vendor_ids": notified_ids,
            "lead_id": lead.id,
            "matched_preview": [
                {
                    "vendor_id": v["id"],
                    "vendor_name": v.get("display_name"),
                    "distance_km": v.get("approx_distance_km"),
                    "eta_minutes": v.get("eta_minutes"),
                    "vehicle": v.get("matched_vehicle"),
                }
                for v in matched
            ],
            "status": booking.status,
        }

    @staticmethod
    async def reject_lead_atomic(
        db: AsyncSession,
        lead_id: str,
        vendor_id: str,
        reason: str = "Busy / vehicle unavailable",
    ) -> Dict[str, Any]:
        """Record explicit vendor decline and immediately expand dispatch wave if wave exhausted."""
        async with _get_accept_lock():
            lead = await db.get(Lead, lead_id)
            if not lead:
                return {"success": False, "detail": "Lead not found"}

            rec_res = await db.execute(select(LeadRecipient).where(LeadRecipient.lead_id == lead.id))
            recipients = rec_res.scalars().all()
            now = datetime.now(timezone.utc)
            any_remaining = False
            for r in recipients:
                if r.vendor_id == vendor_id and r.status == "NOTIFIED":
                    r.status = "REJECTED"
                    r.responded_at = now
                elif r.status == "NOTIFIED":
                    any_remaining = True

            meta = await db.get(BookingDispatchMeta, lead.booking_id)
            booking = await db.get(Booking, lead.booking_id)
            if meta:
                excluded = list(meta.excluded_vendor_ids or [])
                if vendor_id not in excluded:
                    excluded.append(vendor_id)
                meta.excluded_vendor_ids = excluded

            escalation = None
            if not any_remaining and booking and booking.status in ("VENDOR_SEARCHING", "CREATED"):
                # Advance to wider radius / next wave automatically
                next_wave = (meta.current_wave + 1) if meta else 2
                escalation = await LeadDistributionEngine.dispatch_b2c_progressive(
                    db=db,
                    booking=booking,
                    pickup_estimate=(meta.pickup_estimate_json if meta and meta.pickup_estimate_json else {}),
                    wave_number=next_wave,
                    lead_fee=lead.lead_fee or Decimal("0.00"),
                )

            await db.flush()
            return {
                "success": True,
                "rejected_by": vendor_id,
                "reason": reason,
                "other_vendors_pending": any_remaining,
                "escalation": escalation,
            }

    @staticmethod
    async def release_assigned_capacity(db: AsyncSession, booking_id: str):
        """Release vendor job count, vehicle cargo reservation, and driver assignment after completion or cancel."""
        booking = await db.get(Booking, booking_id)
        meta = await db.get(BookingDispatchMeta, booking_id)
        if booking and booking.assigned_vendor_id:
            v_obj = await db.get(Vendor, booking.assigned_vendor_id)
            if v_obj and (v_obj.current_load or 0) > 0:
                v_obj.current_load = v_obj.current_load - 1

        if meta:
            if meta.assigned_vehicle_id:
                veh = await db.get(VendorVehicle, meta.assigned_vehicle_id)
                if veh:
                    veh.current_load_kg = max(0.0, round(float(veh.current_load_kg or 0.0) - float(meta.estimated_weight_kg or 0.0), 2))
                    veh.current_load_volume_liters = max(0.0, round(float(veh.current_load_volume_liters or 0.0) - float(meta.estimated_volume_liters or 0.0), 2))
            if meta.assigned_driver_id:
                drv = await db.get(DriverProfile, meta.assigned_driver_id)
                if drv:
                    drv.availability_status = "AVAILABLE"
                    drv.current_booking_id = None
                    drv.share_live_location = False
            meta.driver_share_location = False
        await db.flush()

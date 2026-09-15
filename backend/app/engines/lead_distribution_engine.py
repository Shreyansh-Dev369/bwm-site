import asyncio
from decimal import Decimal
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.booking import Booking, BookingStatusHistory
from app.models.lead import Lead, LeadRecipient
from app.models.vendor import Vendor
from app.models.wallet import VendorWallet, WalletTransaction, WalletHold
from app.core.exceptions import LeadAlreadyAllocatedError, InsufficientWalletBalanceError, NotFoundError

# Process-level concurrency lock for DB-agnostic thread/coroutine safety
_lead_accept_lock = asyncio.Lock()


class LeadDistributionEngine:
    @staticmethod
    async def accept_lead_atomic(
        db: AsyncSession,
        lead_id: str,
        vendor_id: str,
        vendor_name: str
    ) -> Booking:
        """
        Database-atomic lead acceptance with process lock & SQL row-level locking (with_for_update).
        Ensures exactly ONE vendor wins concurrent acceptance requests across both async tasks and DB processes.
        """
        async with _lead_accept_lock:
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

            # 3. Lock vendor wallet row
            wallet_stmt = select(VendorWallet).where(VendorWallet.vendor_id == vendor_id).with_for_update()
            wallet_result = await db.execute(wallet_stmt)
            wallet = wallet_result.scalar_one_or_none()

            if not wallet:
                raise NotFoundError("Vendor wallet not found")

            lead_fee = lead.lead_fee or Decimal("250.00")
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

            # Increment vendor workload
            vendor_stmt = select(Vendor).where(Vendor.id == vendor_id)
            v_res = await db.execute(vendor_stmt)
            v_obj = v_res.scalar_one_or_none()
            if v_obj:
                v_obj.current_load = (v_obj.current_load or 0) + 1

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

        lead = Lead(
            booking_id=booking.id,
            booking_number=booking.booking_number,
            category_summary=f"Pickup of {len(booking.items)} item(s)",
            area_name=booking.pickup_address_json.get("city", "Mumbai"),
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

from decimal import Decimal
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.qc_retention import RetentionCase
from app.models.booking import Booking, BookingStatusHistory


class RetentionEngine:
    @staticmethod
    async def create_retention_case_on_rejection(
        db: AsyncSession,
        booking: Booking,
        original_estimate: Decimal,
        qc_price: Decimal
    ) -> RetentionCase:
        """
        Automated creation of retention case when customer rejects QC price offer.
        """
        now = datetime.now(timezone.utc)
        sla_expires_at = now + timedelta(hours=2)

        # Check existing
        stmt = select(RetentionCase).where(RetentionCase.booking_id == booking.id)
        res = await db.execute(stmt)
        existing = res.scalar_one_or_none()

        if existing:
            return existing

        rc = RetentionCase(
            booking_id=booking.id,
            booking_number=booking.booking_number,
            customer_name=booking.customer_name,
            customer_phone=booking.customer_phone,
            vendor_name=booking.assigned_vendor_name or "Assigned Vendor",
            original_estimate=original_estimate,
            qc_price=qc_price,
            latest_revised_offer=qc_price,
            status="OPEN_NEW",
            sla_expires_at=sla_expires_at,
            notes_json=[{
                "author": "System Engine",
                "text": f"Customer rejected offer of ₹{qc_price:.2f} (Original estimate: ₹{original_estimate:.2f})",
                "timestamp": now.isoformat()
            }],
            revisions_json=[{
                "proposed_by": "QC Vendor",
                "offer_amount": float(qc_price),
                "reason": "Initial QC inspection valuation",
                "timestamp": now.isoformat()
            }]
        )
        db.add(rc)

        booking.status = "RETENTION"
        history = BookingStatusHistory(
            booking_id=booking.id,
            from_status="CUSTOMER_REJECTED",
            to_status="RETENTION",
            changed_by=booking.customer_name,
            changed_by_role="CUSTOMER",
            reason="Customer price offer rejection triggered retention case"
        )
        db.add(history)
        await db.flush()
        return rc

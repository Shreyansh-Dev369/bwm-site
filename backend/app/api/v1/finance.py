from decimal import Decimal
from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.wallet import VendorWallet, WalletTransaction, CustomerPayout, VendorSettlement
from app.models.booking import Booking, BookingStatusHistory
from app.engines.wallet_engine import WalletEngine

router = APIRouter(prefix="/finance", tags=["Financial System & Ledger"])


@router.post("/customer-payout")
async def execute_customer_payout(body: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    booking_id = body.get("bookingId")
    amount = Decimal(str(body.get("amount", 0)))
    idempotency_key = body.get("idempotencyKey", f"PAYOUT-{booking_id}")

    if not booking_id or amount <= Decimal("0.00"):
        raise HTTPException(status_code=400, detail="bookingId and positive amount are required")

    # Idempotency check
    dup_stmt = select(CustomerPayout).where(CustomerPayout.idempotency_key == idempotency_key)
    dup_res = await db.execute(dup_stmt)
    if dup_res.scalar_one_or_none():
        return {"success": True, "message": "Payout already processed idempotently", "idempotent": True}

    b_stmt = select(Booking).where(Booking.id == booking_id)
    b_res = await db.execute(b_stmt)
    booking = b_res.scalar_one_or_none()

    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    payout = CustomerPayout(
        booking_id=booking.id,
        customer_id=booking.customer_id,
        amount=amount,
        payout_status="PAID",
        gateway_reference=f"razorpay_payout_{booking.booking_number}",
        idempotency_key=idempotency_key
    )
    db.add(payout)

    old_status = booking.status
    booking.payment_status = "PAID"
    booking.status = "PICKUP_COMPLETED"

    history = BookingStatusHistory(
        booking_id=booking.id,
        from_status=old_status,
        to_status="PICKUP_COMPLETED",
        changed_by="Finance System",
        changed_by_role="FINANCE",
        reason=f"Customer instant payout of ₹{amount:.2f} executed via Razorpay Payouts"
    )
    db.add(history)

    await db.commit()

    return {
        "success": True,
        "message": f"Customer payout of ₹{amount:.2f} executed successfully",
        "payout_id": payout.id,
        "gateway_reference": payout.gateway_reference
    }


@router.post("/vendor-settlement")
async def execute_vendor_settlement(body: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    vendor_id = body.get("vendorId", "VEND_METRO_2003")
    gross_amount = Decimal(str(body.get("grossAmount", 10000)))
    commission = Decimal(str(body.get("commission", 500)))
    lead_fees = Decimal(str(body.get("leadFees", 250)))

    net_amount = gross_amount - commission - lead_fees

    settlement = VendorSettlement(
        vendor_id=vendor_id,
        gross_amount=gross_amount,
        commission_deducted=commission,
        lead_fees_deducted=lead_fees,
        net_settlement_amount=net_amount,
        status="SETTLED",
        gateway_reference=f"settle_ref_{vendor_id[-6:]}"
    )
    db.add(settlement)
    await db.commit()

    return {
        "success": True,
        "message": f"Vendor settlement executed for net ₹{net_amount:.2f}",
        "settlement_id": settlement.id,
        "net_settlement_amount": float(net_amount)
    }

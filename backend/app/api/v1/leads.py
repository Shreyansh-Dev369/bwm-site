from typing import Dict, Any
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.services.realtime import ws_manager
from app.models.b2c_dispatch import BookingDispatchMeta
from app.models.lead import Lead, LeadRecipient
from app.models.wallet import VendorWallet, WalletTransaction
from app.engines.lead_distribution_engine import LeadDistributionEngine
from app.engines.wallet_engine import WalletEngine

router = APIRouter(prefix="/leads", tags=["Vendor Leads & Wallet"])


@router.get("")
async def get_leads(db: AsyncSession = Depends(get_db)):
    stmt = select(Lead)
    res = await db.execute(stmt)
    leads = res.scalars().all()

    result = []
    for l in leads:
        rec_stmt = select(LeadRecipient).where(LeadRecipient.lead_id == l.id)
        rec_res = await db.execute(rec_stmt)
        recipients = rec_res.scalars().all()

        result.append({
            "id": l.id,
            "booking_id": l.booking_id,
            "booking_number": l.booking_number,
            "category_summary": l.category_summary,
            "area_name": l.area_name,
            "pincode": l.pincode,
            "approx_distance_km": l.approx_distance_km,
            "scheduled_date": l.scheduled_date,
            "scheduled_slot": l.scheduled_slot,
            "estimated_value": float(l.estimated_value),
            "lead_fee": float(l.lead_fee),
            "expires_at": l.expires_at.isoformat(),
            "status": l.status,
            "accepted_vendor_id": l.accepted_vendor_id,
            "created_at": l.created_at.isoformat(),
            "recipients": [
                {
                    "vendor_id": r.vendor_id,
                    "vendor_name": r.vendor_name,
                    "notified_at": r.notified_at.isoformat(),
                    "status": r.status
                }
                for r in recipients
            ]
        })

    return {"success": True, "count": len(result), "leads": result}


@router.post("")
async def handle_lead_action(body: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    action = body.get("action")

    if action == "ACCEPT_LEAD":
        lead_id = body["leadId"]
        vendor_id = body.get("vendorId", "VEND_METRO_2003")
        vendor_name = body.get("vendorName", "Metro Scrap Pickups")

        booking = await LeadDistributionEngine.accept_lead_atomic(db, lead_id, vendor_id, vendor_name)
        await db.commit()
        return {
            "success": True,
            "message": f"Lead accepted successfully by {vendor_name}!",
            "booking": {"id": booking.id, "booking_number": booking.booking_number, "status": booking.status}
        }

    if action == "RECHARGE_WALLET":
        vendor_id = body.get("vendorId", "VEND_METRO_2003")
        amount = Decimal(str(body.get("amount", 0)))
        if amount <= Decimal("0.00"):
            raise HTTPException(status_code=400, detail="Recharge amount must be greater than zero")
        payment_ref = body.get("paymentRef", "PAY_DEMO_UPI")
        idempotency_key = body.get("idempotencyKey")

        wallet = await WalletEngine.recharge_wallet(db, vendor_id, amount, payment_ref, idempotency_key=idempotency_key)
        await db.commit()
        return {
            "success": True,
            "message": f"Wallet recharged by ₹{amount:.2f}",
            "wallet": {
                "vendor_id": wallet.vendor_id,
                "available_balance": float(wallet.available_balance),
                "blocked_balance": float(wallet.blocked_balance)
            }
        }

    if action == "GET_WALLET":
        vendor_id = body.get("vendorId", "VEND_METRO_2003")
        stmt = select(VendorWallet).where(VendorWallet.vendor_id == vendor_id)
        res = await db.execute(stmt)
        wallet = res.scalar_one_or_none()

        if not wallet:
            wallet = VendorWallet(
                vendor_id=vendor_id,
                available_balance=Decimal("0.00"),
                blocked_balance=Decimal("0.00"),
                pending_commission=Decimal("0.00"),
                total_earned=Decimal("0.00")
            )
            db.add(wallet)
            await db.commit()

        # Load recent transactions
        tx_stmt = select(WalletTransaction).where(WalletTransaction.vendor_id == vendor_id).order_by(WalletTransaction.created_at.desc()).limit(20)
        tx_res = await db.execute(tx_stmt)
        txs = tx_res.scalars().all()

        return {
            "success": True,
            "wallet": {
                "vendor_id": wallet.vendor_id,
                "available_balance": float(wallet.available_balance),
                "blocked_balance": float(wallet.blocked_balance),
                "pending_commission": float(wallet.pending_commission),
                "total_earned": float(wallet.total_earned),
                "transactions": [
                    {
                        "id": t.id,
                        "type": t.transaction_type,
                        "amount": float(t.amount),
                        "balance_after": float(t.balance_after),
                        "reference_id": t.reference_id,
                        "description": t.description,
                        "created_at": t.created_at.isoformat()
                    }
                    for t in txs
                ],
                "holds": []
            }
        }

    if action == "REJECT_LEAD":
        lead_id = body.get("leadId") or body.get("lead_id")
        vendor_id = body.get("vendorId") or body.get("vendor_id")
        reason = body.get("reason", "Vendor declined")
        res = await LeadDistributionEngine.reject_lead_atomic(db=db, lead_id=lead_id, vendor_id=vendor_id, reason=reason)
        await db.commit()
        return res

    raise HTTPException(status_code=400, detail="Invalid vendor lead action")

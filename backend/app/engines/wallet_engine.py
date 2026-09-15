from decimal import Decimal
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.wallet import VendorWallet, WalletTransaction, WalletHold
from app.core.exceptions import InsufficientWalletBalanceError, NotFoundError


class WalletEngine:
    @staticmethod
    async def recharge_wallet(
        db: AsyncSession,
        vendor_id: str,
        amount: Decimal,
        payment_reference: str,
        idempotency_key: Optional[str] = None
    ) -> VendorWallet:
        """
        Recharge vendor wallet (Working Capital, NOT revenue).
        """
        if idempotency_key:
            dup_stmt = select(WalletTransaction).where(WalletTransaction.idempotency_key == idempotency_key)
            dup_res = await db.execute(dup_stmt)
            if dup_res.scalar_one_or_none():
                # Already processed idempotently
                wallet_res = await db.execute(select(VendorWallet).where(VendorWallet.vendor_id == vendor_id))
                return wallet_res.scalar_one()

        wallet_stmt = select(VendorWallet).where(VendorWallet.vendor_id == vendor_id).with_for_update()
        w_res = await db.execute(wallet_stmt)
        wallet = w_res.scalar_one_or_none()

        if not wallet:
            raise NotFoundError(f"Wallet for vendor {vendor_id} not found")

        wallet.available_balance += amount

        tx = WalletTransaction(
            wallet_id=wallet.id,
            vendor_id=vendor_id,
            transaction_type="RECHARGE",
            amount=amount,
            balance_after=wallet.available_balance,
            hold_balance_after=wallet.blocked_balance,
            reference_id=payment_reference,
            description=f"Wallet recharged by ₹{amount:.2f} via payment ref {payment_reference}",
            idempotency_key=idempotency_key
        )
        db.add(tx)
        await db.flush()
        return wallet

    @staticmethod
    async def convert_hold_to_charge(
        db: AsyncSession,
        vendor_id: str,
        booking_id: str,
        commission_amount: Optional[Decimal] = None
    ) -> WalletTransaction:
        """
        Converts active lead hold to lead charge upon milestone completion (QC_COMPLETED).
        Also charges commission if applicable.
        """
        hold_stmt = select(WalletHold).where(
            WalletHold.vendor_id == vendor_id,
            WalletHold.booking_id == booking_id,
            WalletHold.status == "ACTIVE"
        ).with_for_update()
        h_res = await db.execute(hold_stmt)
        hold = h_res.scalar_one_or_none()

        wallet_stmt = select(VendorWallet).where(VendorWallet.vendor_id == vendor_id).with_for_update()
        w_res = await db.execute(wallet_stmt)
        wallet = w_res.scalar_one()

        if hold:
            hold.status = "CONVERTED"
            wallet.blocked_balance = max(Decimal("0.00"), wallet.blocked_balance - hold.amount)

            tx = WalletTransaction(
                wallet_id=wallet.id,
                vendor_id=vendor_id,
                transaction_type="LEAD_CHARGE",
                amount=hold.amount,
                balance_after=wallet.available_balance,
                hold_balance_after=wallet.blocked_balance,
                reference_id=booking_id,
                description=f"Lead fee hold converted to charge for booking {booking_id}"
            )
            db.add(tx)

        if commission_amount and commission_amount > Decimal("0.00"):
            wallet.pending_commission += commission_amount
            comm_tx = WalletTransaction(
                wallet_id=wallet.id,
                vendor_id=vendor_id,
                transaction_type="COMMISSION",
                amount=commission_amount,
                balance_after=wallet.available_balance,
                hold_balance_after=wallet.blocked_balance,
                reference_id=booking_id,
                description=f"Commission recorded ₹{commission_amount:.2f} for booking {booking_id}"
            )
            db.add(comm_tx)

        await db.flush()
        return wallet

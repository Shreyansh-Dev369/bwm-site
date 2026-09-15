import pytest
from decimal import Decimal
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from app.core.database import Base
from app.models.user import User
from app.models.vendor import Vendor
from app.models.wallet import VendorWallet
from app.engines.wallet_engine import WalletEngine


@pytest.mark.asyncio
async def test_wallet_recharge_and_hold_conversion():
    test_engine = create_async_engine("sqlite+aiosqlite:///:memory:", echo=False)
    async_session = async_sessionmaker(bind=test_engine, expire_on_commit=False)

    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as session:
        v_user = User(id="VU-100", public_id="V-100", mobile="+919800011111", name="Test Wallet Vendor", user_type="VENDOR")
        session.add(v_user)
        vendor = Vendor(id="VENDOR-100", user_id=v_user.id, vendor_type="B2C", legal_name="Test Wallet LLP", display_name="Test Wallet")
        session.add(vendor)
        wallet = VendorWallet(vendor_id=vendor.id, available_balance=Decimal("1000.00"), blocked_balance=Decimal("0.00"))
        session.add(wallet)
        await session.commit()

    # 1. Recharge test
    async with async_session() as session:
        w_updated = await WalletEngine.recharge_wallet(session, "VENDOR-100", Decimal("5000.00"), "PAY_REF_TEST_01")
        await session.commit()
        assert w_updated.available_balance == Decimal("6000.00")

    # 2. Hold conversion test
    async with async_session() as session:
        w_converted = await WalletEngine.convert_hold_to_charge(session, "VENDOR-100", "BK-TEST-100", Decimal("150.00"))
        await session.commit()
        assert w_converted.pending_commission == Decimal("150.00")

    await test_engine.dispose()

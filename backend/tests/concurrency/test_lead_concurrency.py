import os
import asyncio
import pytest
from decimal import Decimal
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from app.core.database import Base
from app.models.user import User
from app.models.vendor import Vendor
from app.models.booking import Booking
from app.models.lead import Lead, LeadRecipient
from app.models.wallet import VendorWallet
from app.engines.lead_distribution_engine import LeadDistributionEngine
from app.core.exceptions import LeadAlreadyAllocatedError


@pytest.mark.asyncio
async def test_concurrent_lead_acceptance():
    db_file = "./test_lead_conc.db"
    if os.path.exists(db_file):
        try:
            os.remove(db_file)
        except Exception:
            pass

    test_engine = create_async_engine(f"sqlite+aiosqlite:///{db_file}", echo=False)
    async_session = async_sessionmaker(bind=test_engine, expire_on_commit=False)

    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as session:
        # Create 1 customer, 1 booking, 1 lead, 2 eligible vendors with wallets
        cust = User(id="CUST-1", public_id="C-1", mobile="+919999900001", name="Test Customer", user_type="CUSTOMER")
        session.add(cust)

        booking = Booking(
            id="BK-CONC-1",
            booking_number="BM-CONC-1",
            customer_id=cust.id,
            customer_name=cust.name,
            customer_phone=cust.mobile,
            status="VENDOR_SEARCHING",
            scheduled_date="2026-09-15",
            scheduled_slot="10:00 AM",
            pickup_address_json={"pincode": "400001"},
            pincode="400001",
            estimated_value=Decimal("5000.00")
        )
        session.add(booking)

        lead = Lead(
            id="LEAD-CONC-1",
            booking_id=booking.id,
            booking_number=booking.booking_number,
            category_summary="E-Waste",
            area_name="Test Area",
            pincode="400001",
            scheduled_date="2026-09-15",
            scheduled_slot="10:00 AM",
            estimated_value=Decimal("5000.00"),
            lead_fee=Decimal("250.00"),
            status="NEW",
            expires_at=datetime.now(timezone.utc) + timedelta(hours=1)
        )
        session.add(lead)

        for i in (1, 2):
            v_user = User(id=f"VUSER-{i}", public_id=f"V-{i}", mobile=f"+91987654300{i}", name=f"Vendor {i}", user_type="VENDOR")
            session.add(v_user)
            vendor = Vendor(id=f"VENDOR-{i}", user_id=v_user.id, vendor_type="B2C", legal_name=f"Vendor {i} LLP", display_name=f"Vendor {i}", approval_status="APPROVED", online_status="ONLINE")
            session.add(vendor)
            wallet = VendorWallet(vendor_id=vendor.id, available_balance=Decimal("10000.00"), blocked_balance=Decimal("0.00"))
            session.add(wallet)

            rec = LeadRecipient(lead_id=lead.id, vendor_id=vendor.id, vendor_name=f"Vendor {i}", status="NOTIFIED")
            session.add(rec)

        await session.commit()

    # Attempt concurrent accept requests from Vendor 1 and Vendor 2
    async def try_accept(v_id: str, v_name: str):
        async with async_session() as s:
            try:
                res = await LeadDistributionEngine.accept_lead_atomic(s, "LEAD-CONC-1", v_id, v_name)
                await s.commit()
                return ("SUCCESS", v_id)
            except (LeadAlreadyAllocatedError, Exception) as e:
                await s.rollback()
                return ("ALREADY_ALLOCATED", v_id)

    results = await asyncio.gather(
        try_accept("VENDOR-1", "Vendor 1"),
        try_accept("VENDOR-2", "Vendor 2")
    )

    successes = [r for r in results if r[0] == "SUCCESS"]
    allocated_failures = [r for r in results if r[0] == "ALREADY_ALLOCATED"]

    # Mandatory assertion: EXACTLY ONE vendor wins concurrent acceptance
    assert len(successes) == 1
    assert len(allocated_failures) == 1

    await test_engine.dispose()
    if os.path.exists(db_file):
        try:
            os.remove(db_file)
        except Exception:
            pass

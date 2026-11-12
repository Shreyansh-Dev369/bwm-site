import pytest
from decimal import Decimal
from fastapi.testclient import TestClient
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker

from app.main import app
from app.core.database import Base, get_db
from app.core.config import settings
from app.models.user import User, Customer
from app.models.vendor import Vendor
from app.models.wallet import VendorWallet
from app.models.b2c_dispatch import VendorVehicle, DriverProfile, B2CMaterialSpec
from app.scripts.seed_b2c_catalog import B2C_CATALOG_SPECS


@pytest.fixture
async def phase25_client():
    engine = create_async_engine("sqlite+aiosqlite:///:memory:", echo=False)
    session_factory = async_sessionmaker(bind=engine, expire_on_commit=False)

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with session_factory() as db:
        for spec_data in B2C_CATALOG_SPECS:
            db.add(B2CMaterialSpec(**spec_data))
        db.add(User(id="USR_P25_1", public_id="P25-C1", mobile="+919820099901", name="P25 Customer", user_type="CUSTOMER"))
        db.add(Customer(user_id="USR_P25_1", customer_type="INDIVIDUAL"))
        db.add(User(id="UV_P25_1", public_id="P25-V1", mobile="+919820099902", name="P25 Vendor", user_type="VENDOR"))
        db.add(Vendor(
            id="VEND_P25_1", user_id="UV_P25_1", vendor_type="B2C", legal_name="P25 Vendor LLP",
            display_name="P25 Vendor", approval_status="APPROVED", operational_status="ACTIVE",
            online_status="ONLINE", capacity=5, current_load=0, service_radius_km=15.0,
            service_pincodes=["400072"], lat=19.1197, lng=72.9051,
        ))
        db.add(VendorWallet(vendor_id="VEND_P25_1", available_balance=Decimal("1000.00")))
        db.add(DriverProfile(
            id="DRV_P25_1", vendor_id="VEND_P25_1", name="P25 Driver",
            phone="+919820099902", masked_phone="+91***9902",
        ))
        db.add(VendorVehicle(
            id="VEH_P25_1", vendor_id="VEND_P25_1", vehicle_type="MINI_TRUCK", display_name="P25 Mini Truck",
            registration_number="MH-01-P25-1", max_payload_kg=850.0, usable_volume_liters=3200.0,
            supported_categories=["PAPER", "PLASTIC", "METAL", "EWASTE", "APPLIANCES"],
            assigned_driver_id="DRV_P25_1", assigned_driver_name="P25 Driver", driver_available=True, is_active=True,
        ))
        await db.commit()

    async def _override_db():
        async with session_factory() as s:
            yield s

    app.dependency_overrides[get_db] = _override_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        yield client, session_factory

    app.dependency_overrides.clear()
    await engine.dispose()


@pytest.mark.asyncio
async def test_otp_cooldown_sqlite_datetime_and_production_demo_guard(phase25_client):
    client, _ = phase25_client

    r1 = await client.post("/api/v1/auth/otp/request", json={
        "action": "REQUEST_OTP", "mobile": "+919911122233", "role": "CUSTOMER_INDIVIDUAL"
    })
    assert r1.status_code == 200

    # Immediate 2nd request must return 429 cooldown instead of TypeError 500
    r2 = await client.post("/api/v1/auth/otp/request", json={
        "action": "REQUEST_OTP", "mobile": "+919911122233", "role": "CUSTOMER_INDIVIDUAL"
    })
    assert r2.status_code == 429

    # Production env must never allow demo OTP bypass even if EXPLICIT_DEMO_AUTH=True
    orig_env = settings.APP_ENV
    try:
        settings.APP_ENV = "production"
        r_prod = await client.post("/api/v1/auth/otp/verify", json={
            "action": "VERIFY_OTP", "mobile": "+919911199999", "otp": "4819", "role": "ADMIN"
        })
        assert r_prod.status_code == 400
    finally:
        settings.APP_ENV = orig_env


@pytest.mark.asyncio
async def test_wallet_negative_recharge_rejected_and_webhook_signature_required(phase25_client):
    client, _ = phase25_client

    neg = await client.post("/api/v1/leads", json={
        "action": "RECHARGE_WALLET", "vendorId": "VEND_P25_1", "amount": -500
    })
    assert neg.status_code == 400

    ord_res = await client.post("/api/v1/payments/razorpay/create-order", json={
        "amount": 500, "vendor_id": "VEND_P25_1"
    })
    assert ord_res.status_code == 200
    order_id = ord_res.json()["order"]["order_id"]

    orig_secret = settings.RAZORPAY_WEBHOOK_SECRET
    try:
        settings.RAZORPAY_WEBHOOK_SECRET = "test_webhook_secret_123"
        missing_sig = await client.post("/api/v1/payments/razorpay/webhook", json={
            "event": "payment.captured",
            "payload": {"payment": {"entity": {"order_id": order_id, "id": "pay_1", "amount": 50000}}}
        })
        assert missing_sig.status_code == 400
    finally:
        settings.RAZORPAY_WEBHOOK_SECRET = orig_secret


@pytest.mark.asyncio
async def test_communication_contract_and_duplicate_payout_idempotency(phase25_client):
    client, _ = phase25_client

    b_res = await client.post("/api/v1/bookings", json={
        "customer_id": "USR_P25_1",
        "customer_name": "P25 Customer",
        "customer_phone": "+919820099901",
        "pickup_address": {
            "label": "Home", "line1": "Flat 101", "city": "Mumbai", "state": "MH",
            "pincode": "400072", "lat": 19.1197, "lng": 72.9051,
            "contact_name": "P25 Customer", "contact_phone": "+919820099901",
        },
        "scheduled_date": "2026-11-12",
        "scheduled_slot": "Instant Pickup",
        "items": [{
            "category_id": "EWASTE", "category_name": "E-Waste",
            "product_name": "Laptop", "variant_name": "unit",
            "material_code": "EW.COMP.LAPTOP", "declared_quantity": 1,
            "estimated_unit_price": 400.0, "estimated_total_price": 400.0,
        }],
    })
    assert b_res.status_code == 200
    booking_id = b_res.json()["booking"]["id"]
    lead_id = b_res.json()["dispatch"]["lead_id"]
    otp = b_res.json()["booking"]["arrival_otp"]

    # Chat & masked call contract checks
    m_post = await client.post("/api/v1/communication/messages", json={
        "booking_id": booking_id, "sender_id": "USR_P25_1", "sender_name": "P25 Customer",
        "sender_role": "CUSTOMER", "text": "Meet at gate 2"
    })
    assert m_post.status_code == 200
    assert m_post.json()["blocked"] is False

    m_get = await client.get(f"/api/v1/communication/messages/{booking_id}")
    assert m_get.status_code == 200
    msg0 = m_get.json()["messages"][0]
    assert msg0["sanitized_text"] == "Meet at gate 2"
    assert msg0["blocked"] is False

    c_post = await client.post("/api/v1/communication/call-masked", json={
        "booking_id": booking_id, "initiator_id": "USR_P25_1", "initiator_role": "CUSTOMER"
    })
    assert c_post.status_code == 200
    assert "notice" in c_post.json() and c_post.json()["notice"]

    # Complete pickup and verify duplicate handover & duplicate payout are handled safely
    await client.post(f"/api/v1/vendor/b2c/requests/{lead_id}/accept", json={"vendor_id": "VEND_P25_1"})
    await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/start-journey", json={"vendor_id": "VEND_P25_1"})
    await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/mark-arrived", json={"vendor_id": "VEND_P25_1"})
    await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/verify-otp-and-start", json={"otp": otp, "vendor_id": "VEND_P25_1"})
    await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/submit-inspection", json={
        "vendor_id": "VEND_P25_1", "verified_weight_kg": 2.2, "final_offer_amount": 450.0
    })
    await client.post(f"/api/v1/bookings/{booking_id}/customer-decision", json={"decision": "ACCEPT"})

    h1 = await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/confirm-handover", json={"vendor_id": "VEND_P25_1"})
    assert h1.status_code == 200
    h2 = await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/confirm-handover", json={"vendor_id": "VEND_P25_1"})
    assert h2.status_code == 200
    assert h2.json().get("idempotent") is True

    dup_payout = await client.post("/api/v1/finance/customer-payout", json={
        "bookingId": booking_id, "amount": 450, "idempotencyKey": "DIFFERENT-KEY"
    })
    assert dup_payout.status_code == 409


def test_websocket_ping_and_subscribe():
    with TestClient(app) as tc:
        with tc.websocket_connect("/ws?role=CUSTOMER&entity_id=USR_P25_1") as ws:
            ws.send_json({"action": "PING"})
            assert ws.receive_json() == {"event": "PONG"}
            ws.send_json({"action": "SUBSCRIBE", "role": "CUSTOMER", "entity_id": "USR_P25_1", "booking_id": "BK_1"})
            ack = ws.receive_json()
            assert ack["event"] == "SUBSCRIBED"

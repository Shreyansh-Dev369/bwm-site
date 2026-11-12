import asyncio
import pytest
from decimal import Decimal
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from app.main import app
from app.core.database import Base, get_db
from app.models.user import User, Customer
from app.models.vendor import Vendor
from app.models.wallet import VendorWallet
from app.models.b2c_dispatch import VendorVehicle, DriverProfile, B2CMaterialSpec
from app.scripts.seed_b2c_catalog import B2C_CATALOG_SPECS
from app.engines.matching_engine import MatchingEngine
from app.engines.pickup_estimation_engine import PickupEstimationEngine


@pytest.fixture
async def isolated_client():
    engine = create_async_engine("sqlite+aiosqlite:///:memory:", echo=False)
    session_factory = async_sessionmaker(bind=engine, expire_on_commit=False)

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Seed isolated DB with B2C catalog specs, 1 customer, and 3 diverse B2C vendors + 1 paused B2B vendor
    async with session_factory() as db:
        for spec_data in B2C_CATALOG_SPECS:
            db.add(B2CMaterialSpec(**spec_data))

        db.add(User(
            id="USR_CUST_1", public_id="C-1", mobile="+919820012345",
            name="Neha Kapoor", user_type="CUSTOMER", email="neha@bwm.local"
        ))
        db.add(Customer(user_id="USR_CUST_1", customer_type="INDIVIDUAL"))

        # Vendor A: Nearby Motorcycle only (35kg max, no large appliances)
        db.add(User(id="UV_A", public_id="VA", mobile="+919800000001", name="Rohan", user_type="VENDOR"))
        db.add(Vendor(
            id="V_MOTO_NEAR", user_id="UV_A", vendor_type="B2C", legal_name="Rohan Moto LLP",
            display_name="QuickMoto Scrap", approval_status="APPROVED", operational_status="ACTIVE",
            online_status="ONLINE", capacity=3, current_load=0, service_radius_km=8.0,
            service_pincodes=["400072"], lat=19.1200, lng=72.9050, trust_score=95.0, performance_score=95.0
        ))
        db.add(VendorWallet(vendor_id="V_MOTO_NEAR", available_balance=Decimal("2000.00")))
        db.add(DriverProfile(
            id="DRV_A", vendor_id="V_MOTO_NEAR", name="Rohan Rider",
            phone="+919800000001", masked_phone="+91 *** **0001", availability_status="AVAILABLE"
        ))
        db.add(VendorVehicle(
            id="VEH_MOTO_A", vendor_id="V_MOTO_NEAR", vehicle_type="MOTORCYCLE_CARRIER",
            display_name="Activa Carrier", registration_number="MH-02-AB-1001",
            max_payload_kg=35.0, usable_volume_liters=90.0,
            cargo_length_cm=60.0, cargo_width_cm=45.0, cargo_height_cm=45.0,
            supported_categories=["PAPER", "PLASTIC", "METAL", "EWASTE", "APPLIANCES"],
            operational_restrictions={"max_single_item_kg": 18.0, "no_large_appliances": True},
            assigned_driver_id="DRV_A", assigned_driver_name="Rohan Rider", driver_available=True, is_active=True
        ))

        # Vendor B: Nearby Mini-Truck (850kg, fridge/AC capable, all categories)
        db.add(User(id="UV_B", public_id="VB", mobile="+919800000002", name="Metro Heavy", user_type="VENDOR"))
        db.add(Vendor(
            id="V_TRUCK_NEAR", user_id="UV_B", vendor_type="B2C", legal_name="Metro Heavy LLP",
            display_name="Metro Heavy B2C", approval_status="APPROVED", operational_status="ACTIVE",
            online_status="ONLINE", capacity=4, current_load=0, service_radius_km=15.0,
            service_pincodes=["400072", "400076"], lat=19.1150, lng=72.9090, trust_score=96.0, performance_score=94.0
        ))
        db.add(VendorWallet(vendor_id="V_TRUCK_NEAR", available_balance=Decimal("4000.00")))
        db.add(DriverProfile(
            id="DRV_B", vendor_id="V_TRUCK_NEAR", name="Suresh Driver",
            phone="+919800000002", masked_phone="+91 *** **0002", availability_status="AVAILABLE"
        ))
        db.add(VendorVehicle(
            id="VEH_TRUCK_B", vendor_id="V_TRUCK_NEAR", vehicle_type="MINI_TRUCK",
            display_name="Tata Ace Gold", registration_number="MH-03-CD-2002",
            max_payload_kg=850.0, usable_volume_liters=3200.0,
            cargo_length_cm=220.0, cargo_width_cm=150.0, cargo_height_cm=145.0,
            supported_categories=["PAPER", "PLASTIC", "METAL", "EWASTE", "APPLIANCES", "COOLING", "BATTERY"],
            operational_restrictions={"battery_certified": True},
            assigned_driver_id="DRV_B", assigned_driver_name="Suresh Driver", driver_available=True, is_active=True
        ))

        # Vendor C: Paused B2B vendor right next door — MUST NEVER match B2C pickups
        db.add(User(id="UV_B2B", public_id="VC", mobile="+919800000003", name="Apex B2B", user_type="VENDOR"))
        db.add(Vendor(
            id="V_B2B_ONLY", user_id="UV_B2B", vendor_type="B2B", legal_name="Apex B2B Corp",
            display_name="Apex B2B", approval_status="APPROVED", operational_status="ACTIVE",
            online_status="ONLINE", capacity=10, current_load=0, service_radius_km=30.0,
            service_pincodes=["400072"], lat=19.1197, lng=72.9051, trust_score=99.0, performance_score=99.0
        ))

        await db.commit()

    async def _override_get_db():
        async with session_factory() as session:
            yield session

    app.dependency_overrides[get_db] = _override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        yield client, session_factory

    app.dependency_overrides.clear()
    await engine.dispose()


@pytest.mark.asyncio
async def test_multi_item_vision_and_estimation_guardrails(isolated_client):
    client, _ = isolated_client

    # Multi-item batch prompt check
    ai_res = await client.post("/api/v1/ai/intelligence", json={
        "image_urls": ["img1_bottles_fan.jpg", "img2_monitor_cardboard.jpg"],
        "query": "8 plastic bottles, 1 old ceiling fan, 2 metal containers, 1 cardboard bundle, 1 computer monitor",
        "pincode": "400072",
    })
    assert ai_res.status_code == 200
    ai_data = ai_res.json()
    assert ai_data["vision_ai_analysis"]["images_processed_count"] == 2
    assert len(ai_data["vision_ai_analysis"]["identified_items"]) >= 4
    assert ai_data["vision_ai_analysis"]["can_authorize_payout"] is False
    assert ai_data["guardrails"]["visual_determines_exact_weight"] is False

    # Catalogue B2C listing check
    cat_res = await client.get("/api/v1/catalogue/b2c-items")
    assert cat_res.status_code == 200
    cat_data = cat_res.json()
    assert len(cat_data["items"]) >= 15
    assert len(cat_data["restricted_items"]) >= 2


@pytest.mark.asyncio
async def test_capacity_aware_vehicle_matching_and_b2b_exclusion(isolated_client):
    client, session_factory = isolated_client

    # 1. Refrigerator estimate -> must require MINI_TRUCK and exclude Motorcycle + B2B vendor
    async with session_factory() as db:
        fridge_est = await PickupEstimationEngine.estimate_pickup(
            db, [{"material_code": "COOL.REF.SINGLE_DOOR", "quantity": 1, "condition": "GOOD"}], "400072"
        )
        assert fridge_est["recommended_vehicle_type"] == "MINI_TRUCK"
        matched = await MatchingEngine.find_capacity_matched_b2c_vendors(
            db, booking_lat=19.1197, booking_lng=72.9051, booking_pincode="400072", pickup_estimate=fridge_est
        )
        matched_ids = [m["id"] for m in matched]
        assert "V_TRUCK_NEAR" in matched_ids
        assert "V_MOTO_NEAR" not in matched_ids
        assert "V_B2B_ONLY" not in matched_ids

        # 2. Small electronics (1 laptop) -> Motorcycle eligible & fast
        laptop_est = await PickupEstimationEngine.estimate_pickup(
            db, [{"material_code": "EW.COMP.LAPTOP", "quantity": 1, "condition": "GOOD"}], "400072"
        )
        matched_small = await MatchingEngine.find_capacity_matched_b2c_vendors(
            db, booking_lat=19.1197, booking_lng=72.9051, booking_pincode="400072", pickup_estimate=laptop_est
        )
        small_ids = [m["id"] for m in matched_small]
        assert "V_MOTO_NEAR" in small_ids
        assert "V_B2B_ONLY" not in small_ids


@pytest.mark.asyncio
async def test_full_b2c_rapido_pickup_lifecycle_dispatch_reject_otp_settlement(isolated_client):
    client, _ = isolated_client

    # Restricted hazardous chemical must be blocked from normal pickup creation
    haz_res = await client.post("/api/v1/bookings", json={
        "customer_id": "USR_CUST_1",
        "customer_name": "Neha Kapoor",
        "customer_phone": "+919820012345",
        "pickup_address": {
            "label": "Home", "line1": "Flat 7B", "city": "Mumbai", "state": "MH",
            "pincode": "400072", "lat": 19.1197, "lng": 72.9051,
            "contact_name": "Neha", "contact_phone": "+919820012345"
        },
        "scheduled_date": "2026-11-12",
        "scheduled_slot": "Instant Pickup",
        "items": [{
            "category_id": "RESTRICTED", "category_name": "Restricted",
            "product_name": "Chemical Acid", "variant_name": "Standard",
            "material_code": "HAZ.CHEM.ACID_SOLVENT", "declared_quantity": 1
        }],
    })
    assert haz_res.status_code == 400

    # Create valid heavy appliance pickup (Washing machine -> goes ONLY to V_TRUCK_NEAR)
    b_res = await client.post("/api/v1/bookings", json={
        "customer_id": "USR_CUST_1",
        "customer_name": "Neha Kapoor",
        "customer_phone": "+919820012345",
        "pickup_address": {
            "label": "Home", "line1": "Flat 7B, Lake View", "city": "Mumbai", "state": "MH",
            "pincode": "400072", "lat": 19.1197, "lng": 72.9051,
            "contact_name": "Neha", "contact_phone": "+919820012345"
        },
        "scheduled_date": "2026-11-12",
        "scheduled_slot": "Instant Pickup",
        "items": [{
            "category_id": "APPLIANCES", "category_name": "Home Appliances",
            "product_name": "Washing Machine", "variant_name": "Front Load",
            "material_code": "APPL.WASH.AUTO", "declared_quantity": 1,
            "estimated_unit_price": 1100.0, "estimated_total_price": 1100.0
        }],
    })
    assert b_res.status_code == 200
    b_data = b_res.json()
    booking_id = b_data["booking"]["id"]
    arrival_otp = b_data["booking"]["arrival_otp"]
    assert len(arrival_otp) == 4
    assert b_data["dispatch"]["notified_vendor_ids"] == ["V_TRUCK_NEAR"]
    lead_id = b_data["dispatch"]["lead_id"]

    # Vendor sees incoming request WITHOUT leaked customer PII or street line1
    ws_truck = await client.get("/api/v1/vendor/b2c/V_TRUCK_NEAR/workspace")
    assert ws_truck.status_code == 200
    reqs = ws_truck.json()["incoming_requests"]
    assert len(reqs) == 1
    assert "9820012345" not in str(reqs[0])
    assert "Flat 7B" not in str(reqs[0])
    assert reqs[0].get("customer_phone") in (None, "[PROTECTED]")

    # Race-safe accept (call concurrently twice -> 1 succeeds, 1 conflicts)
    acc1, acc2 = await asyncio.gather(
        client.post(f"/api/v1/vendor/b2c/requests/{lead_id}/accept", json={"vendor_id": "V_TRUCK_NEAR"}),
        client.post(f"/api/v1/vendor/b2c/requests/{lead_id}/accept", json={"vendor_id": "V_MOTO_NEAR"}),
    )
    statuses = sorted([acc1.status_code, acc2.status_code])
    assert statuses == [200, 409]

    # Journey start + opt-in live coordinate update
    sj = await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/start-journey", json={"vendor_id": "V_TRUCK_NEAR"})
    assert sj.status_code == 200 and sj.json()["status"] == "VENDOR_EN_ROUTE"

    loc = await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/driver-location", json={
        "sharing_enabled": True, "lat": 19.1182, "lng": 72.9061
    })
    assert loc.status_code == 200

    # Mark arrived & check wrong OTP fails, true OTP succeeds
    arr = await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/mark-arrived", json={})
    assert arr.status_code == 200

    bad_otp = await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/verify-otp-and-start", json={"otp": "0000"})
    assert bad_otp.status_code == 400

    good_otp = await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/verify-otp-and-start", json={"otp": arrival_otp})
    assert good_otp.status_code == 200 and good_otp.json()["status"] == "QC_STARTED"

    # Inspection & final offer submitted (customer confirmation still required)
    insp = await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/submit-inspection", json={
        "verified_weight_kg": 44.5,
        "final_offer_amount": 1250.0,
        "notes": "Motor intact, weighed on scale",
    })
    assert insp.status_code == 200 and insp.json()["status"] == "PRICE_SUBMITTED"

    # Handover blocked until customer explicitly approves
    early_handover = await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/confirm-handover", json={})
    assert early_handover.status_code == 400

    # Customer accepts final offer
    cdec = await client.post(f"/api/v1/bookings/{booking_id}/customer-decision", json={"decision": "ACCEPT"})
    assert cdec.status_code == 200 and cdec.json()["status"] == "CUSTOMER_ACCEPTED"

    # Vendor confirms handover & settlement finishes + releases capacity
    hand = await client.post(f"/api/v1/vendor/b2c/bookings/{booking_id}/confirm-handover", json={"payout_mode": "UPI_INSTANT"})
    assert hand.status_code == 200 and hand.json()["status"] == "COMPLETED"
    assert hand.json()["settled_amount"] == 1250.0

    # Verify Customer finance settlement history
    fin = await client.get("/api/v1/finance/customer/USR_CUST_1")
    assert fin.status_code == 200
    assert fin.json()["total_settled_inr"] == 1250.0
    assert fin.json()["completed_pickups_count"] == 1

    # Verify Vendor load released back to 0
    ws_after = await client.get("/api/v1/vendor/b2c/V_TRUCK_NEAR/workspace")
    assert ws_after.json()["vendor"]["current_load"] == 0
    assert ws_after.json()["vehicles"][0]["current_load_kg"] == 0.0

    # Verify progressive dispatch rejection -> NO_VENDOR_AVAILABLE when sole eligible vendor rejects
    b_rej = await client.post("/api/v1/bookings", json={
        "customer_id": "USR_CUST_1",
        "customer_name": "Neha Kapoor",
        "customer_phone": "+919820012345",
        "pickup_address": {
            "label": "Home", "line1": "Flat 7B", "city": "Mumbai", "state": "MH",
            "pincode": "400072", "lat": 19.1197, "lng": 72.9051,
            "contact_name": "Neha", "contact_phone": "+919820012345"
        },
        "scheduled_date": "2026-11-12",
        "scheduled_slot": "Instant Pickup",
        "items": [{
            "category_id": "APPLIANCES", "category_name": "Home Appliances",
            "product_name": "Washing Machine", "variant_name": "Front Load",
            "material_code": "APPL.WASH.AUTO", "declared_quantity": 1,
            "estimated_unit_price": 1100.0, "estimated_total_price": 1100.0
        }],
    })
    assert b_rej.status_code == 200
    rej_booking_id = b_rej.json()["booking"]["id"]
    rej_lead_id = b_rej.json()["dispatch"]["lead_id"]
    rej_res = await client.post(f"/api/v1/vendor/b2c/requests/{rej_lead_id}/reject", json={
        "vendor_id": "V_TRUCK_NEAR",
        "reason": "Vehicle under maintenance"
    })
    assert rej_res.status_code == 200
    detail_after_rej = await client.get(f"/api/v1/bookings/{rej_booking_id}?role=CUSTOMER")
    assert detail_after_rej.json()["booking"]["status"] == "NO_VENDOR_AVAILABLE"

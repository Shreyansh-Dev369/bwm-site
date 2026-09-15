import pytest
from httpx import AsyncClient, ASGITransport
from sqlalchemy import select
from app.main import app
from app.core.database import AsyncSessionLocal
from app.models.trust_audit import AIExecutionRecord
from app.models.booking import Booking


@pytest.mark.asyncio
async def test_live_e2e_vision_ai_and_postgresql_integration():
    """Live E2E Verification of Vision AI, Candidate Ranking, PostgreSQL Audit & Booking Flow."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:

        # 1. Health check
        health_resp = await client.get("/api/v1/health")
        assert health_resp.status_code == 200

        # 2. Material Family 1: Laptop (E-Waste)
        laptop_req = {
            "images": ["dell_inspiron_laptop.jpg"],
            "query": "Dell gaming laptop scrap",
            "customer_type": "INDIVIDUAL"
        }
        res1 = await client.post("/api/v1/ai/intelligence", json=laptop_req)
        assert res1.status_code == 200
        data1 = res1.json()
        
        exec_id_laptop = data1["execution_record_id"]
        primary1 = data1["vision_ai_analysis"]["primary_classification"]

        assert primary1["material_code"] == "EW.COMP.LAPTOP_GAMING"
        assert primary1["canonical_verified"] is True
        assert len(data1["vision_ai_analysis"]["detected_objects"][0]["bounding_box"]) == 4

        # 3. Material Family 2: Indian Alias (Berry Copper Wire)
        cu_req = {
            "images": ["berry_copper_wire_scrap.jpg"],
            "query": "Berry copper wire scrap",
            "customer_type": "INDIVIDUAL"
        }
        res2 = await client.post("/api/v1/ai/intelligence", json=cu_req)
        assert res2.status_code == 200
        primary2 = res2.json()["vision_ai_analysis"]["primary_classification"]
        assert primary2["material_code"] == "CBL.CU.BERRY_BRIGHT"

        # 4. Material Family 3: Raddi Cardboard Packaging
        raddi_req = {
            "images": ["raddi_cardboard_box.jpg"],
            "query": "Raddi corrugated box scrap",
            "customer_type": "INDIVIDUAL"
        }
        res3 = await client.post("/api/v1/ai/intelligence", json=raddi_req)
        assert res3.status_code == 200
        primary3 = res3.json()["vision_ai_analysis"]["primary_classification"]
        assert primary3["material_code"] == "PAP.BOX.OCC_CORRUGATED"

        # 5. Multi-Photo Evidence Aggregation
        multi_req = {
            "images": ["laptop_top_view.jpg", "laptop_side_view.jpg"],
            "query": "Dell laptop multiple angles",
            "customer_type": "INDIVIDUAL"
        }
        res4 = await client.post("/api/v1/ai/intelligence", json=multi_req)
        assert res4.status_code == 200
        vision4 = res4.json()["vision_ai_analysis"]
        assert vision4["images_processed_count"] == 2
        assert vision4["detected_objects"][0].get("multi_photo_boost") is True

        # 6. Human Feedback Correction Endpoint
        fb_req = {
            "execution_record_id": exec_id_laptop,
            "corrected_material_code": "EW.COMP.LAPTOP_ULTRABOOK",
            "correction_reason": "Customer corrected laptop variant to Ultrabook",
            "user_id": "USR_AARAV_1001"
        }
        fb_res = await client.post("/api/v1/ai/feedback", json=fb_req)
        assert fb_res.status_code == 200
        assert fb_res.json()["success"] is True

        # 7. Booking Creation with Vision AI Material Selection
        booking_payload = {
            "customer_id": "USR_AARAV_1001",
            "customer_name": "Aarav Mehta",
            "customer_phone": "+91 98200 12345",
            "customer_email": "aarav@demo.bwmgroup.in",
            "customer_type": "INDIVIDUAL",
            "commercial_model": "BWM_PURCHASE",
            "pickup_address": {
                "line1": "Flat 402, Green Meadows, Crescent Rd, Andheri East",
                "city": "Mumbai",
                "state": "Maharashtra",
                "pincode": "400072",
                "contact_name": "Aarav Mehta",
                "contact_phone": "+91 98200 12345"
            },
            "scheduled_date": "2026-09-15",
            "scheduled_slot": "09:30 AM - 11:30 AM",
            "items": [
                {
                    "category_id": "CAT_EWASTE",
                    "category_name": primary1["category_name"],
                    "product_name": primary1["display_name"],
                    "variant_name": primary1["material_code"],
                    "declared_quantity": 1,
                    "declared_condition": primary1["condition_grade"],
                    "estimated_unit_price": 3500.0,
                    "estimated_total_price": 3500.0
                }
            ]
        }
        book_res = await client.post("/api/v1/bookings", json=booking_payload)
        assert book_res.status_code in (200, 201)
        created_booking_num = book_res.json()["booking"]["booking_number"]

    # 8. Verify PostgreSQL Disk Persistence
    async with AsyncSessionLocal() as db:
        # Verify AIExecutionRecord in DB
        audit_stmt = select(AIExecutionRecord).where(AIExecutionRecord.id == exec_id_laptop)
        record_in_db = (await db.execute(audit_stmt)).scalar_one_or_none()
        
        assert record_in_db is not None
        assert record_in_db.final_decision == "HUMAN_OVERRIDDEN"
        assert record_in_db.human_override["corrected_material_code"] == "EW.COMP.LAPTOP_ULTRABOOK"

        # Verify Booking in DB
        book_stmt = select(Booking).where(Booking.booking_number == created_booking_num)
        booking_in_db = (await db.execute(book_stmt)).scalar_one_or_none()

        assert booking_in_db is not None
        assert booking_in_db.booking_number == created_booking_num

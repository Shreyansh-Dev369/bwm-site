import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.core.database import async_engine, Base


@pytest.mark.asyncio
async def test_communication_chat_and_masked_call():
    async with async_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        # Create a booking first
        b_payload = {
            "customer_id": "USR_AARAV_1001",
            "customer_name": "Aarav Mehta",
            "customer_phone": "+91 98765 41001",
            "customer_email": "aarav@demo.com",
            "customer_type": "INDIVIDUAL",
            "commercial_model": "BWM_PURCHASE",
            "scheduled_date": "2026-09-15",
            "scheduled_slot": "10:00 AM",
            "pickup_address": {
                "label": "Home",
                "line1": "Flat 101, Star Heights",
                "city": "Mumbai",
                "state": "MH",
                "pincode": "400059",
                "lat": 19.11,
                "lng": 72.88,
                "contact_name": "Aarav",
                "contact_phone": "+91 98765 41001"
            },
            "items": [
                {
                    "category_id": "CAT_EWASTE",
                    "category_name": "E-Waste",
                    "product_name": "Laptop",
                    "variant_name": "Core i5",
                    "declared_quantity": 1,
                    "declared_condition": "GOOD",
                    "estimated_unit_price": 4000,
                    "estimated_total_price": 4000
                }
            ]
        }
        b_res = await client.post("/api/v1/bookings", json=b_payload)
        booking_id = b_res.json()["booking"]["id"]

        # 1. Send clean chat message
        msg_res = await client.post("/api/v1/communication/messages", json={
            "booking_id": booking_id,
            "sender_id": "USR_AARAV_1001",
            "sender_name": "Aarav",
            "sender_role": "CUSTOMER",
            "text": "Hello vendor, please come near gate 2"
        })
        assert msg_res.status_code == 200
        assert msg_res.json()["success"] is True

        # 2. Send message with PII (phone number) -> masked automatically
        pii_res = await client.post("/api/v1/communication/messages", json={
            "booking_id": booking_id,
            "sender_id": "VEND_METRO_2003",
            "sender_name": "Metro Vendor",
            "sender_role": "VENDOR",
            "text": "My phone number is 9876543210"
        })
        assert pii_res.status_code == 200
        assert "[PHONE MASKED BY BWM PRIVACY]" in pii_res.json()["sanitized_text"]

        # 3. Send message with direct off-platform circumvention phrase -> blocked
        block_res = await client.post("/api/v1/communication/messages", json={
            "booking_id": booking_id,
            "sender_id": "VEND_METRO_2003",
            "sender_name": "Metro Vendor",
            "sender_role": "VENDOR",
            "text": "Call me directly to deal outside BWM"
        })
        assert block_res.status_code == 200
        assert block_res.json()["blocked"] is True

        # 4. Initiate masked call
        call_res = await client.post("/api/v1/communication/call-masked", json={
            "booking_id": booking_id,
            "initiator_id": "VEND_METRO_2003",
            "initiator_role": "VENDOR"
        })
        assert call_res.status_code == 200
        assert call_res.json()["virtual_bridge_number"] == "+91 8000-BWM-CALL"

        # 5. Raise dispute
        disp_res = await client.post("/api/v1/disputes", json={
            "booking_id": booking_id,
            "raised_by_id": "USR_AARAV_1001",
            "raised_by_role": "CUSTOMER",
            "raised_by_name": "Aarav Mehta",
            "category": "LOW_VALUATION",
            "title": "Valuation offered is lower than estimated",
            "description": "Scrap price dropped by 30% without rationale"
        })
        assert disp_res.status_code == 200
        assert disp_res.json()["success"] is True

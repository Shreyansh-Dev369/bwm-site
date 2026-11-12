import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.core.config import settings
from app.core.database import async_engine, Base


@pytest.mark.asyncio
async def test_b2b_routes_are_paused_by_default():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        res = await client.get("/api/v1/b2b/dashboard")
        assert res.status_code == 403
        assert res.json()["detail"]["code"] == "B2B_PAUSED"


@pytest.mark.asyncio
async def test_b2b_dashboard_and_lot_creation(monkeypatch):
    monkeypatch.setattr(settings, "B2B_EXPERIENCE_ENABLED", True)
    async with async_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as client:
        # Create corporate lot
        lot_payload = {
            "corporate_customer_id": "USR_ATLAS_CORPORATE",
            "corporate_name": "Atlas Offices India",
            "title": "IT Asset Decommissioning Lot #4",
            "category_summary": "E-Waste / Laptops & Desktops",
            "total_quantity": 45,
            "total_weight_kg": 250.0,
            "estimated_value": 150000.0,
            "reserve_price": 120000.0,
            "location_name": "Atlas Tech Park, Powai",
            "pincode": "400076",
            "bidding_hours": 48
        }
        res = await client.post("/api/v1/b2b/lots", json=lot_payload)
        assert res.status_code == 200
        data = res.json()
        assert data["success"] is True
        lot_id = data["lot_id"]

        # Submit bid
        bid_payload = {
            "vendor_id": "VEND_APEX_2001",
            "vendor_name": "Apex Enterprise Recyclers",
            "bid_amount": 135000.0,
            "notes": "Full team dispatch available within 24h"
        }
        bid_res = await client.post(f"/api/v1/b2b/lots/{lot_id}/bids", json=bid_payload)
        assert bid_res.status_code == 200
        assert bid_res.json()["current_highest_bid"] == 135000.0

        # Fetch dashboard
        dash_res = await client.get("/api/v1/b2b/dashboard")
        assert dash_res.status_code == 200
        assert dash_res.json()["metrics"]["open_lots_count"] >= 1

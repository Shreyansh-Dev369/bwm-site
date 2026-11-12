from typing import Dict, Any, Optional, List
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.engines.matching_engine import MatchingEngine
from app.models.user import Address
from app.models.vendor import Vendor
from app.providers.maps import get_map_provider, calculate_haversine_distance

router = APIRouter(prefix="/location", tags=["GPS & Location Serviceability"])


@router.post("/check-serviceability")
async def check_serviceability(
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    pincode = body.get("pincode")
    lat = float(body.get("lat", 19.1197))
    lng = float(body.get("lng", 72.9051))

    if not pincode and (lat == 0.0 or lng == 0.0):
        raise HTTPException(status_code=400, detail="Either pincode or valid lat/lng coordinates must be provided")

    matched = await MatchingEngine.find_capacity_matched_b2c_vendors(
        db=db,
        booking_lat=lat,
        booking_lng=lng,
        booking_pincode=pincode or "",
        pickup_estimate=None,
        wave_radius_km=25.0,
        require_registered_vehicle=True,
    )
    available_vendors = [
        {
            "vendor_id": m["id"],
            "display_name": m["display_name"],
            "vendor_type": m["vendor_type"],
            "distance_km": m["approx_distance_km"],
            "eta_minutes": m["eta_minutes"],
            "vehicle": m.get("matched_vehicle"),
        }
        for m in matched
    ]
    serviceable = len(available_vendors) > 0

    return {
        "success": True,
        "serviceable": serviceable,
        "pincode": pincode,
        "location": {"lat": lat, "lng": lng},
        "available_vendors_count": len(available_vendors),
        "estimated_arrival_minutes": min([v["eta_minutes"] for v in available_vendors]) if available_vendors else None,
        "available_vendors": available_vendors,
    }


@router.get("/serviceability")
async def check_serviceability_query(
    pincode: Optional[str] = None,
    lat: float = 19.1197,
    lng: float = 72.9051,
    db: AsyncSession = Depends(get_db),
):
    return await check_serviceability({"pincode": pincode, "lat": lat, "lng": lng}, db=db)


@router.get("/addresses/{user_id}")
async def get_saved_addresses(user_id: str, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Address).where(Address.user_id == user_id))
    addrs = res.scalars().all()
    return {
        "success": True,
        "addresses": [
            {
                "id": a.id,
                "label": a.label,
                "line1": a.line1,
                "line2": a.line2,
                "city": a.city,
                "state": a.state,
                "pincode": a.pincode,
                "lat": a.lat,
                "lng": a.lng,
                "contact_name": a.contact_name,
                "contact_phone": a.contact_phone,
                "is_default": a.is_default,
            }
            for a in addrs
        ],
    }


@router.post("/addresses")
async def save_address(
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    user_id = body.get("user_id", "USR_AARAV_1001")
    line1 = body.get("line1")
    city = body.get("city")
    state = body.get("state")
    pincode = body.get("pincode")
    lat = float(body.get("lat", 19.1176))
    lng = float(body.get("lng", 72.8804))
    label = body.get("label", "Home")

    if not line1 or not pincode:
        raise HTTPException(status_code=400, detail="Address line 1 and pincode are required")

    addr = Address(
        user_id=user_id,
        label=label,
        line1=line1,
        line2=body.get("line2"),
        city=city or "Mumbai",
        state=state or "Maharashtra",
        pincode=pincode,
        lat=lat,
        lng=lng,
        contact_name=body.get("contact_name", "User"),
        contact_phone=body.get("contact_phone", "+91 98765 41001"),
        is_default=body.get("is_default", True)
    )
    db.add(addr)
    await db.commit()

    return {
        "success": True,
        "message": "Address persisted successfully",
        "address": {
            "id": addr.id,
            "label": addr.label,
            "line1": addr.line1,
            "pincode": addr.pincode,
            "lat": addr.lat,
            "lng": addr.lng
        }
    }

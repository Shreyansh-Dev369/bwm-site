from typing import Dict, Any, Optional, List
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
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
    lat = float(body.get("lat", 0.0))
    lng = float(body.get("lng", 0.0))
    category_id = body.get("category_id")

    if not pincode and (lat == 0.0 or lng == 0.0):
        raise HTTPException(status_code=400, detail="Either pincode or valid lat/lng coordinates must be provided")

    # Query active vendors
    stmt = select(Vendor).where(
        Vendor.approval_status == "APPROVED",
        Vendor.operational_status == "ACTIVE",
        Vendor.online_status == "ONLINE"
    )
    res = await db.execute(stmt)
    vendors = res.scalars().all()

    matching_vendors = []
    map_provider = get_map_provider()

    for v in vendors:
        pincodes = v.service_pincodes or []
        pincode_match = pincode in pincodes if pincodes else True

        dist = calculate_haversine_distance(lat, lng, v.lat, v.lng) if (lat != 0.0 and lng != 0.0) else 0.0
        radius_match = dist <= v.service_radius_km if (lat != 0.0 and lng != 0.0) else True

        if pincode_match or radius_match:
            eta_data = await map_provider.get_distance_and_eta(v.lat, v.lng, lat, lng) if (lat != 0.0 and lng != 0.0) else {"distance_km": dist, "eta_minutes": 25}
            matching_vendors.append({
                "vendor_id": v.id,
                "display_name": v.display_name,
                "vendor_type": v.vendor_type,
                "distance_km": round(dist, 2),
                "eta_minutes": eta_data.get("eta_minutes", 30)
            })

    serviceable = len(matching_vendors) > 0

    return {
        "success": True,
        "serviceable": serviceable,
        "pincode": pincode,
        "location": {"lat": lat, "lng": lng},
        "available_vendors_count": len(matching_vendors),
        "estimated_arrival_minutes": min([v["eta_minutes"] for v in matching_vendors]) if matching_vendors else None,
        "available_vendors": matching_vendors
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

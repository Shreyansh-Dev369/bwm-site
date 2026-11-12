import random
from typing import Optional, List, Dict, Any
from decimal import Decimal
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from app.core.config import settings
from app.core.database import get_db
from app.models.b2b import (
    CorporateLot, CorporateLotBid, RFQ, RFQBid,
    EnterpriseContract, FleetVehicle, WarehouseInventory
)


def require_b2b_enabled():
    if not settings.B2B_EXPERIENCE_ENABLED:
        raise HTTPException(
            status_code=403,
            detail={
                "code": "B2B_PAUSED",
                "message": "R CUBE B2B development & workflows are currently paused while BWM focuses exclusively on B2C pickups.",
            },
        )


router = APIRouter(
    prefix="/b2b",
    tags=["B2B Enterprise Operations (Paused)"],
    dependencies=[Depends(require_b2b_enabled)],
)


# Request Schemas
class CreateCorporateLotRequest(BaseModel):
    corporate_customer_id: str
    corporate_name: str
    title: str
    category_summary: str
    total_quantity: int
    total_weight_kg: float
    estimated_value: Decimal
    reserve_price: Decimal
    location_name: str
    pincode: str
    bidding_hours: int = 48


class SubmitLotBidRequest(BaseModel):
    vendor_id: str
    vendor_name: str
    bid_amount: Decimal
    notes: Optional[str] = None


class CreateRFQRequest(BaseModel):
    corporate_customer_id: str
    corporate_name: str
    title: str
    description: str
    category: str
    expected_volume_kg: float
    sla_requirements: Optional[str] = None
    deadline_days: int = 7


class SubmitRFQBidRequest(BaseModel):
    vendor_id: str
    vendor_name: str
    proposed_rate_per_kg: Decimal
    total_quote_amount: Decimal
    proposal_text: str


class CreateFleetVehicleRequest(BaseModel):
    vendor_id: str
    registration_number: str
    vehicle_type: str
    capacity_kg: float
    driver_name: str
    driver_phone: str
    puc_expiry: Optional[str] = None
    insurance_expiry: Optional[str] = None


class CreateWarehouseBatchRequest(BaseModel):
    vendor_id: str
    category_id: str
    category_name: str
    weight_kg: float
    storage_location: str
    chain_of_custody: Optional[Dict[str, Any]] = None


@router.get("/dashboard")
async def get_b2b_dashboard(vendor_id: Optional[str] = None, db: AsyncSession = Depends(get_db)):
    """
    Returns B2B Command Center Overview metrics.
    """
    lot_stmt = select(CorporateLot)
    lot_res = await db.execute(lot_stmt)
    lots = lot_res.scalars().all()

    rfq_stmt = select(RFQ)
    rfq_res = await db.execute(rfq_stmt)
    rfqs = rfq_res.scalars().all()

    fleet_stmt = select(FleetVehicle)
    if vendor_id:
        fleet_stmt = fleet_stmt.where(FleetVehicle.vendor_id == vendor_id)
    fleet_res = await db.execute(fleet_stmt)
    vehicles = fleet_res.scalars().all()

    wh_stmt = select(WarehouseInventory)
    if vendor_id:
        wh_stmt = wh_stmt.where(WarehouseInventory.vendor_id == vendor_id)
    wh_res = await db.execute(wh_stmt)
    inventory = wh_res.scalars().all()

    return {
        "success": True,
        "metrics": {
            "active_corporate_jobs": len([l for l in lots if l.status == "PICKUP_IN_PROGRESS"]),
            "open_lots_count": len([l for l in lots if l.status == "OPEN_FOR_BIDDING"]),
            "open_rfqs_count": len([r for r in rfqs if r.status == "OPEN"]),
            "fleet_active_count": len([v for v in vehicles if v.status == "DISPATCHED"]),
            "fleet_available_count": len([v for v in vehicles if v.status == "AVAILABLE"]),
            "warehouse_total_weight_kg": sum(i.weight_kg for i in inventory),
            "warehouse_batches_count": len(inventory),
            "compliance_status": "COMPLIANT",
            "form6_pending": 2
        }
    }


# CORPORATE LOTS
@router.get("/lots")
async def list_corporate_lots(db: AsyncSession = Depends(get_db)):
    stmt = select(CorporateLot).order_by(CorporateLot.created_at.desc())
    res = await db.execute(stmt)
    lots = res.scalars().all()

    return {
        "success": True,
        "count": len(lots),
        "lots": [
            {
                "id": l.id,
                "lot_number": l.lot_number,
                "corporate_name": l.corporate_name,
                "title": l.title,
                "category_summary": l.category_summary,
                "total_weight_kg": l.total_weight_kg,
                "estimated_value": float(l.estimated_value),
                "reserve_price": float(l.reserve_price),
                "status": l.status,
                "winning_vendor_name": l.winning_vendor_name,
                "winning_bid_amount": float(l.winning_bid_amount) if l.winning_bid_amount else None,
                "bidding_ends_at": l.bidding_ends_at.isoformat()
            }
            for l in lots
        ]
    }


@router.post("/lots")
async def create_corporate_lot(req: CreateCorporateLotRequest, db: AsyncSession = Depends(get_db)):
    lot_num = f"LOT-{random.randint(10000, 99999)}"
    ends_at = datetime.now(timezone.utc) + timedelta(hours=req.bidding_hours)

    lot = CorporateLot(
        lot_number=lot_num,
        corporate_customer_id=req.corporate_customer_id,
        corporate_name=req.corporate_name,
        title=req.title,
        category_summary=req.category_summary,
        total_quantity=req.total_quantity,
        total_weight_kg=req.total_weight_kg,
        estimated_value=req.estimated_value,
        reserve_price=req.reserve_price,
        location_name=req.location_name,
        pincode=req.pincode,
        bidding_ends_at=ends_at,
        status="OPEN_FOR_BIDDING"
    )
    db.add(lot)
    await db.commit()

    return {"success": True, "lot_id": lot.id, "lot_number": lot.lot_number}


@router.post("/lots/{lot_id}/bids")
async def submit_lot_bid(lot_id: str, req: SubmitLotBidRequest, db: AsyncSession = Depends(get_db)):
    stmt = select(CorporateLot).where(CorporateLot.id == lot_id)
    res = await db.execute(stmt)
    lot = res.scalar_one_or_none()

    if not lot or lot.status != "OPEN_FOR_BIDDING":
        raise HTTPException(status_code=400, detail="Corporate lot not open for bidding")

    bid = CorporateLotBid(
        lot_id=lot.id,
        vendor_id=req.vendor_id,
        vendor_name=req.vendor_name,
        bid_amount=req.bid_amount,
        notes=req.notes,
        status="SUBMITTED"
    )
    db.add(bid)

    # Check highest bid
    if not lot.winning_bid_amount or req.bid_amount > lot.winning_bid_amount:
        lot.winning_vendor_id = req.vendor_id
        lot.winning_vendor_name = req.vendor_name
        lot.winning_bid_amount = req.bid_amount

    await db.commit()

    return {"success": True, "bid_id": bid.id, "current_highest_bid": float(lot.winning_bid_amount)}


# RFQS
@router.get("/rfqs")
async def list_rfqs(db: AsyncSession = Depends(get_db)):
    stmt = select(RFQ).order_by(RFQ.created_at.desc())
    res = await db.execute(stmt)
    rfqs = res.scalars().all()

    return {
        "success": True,
        "count": len(rfqs),
        "rfqs": [
            {
                "id": r.id,
                "rfq_number": r.rfq_number,
                "corporate_name": r.corporate_name,
                "title": r.title,
                "category": r.category,
                "expected_volume_kg": r.expected_volume_kg,
                "status": r.status,
                "deadline_at": r.deadline_at.isoformat()
            }
            for r in rfqs
        ]
    }


@router.post("/rfqs")
async def create_rfq(req: CreateRFQRequest, db: AsyncSession = Depends(get_db)):
    rfq_num = f"RFQ-{random.randint(10000, 99999)}"
    deadline = datetime.now(timezone.utc) + timedelta(days=req.deadline_days)

    rfq = RFQ(
        rfq_number=rfq_num,
        corporate_customer_id=req.corporate_customer_id,
        corporate_name=req.corporate_name,
        title=req.title,
        description=req.description,
        category=req.category,
        expected_volume_kg=req.expected_volume_kg,
        sla_requirements=req.sla_requirements,
        deadline_at=deadline,
        status="OPEN"
    )
    db.add(rfq)
    await db.commit()

    return {"success": True, "rfq_id": rfq.id, "rfq_number": rfq.rfq_number}


@router.post("/rfqs/{rfq_id}/bids")
async def submit_rfq_bid(rfq_id: str, req: SubmitRFQBidRequest, db: AsyncSession = Depends(get_db)):
    stmt = select(RFQ).where(RFQ.id == rfq_id)
    res = await db.execute(stmt)
    rfq = res.scalar_one_or_none()

    if not rfq or rfq.status != "OPEN":
        raise HTTPException(status_code=400, detail="RFQ not open for tender proposals")

    bid = RFQBid(
        rfq_id=rfq.id,
        vendor_id=req.vendor_id,
        vendor_name=req.vendor_name,
        proposed_rate_per_kg=req.proposed_rate_per_kg,
        total_quote_amount=req.total_quote_amount,
        proposal_text=req.proposal_text,
        status="SUBMITTED"
    )
    db.add(bid)
    await db.commit()

    return {"success": True, "bid_id": bid.id, "status": "SUBMITTED"}


# FLEET
@router.get("/fleet")
async def list_fleet_vehicles(vendor_id: Optional[str] = None, db: AsyncSession = Depends(get_db)):
    stmt = select(FleetVehicle)
    if vendor_id:
        stmt = stmt.where(FleetVehicle.vendor_id == vendor_id)
    res = await db.execute(stmt)
    vehicles = res.scalars().all()

    return {
        "success": True,
        "count": len(vehicles),
        "vehicles": [
            {
                "id": v.id,
                "registration_number": v.registration_number,
                "vehicle_type": v.vehicle_type,
                "capacity_kg": v.capacity_kg,
                "driver_name": v.driver_name,
                "driver_phone": "[PROTECTED — DISPATCH ONLY]",
                "status": v.status,
                "puc_expiry": v.puc_expiry,
                "insurance_expiry": v.insurance_expiry
            }
            for v in vehicles
        ]
    }


@router.post("/fleet")
async def create_fleet_vehicle(req: CreateFleetVehicleRequest, db: AsyncSession = Depends(get_db)):
    vehicle = FleetVehicle(
        vendor_id=req.vendor_id,
        registration_number=req.registration_number,
        vehicle_type=req.vehicle_type,
        capacity_kg=req.capacity_kg,
        driver_name=req.driver_name,
        driver_phone=req.driver_phone,
        puc_expiry=req.puc_expiry,
        insurance_expiry=req.insurance_expiry,
        status="AVAILABLE"
    )
    db.add(vehicle)
    await db.commit()

    return {"success": True, "vehicle_id": vehicle.id, "registration_number": vehicle.registration_number}


# WAREHOUSE
@router.get("/warehouse")
async def list_warehouse_inventory(vendor_id: Optional[str] = None, db: AsyncSession = Depends(get_db)):
    stmt = select(WarehouseInventory)
    if vendor_id:
        stmt = stmt.where(WarehouseInventory.vendor_id == vendor_id)
    res = await db.execute(stmt)
    inventory = res.scalars().all()

    return {
        "success": True,
        "count": len(inventory),
        "inventory": [
            {
                "id": item.id,
                "batch_number": item.batch_number,
                "category_name": item.category_name,
                "weight_kg": item.weight_kg,
                "storage_location": item.storage_location,
                "status": item.status,
                "received_at": item.received_at.isoformat()
            }
            for item in inventory
        ]
    }


@router.post("/warehouse")
async def add_warehouse_batch(req: CreateWarehouseBatchRequest, db: AsyncSession = Depends(get_db)):
    batch_num = f"BATCH-{random.randint(100000, 999999)}"

    item = WarehouseInventory(
        vendor_id=req.vendor_id,
        batch_number=batch_num,
        category_id=req.category_id,
        category_name=req.category_name,
        weight_kg=req.weight_kg,
        storage_location=req.storage_location,
        chain_of_custody_json=req.chain_of_custody or {"custody": "LOGGED_AT_WAREHOUSE"},
        status="IN_STOCK"
    )
    db.add(item)
    await db.commit()

    return {"success": True, "batch_id": item.id, "batch_number": item.batch_number}

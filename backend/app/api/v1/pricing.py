from decimal import Decimal
from typing import Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.engines.pricing_engine import PricingEngine

router = APIRouter(prefix="/pricing", tags=["Pricing & Valuation"])


@router.post("/estimate")
async def calculate_estimate(body: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    items = body.get("items", [])
    if not items:
        raise HTTPException(status_code=400, detail="At least one item required for pricing estimation")

    line_items = []
    grand_total = Decimal("0.00")

    for item in items:
        cat_id = item.get("category_id", "CAT_EWASTE")
        variant = item.get("variant_name", "Standard")
        qty = int(item.get("declared_quantity", item.get("quantity", 1)))
        cond = item.get("declared_condition", item.get("condition", "GOOD"))
        base_rate = Decimal(str(item.get("base_price", 3400.0)))

        val_res = await PricingEngine.calculate_item_valuation(db, cat_id, variant, qty, cond, override_base_price=base_rate)
        grand_total += Decimal(str(val_res["total_price"]))
        line_items.append(val_res)

    return {
        "success": True,
        "estimated_total_value": float(grand_total),
        "currency": "INR",
        "line_items": line_items,
        "pricing_version": "v2.4-2026"
    }

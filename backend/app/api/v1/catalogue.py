from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.models.b2c_dispatch import B2CMaterialSpec
from app.engines.vehicle_catalog import VEHICLE_SPECS
from app.models.catalogue import Category, Subcategory, Product, ProductVariant, PriceRule, DynamicForm

router = APIRouter(prefix="/catalogue", tags=["Material Catalogue"])


@router.get("/b2c-items")
async def get_configurable_b2c_catalogue(db: AsyncSession = Depends(get_db)):
    """
    Returns DB-configured B2C consumer recyclable items grouped by category,
    separately flagging restricted/hazardous items unavailable in standard doorstep pickups.
    """
    specs_res = await db.execute(select(B2CMaterialSpec).order_by(B2CMaterialSpec.popular_rank))
    specs = specs_res.scalars().all()

    categories_map: Dict[str, Dict[str, Any]] = {}
    items = []
    restricted_items = []
    for s in specs:
        entry = {
            "material_code": s.material_code,
            "category_key": s.category_key,
            "category_label": s.category_label,
            "display_name": s.display_name,
            "description": s.description,
            "unit_label": s.unit_label,
            "condition_options": s.condition_options or ["GOOD", "FAIR", "SCRAP"],
            "avg_weight_kg": s.avg_weight_kg,
            "min_weight_kg": s.min_weight_kg,
            "max_weight_kg": s.max_weight_kg,
            "volume_liters": s.volume_liters,
            "min_vehicle_type": s.min_vehicle_type,
            "handling_requirement": s.handling_requirement,
            "is_available_b2c": bool(s.is_available_b2c) and not bool(s.specialist_only),
            "specialist_only": bool(s.specialist_only),
            "specialist_notice": s.specialist_notice,
            "indicative_rate_min": s.indicative_rate_min,
            "indicative_rate_max": s.indicative_rate_max,
            "rate_unit": s.rate_unit,
            "popular_rank": s.popular_rank,
        }
        if not entry["is_available_b2c"]:
            restricted_items.append(entry)
            continue
        items.append(entry)
        if s.category_key not in categories_map:
            categories_map[s.category_key] = {
                "category_key": s.category_key,
                "category_label": s.category_label,
                "items_count": 0,
            }
        categories_map[s.category_key]["items_count"] += 1

    return {
        "success": True,
        "categories": list(categories_map.values()),
        "items": items,
        "popular_items": items[:8],
        "restricted_items": restricted_items,
        "vehicle_specs": VEHICLE_SPECS,
    }


@router.get("/categories")
async def get_categories(
    active_only: bool = True,
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Category).options(
        selectinload(Category.subcategories),
        selectinload(Category.products).selectinload(Product.variants)
    )
    if active_only:
        stmt = stmt.where(Category.is_active.is_(True))
    
    res = await db.execute(stmt)
    categories = res.scalars().all()

    result = []
    for c in categories:
        result.append({
            "id": c.id,
            "code": c.code,
            "name": c.name,
            "description": c.description,
            "icon": c.icon,
            "photo_required": c.photo_required,
            "video_required": c.video_required,
            "constraints": {
                "min_quantity": c.min_quantity,
                "max_quantity": c.max_quantity,
                "min_weight_kg": c.min_weight_kg,
                "max_weight_kg": c.max_weight_kg,
                "min_estimated_value": float(c.min_estimated_value),
                "max_estimated_value": float(c.max_estimated_value)
            },
            "accepted_rules": c.accepted_rules or [],
            "rejected_rules": c.rejected_rules or [],
            "category_metadata": c.category_metadata or {},
            "customer_fields": c.customer_fields or [],
            "qc_fields": c.qc_fields or [],
            "required_media": c.required_media or [],
            "classification_metadata": c.classification_metadata or {},
            "version": c.version,
            "is_active": c.is_active,
            "subcategories": [
                {
                    "id": sub.id,
                    "code": sub.code,
                    "name": sub.name,
                    "description": sub.description
                }
                for sub in c.subcategories if sub.is_active
            ],
            "products": [
                {
                    "id": p.id,
                    "subcategory_id": p.subcategory_id,
                    "name": p.name,
                    "description": p.description,
                    "unit": p.unit,
                    "variants": [
                        {
                            "id": v.id,
                            "variant_name": v.variant_name,
                            "base_rate": float(v.base_rate)
                        }
                        for v in p.variants if v.is_active
                    ]
                }
                for p in c.products if p.is_active
            ]
        })

    return {"success": True, "count": len(result), "categories": result}


@router.get("/categories/{category_id}")
async def get_category_by_id(category_id: str, db: AsyncSession = Depends(get_db)):
    stmt = select(Category).where(Category.id == category_id).options(
        selectinload(Category.subcategories),
        selectinload(Category.products).selectinload(Product.variants)
    )
    res = await db.execute(stmt)
    c = res.scalar_one_or_none()
    if not c:
        raise HTTPException(status_code=404, detail="Category not found")

    return {
        "success": True,
        "category": {
            "id": c.id,
            "code": c.code,
            "name": c.name,
            "description": c.description,
            "icon": c.icon,
            "photo_required": c.photo_required,
            "video_required": c.video_required,
            "constraints": {
                "min_quantity": c.min_quantity,
                "max_quantity": c.max_quantity,
                "min_weight_kg": c.min_weight_kg,
                "max_weight_kg": c.max_weight_kg,
                "min_estimated_value": float(c.min_estimated_value),
                "max_estimated_value": float(c.max_estimated_value)
            },
            "accepted_rules": c.accepted_rules or [],
            "rejected_rules": c.rejected_rules or [],
            "category_metadata": c.category_metadata or {},
            "customer_fields": c.customer_fields or [],
            "qc_fields": c.qc_fields or [],
            "required_media": c.required_media or [],
            "classification_metadata": c.classification_metadata or {},
            "version": c.version,
            "subcategories": [{"id": s.id, "code": s.code, "name": s.name} for s in c.subcategories if s.is_active],
            "products": [
                {
                    "id": p.id,
                    "name": p.name,
                    "unit": p.unit,
                    "variants": [{"id": v.id, "variant_name": v.variant_name, "base_rate": float(v.base_rate)} for v in p.variants]
                }
                for p in c.products
            ]
        }
    }


@router.get("/rules")
async def get_material_rules(category_code: Optional[str] = None, db: AsyncSession = Depends(get_db)):
    stmt = select(Category)
    if category_code:
        stmt = stmt.where(Category.code == category_code)
    
    res = await db.execute(stmt)
    categories = res.scalars().all()

    rules = []
    for c in categories:
        rules.append({
            "category_id": c.id,
            "category_code": c.code,
            "category_name": c.name,
            "accepted_rules": c.accepted_rules or [],
            "rejected_rules": c.rejected_rules or [],
            "prohibited_items": c.category_metadata.get("prohibited_items", []) if c.category_metadata else []
        })

    return {"success": True, "rules": rules}

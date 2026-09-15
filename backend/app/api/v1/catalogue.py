from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.models.catalogue import Category, Subcategory, Product, ProductVariant, PriceRule, DynamicForm

router = APIRouter(prefix="/catalogue", tags=["Material Catalogue"])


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

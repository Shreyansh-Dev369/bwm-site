from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, func
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.models.material_master import (
    MaterialCategory,
    MaterialSubcategory,
    Material,
    MaterialVariant,
    MaterialAlias,
    MaterialAILabel,
    MaterialComposition,
    MaterialAttribute,
    MaterialComplianceRule,
)
from app.schemas.materials import (
    CategoryTreeItem,
    SubcategoryTreeItem,
    MaterialSummaryResponse,
    MaterialDetailResponse,
    MaterialSearchResult,
    MaterialStatsResponse,
)

router = APIRouter(prefix="/materials", tags=["Material Master"])


@router.get("/categories")
async def list_categories(
    active_only: bool = True,
    b2c_only: bool = False,
    b2b_only: bool = False,
    db: AsyncSession = Depends(get_db)
):
    """List all material categories with subcategory counts and material counts."""
    stmt = select(MaterialCategory).options(
        selectinload(MaterialCategory.subcategories),
        selectinload(MaterialCategory.materials)
    ).order_by(MaterialCategory.display_order.asc())

    if active_only:
        stmt = stmt.where(MaterialCategory.is_active.is_(True))
    if b2c_only:
        stmt = stmt.where(MaterialCategory.b2c_enabled.is_(True))
    if b2b_only:
        stmt = stmt.where(MaterialCategory.b2b_enabled.is_(True))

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
            "display_order": c.display_order,
            "b2c_enabled": c.b2c_enabled,
            "b2b_enabled": c.b2b_enabled,
            "subcategories_count": len([s for s in c.subcategories if s.is_active]),
            "materials_count": len([m for m in c.materials if m.is_active]),
            "subcategories": [
                {
                    "id": s.id,
                    "code": s.code,
                    "name": s.name,
                    "description": s.description
                }
                for s in c.subcategories if s.is_active
            ]
        })

    return {"success": True, "count": len(result), "categories": result}


@router.get("/categories/{code}")
async def get_category_detail(code: str, db: AsyncSession = Depends(get_db)):
    """Get full details of a specific material category including its subcategories and materials."""
    stmt = select(MaterialCategory).where(MaterialCategory.code == code.upper()).options(
        selectinload(MaterialCategory.subcategories),
        selectinload(MaterialCategory.materials).selectinload(Material.aliases)
    )
    res = await db.execute(stmt)
    c = res.scalar_one_or_none()
    if not c:
        raise HTTPException(status_code=404, detail=f"Material category '{code}' not found")

    return {
        "success": True,
        "category": {
            "id": c.id,
            "code": c.code,
            "name": c.name,
            "description": c.description,
            "icon": c.icon,
            "display_order": c.display_order,
            "b2c_enabled": c.b2c_enabled,
            "b2b_enabled": c.b2b_enabled,
            "subcategories": [
                {
                    "id": s.id,
                    "code": s.code,
                    "name": s.name,
                    "description": s.description,
                    "materials": [
                        {
                            "id": m.id,
                            "material_code": m.material_code,
                            "name": m.name,
                            "display_name": m.display_name,
                            "unit": m.unit,
                            "b2c_enabled": m.b2c_enabled,
                            "b2b_enabled": m.b2b_enabled,
                            "aliases": [a.alias for a in m.aliases]
                        }
                        for m in c.materials if m.subcategory_id == s.id and m.is_active
                    ]
                }
                for s in c.subcategories if s.is_active
            ]
        }
    }


@router.get("/search")
async def search_materials(
    q: str = Query(..., min_length=1, description="Search query string"),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    """Search materials by code, name, display_name, aliases, or AI labels."""
    query_str = f"%{q.strip().lower()}%"

    # Search materials directly
    mat_stmt = select(Material).where(
        or_(
            func.lower(Material.material_code).like(query_str),
            func.lower(Material.name).like(query_str),
            func.lower(Material.display_name).like(query_str),
            func.lower(Material.description).like(query_str)
        )
    ).options(
        selectinload(Material.category),
        selectinload(Material.aliases)
    ).limit(limit)

    res = await db.execute(mat_stmt)
    matched_mats = res.scalars().all()

    # Search aliases
    alias_stmt = select(MaterialAlias).where(
        func.lower(MaterialAlias.alias).like(query_str)
    ).options(
        selectinload(MaterialAlias.material).selectinload(Material.category)
    ).limit(limit)

    alias_res = await db.execute(alias_stmt)
    matched_aliases = alias_res.scalars().all()

    results = []
    seen_codes = set()

    for m in matched_mats:
        if m.material_code not in seen_codes:
            seen_codes.add(m.material_code)
            results.append({
                "material_code": m.material_code,
                "display_name": m.display_name,
                "name": m.name,
                "category_code": m.category.code if m.category else "",
                "category_name": m.category.name if m.category else "",
                "unit": m.unit,
                "match_type": "MATERIAL_NAME",
                "matched_text": m.display_name,
                "b2c_enabled": m.b2c_enabled,
                "b2b_enabled": m.b2b_enabled
            })

    for a in matched_aliases:
        if a.material and a.material.material_code not in seen_codes:
            seen_codes.add(a.material.material_code)
            results.append({
                "material_code": a.material.material_code,
                "display_name": a.material.display_name,
                "name": a.material.name,
                "category_code": a.material.category.code if a.material.category else "",
                "category_name": a.material.category.name if a.material.category else "",
                "unit": a.material.unit,
                "match_type": f"ALIAS_{a.alias_type}",
                "matched_text": a.alias,
                "b2c_enabled": a.material.b2c_enabled,
                "b2b_enabled": a.material.b2b_enabled
            })

    return {"success": True, "count": len(results), "query": q, "results": results[:limit]}


@router.get("/detail/{material_code}")
async def get_material_detail(material_code: str, db: AsyncSession = Depends(get_db)):
    """Get complete specification for a specific material by its material_code (e.g. EW.COMPUTER.LAPTOP)."""
    stmt = select(Material).where(
        Material.material_code == material_code
    ).options(
        selectinload(Material.category),
        selectinload(Material.subcategory),
        selectinload(Material.aliases),
        selectinload(Material.ai_labels),
        selectinload(Material.compositions),
        selectinload(Material.attributes),
        selectinload(Material.variants),
        selectinload(Material.compliance_rules)
    )

    res = await db.execute(stmt)
    m = res.scalar_one_or_none()
    if not m:
        raise HTTPException(status_code=404, detail=f"Material with code '{material_code}' not found")

    return {
        "success": True,
        "material": {
            "id": m.id,
            "material_code": m.material_code,
            "category_id": m.category_id,
            "category_code": m.category.code if m.category else "",
            "category_name": m.category.name if m.category else "",
            "subcategory_id": m.subcategory_id,
            "subcategory_name": m.subcategory.name if m.subcategory else None,
            "name": m.name,
            "display_name": m.display_name,
            "description": m.description,
            "unit": m.unit,
            "condition_schema": m.condition_schema,
            "hazard_class": m.hazard_class,
            "b2c_enabled": m.b2c_enabled,
            "b2b_enabled": m.b2b_enabled,
            "ai_enabled": m.ai_enabled,
            "human_review_required": m.human_review_required,
            "version": m.version,
            "aliases": [
                {"alias": a.alias, "alias_type": a.alias_type, "is_primary": a.is_primary}
                for a in m.aliases
            ],
            "ai_labels": [
                {"label": l.label, "confidence_weight": l.confidence_weight}
                for l in m.ai_labels
            ],
            "compositions": [
                {
                    "component_material_code": c.component_material_code,
                    "component_name": c.component_name,
                    "percentage_min": c.percentage_min,
                    "percentage_max": c.percentage_max,
                    "is_recoverable": c.is_recoverable
                }
                for c in m.compositions
            ],
            "attributes": [
                {
                    "attribute_key": att.attribute_key,
                    "attribute_label": att.attribute_label,
                    "attribute_type": att.attribute_type,
                    "options": att.options,
                    "required": att.required
                }
                for att in m.attributes
            ],
            "variants": [
                {
                    "id": v.id,
                    "variant_code": v.variant_code,
                    "variant_name": v.variant_name,
                    "base_rate": float(v.base_rate)
                }
                for v in m.variants if v.is_active
            ]
        }
    }


@router.get("/tree")
async def get_material_taxonomy_tree(db: AsyncSession = Depends(get_db)):
    """Return the complete hierarchical taxonomy tree: Category -> Subcategory -> Materials."""
    stmt = select(MaterialCategory).options(
        selectinload(MaterialCategory.subcategories).selectinload(MaterialSubcategory.materials)
    ).order_by(MaterialCategory.display_order.asc())

    res = await db.execute(stmt)
    categories = res.scalars().all()

    tree = []
    for c in categories:
        cat_item = {
            "code": c.code,
            "name": c.name,
            "icon": c.icon,
            "b2c_enabled": c.b2c_enabled,
            "b2b_enabled": c.b2b_enabled,
            "subcategories": []
        }

        for sub in c.subcategories:
            if not sub.is_active:
                continue
            sub_item = {
                "code": sub.code,
                "name": sub.name,
                "materials": [
                    {
                        "material_code": m.material_code,
                        "display_name": m.display_name,
                        "unit": m.unit,
                        "b2c_enabled": m.b2c_enabled,
                        "b2b_enabled": m.b2b_enabled
                    }
                    for m in sub.materials if m.is_active
                ]
            }
            cat_item["subcategories"].append(sub_item)

        tree.append(cat_item)

    return {"success": True, "count": len(tree), "taxonomy_tree": tree}


@router.get("/stats")
async def get_material_stats(db: AsyncSession = Depends(get_db)):
    """Get material master coverage statistics."""
    cat_count = (await db.execute(select(func.count()).select_from(MaterialCategory))).scalar() or 0
    sub_count = (await db.execute(select(func.count()).select_from(MaterialSubcategory))).scalar() or 0
    mat_count = (await db.execute(select(func.count()).select_from(Material))).scalar() or 0
    alias_count = (await db.execute(select(func.count()).select_from(MaterialAlias))).scalar() or 0
    ai_count = (await db.execute(select(func.count()).select_from(MaterialAILabel))).scalar() or 0
    b2c_mats = (await db.execute(select(func.count()).select_from(Material).where(Material.b2c_enabled.is_(True)))).scalar() or 0
    b2b_mats = (await db.execute(select(func.count()).select_from(Material).where(Material.b2b_enabled.is_(True)))).scalar() or 0

    return {
        "success": True,
        "stats": {
            "total_categories": cat_count,
            "total_subcategories": sub_count,
            "total_materials": mat_count,
            "total_aliases": alias_count,
            "total_ai_labels": ai_count,
            "b2c_materials_count": b2c_mats,
            "b2b_materials_count": b2b_mats
        }
    }


@router.get("/all")
async def get_all_materials(
    category_code: Optional[str] = None,
    subcategory_code: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """Retrieve every active canonical material from PostgreSQL for full frontend catalog browsing."""
    stmt = select(Material).where(Material.is_active.is_(True)).options(
        selectinload(Material.category),
        selectinload(Material.subcategory),
        selectinload(Material.variants),
        selectinload(Material.aliases)
    ).order_by(Material.material_code.asc())

    if category_code:
        stmt = stmt.join(MaterialCategory).where(MaterialCategory.code == category_code.upper())

    if subcategory_code:
        stmt = stmt.join(MaterialSubcategory).where(MaterialSubcategory.code == subcategory_code)

    res = await db.execute(stmt)
    materials = res.scalars().all()

    results = []
    for m in materials:
        results.append({
            "id": m.id,
            "material_code": m.material_code,
            "category_code": m.category.code if m.category else "",
            "category_name": m.category.name if m.category else "",
            "subcategory_code": m.subcategory.code if m.subcategory else "",
            "subcategory_name": m.subcategory.name if m.subcategory else "",
            "name": m.name,
            "display_name": m.display_name,
            "unit": m.unit,
            "hazard_class": m.hazard_class,
            "b2c_enabled": m.b2c_enabled,
            "b2b_enabled": m.b2b_enabled,
            "variants": [
                {
                    "variant_code": v.variant_code,
                    "variant_name": v.variant_name,
                    "base_rate": float(v.base_rate)
                }
                for v in m.variants if v.is_active
            ],
            "aliases": [a.alias for a in m.aliases]
        })

    return {"success": True, "count": len(results), "materials": results}


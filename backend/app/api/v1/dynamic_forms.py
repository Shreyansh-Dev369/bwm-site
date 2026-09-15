from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.catalogue import Category, DynamicForm
from app.engines.form_validation_engine import DynamicFormValidationEngine

router = APIRouter(prefix="/forms", tags=["Dynamic Forms"])


@router.get("/{category_id}")
async def get_form_by_category(category_id: str, db: AsyncSession = Depends(get_db)):
    stmt = select(DynamicForm).where(DynamicForm.category_id == category_id, DynamicForm.is_active.is_(True)).order_by(DynamicForm.version.desc())
    res = await db.execute(stmt)
    form = res.scalar_one_or_none()

    if not form:
        # Fallback to category customer fields
        cat_stmt = select(Category).where(Category.id == category_id)
        c_res = await db.execute(cat_stmt)
        cat = c_res.scalar_one_or_none()
        if not cat:
            raise HTTPException(status_code=404, detail="Category not found")
        
        form_schema = {
            "category_id": category_id,
            "version": 1,
            "fields": cat.customer_fields or [
                {"field_id": "declared_quantity", "label": "Quantity / Weight", "type": "number", "required": True, "min_value": 1},
                {"field_id": "declared_condition", "label": "Condition Grade", "type": "select", "options": ["LIKE_NEW", "GOOD", "FAIR", "POOR", "SCRAP"], "required": True},
                {"field_id": "brand", "label": "Brand / Manufacturer", "type": "text", "required": False},
                {"field_id": "model", "label": "Model Name / Number", "type": "text", "required": False},
                {"field_id": "photos", "label": "Photos of Materials", "type": "file", "required": True}
            ]
        }
        return {"success": True, "form_schema": form_schema}

    return {"success": True, "form_schema": form.form_schema}


@router.post("/validate")
async def validate_form_submission(body: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    category_id = body.get("category_id")
    submission = body.get("submission", {})

    if not category_id:
        raise HTTPException(status_code=400, detail="category_id is required")

    stmt = select(DynamicForm).where(DynamicForm.category_id == category_id, DynamicForm.is_active.is_(True)).order_by(DynamicForm.version.desc())
    res = await db.execute(stmt)
    form = res.scalar_one_or_none()

    if form:
        schema = form.form_schema
    else:
        # Fetch category default fields
        cat_stmt = select(Category).where(Category.id == category_id)
        c_res = await db.execute(cat_stmt)
        cat = c_res.scalar_one_or_none()
        if not cat:
            raise HTTPException(status_code=404, detail="Category not found")
        schema = {"fields": cat.customer_fields or []}

    is_valid, errors = DynamicFormValidationEngine.validate_submission(schema, submission)

    if not is_valid:
        return {"success": False, "valid": False, "errors": errors}

    return {"success": True, "valid": True, "message": "Form submission passed all authoritative validations"}

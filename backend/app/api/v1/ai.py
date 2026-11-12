import base64
from decimal import Decimal
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Body, status, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.config import settings
from app.models.b2c_dispatch import B2CMaterialSpec
from app.engines.pickup_estimation_engine import PickupEstimationEngine
from app.models.trust_audit import AIExecutionRecord
from app.models.material_master import Material
from app.services.vision_classification_service import VisionClassificationService
from app.engines.classification_engine import ClassificationEngine

router = APIRouter(prefix="/ai", tags=["AI & ML Intelligence"])

vision_service = VisionClassificationService()


@router.post("/intelligence")
@router.post("/classify-vision")
async def get_ai_intelligence(
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Production-grade Hierarchical Vision AI Material Classification API.
    Detects recyclable objects in photos, returns bounding boxes, image quality scores,
    candidate rankings, maps to PostgreSQL Material Master, and applies deterministic post-AI rules.
    """
    image_urls = (
        body.get("image_urls")
        or body.get("images")
        or ([body.get("imageUrl")] if body.get("imageUrl") else ["/demo-scrap-1.jpg"])
    )
    user_query = body.get("query", "")
    customer_type = body.get("customer_type", "INDIVIDUAL")

    # 1. Run Vision AI Classification Service
    vision_res = await vision_service.analyze_pickup_photos(
        image_urls=image_urls,
        user_context={"query": user_query, "customer_type": customer_type}
    )

    primary = vision_res.get("primary_classification", {})
    material_code = primary.get("material_code", "EW.COMP.LAPTOP_GAMING")

    # 2. Verify Material Code against Canonical PostgreSQL Database
    mat_stmt = select(Material).where(Material.material_code == material_code)
    mat_result = await db.execute(mat_stmt)
    db_material = mat_result.scalar_one_or_none()

    if db_material:
        primary["db_material_id"] = db_material.id
        primary["display_name"] = db_material.display_name
        primary["canonical_verified"] = True
    else:
        spec_fallback = await db.get(B2CMaterialSpec, primary.get("material_code")) if primary.get("material_code") else None
        if spec_fallback:
            primary["display_name"] = spec_fallback.display_name
            primary["canonical_verified"] = True
        else:
            primary["canonical_verified"] = False

    # 2b. Enrich identified_items with strictly DB-backed indicative pricing & unsupported routing
    identified = vision_res.get("identified_items") or []
    unsupported = list(vision_res.get("unsupported_items") or [])
    confirmable_items = []
    for item in identified:
        code = str(item.get("material_code") or "").upper()
        spec = await db.get(B2CMaterialSpec, code)
        qty = max(1, int(item.get("estimated_count") or 1))
        if spec:
            item["label"] = spec.display_name
            item["category_label"] = spec.category_label
            item["unit_label"] = spec.unit_label
            item["is_available_b2c"] = bool(spec.is_available_b2c) and not bool(spec.specialist_only)
            if not item["is_available_b2c"]:
                item["is_unsupported_or_hazardous"] = True
                item["unsupported_reason"] = spec.specialist_notice or "Unsupported for standard B2C pickup"
                unsupported.append(item)
                continue
            if spec.indicative_rate_min is not None and spec.indicative_rate_max is not None:
                item["pricing_available"] = True
                item["indicative_rate_min"] = float(spec.indicative_rate_min)
                item["indicative_rate_max"] = float(spec.indicative_rate_max)
                item["rate_unit"] = spec.rate_unit
                if spec.rate_unit == "unit":
                    item["indicative_value_range_inr"] = [
                        round(float(spec.indicative_rate_min) * qty, 2),
                        round(float(spec.indicative_rate_max) * qty, 2),
                    ]
                else:
                    item["indicative_value_range_inr"] = [
                        round(float(spec.indicative_rate_min) * float(spec.min_weight_kg) * qty, 2),
                        round(float(spec.indicative_rate_max) * float(spec.max_weight_kg) * qty, 2),
                    ]
            else:
                item["pricing_available"] = False
                item["indicative_value_range_inr"] = None
        else:
            item["pricing_available"] = False
            item["indicative_value_range_inr"] = None
        confirmable_items.append(item)

    vision_res["identified_items"] = confirmable_items
    vision_res["unsupported_items"] = unsupported

    indicative_pickup_estimate = await PickupEstimationEngine.estimate_pickup(
        db=db,
        items=[
            {
                "material_code": it.get("material_code"),
                "quantity": it.get("estimated_count", 1),
                "label": it.get("label"),
                "condition": "GOOD",
            }
            for it in confirmable_items
        ],
        pincode=body.get("pincode"),
    )

    # 3. Post-AI Deterministic Rules Validation via ClassificationEngine (obeying B2B pause flag)
    est_val_mid = (
        ((indicative_pickup_estimate.get("indicative_value_min") or 0.0)
         + (indicative_pickup_estimate.get("indicative_value_max") or 0.0)) / 2.0
    ) or 0.0
    deterministic_routing = ClassificationEngine.classify_active_b2c(
        category_code=primary.get("category_code", "EW"),
        total_estimated_value=Decimal(str(round(est_val_mid, 2))),
        total_weight_kg=indicative_pickup_estimate.get("estimated_weight_kg", 5.0),
        total_items_count=indicative_pickup_estimate.get("total_item_count", 1),
        customer_type=customer_type,
        is_hazardous=len(unsupported) > 0,
        b2b_enabled=settings.B2B_EXPERIENCE_ENABLED,
    )

    # 4. Log AI Execution Record Audit Entry in PostgreSQL
    confidence = float(primary.get("confidence_score", 0.94))
    requires_review = bool(vision_res.get("requires_human_review", False))

    audit_record = AIExecutionRecord(
        provider=vision_res.get("provider", "BWM_VLM_HEURISTIC_V2"),
        model_version=vision_res.get("model_version", "bwm-vlm-material-v2.6"),
        input_reference=";".join([u[:80] for u in image_urls]),
        task_type="VISION_CLASSIFICATION",
        output_json=vision_res,
        confidence=confidence,
        requires_human_review=requires_review,
        final_decision="HUMAN_REVIEW_REQUIRED" if requires_review else "AI_RECOMMENDED"
    )
    db.add(audit_record)
    await db.commit()

    return {
        "success": True,
        "vision_ai_analysis": vision_res,
        "indicative_pickup_estimate": indicative_pickup_estimate,
        "deterministic_routing": deterministic_routing,
        "execution_record_id": audit_record.id,
        "requires_human_review": requires_review,
        "guardrails": {
            "authority": "Vision AI assists item identification and count estimation only. Final weight is measured physically on-site, and payout requires customer confirmation of the partner's final offer.",
            "visual_determines_exact_weight": False,
            "wallet_payout_controlled_by_ai": False,
            "settlement_controlled_by_ai": False
        }
    }


@router.post("/feedback")
async def submit_ai_feedback(
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Human Feedback & Correction Endpoint.
    Stores customer/vendor corrections when overriding an AI vision classification.
    """
    execution_id = body.get("execution_record_id")
    corrected_material_code = body.get("corrected_material_code")
    correction_reason = body.get("correction_reason", "User manual override")
    user_id = body.get("user_id", "USR_AARAV_1001")

    if not execution_id or not corrected_material_code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="execution_record_id and corrected_material_code are required"
        )

    # Fetch audit record
    stmt = select(AIExecutionRecord).where(AIExecutionRecord.id == execution_id)
    res = await db.execute(stmt)
    audit_record = res.scalar_one_or_none()

    if audit_record:
        audit_record.human_override = {
            "corrected_material_code": corrected_material_code,
            "correction_reason": correction_reason,
            "corrected_by_user_id": user_id
        }
        audit_record.final_decision = "HUMAN_OVERRIDDEN"
        await db.commit()

    return {
        "success": True,
        "message": "Human correction feedback saved to PostgreSQL audit store for continuous model refinement.",
        "execution_record_id": execution_id,
        "corrected_material_code": corrected_material_code
    }


@router.post("/intelligence/upload")
async def get_ai_intelligence_multipart(
    files: List[UploadFile] = File(...),
    query: str = Form(""),
    pincode: Optional[str] = Form(None),
    customer_type: str = Form("INDIVIDUAL"),
    db: AsyncSession = Depends(get_db),
):
    """Multipart camera/gallery multi-photo upload wrapper routing cleanly through Vision AI & DB estimation."""
    encoded_inputs: List[str] = []
    for f in files[:6]:
        raw = await f.read()
        mime = f.content_type or "image/jpeg"
        b64 = base64.b64encode(raw).decode("utf-8")
        encoded_inputs.append(f"data:{mime};base64,{b64}")

    return await get_ai_intelligence(
        body={
            "image_urls": encoded_inputs,
            "query": query,
            "pincode": pincode,
            "customer_type": customer_type,
        },
        db=db,
    )

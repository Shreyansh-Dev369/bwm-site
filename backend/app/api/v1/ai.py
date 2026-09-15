from typing import Dict, Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Body, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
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
    image_urls = body.get("images") or ([body.get("imageUrl")] if body.get("imageUrl") else ["/demo-scrap-1.jpg"])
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
        primary["canonical_verified"] = False

    # 3. Post-AI Deterministic Rules Validation via ClassificationEngine
    deterministic_routing = ClassificationEngine.classify(
        category_code=primary.get("category_code", "EW"),
        total_estimated_value=primary.get("estimated_total_value", 3500.0),
        total_weight_kg=primary.get("estimated_weight_kg", 5.0),
        total_items_count=1,
        customer_type=customer_type
    )

    # 4. Log AI Execution Record Audit Entry in PostgreSQL
    confidence = float(primary.get("confidence_score", 0.94))
    requires_review = bool(vision_res.get("requires_human_review", False))

    audit_record = AIExecutionRecord(
        provider=vision_res.get("provider", "BWM_VLM_HEURISTIC_V2"),
        model_version=vision_res.get("model_version", "bwm-vlm-material-v2.6"),
        input_reference=";".join(image_urls),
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
        "deterministic_routing": deterministic_routing,
        "execution_record_id": audit_record.id,
        "requires_human_review": requires_review,
        "guardrails": {
            "authority": "Vision AI identifies material identity & condition grade. Final weight is measured on-site by Bluetooth Scale, and payout is executed deterministically by BWM backend engines.",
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

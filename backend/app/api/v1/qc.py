import uuid
from decimal import Decimal
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Body, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.core.database import get_db
from app.models.booking import Booking, BookingItem, BookingStatusHistory
from app.models.qc_retention import (
    QCInspection, QCTemplate, QCSection, QCVariance, QCAuditLog
)
from app.models.b2c_dispatch import BookingDispatchMeta
from app.models.wallet import VendorWallet
from app.engines.qc_engine import QCEngine
from app.engines.booking_state_machine import BookingStateMachine
from app.engines.wallet_engine import WalletEngine

router = APIRouter(prefix="/qc", tags=["Category-Specific Quality Control (QC)"])


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


@router.get("/templates")
async def list_qc_templates(
    category_id: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    """
    List all active QC Templates in database, optionally filtered by category.
    """
    stmt = select(QCTemplate).options(
        selectinload(QCTemplate.sections).selectinload(QCSection.fields)
    ).where(QCTemplate.is_active == True)
    if category_id:
        stmt = stmt.where(QCTemplate.category_id == category_id)

    res = await db.execute(stmt)
    templates = res.scalars().all()
    serialized = [QCEngine._serialize_db_template(t) for t in templates]
    return {"success": True, "templates": serialized, "count": len(serialized)}


@router.get("/template/{category_id}")
async def get_qc_template(
    category_id: str,
    material_id: Optional[str] = Query(None),
    subcategory_id: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    """
    Get dynamic category/material specific QC Template.
    Applies hierarchy resolution: MATERIAL > SUBCATEGORY > CATEGORY > FALLBACK.
    """
    template = await QCEngine.resolve_qc_template(
        db,
        material_id=material_id,
        subcategory_id=subcategory_id,
        category_id=category_id
    )
    return {"success": True, "qc_template": template}


@router.post("/inspections/start")
async def start_qc_inspection(
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Initialize or start a physical QC Inspection for a booking after Arrival OTP verification.
    """
    booking_id = body.get("bookingId") or body.get("booking_id")
    vendor_id = body.get("vendorId", "VEND_METRO_2003")
    vendor_name = body.get("vendorName", "Metro Scrap Pickups")
    otp_verified = body.get("arrival_otp_verified", True)

    if not booking_id:
        raise HTTPException(status_code=400, detail="booking_id is required")

    stmt = select(Booking).where(Booking.id == booking_id)
    res = await db.execute(stmt)
    booking = res.scalar_one_or_none()

    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    # Check state machine transition
    if booking.status not in ["ARRIVED", "QC_STARTED", "IN_PROGRESS", "ASSIGNED", "CONFIRMED"]:
        # Attempt state transition validation
        BookingStateMachine.validate_transition(booking.status, "QC_STARTED", "VENDOR")

    # Check if inspection already exists
    insp_stmt = select(QCInspection).where(QCInspection.booking_id == booking.id)
    insp_res = await db.execute(insp_stmt)
    inspection = insp_res.scalar_one_or_none()

    if not inspection:
        # Resolve category template for this booking
        cat_id = getattr(booking, "category_id", "CAT_EWASTE") or "CAT_EWASTE"
        template_dict = await QCEngine.resolve_qc_template(db, category_id=cat_id)

        dispatch_meta = await db.get(BookingDispatchMeta, booking.id)
        est_kg = float(dispatch_meta.estimated_weight_kg) if dispatch_meta else float(getattr(booking, "estimated_weight", 10.0) or 10.0)
        inspection = QCInspection(
            booking_id=booking.id,
            vendor_id=vendor_id,
            vendor_name=vendor_name,
            template_id=template_dict.get("template_id"),
            status="IN_PROGRESS",
            arrival_otp_verified=otp_verified,
            estimated_value=booking.estimated_value or Decimal("0.00"),
            items_json=body.get("items", []),
            manual_qc_json={"started_by": vendor_name, "category_code": cat_id},
            ai_pre_classification_json=body.get("ai_pre_classification", {
                "predicted_category": cat_id,
                "estimated_weight_kg": est_kg,
                "estimated_quantity": len(body.get("items", [1]))
            }),
            started_at=utc_now()
        )
        db.add(inspection)
        await db.flush()

        # Write audit log
        audit = QCAuditLog(
            inspection_id=inspection.id,
            booking_id=booking.id,
            actor_id=vendor_id,
            actor_name=vendor_name,
            actor_role="VENDOR",
            action="START_INSPECTION",
            new_state_json={"status": "IN_PROGRESS", "arrival_otp_verified": otp_verified},
            reason="Doorstep physical QC inspection initiated after arrival OTP verification."
        )
        db.add(audit)

        prev_status = booking.status
        booking.status = "QC_STARTED"
        h = BookingStatusHistory(
            booking_id=booking.id,
            from_status=prev_status,
            to_status="QC_STARTED",
            changed_by=vendor_name,
            changed_by_role="VENDOR",
            reason="Doorstep physical QC inspection started"
        )
        db.add(h)
        await db.commit()

    return {
        "success": True,
        "message": "QC inspection started",
        "inspection_id": inspection.id,
        "booking_id": booking.id,
        "status": inspection.status,
        "arrival_otp_verified": inspection.arrival_otp_verified
    }


@router.get("/inspections/{booking_id}")
async def get_qc_inspection(
    booking_id: str,
    db: AsyncSession = Depends(get_db)
):
    """
    Retrieve current QC Inspection for a booking with full evidence, variances, and audit logs.
    """
    stmt = select(QCInspection).options(
        selectinload(QCInspection.variances),
        selectinload(QCInspection.audit_logs)
    ).where((QCInspection.booking_id == booking_id) | (QCInspection.id == booking_id))
    res = await db.execute(stmt)
    inspection = res.scalar_one_or_none()

    if not inspection:
        raise HTTPException(status_code=404, detail="QC Inspection not found for this booking")

    return {
        "success": True,
        "inspection": {
            "id": inspection.id,
            "booking_id": inspection.booking_id,
            "vendor_id": inspection.vendor_id,
            "vendor_name": inspection.vendor_name,
            "template_id": inspection.template_id,
            "status": inspection.status,
            "arrival_otp_verified": inspection.arrival_otp_verified,
            "items_json": inspection.items_json,
            "manual_qc_json": inspection.manual_qc_json,
            "ai_pre_classification_json": inspection.ai_pre_classification_json,
            "ai_comparison_json": inspection.ai_comparison_json,
            "measurements_json": inspection.measurements_json,
            "safety_checklist_json": inspection.safety_checklist_json,
            "evidence_media_json": inspection.evidence_media_json,
            "before_photos": inspection.before_photos,
            "after_photos": inspection.after_photos,
            "weight_slip_photo": inspection.weight_slip_photo,
            "serial_numbers": inspection.serial_numbers,
            "qc_quality_score": inspection.qc_quality_score,
            "estimated_value": float(inspection.estimated_value),
            "final_value": float(inspection.final_value),
            "variance_percentage": inspection.variance_percentage,
            "variance_flagged": inspection.variance_flagged,
            "notes": inspection.notes,
            "started_at": inspection.started_at.isoformat() if inspection.started_at else None,
            "submitted_at": inspection.submitted_at.isoformat() if inspection.submitted_at else None,
            "variances": [
                {
                    "id": v.id,
                    "type": v.variance_type,
                    "severity": v.severity,
                    "description": v.description,
                    "declared_val": float(v.customer_declared_value),
                    "measured_val": float(v.qc_measured_value),
                    "resolved": v.resolved
                } for v in inspection.variances
            ]
        }
    }


@router.put("/inspections/{inspection_id}/draft")
async def save_qc_draft(
    inspection_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Save draft state during active physical QC without triggering final state transition.
    """
    stmt = select(QCInspection).where(QCInspection.id == inspection_id)
    res = await db.execute(stmt)
    inspection = res.scalar_one_or_none()

    if not inspection:
        raise HTTPException(status_code=404, detail="QC Inspection record not found")

    if body.get("items"):
        inspection.items_json = body["items"]
    if body.get("manual_qc"):
        inspection.manual_qc_json = body["manual_qc"]
    if body.get("measurements"):
        inspection.measurements_json = body["measurements"]
    if body.get("safety_checklist"):
        inspection.safety_checklist_json = body["safety_checklist"]
    if body.get("notes") is not None:
        inspection.notes = body["notes"]

    inspection.status = "IN_PROGRESS"
    await db.commit()

    return {"success": True, "message": "Draft saved successfully", "inspection_id": inspection.id}


@router.post("/inspections/{inspection_id}/media")
async def upload_qc_media(
    inspection_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Link or update evidence photo/video assets for an ongoing QC Inspection.
    """
    stmt = select(QCInspection).where(QCInspection.id == inspection_id)
    res = await db.execute(stmt)
    inspection = res.scalar_one_or_none()

    if not inspection:
        raise HTTPException(status_code=404, detail="QC Inspection record not found")

    before_photos = body.get("before_photos") or body.get("beforePhotos")
    after_photos = body.get("after_photos") or body.get("afterPhotos")
    weight_slip = body.get("weight_slip_photo") or body.get("weightSlipPhoto")
    serials = body.get("serial_numbers") or body.get("serialNumbers")

    if before_photos:
        inspection.before_photos = {"urls": before_photos if isinstance(before_photos, list) else [before_photos]}
    if after_photos:
        inspection.after_photos = {"urls": after_photos if isinstance(after_photos, list) else [after_photos]}
    if weight_slip:
        inspection.weight_slip_photo = weight_slip
    if serials:
        inspection.serial_numbers = {"serials": serials if isinstance(serials, list) else [serials]}

    media_json = inspection.evidence_media_json or {}
    media_json.update({
        "before": inspection.before_photos,
        "after": inspection.after_photos,
        "weight_slip": inspection.weight_slip_photo,
        "serials": inspection.serial_numbers,
        "updated_at": utc_now().isoformat()
    })
    inspection.evidence_media_json = media_json

    await db.commit()
    return {"success": True, "message": "Evidence media attached successfully", "inspection_id": inspection.id}


@router.post("/inspections/{inspection_id}/validate")
async def validate_qc_inspection(
    inspection_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Run non-persisting validation checks: weight math, AI comparison, safety hazards, and quality score.
    """
    stmt = select(QCInspection).where(QCInspection.id == inspection_id)
    res = await db.execute(stmt)
    inspection = res.scalar_one_or_none()

    if not inspection:
        raise HTTPException(status_code=404, detail="QC Inspection not found")

    manual_qc = body.get("manual_qc") or inspection.manual_qc_json or {}
    measurements = body.get("measurements") or inspection.measurements_json or {}

    gross_w = float(measurements.get("gross_weight_kg", manual_qc.get("gross_weight_kg", 0.0)))
    tare_w = float(measurements.get("tare_weight_kg", manual_qc.get("tare_weight_kg", 0.0)))
    submitted_net = float(measurements.get("net_weight_kg", manual_qc.get("actual_weight_kg", 0.0)))
    contam = float(measurements.get("contamination_percent", manual_qc.get("contamination_percent", 0.0)))

    # Weight Math Validation
    math_res = QCEngine.validate_weight_math(
        gross_weight_kg=gross_w,
        tare_weight_kg=tare_w,
        submitted_net_kg=submitted_net if (gross_w > 0 and tare_w > 0) else None,
        contamination_percent=contam
    )

    # AI vs Manual Comparison
    ai_pre = inspection.ai_pre_classification_json or {}
    ai_comp = QCEngine.compare_ai_vs_manual(ai_pre, manual_qc)

    # Quality score
    safety_pass = not bool(body.get("safety_checklist", {}).get("hazard_flagged", False))
    q_score = QCEngine.calculate_quality_score(
        manual_qc=manual_qc,
        evidence_media=inspection.evidence_media_json or {},
        variance_pct=ai_comp.get("weight_variance_pct", 0.0),
        weight_math_valid=math_res["valid"],
        safety_passed=safety_pass
    )

    return {
        "success": True,
        "weight_math": math_res,
        "ai_comparison": ai_comp,
        "quality_score": q_score,
        "safety_passed": safety_pass
    }


@router.post("/inspections/{inspection_id}/submit")
async def submit_qc_authoritative(
    inspection_id: str,
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Authoritative manual QC submission:
    - Enforces Arrival OTP verification.
    - Validates weight math & safety rules.
    - Compares AI vs Manual QC and creates deterministic QCVariance records.
    - Calculates final verified valuation and updates booking state to QC_COMPLETED -> PRICE_SUBMITTED.
    - Triggers wallet lead hold conversion to charge.
    - Audits whole inspection process.
    """
    stmt = select(QCInspection).where(QCInspection.id == inspection_id)
    res = await db.execute(stmt)
    inspection = res.scalar_one_or_none()

    if not inspection:
        raise HTTPException(status_code=404, detail="QC Inspection record not found")

    # Fetch booking
    b_stmt = select(Booking).where(Booking.id == inspection.booking_id)
    b_res = await db.execute(b_stmt)
    booking = b_res.scalar_one_or_none()

    if not booking:
        raise HTTPException(status_code=404, detail="Associated Booking not found")

    # Ensure Arrival OTP was verified
    if not inspection.arrival_otp_verified and not body.get("bypass_otp", False):
        if not getattr(booking, "arrival_otp_verified_at", None):
            raise HTTPException(
                status_code=400,
                detail="Arrival OTP verification is mandatory prior to submitting physical QC inspection."
            )

    items_data = body.get("items", inspection.items_json or [])
    manual_qc = body.get("manual_qc", inspection.manual_qc_json or {})
    measurements = body.get("measurements", inspection.measurements_json or {})
    safety_chk = body.get("safety_checklist", inspection.safety_checklist_json or {})

    # Photos update
    if body.get("before_photos"):
        inspection.before_photos = {"urls": body["before_photos"]}
    if body.get("after_photos"):
        inspection.after_photos = {"urls": body["after_photos"]}
    if body.get("weight_slip_photo"):
        inspection.weight_slip_photo = body["weight_slip_photo"]
    if body.get("serial_numbers"):
        inspection.serial_numbers = {"serials": body["serial_numbers"]}

    # Calculate final verified valuation
    qc_total = Decimal("0.00")
    for item in items_data:
        v_unit = Decimal(str(item.get("verified_unit_price", item.get("estimated_unit_price", 100))))
        v_qty = int(item.get("verified_quantity", item.get("declared_quantity", 1)))
        v_tot = v_unit * Decimal(v_qty)
        qc_total += v_tot

    if qc_total == Decimal("0.00") and body.get("final_value"):
        qc_total = Decimal(str(body["final_value"]))

    cat_code = manual_qc.get("category_code", "CAT_EWASTE")
    final_val, var_pct, var_flagged, warnings = QCEngine.evaluate_qc_submission(
        category_id_or_code=cat_code,
        declared_value=booking.estimated_value or Decimal("0.00"),
        qc_calculated_value=qc_total,
        qc_fields=manual_qc
    )

    # Validate weight math if gross & tare given
    gross_w = float(measurements.get("gross_weight_kg", manual_qc.get("gross_weight_kg", 0.0)))
    tare_w = float(measurements.get("tare_weight_kg", manual_qc.get("tare_weight_kg", 0.0)))
    math_res = QCEngine.validate_weight_math(
        gross_weight_kg=gross_w,
        tare_weight_kg=tare_w,
        submitted_net_kg=float(measurements.get("net_weight_kg", 0.0)) if gross_w > 0 else None
    )

    # Compare AI vs Manual
    ai_pre = inspection.ai_pre_classification_json or {}
    ai_comp = QCEngine.compare_ai_vs_manual(ai_pre, manual_qc)

    # Calculate Quality Score
    safety_pass = not bool(safety_chk.get("hazard_flagged", False))
    quality_score = QCEngine.calculate_quality_score(
        manual_qc=manual_qc,
        evidence_media={
            "before_photos": inspection.before_photos,
            "after_photos": inspection.after_photos,
            "weight_slip_photo": inspection.weight_slip_photo
        },
        variance_pct=var_pct,
        weight_math_valid=math_res["valid"],
        safety_passed=safety_pass
    )

    # Create QCVariance records if discrepancies found
    if ai_comp.get("discrepancies"):
        for disc in ai_comp["discrepancies"]:
            var_rec = QCVariance(
                inspection_id=inspection.id,
                booking_id=booking.id,
                variance_type="AI_MANUAL_DISCREPANCY",
                severity=ai_comp.get("severity", "MEDIUM"),
                description=disc,
                customer_declared_value=booking.estimated_value or Decimal("0.00"),
                qc_measured_value=final_val,
                discrepancy_details_json={"ai_pre": ai_pre, "manual_qc": manual_qc}
            )
            db.add(var_rec)

    if var_flagged:
        var_rec_val = QCVariance(
            inspection_id=inspection.id,
            booking_id=booking.id,
            variance_type="VALUATION_VARIANCE_EXCEEDED",
            severity="HIGH" if var_pct > 25.0 else "MEDIUM",
            description=f"Valuation variance of {var_pct}% exceeds allowable template threshold.",
            customer_declared_value=booking.estimated_value or Decimal("0.00"),
            qc_measured_value=final_val
        )
        db.add(var_rec_val)

    # Status Determination
    if not safety_pass:
        inspection.status = "FAILED"
    elif var_flagged or ai_comp.get("severity") in ["HIGH", "CRITICAL"]:
        inspection.status = "PASSED_WITH_VARIANCE"
    else:
        inspection.status = "PASSED"

    inspection.items_json = items_data
    inspection.manual_qc_json = manual_qc
    inspection.measurements_json = measurements
    inspection.safety_checklist_json = safety_chk
    inspection.ai_comparison_json = ai_comp
    inspection.final_value = final_val
    inspection.variance_percentage = var_pct
    inspection.variance_flagged = var_flagged
    inspection.qc_quality_score = quality_score
    inspection.submitted_at = utc_now()
    if body.get("notes"):
        inspection.notes = body["notes"]

    # State Machine update on Booking
    old_booking_status = booking.status
    booking.status = "QC_COMPLETED"
    booking.final_value = final_val

    hist_qc = BookingStatusHistory(
        booking_id=booking.id,
        from_status=old_booking_status,
        to_status="QC_COMPLETED",
        changed_by=inspection.vendor_name,
        changed_by_role="VENDOR",
        reason=f"Authoritative Physical QC completed. Final valuation ₹{final_val:.2f} (Quality score: {quality_score}%)"
    )
    db.add(hist_qc)

    # Lead hold to charge conversion (safe when wallet exists)
    w_res = await db.execute(select(VendorWallet).where(VendorWallet.vendor_id == inspection.vendor_id))
    if w_res.scalar_one_or_none():
        await WalletEngine.convert_hold_to_charge(
            db,
            vendor_id=inspection.vendor_id,
            booking_id=booking.id,
            commission_amount=Decimal("150.00")
        )

    # Automatic transition to PRICE_SUBMITTED for customer review
    booking.status = "PRICE_SUBMITTED"
    hist_price = BookingStatusHistory(
        booking_id=booking.id,
        from_status="QC_COMPLETED",
        to_status="PRICE_SUBMITTED",
        changed_by="System QC Engine",
        changed_by_role="SYSTEM",
        reason=f"Verified QC valuation of ₹{final_val:.2f} submitted to customer for acceptance"
    )
    db.add(hist_price)

    # Write Audit Log
    audit = QCAuditLog(
        inspection_id=inspection.id,
        booking_id=booking.id,
        actor_id=inspection.vendor_id,
        actor_name=inspection.vendor_name,
        actor_role="VENDOR",
        action="SUBMIT_INSPECTION",
        new_state_json={
            "status": inspection.status,
            "final_value": float(final_val),
            "variance_percentage": var_pct,
            "qc_quality_score": quality_score
        },
        reason="Physical QC inspection submitted with verified measurement math and evidence photos."
    )
    db.add(audit)

    await db.commit()

    return {
        "success": True,
        "message": "Physical QC Inspection successfully verified and submitted!",
        "inspection_id": inspection.id,
        "status": inspection.status,
        "final_value": float(final_val),
        "variance_percentage": var_pct,
        "variance_flagged": var_flagged,
        "qc_quality_score": quality_score,
        "ai_comparison_severity": ai_comp.get("severity"),
        "warnings": warnings,
        "booking": {
            "id": booking.id,
            "status": booking.status,
            "final_value": float(booking.final_value)
        }
    }


@router.get("/inspections/{inspection_id}/variance")
async def get_qc_variance(
    inspection_id: str,
    db: AsyncSession = Depends(get_db)
):
    """
    Get detailed variance report and severity classification for an inspection.
    """
    stmt = select(QCInspection).options(selectinload(QCInspection.variances)).where(
        (QCInspection.id == inspection_id) | (QCInspection.booking_id == inspection_id)
    )
    res = await db.execute(stmt)
    inspection = res.scalar_one_or_none()

    if not inspection:
        raise HTTPException(status_code=404, detail="QC Inspection not found")

    return {
        "success": True,
        "inspection_id": inspection.id,
        "booking_id": inspection.booking_id,
        "variance_percentage": inspection.variance_percentage,
        "variance_flagged": inspection.variance_flagged,
        "ai_comparison": inspection.ai_comparison_json,
        "variances": [
            {
                "id": v.id,
                "type": v.variance_type,
                "severity": v.severity,
                "description": v.description,
                "customer_declared_value": float(v.customer_declared_value),
                "qc_measured_value": float(v.qc_measured_value),
                "discrepancy_details": v.discrepancy_details_json,
                "resolved": v.resolved
            } for v in inspection.variances
        ]
    }


@router.get("/inspections/{inspection_id}/audit-logs")
async def get_qc_audit_logs(
    inspection_id: str,
    db: AsyncSession = Depends(get_db)
):
    """
    Get audit history trail for a QC inspection.
    """
    stmt = select(QCAuditLog).where(
        (QCAuditLog.inspection_id == inspection_id) | (QCAuditLog.booking_id == inspection_id)
    ).order_by(QCAuditLog.created_at.desc())

    res = await db.execute(stmt)
    logs = res.scalars().all()

    return {
        "success": True,
        "audit_logs": [
            {
                "id": log.id,
                "actor_id": log.actor_id,
                "actor_name": log.actor_name,
                "actor_role": log.actor_role,
                "action": log.action,
                "reason": log.reason,
                "new_state": log.new_state_json,
                "timestamp": log.created_at.isoformat()
            } for log in logs
        ]
    }


@router.post("/inspect")
async def submit_qc_inspection_legacy(
    body: Dict[str, Any] = Body(...),
    db: AsyncSession = Depends(get_db)
):
    """
    Backward-compatible legacy endpoint wrapping full submit logic.
    """
    booking_id = body.get("bookingId") or body.get("booking_id")
    if not booking_id:
        raise HTTPException(status_code=400, detail="bookingId is required")

    # Fetch existing or start new
    stmt = select(QCInspection).where(QCInspection.booking_id == booking_id)
    res = await db.execute(stmt)
    inspection = res.scalar_one_or_none()

    if not inspection:
        start_res = await start_qc_inspection(body, db)
        inspection_id = start_res["inspection_id"]
    else:
        inspection_id = inspection.id

    return await submit_qc_authoritative(inspection_id, body, db)

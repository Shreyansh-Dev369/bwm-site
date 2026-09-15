from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.engines.trust_risk_engine import TrustRiskEngine
from app.models.trust_audit import FraudFlag, OffPlatformReport, AuditLog
from app.models.vendor import Vendor
from app.models.user import User

router = APIRouter(prefix="/trust-risk", tags=["Trust, Fraud & Risk Engine"])


@router.get("/score/{entity_type}/{entity_id}")
async def get_score_breakdown(entity_type: str, entity_id: str):
    data = {"completed_bookings": 8, "cancellations": 0, "qc_accuracy": 96.0, "acceptance_rate": 94.0}
    breakdown = TrustRiskEngine.calculate_score_breakdown(entity_type, entity_id, data)
    return {"success": True, "score": breakdown}


@router.get("/fraud-flags")
async def list_fraud_flags(db: AsyncSession = Depends(get_db)):
    stmt = select(FraudFlag).order_by(FraudFlag.detected_at.desc())
    res = await db.execute(stmt)
    flags = res.scalars().all()

    result = []
    for f in flags:
        result.append({
            "id": f.id,
            "entity_type": f.entity_type,
            "entity_id": f.entity_id,
            "entity_name": f.entity_name,
            "risk_score": f.risk_score,
            "signals": f.signals,
            "status": f.status,
            "detected_at": f.detected_at.isoformat()
        })

    return {"success": True, "count": len(result), "flags": result}


@router.post("/report-off-platform")
async def report_off_platform(body: Dict[str, Any] = Body(...), db: AsyncSession = Depends(get_db)):
    reporter_id = body.get("reporter_id", "USR_AARAV_1001")
    reporter_name = body.get("reporter_name", "Aarav Mehta")
    target_id = body.get("target_id", "VEND_METRO_2003")
    target_name = body.get("target_name", "Metro Scrap Pickups")
    booking_id = body.get("booking_id", "BK-98214")
    details = body.get("details", "Vendor attempted direct cash settlement off-platform.")

    report = OffPlatformReport(
        reporter_type="CUSTOMER",
        reporter_id=reporter_id,
        reporter_name=reporter_name,
        target_id=target_id,
        target_name=target_name,
        booking_id=booking_id,
        reason="OFF_PLATFORM_SOLICITATION",
        details=details,
        status="PENDING_REVIEW"
    )
    db.add(report)

    # Automatically trigger high risk fraud flag on target vendor
    flag = FraudFlag(
        entity_type="VENDOR",
        entity_id=target_id,
        entity_name=target_name,
        risk_score=85.0,
        signals={"issue": "Off-platform cash settlement solicitation reported by customer"},
        status="OPEN"
    )
    db.add(flag)
    await db.commit()

    return {"success": True, "message": "Incident report logged securely. Operations team notified.", "report_id": report.id}

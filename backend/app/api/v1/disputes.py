from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from app.core.database import get_db
from app.models.disputes import Dispute, DisputeTimeline

router = APIRouter(prefix="/disputes", tags=["Disputes & Support Escalation"])


class CreateDisputeRequest(BaseModel):
    booking_id: str
    raised_by_id: str
    raised_by_role: str  # CUSTOMER, VENDOR
    raised_by_name: str
    against_id: Optional[str] = None
    against_name: Optional[str] = None
    category: str
    title: str
    description: str
    evidence_urls: Optional[Dict[str, Any]] = None


class AddDisputeTimelineRequest(BaseModel):
    actor_id: str
    actor_name: str
    actor_role: str
    action: str
    comment: str
    attachments: Optional[Dict[str, Any]] = None


class ResolveDisputeRequest(BaseModel):
    agent_id: str
    agent_name: str
    resolution_summary: str


@router.post("")
async def create_dispute(req: CreateDisputeRequest, db: AsyncSession = Depends(get_db)):
    """
    Raises a new dispute for a booking (Low valuation, wrong weight, vendor conduct, payment issue, etc.).
    """
    dispute = Dispute(
        booking_id=req.booking_id,
        raised_by_id=req.raised_by_id,
        raised_by_role=req.raised_by_role,
        raised_by_name=req.raised_by_name,
        against_id=req.against_id,
        against_name=req.against_name,
        category=req.category,
        title=req.title,
        description=req.description,
        evidence_urls=req.evidence_urls,
        status="OPEN"
    )
    db.add(dispute)
    await db.flush()

    timeline = DisputeTimeline(
        dispute_id=dispute.id,
        actor_id=req.raised_by_id,
        actor_name=req.raised_by_name,
        actor_role=req.raised_by_role,
        action="DISPUTE_RAISED",
        comment=req.description,
        attachments=req.evidence_urls
    )
    db.add(timeline)
    await db.commit()

    return {
        "success": True,
        "dispute_id": dispute.id,
        "status": dispute.status,
        "message": "Dispute case registered successfully and routed to operations team."
    }


@router.get("")
async def list_disputes(booking_id: Optional[str] = None, user_id: Optional[str] = None, db: AsyncSession = Depends(get_db)):
    """
    Lists disputes filtered by booking or user.
    """
    stmt = select(Dispute)
    if booking_id:
        stmt = stmt.where(Dispute.booking_id == booking_id)
    if user_id:
        stmt = stmt.where((Dispute.raised_by_id == user_id) | (Dispute.against_id == user_id))

    stmt = stmt.order_by(Dispute.created_at.desc())
    res = await db.execute(stmt)
    disputes = res.scalars().all()

    return {
        "success": True,
        "count": len(disputes),
        "disputes": [
            {
                "id": d.id,
                "booking_id": d.booking_id,
                "raised_by_id": d.raised_by_id,
                "raised_by_name": d.raised_by_name,
                "raised_by_role": d.raised_by_role,
                "against_name": d.against_name,
                "category": d.category,
                "title": d.title,
                "status": d.status,
                "created_at": d.created_at.isoformat()
            }
            for d in disputes
        ]
    }


@router.get("/{dispute_id}")
async def get_dispute_detail(dispute_id: str, db: AsyncSession = Depends(get_db)):
    """
    Gets detailed information and history timeline for a dispute.
    """
    stmt = select(Dispute).where(Dispute.id == dispute_id)
    res = await db.execute(stmt)
    dispute = res.scalar_one_or_none()

    if not dispute:
        raise HTTPException(status_code=404, detail="Dispute not found")

    t_stmt = select(DisputeTimeline).where(DisputeTimeline.dispute_id == dispute_id).order_by(DisputeTimeline.created_at.asc())
    t_res = await db.execute(t_stmt)
    timeline = t_res.scalars().all()

    return {
        "success": True,
        "dispute": {
            "id": dispute.id,
            "booking_id": dispute.booking_id,
            "raised_by_id": dispute.raised_by_id,
            "raised_by_name": dispute.raised_by_name,
            "raised_by_role": dispute.raised_by_role,
            "against_id": dispute.against_id,
            "against_name": dispute.against_name,
            "category": dispute.category,
            "title": dispute.title,
            "description": dispute.description,
            "evidence_urls": dispute.evidence_urls,
            "status": dispute.status,
            "assigned_agent_name": dispute.assigned_agent_name,
            "resolution_summary": dispute.resolution_summary,
            "created_at": dispute.created_at.isoformat(),
            "timeline": [
                {
                    "id": t.id,
                    "actor_name": t.actor_name,
                    "actor_role": t.actor_role,
                    "action": t.action,
                    "comment": t.comment,
                    "attachments": t.attachments,
                    "created_at": t.created_at.isoformat()
                }
                for t in timeline
            ]
        }
    }


@router.post("/{dispute_id}/timeline")
async def add_dispute_timeline(dispute_id: str, req: AddDisputeTimelineRequest, db: AsyncSession = Depends(get_db)):
    """
    Adds a new comment or evidence update to a dispute.
    """
    stmt = select(Dispute).where(Dispute.id == dispute_id)
    res = await db.execute(stmt)
    dispute = res.scalar_one_or_none()

    if not dispute:
        raise HTTPException(status_code=404, detail="Dispute not found")

    timeline = DisputeTimeline(
        dispute_id=dispute.id,
        actor_id=req.actor_id,
        actor_name=req.actor_name,
        actor_role=req.actor_role,
        action=req.action,
        comment=req.comment,
        attachments=req.attachments
    )
    db.add(timeline)
    await db.commit()

    return {"success": True, "message": "Dispute timeline updated successfully."}


@router.post("/{dispute_id}/resolve")
async def resolve_dispute(dispute_id: str, req: ResolveDisputeRequest, db: AsyncSession = Depends(get_db)):
    """
    Resolves a dispute case.
    """
    stmt = select(Dispute).where(Dispute.id == dispute_id)
    res = await db.execute(stmt)
    dispute = res.scalar_one_or_none()

    if not dispute:
        raise HTTPException(status_code=404, detail="Dispute not found")

    dispute.status = "RESOLVED"
    dispute.assigned_agent_id = req.agent_id
    dispute.assigned_agent_name = req.agent_name
    dispute.resolution_summary = req.resolution_summary

    from datetime import datetime, timezone
    dispute.resolved_at = datetime.now(timezone.utc)

    timeline = DisputeTimeline(
        dispute_id=dispute.id,
        actor_id=req.agent_id,
        actor_name=req.agent_name,
        actor_role="SUPPORT_MANAGER",
        action="DISPUTE_RESOLVED",
        comment=req.resolution_summary
    )
    db.add(timeline)
    await db.commit()

    return {"success": True, "dispute_id": dispute.id, "status": "RESOLVED"}

from typing import Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.models.trust_audit import Notification

router = APIRouter(prefix="/notifications", tags=["Event Notifications"])


@router.get("")
async def get_user_notifications(
    user_id: str = Query("USR_AARAV_1001"),
    unread_only: bool = False,
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Notification).where(Notification.user_id == user_id)
    if unread_only:
        stmt = stmt.where(Notification.is_read.is_(False))
    stmt = stmt.order_by(Notification.created_at.desc())

    res = await db.execute(stmt)
    notifications = res.scalars().all()

    result = []
    for n in notifications:
        result.append({
            "id": n.id,
            "title": n.title,
            "message": n.message,
            "body": n.message,
            "channel": n.channel,
            "event_type": n.event_type,
            "is_read": n.is_read,
            "created_at": n.created_at.isoformat()
        })

    return {"success": True, "count": len(result), "notifications": result}


@router.get("/{recipient_id}")
async def get_user_notifications_by_path(
    recipient_id: str,
    unread_only: bool = False,
    db: AsyncSession = Depends(get_db),
):
    return await get_user_notifications(user_id=recipient_id, unread_only=unread_only, db=db)

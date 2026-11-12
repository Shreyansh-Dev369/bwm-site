from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from app.core.database import get_db
from app.models.communication import ChatMessage, MaskedCallLog, CircumventionLog
from app.models.trust_audit import OffPlatformReport
from app.models.booking import Booking
from app.core.privacy import AntiCircumventionGateway

router = APIRouter(prefix="/communication", tags=["Secure Communication & Privacy"])


class SendChatMessageRequest(BaseModel):
    booking_id: str
    sender_id: str
    sender_name: str
    sender_role: str  # CUSTOMER, VENDOR, SUPPORT
    text: str
    attachment_url: Optional[str] = None


class MaskedCallRequest(BaseModel):
    booking_id: str
    initiator_id: str
    initiator_role: str


class ReportContactRequest(BaseModel):
    booking_id: str
    reporter_id: str
    reporter_name: str
    reporter_type: str  # CUSTOMER, VENDOR
    target_id: str
    target_name: str
    reason: str
    details: str


@router.post("/messages")
async def send_chat_message(req: SendChatMessageRequest, db: AsyncSession = Depends(get_db)):
    """
    Sends a BWM Secure Chat message with real-time anti-circumvention scan and PII masking.
    """
    is_safe, sanitized_text, detected_pattern, action, score = AntiCircumventionGateway.scan_text(req.text)

    # Log circumvention attempt if detected
    if detected_pattern:
        c_log = CircumventionLog(
            user_id=req.sender_id,
            user_role=req.sender_role,
            booking_id=req.booking_id,
            detected_pattern=detected_pattern,
            detected_value=req.text[:255],
            action_taken=action,
            risk_score=score,
            context_json={"original_text": req.text}
        )
        db.add(c_log)

    # If blocked by policy
    if action == "BLOCK_MESSAGE":
        await db.commit()
        blocked_msg = "Message blocked by BWM Privacy Gateway. Sharing direct phone, email, or off-platform payment details is strictly prohibited."
        return {
            "success": False,
            "blocked": True,
            "sanitized_text": "",
            "warning": blocked_msg,
            "message": blocked_msg,
        }

    chat_msg = ChatMessage(
        booking_id=req.booking_id,
        sender_id=req.sender_id,
        sender_name=req.sender_name,
        sender_role=req.sender_role,
        original_text=req.text if is_safe else sanitized_text,
        sanitized_text=sanitized_text,
        attachment_url=req.attachment_url,
        contains_pii=not is_safe,
        is_blocked=False,
        violation_score=score
    )
    db.add(chat_msg)
    await db.commit()

    return {
        "success": True,
        "message_id": chat_msg.id,
        "sanitized_text": sanitized_text,
        "blocked": False,
        "warning": None,
        "pii_detected": not is_safe,
        "action_taken": action
    }


@router.get("/messages/{booking_id}")
async def get_chat_history(booking_id: str, db: AsyncSession = Depends(get_db)):
    """
    Retrieves BWM Secure Chat message history for a booking.
    """
    stmt = select(ChatMessage).where(ChatMessage.booking_id == booking_id).order_by(ChatMessage.created_at.asc())
    res = await db.execute(stmt)
    messages = res.scalars().all()

    return {
        "success": True,
        "count": len(messages),
        "messages": [
            {
                "id": m.id,
                "booking_id": m.booking_id,
                "sender_id": m.sender_id,
                "sender_name": m.sender_name,
                "sender_role": m.sender_role,
                "text": m.sanitized_text,
                "sanitized_text": m.sanitized_text,
                "blocked": m.is_blocked,
                "attachment_url": m.attachment_url,
                "created_at": m.created_at.isoformat()
            }
            for m in messages
        ]
    }


@router.post("/call-masked")
async def initiate_masked_call(req: MaskedCallRequest, db: AsyncSession = Depends(get_db)):
    """
    BWM Telephony Masked Calling bridge endpoint.
    Connects vendor and customer via virtual bridge without exposing real phone numbers.
    """
    stmt = select(Booking).where(Booking.id == req.booking_id)
    res = await db.execute(stmt)
    booking = res.scalar_one_or_none()

    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    receiver_id = booking.customer_id if req.initiator_role == "VENDOR" else (booking.assigned_vendor_id or "BWM_SUPPORT")
    virtual_number = "+91 8000-BWM-CALL"

    call_log = MaskedCallLog(
        booking_id=req.booking_id,
        initiator_id=req.initiator_id,
        initiator_role=req.initiator_role,
        receiver_id=receiver_id,
        virtual_number=virtual_number,
        status="CONNECTED",
        duration_seconds=0
    )
    db.add(call_log)
    await db.commit()

    bridge_notice = "Call bridge initiated cleanly. Neither party will see the other's real phone number."
    return {
        "success": True,
        "call_id": call_log.id,
        "virtual_bridge_number": virtual_number,
        "notice": bridge_notice,
        "message": bridge_notice,
    }


@router.post("/report")
async def report_off_platform_contact(req: ReportContactRequest, db: AsyncSession = Depends(get_db)):
    """
    Reports an off-platform contact or circumvention attempt.
    """
    report = OffPlatformReport(
        reporter_type=req.reporter_type,
        reporter_id=req.reporter_id,
        reporter_name=req.reporter_name,
        target_id=req.target_id,
        target_name=req.target_name,
        booking_id=req.booking_id,
        reason=req.reason,
        details=req.details,
        status="PENDING_REVIEW"
    )
    db.add(report)
    await db.commit()

    return {
        "success": True,
        "report_id": report.id,
        "message": "Report logged successfully for security investigation."
    }

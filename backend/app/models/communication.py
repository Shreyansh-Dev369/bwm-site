import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import String, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    booking_id: Mapped[str] = mapped_column(String(36), ForeignKey("bookings.id", ondelete="CASCADE"), index=True)
    sender_id: Mapped[str] = mapped_column(String(36), index=True)
    sender_name: Mapped[str] = mapped_column(String(255))
    sender_role: Mapped[str] = mapped_column(String(50))  # CUSTOMER, VENDOR, SUPPORT, SYSTEM
    original_text: Mapped[str] = mapped_column(Text)
    sanitized_text: Mapped[str] = mapped_column(Text)
    attachment_url: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    contains_pii: Mapped[bool] = mapped_column(Boolean, default=False)
    is_blocked: Mapped[bool] = mapped_column(Boolean, default=False)
    violation_score: Mapped[float] = mapped_column(default=0.0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)


class MaskedCallLog(Base):
    __tablename__ = "masked_call_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    booking_id: Mapped[str] = mapped_column(String(36), ForeignKey("bookings.id"), index=True)
    initiator_id: Mapped[str] = mapped_column(String(36), index=True)
    initiator_role: Mapped[str] = mapped_column(String(50))
    receiver_id: Mapped[str] = mapped_column(String(36), index=True)
    virtual_number: Mapped[str] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(30), default="INITIATED")  # INITIATED, CONNECTED, COMPLETED, FAILED
    duration_seconds: Mapped[int] = mapped_column(default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class CircumventionLog(Base):
    __tablename__ = "circumvention_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(36), index=True)
    user_role: Mapped[str] = mapped_column(String(50))
    booking_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    detected_pattern: Mapped[str] = mapped_column(String(100))  # PHONE, EMAIL, UPI, WHATSAPP, QR, TELEGRAM
    detected_value: Mapped[str] = mapped_column(String(255))
    action_taken: Mapped[str] = mapped_column(String(50))  # ALLOW, WARN, MASK, BLOCK_MESSAGE, FLAG, RESTRICT, SUSPEND
    risk_score: Mapped[float] = mapped_column(default=0.0)
    context_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)

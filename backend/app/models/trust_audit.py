import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import String, Boolean, DateTime, ForeignKey, Text, Float, JSON
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(36), index=True)
    user_name: Mapped[str] = mapped_column(String(255))
    user_role: Mapped[str] = mapped_column(String(50))
    action: Mapped[str] = mapped_column(String(100), index=True)
    entity_type: Mapped[str] = mapped_column(String(50), index=True)
    entity_id: Mapped[str] = mapped_column(String(36), index=True)
    old_value: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    new_value: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    ip_address: Mapped[Optional[str]] = mapped_column(String(45), nullable=True)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)


class FraudFlag(Base):
    __tablename__ = "fraud_flags"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    entity_type: Mapped[str] = mapped_column(String(50), index=True)  # VENDOR, CUSTOMER, BOOKING, WALLET
    entity_id: Mapped[str] = mapped_column(String(36), index=True)
    entity_name: Mapped[str] = mapped_column(String(255))
    risk_score: Mapped[float] = mapped_column(default=0.0)
    signals: Mapped[dict] = mapped_column(JSON)
    status: Mapped[str] = mapped_column(String(30), default="OPEN", index=True)  # OPEN, UNDER_REVIEW, DISMISSED, ACTION_TAKEN
    detected_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class OffPlatformReport(Base):
    __tablename__ = "off_platform_reports"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    reporter_type: Mapped[str] = mapped_column(String(20))  # CUSTOMER, VENDOR
    reporter_id: Mapped[str] = mapped_column(String(36), index=True)
    reporter_name: Mapped[str] = mapped_column(String(255))
    target_id: Mapped[str] = mapped_column(String(36), index=True)
    target_name: Mapped[str] = mapped_column(String(255))
    booking_id: Mapped[str] = mapped_column(String(36), index=True)
    reason: Mapped[str] = mapped_column(String(100))
    details: Mapped[Text] = mapped_column(Text)
    evidence_photo: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    status: Mapped[str] = mapped_column(String(30), default="PENDING_REVIEW", index=True)
    reported_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class Notification(Base):
    __tablename__ = "notifications"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(36), index=True)
    title: Mapped[str] = mapped_column(String(255))
    message: Mapped[Text] = mapped_column(Text)
    channel: Mapped[str] = mapped_column(String(30), default="IN_APP")  # IN_APP, PUSH, SMS, WHATSAPP, EMAIL
    event_type: Mapped[str] = mapped_column(String(50))
    is_read: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class AIExecutionRecord(Base):
    __tablename__ = "ai_execution_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    provider: Mapped[str] = mapped_column(String(50), index=True)
    model_version: Mapped[str] = mapped_column(String(50))
    input_reference: Mapped[str] = mapped_column(String(512))
    task_type: Mapped[str] = mapped_column(String(50))  # VISION_CLASSIFICATION, OCR_EXTRACTION, COPILOT
    output_json: Mapped[dict] = mapped_column(JSON)
    confidence: Mapped[float] = mapped_column(default=0.0)
    requires_human_review: Mapped[bool] = mapped_column(Boolean, default=False)
    human_override: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    final_decision: Mapped[str] = mapped_column(String(50), default="AI_RECOMMENDED")
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)

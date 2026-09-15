import uuid
from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import String, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Dispute(Base):
    __tablename__ = "disputes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    booking_id: Mapped[str] = mapped_column(String(36), ForeignKey("bookings.id"), index=True)
    raised_by_id: Mapped[str] = mapped_column(String(36), index=True)
    raised_by_role: Mapped[str] = mapped_column(String(50))  # CUSTOMER, VENDOR
    raised_by_name: Mapped[str] = mapped_column(String(255))
    against_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    against_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    category: Mapped[str] = mapped_column(String(50), index=True)  # LOW_VALUATION, WRONG_WEIGHT, WRONG_CLASSIFICATION, PICKUP_ISSUE, VENDOR_CONDUCT, MISSING_MATERIAL, PAYMENT_ISSUE
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[Text] = mapped_column(Text)
    evidence_urls: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)  # {"photos": [...], "documents": [...]}
    status: Mapped[str] = mapped_column(String(30), default="OPEN", index=True)  # OPEN, UNDER_REVIEW, AWAITING_EVIDENCE, RESOLVED, DISMISSED, ESCALATED
    assigned_agent_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    assigned_agent_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    resolution_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    resolved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    timeline_entries: Mapped[List["DisputeTimeline"]] = relationship("DisputeTimeline", back_populates="dispute", cascade="all, delete-orphan")


class DisputeTimeline(Base):
    __tablename__ = "dispute_timeline"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    dispute_id: Mapped[str] = mapped_column(String(36), ForeignKey("disputes.id", ondelete="CASCADE"), index=True)
    actor_id: Mapped[str] = mapped_column(String(36))
    actor_name: Mapped[str] = mapped_column(String(255))
    actor_role: Mapped[str] = mapped_column(String(50))
    action: Mapped[str] = mapped_column(String(100))
    comment: Mapped[Text] = mapped_column(Text)
    attachments: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    dispute: Mapped["Dispute"] = relationship("Dispute", back_populates="timeline_entries")

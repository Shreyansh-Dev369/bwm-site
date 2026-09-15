import uuid
from decimal import Decimal
from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import String, DateTime, ForeignKey, Numeric, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Lead(Base):
    __tablename__ = "leads"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    booking_id: Mapped[str] = mapped_column(String(36), ForeignKey("bookings.id", ondelete="CASCADE"), unique=True, index=True)
    booking_number: Mapped[str] = mapped_column(String(50), index=True)
    category_summary: Mapped[str] = mapped_column(String(255))
    area_name: Mapped[str] = mapped_column(String(255))
    pincode: Mapped[str] = mapped_column(String(10), index=True)
    approx_distance_km: Mapped[float] = mapped_column(default=0.0)
    scheduled_date: Mapped[str] = mapped_column(String(20))
    scheduled_slot: Mapped[str] = mapped_column(String(50))
    estimated_value: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0.00"))
    lead_fee: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("250.00"))
    status: Mapped[str] = mapped_column(String(30), default="NEW", index=True)  # NEW, BROADCASTED, ACCEPTED, EXPIRED
    accepted_vendor_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("vendors.id"), nullable=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    recipients: Mapped[List["LeadRecipient"]] = relationship("LeadRecipient", back_populates="lead", cascade="all, delete-orphan")


class LeadRecipient(Base):
    __tablename__ = "lead_recipients"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    lead_id: Mapped[str] = mapped_column(String(36), ForeignKey("leads.id", ondelete="CASCADE"), index=True)
    vendor_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendors.id", ondelete="CASCADE"), index=True)
    vendor_name: Mapped[str] = mapped_column(String(255))
    notified_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    viewed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    responded_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    status: Mapped[str] = mapped_column(String(30), default="NOTIFIED", index=True)  # NEW, NOTIFIED, VIEWED, ACCEPTED, REJECTED, EXPIRED, LOST

    lead: Mapped["Lead"] = relationship("Lead", back_populates="recipients")

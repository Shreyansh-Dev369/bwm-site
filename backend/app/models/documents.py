import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import String, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class PlatformDocument(Base):
    __tablename__ = "platform_documents"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    booking_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("bookings.id"), nullable=True, index=True)
    user_id: Mapped[str] = mapped_column(String(36), index=True)
    user_role: Mapped[str] = mapped_column(String(50))  # CUSTOMER, VENDOR
    doc_type: Mapped[str] = mapped_column(String(50), index=True)  # INVOICE, PAYMENT_RECEIPT, FORM_6_MANIFEST, RECYCLING_CERTIFICATE, DATA_DESTRUCTION_CERTIFICATE, COMPLIANCE_DOC
    document_number: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    title: Mapped[str] = mapped_column(String(255))
    file_url: Mapped[str] = mapped_column(String(512))
    status: Mapped[str] = mapped_column(String(30), default="GENERATED", index=True)  # DRAFT, GENERATED, ISSUED, VERIFIED, EXPIRED
    metadata_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    issued_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

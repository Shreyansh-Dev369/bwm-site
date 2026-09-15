import uuid
from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import String, Boolean, DateTime, ForeignKey, Text, Float, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Vendor(Base):
    __tablename__ = "vendors"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True)
    vendor_type: Mapped[str] = mapped_column(String(20), default="B2C", index=True)  # B2C, B2B
    legal_name: Mapped[str] = mapped_column(String(255))
    display_name: Mapped[str] = mapped_column(String(255))
    approval_status: Mapped[str] = mapped_column(String(30), default="APPROVED", index=True)  # PENDING, APPROVED, REJECTED, DOCS_REQUIRED
    operational_status: Mapped[str] = mapped_column(String(30), default="ACTIVE")  # ACTIVE, RESTRICTED, FROZEN, SUSPENDED
    online_status: Mapped[str] = mapped_column(String(20), default="ONLINE")  # ONLINE, OFFLINE
    trust_score: Mapped[float] = mapped_column(default=95.0)
    performance_score: Mapped[float] = mapped_column(default=92.0)
    compliance_status: Mapped[str] = mapped_column(String(30), default="COMPLIANT")
    capacity: Mapped[int] = mapped_column(default=10)
    current_load: Mapped[int] = mapped_column(default=0)
    service_radius_km: Mapped[float] = mapped_column(default=15.0)
    service_pincodes: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    lat: Mapped[float] = mapped_column(default=19.0760)
    lng: Mapped[float] = mapped_column(default=72.8777)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    user: Mapped["User"] = relationship("User", back_populates="vendor")
    documents: Mapped[List["VendorDocument"]] = relationship("VendorDocument", back_populates="vendor")
    bank_account: Mapped[Optional["VendorBankAccount"]] = relationship("VendorBankAccount", back_populates="vendor", uselist=False)
    wallet: Mapped[Optional["VendorWallet"]] = relationship("VendorWallet", back_populates="vendor", uselist=False)


class VendorDocument(Base):
    __tablename__ = "vendor_documents"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    vendor_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendors.id", ondelete="CASCADE"), index=True)
    doc_type: Mapped[str] = mapped_column(String(50))  # PAN, GST, ADDRESS_PROOF, BANK_PROOF, EPR_AUTHORIZATION, TRADE_LICENCE
    title: Mapped[str] = mapped_column(String(255))
    document_url: Mapped[str] = mapped_column(String(512))
    status: Mapped[str] = mapped_column(String(30), default="VERIFIED")  # PENDING, VERIFIED, REJECTED
    ocr_extracted_data: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    expiry_date: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    rejection_comment: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    reviewed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    reviewed_by: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    vendor: Mapped["Vendor"] = relationship("Vendor", back_populates="documents")


class VendorBankAccount(Base):
    __tablename__ = "vendor_bank_accounts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    vendor_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendors.id", ondelete="CASCADE"), unique=True, index=True)
    account_number: Mapped[str] = mapped_column(String(50))
    ifsc_code: Mapped[str] = mapped_column(String(20))
    account_holder_name: Mapped[str] = mapped_column(String(255))
    bank_name: Mapped[str] = mapped_column(String(255))
    is_verified: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    vendor: Mapped["Vendor"] = relationship("Vendor", back_populates="bank_account")

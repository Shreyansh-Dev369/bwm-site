import uuid
from decimal import Decimal
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from sqlalchemy import String, Boolean, DateTime, ForeignKey, Text, Numeric, JSON, Integer, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class QCTemplate(Base):
    __tablename__ = "qc_templates"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    code: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    category_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("material_categories.id", ondelete="CASCADE"), nullable=True, index=True)
    subcategory_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("material_subcategories.id", ondelete="SET NULL"), nullable=True, index=True)
    material_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("materials.id", ondelete="SET NULL"), nullable=True, index=True)

    version: Mapped[int] = mapped_column(Integer, default=1)
    variance_threshold_percent: Mapped[float] = mapped_column(Float, default=15.0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    safety_rules_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    measurement_rules_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    media_rules_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    valuation_rules_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    schema_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    versions: Mapped[List["QCTemplateVersion"]] = relationship("QCTemplateVersion", back_populates="template", cascade="all, delete-orphan")
    sections: Mapped[List["QCSection"]] = relationship("QCSection", back_populates="template", cascade="all, delete-orphan", order_by="QCSection.display_order")
    fields: Mapped[List["QCField"]] = relationship("QCField", back_populates="template", cascade="all, delete-orphan", order_by="QCField.display_order")
    inspections: Mapped[List["QCInspection"]] = relationship("QCInspection", back_populates="template")


class QCTemplateVersion(Base):
    __tablename__ = "qc_template_versions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    template_id: Mapped[str] = mapped_column(String(36), ForeignKey("qc_templates.id", ondelete="CASCADE"), index=True)
    version: Mapped[int] = mapped_column(Integer, default=1)
    schema_json: Mapped[dict] = mapped_column(JSON)
    change_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    created_by: Mapped[str] = mapped_column(String(255), default="SYSTEM")

    template: Mapped["QCTemplate"] = relationship("QCTemplate", back_populates="versions")


class QCSection(Base):
    __tablename__ = "qc_sections"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    template_id: Mapped[str] = mapped_column(String(36), ForeignKey("qc_templates.id", ondelete="CASCADE"), index=True)
    code: Mapped[str] = mapped_column(String(100), index=True)
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    template: Mapped["QCTemplate"] = relationship("QCTemplate", back_populates="sections")
    fields: Mapped[List["QCField"]] = relationship("QCField", back_populates="section", cascade="all, delete-orphan", order_by="QCField.display_order")


class QCField(Base):
    __tablename__ = "qc_fields"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    section_id: Mapped[str] = mapped_column(String(36), ForeignKey("qc_sections.id", ondelete="CASCADE"), index=True)
    template_id: Mapped[str] = mapped_column(String(36), ForeignKey("qc_templates.id", ondelete="CASCADE"), index=True)
    field_code: Mapped[str] = mapped_column(String(100), index=True)
    label: Mapped[str] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    field_type: Mapped[str] = mapped_column(String(50), default="text")
    unit: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    required: Mapped[bool] = mapped_column(Boolean, default=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0)

    options_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    validation_rules_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    conditional_logic_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    is_safety_critical: Mapped[bool] = mapped_column(Boolean, default=False)
    is_valuation_relevant: Mapped[bool] = mapped_column(Boolean, default=True)
    is_ai_comparable: Mapped[bool] = mapped_column(Boolean, default=True)

    section: Mapped["QCSection"] = relationship("QCSection", back_populates="fields")
    template: Mapped["QCTemplate"] = relationship("QCTemplate", back_populates="fields")


class QCInspection(Base):
    __tablename__ = "qc_inspections"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    booking_id: Mapped[str] = mapped_column(String(36), ForeignKey("bookings.id"), unique=True, index=True)
    vendor_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendors.id"), index=True)
    vendor_name: Mapped[str] = mapped_column(String(255))

    template_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("qc_templates.id", ondelete="SET NULL"), nullable=True, index=True)
    template_version: Mapped[int] = mapped_column(Integer, default=1)
    status: Mapped[str] = mapped_column(String(50), default="DRAFT", index=True)  # DRAFT, IN_PROGRESS, PENDING_EVIDENCE, PENDING_REVIEW, PASSED, PASSED_WITH_VARIANCE, FAILED, REQUIRES_REINSPECTION, CANCELLED

    arrival_otp_verified: Mapped[bool] = mapped_column(Boolean, default=False)

    items_json: Mapped[dict] = mapped_column(JSON, default=dict)
    before_photos: Mapped[dict] = mapped_column(JSON, default=dict)
    after_photos: Mapped[dict] = mapped_column(JSON, default=dict)
    weight_slip_photo: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    serial_numbers: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    customer_declaration_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    manual_qc_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    ai_pre_classification_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    ai_comparison_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    measurements_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    safety_checklist_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    evidence_media_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    variance_summary_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    qc_quality_score: Mapped[float] = mapped_column(Float, default=100.0)
    estimated_value: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0.00"))
    final_value: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0.00"))
    variance_percentage: Mapped[float] = mapped_column(Float, default=0.0)
    variance_flagged: Mapped[bool] = mapped_column(Boolean, default=False)
    override_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    notes: Mapped[Text] = mapped_column(Text, default="")

    started_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)
    approved_by: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    template: Mapped[Optional["QCTemplate"]] = relationship("QCTemplate", back_populates="inspections")
    variances: Mapped[List["QCVariance"]] = relationship("QCVariance", back_populates="inspection", cascade="all, delete-orphan")
    audit_logs: Mapped[List["QCAuditLog"]] = relationship("QCAuditLog", back_populates="inspection", cascade="all, delete-orphan")


class QCVariance(Base):
    __tablename__ = "qc_variances"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    inspection_id: Mapped[str] = mapped_column(String(36), ForeignKey("qc_inspections.id", ondelete="CASCADE"), index=True)
    booking_id: Mapped[str] = mapped_column(String(36), ForeignKey("bookings.id", ondelete="CASCADE"), index=True)
    variance_type: Mapped[str] = mapped_column(String(50), index=True)  # MATERIAL_MISMATCH, QUANTITY_MISMATCH, WEIGHT_MISMATCH, CONDITION_MISMATCH, MISSING_ACCESSORIES, DAMAGE_VARIANCE, SAFETY_HAZARD, CONTAMINATION
    severity: Mapped[str] = mapped_column(String(20), default="MEDIUM", index=True)  # NONE, LOW, MEDIUM, HIGH, CRITICAL
    description: Mapped[str] = mapped_column(Text)
    customer_declared_value: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0.00"))
    qc_measured_value: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0.00"))
    discrepancy_details_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    resolved: Mapped[bool] = mapped_column(Boolean, default=False)
    resolved_by: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    resolved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    inspection: Mapped["QCInspection"] = relationship("QCInspection", back_populates="variances")


class QCAuditLog(Base):
    __tablename__ = "qc_audit_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    inspection_id: Mapped[str] = mapped_column(String(36), ForeignKey("qc_inspections.id", ondelete="CASCADE"), index=True)
    booking_id: Mapped[str] = mapped_column(String(36), ForeignKey("bookings.id", ondelete="CASCADE"), index=True)
    actor_id: Mapped[str] = mapped_column(String(36), index=True)
    actor_name: Mapped[str] = mapped_column(String(255))
    actor_role: Mapped[str] = mapped_column(String(50))
    action: Mapped[str] = mapped_column(String(100), index=True)
    previous_state_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    new_state_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    ip_address: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    inspection: Mapped["QCInspection"] = relationship("QCInspection", back_populates="audit_logs")


class RetentionCase(Base):
    __tablename__ = "retention_cases"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    booking_id: Mapped[str] = mapped_column(String(36), ForeignKey("bookings.id"), unique=True, index=True)
    booking_number: Mapped[str] = mapped_column(String(50), index=True)
    customer_name: Mapped[str] = mapped_column(String(255))
    customer_phone: Mapped[str] = mapped_column(String(20))
    vendor_name: Mapped[str] = mapped_column(String(255))
    original_estimate: Mapped[Decimal] = mapped_column(Numeric(18, 2))
    qc_price: Mapped[Decimal] = mapped_column(Numeric(18, 2))
    latest_revised_offer: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 2), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="OPEN_NEW", index=True)  # OPEN_NEW, CONTACTED, NEGOTIATING, REVISED_OFFER_PROPOSED, ACCEPTED, DECLINED_CLOSED
    assigned_staff_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    assigned_staff_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    sla_expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    notes_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    revisions_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


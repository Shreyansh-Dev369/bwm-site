import uuid
from decimal import Decimal
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from sqlalchemy import String, Boolean, DateTime, ForeignKey, Text, Numeric, JSON, Integer, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class MaterialCategory(Base):
    __tablename__ = "material_categories"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    code: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    icon: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0)
    b2c_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    b2b_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    hazard_class: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    compliance_class: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    subcategories: Mapped[List["MaterialSubcategory"]] = relationship("MaterialSubcategory", back_populates="category", cascade="all, delete-orphan")
    materials: Mapped[List["Material"]] = relationship("Material", back_populates="category", cascade="all, delete-orphan")


class MaterialSubcategory(Base):
    __tablename__ = "material_subcategories"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    category_id: Mapped[str] = mapped_column(String(36), ForeignKey("material_categories.id", ondelete="CASCADE"), index=True)
    code: Mapped[str] = mapped_column(String(50), index=True)
    name: Mapped[str] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    category: Mapped["MaterialCategory"] = relationship("MaterialCategory", back_populates="subcategories")
    materials: Mapped[List["Material"]] = relationship("Material", back_populates="subcategory")


class Material(Base):
    __tablename__ = "materials"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    material_code: Mapped[str] = mapped_column(String(100), unique=True, index=True)  # e.g. EW.COMPUTER.LAPTOP
    category_id: Mapped[str] = mapped_column(String(36), ForeignKey("material_categories.id", ondelete="CASCADE"), index=True)
    subcategory_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("material_subcategories.id", ondelete="SET NULL"), nullable=True, index=True)
    name: Mapped[str] = mapped_column(String(255))
    display_name: Mapped[str] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    unit: Mapped[str] = mapped_column(String(50), default="unit")  # unit, kg, ton, lot
    parent_material_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("materials.id", ondelete="SET NULL"), nullable=True, index=True)

    condition_schema: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    hazard_class: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    compliance_class: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    b2c_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    b2b_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    ai_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    human_review_required: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    version: Mapped[int] = mapped_column(Integer, default=1)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    category: Mapped["MaterialCategory"] = relationship("MaterialCategory", back_populates="materials")
    subcategory: Mapped[Optional["MaterialSubcategory"]] = relationship("MaterialSubcategory", back_populates="materials")

    variants: Mapped[List["MaterialVariant"]] = relationship("MaterialVariant", back_populates="material", cascade="all, delete-orphan")
    aliases: Mapped[List["MaterialAlias"]] = relationship("MaterialAlias", back_populates="material", cascade="all, delete-orphan")
    ai_labels: Mapped[List["MaterialAILabel"]] = relationship("MaterialAILabel", back_populates="material", cascade="all, delete-orphan")
    compositions: Mapped[List["MaterialComposition"]] = relationship("MaterialComposition", back_populates="material", cascade="all, delete-orphan")
    attributes: Mapped[List["MaterialAttribute"]] = relationship("MaterialAttribute", back_populates="material", cascade="all, delete-orphan")
    compliance_rules: Mapped[List["MaterialComplianceRule"]] = relationship("MaterialComplianceRule", back_populates="material", cascade="all, delete-orphan")
    pricing_rules: Mapped[List["MaterialPricingRule"]] = relationship("MaterialPricingRule", back_populates="material", cascade="all, delete-orphan")
    form_definitions: Mapped[List["MaterialFormDefinition"]] = relationship("MaterialFormDefinition", back_populates="material", cascade="all, delete-orphan")
    vendor_capabilities: Mapped[List["MaterialVendorCapability"]] = relationship("MaterialVendorCapability", back_populates="material", cascade="all, delete-orphan")


class MaterialVariant(Base):
    __tablename__ = "material_variants"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    material_id: Mapped[str] = mapped_column(String(36), ForeignKey("materials.id", ondelete="CASCADE"), index=True)
    variant_code: Mapped[str] = mapped_column(String(100), index=True)
    variant_name: Mapped[str] = mapped_column(String(255))
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    base_rate: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("100.00"))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    material: Mapped["Material"] = relationship("Material", back_populates="variants")


class MaterialAlias(Base):
    __tablename__ = "material_aliases"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    material_id: Mapped[str] = mapped_column(String(36), ForeignKey("materials.id", ondelete="CASCADE"), index=True)
    alias: Mapped[str] = mapped_column(String(255), index=True)
    alias_type: Mapped[str] = mapped_column(String(50), default="CUSTOMER")  # CUSTOMER, AI, TRADE, REGIONAL
    language: Mapped[str] = mapped_column(String(10), default="en")
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False)

    material: Mapped["Material"] = relationship("Material", back_populates="aliases")


class MaterialAILabel(Base):
    __tablename__ = "material_ai_labels"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    material_id: Mapped[str] = mapped_column(String(36), ForeignKey("materials.id", ondelete="CASCADE"), index=True)
    label: Mapped[str] = mapped_column(String(255), index=True)
    model_version: Mapped[str] = mapped_column(String(50), default="bwm-vision-v1")
    confidence_weight: Mapped[float] = mapped_column(Float, default=1.0)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    material: Mapped["Material"] = relationship("Material", back_populates="ai_labels")


class MaterialComposition(Base):
    __tablename__ = "material_compositions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    material_id: Mapped[str] = mapped_column(String(36), ForeignKey("materials.id", ondelete="CASCADE"), index=True)
    component_material_code: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    component_name: Mapped[str] = mapped_column(String(255))
    percentage_min: Mapped[float] = mapped_column(Float, default=0.0)
    percentage_max: Mapped[float] = mapped_column(Float, default=100.0)
    is_recoverable: Mapped[bool] = mapped_column(Boolean, default=True)
    recovery_method: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    material: Mapped["Material"] = relationship("Material", back_populates="compositions")


class MaterialAttribute(Base):
    __tablename__ = "material_attributes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    material_id: Mapped[str] = mapped_column(String(36), ForeignKey("materials.id", ondelete="CASCADE"), index=True)
    attribute_key: Mapped[str] = mapped_column(String(100), index=True)
    attribute_label: Mapped[str] = mapped_column(String(255))
    attribute_type: Mapped[str] = mapped_column(String(50), default="text")  # text, number, select, boolean
    options: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    required: Mapped[bool] = mapped_column(Boolean, default=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0)

    material: Mapped["Material"] = relationship("Material", back_populates="attributes")


class MaterialComplianceRule(Base):
    __tablename__ = "material_compliance_rules"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    material_id: Mapped[str] = mapped_column(String(36), ForeignKey("materials.id", ondelete="CASCADE"), index=True)
    rule_type: Mapped[str] = mapped_column(String(100))  # CPCB, MPCB, SPCB, EPR, E_WASTE_RULES
    rule_code: Mapped[str] = mapped_column(String(100), index=True)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    required_licenses: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    is_mandatory: Mapped[bool] = mapped_column(Boolean, default=True)

    material: Mapped["Material"] = relationship("Material", back_populates="compliance_rules")


class MaterialPricingRule(Base):
    __tablename__ = "material_pricing_rules"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    material_id: Mapped[str] = mapped_column(String(36), ForeignKey("materials.id", ondelete="CASCADE"), index=True)
    variant_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("material_variants.id", ondelete="CASCADE"), nullable=True, index=True)
    base_price_per_unit: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0.00"))
    condition_multipliers: Mapped[dict] = mapped_column(JSON)
    effective_from: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    effective_to: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    material: Mapped["Material"] = relationship("Material", back_populates="pricing_rules")


class MaterialFormDefinition(Base):
    __tablename__ = "material_form_definitions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    material_id: Mapped[str] = mapped_column(String(36), ForeignKey("materials.id", ondelete="CASCADE"), index=True)
    form_type: Mapped[str] = mapped_column(String(50), default="CUSTOMER_LISTING")
    form_schema: Mapped[dict] = mapped_column(JSON)
    version: Mapped[int] = mapped_column(Integer, default=1)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    material: Mapped["Material"] = relationship("Material", back_populates="form_definitions")


class MaterialVendorCapability(Base):
    __tablename__ = "material_vendor_capabilities"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    material_id: Mapped[str] = mapped_column(String(36), ForeignKey("materials.id", ondelete="CASCADE"), index=True)
    vendor_type: Mapped[str] = mapped_column(String(20), default="BOTH")  # B2C, B2B, BOTH
    required_capabilities: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    required_licenses: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    min_quantity: Mapped[int] = mapped_column(Integer, default=1)
    max_quantity: Mapped[int] = mapped_column(Integer, default=100000)

    material: Mapped["Material"] = relationship("Material", back_populates="vendor_capabilities")

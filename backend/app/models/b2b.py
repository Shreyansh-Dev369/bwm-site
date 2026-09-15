import uuid
from decimal import Decimal
from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import String, Boolean, DateTime, ForeignKey, Text, Numeric, JSON, Float, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class CorporateLot(Base):
    __tablename__ = "b2b_corporate_lots"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    lot_number: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    corporate_customer_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), index=True)
    corporate_name: Mapped[str] = mapped_column(String(255))
    title: Mapped[str] = mapped_column(String(255))
    category_summary: Mapped[str] = mapped_column(String(255))
    total_quantity: Mapped[int] = mapped_column(default=0)
    total_weight_kg: Mapped[float] = mapped_column(default=0.0)
    estimated_value: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0.00"))
    reserve_price: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0.00"))
    status: Mapped[str] = mapped_column(String(30), default="OPEN_FOR_BIDDING", index=True)  # DRAFT, OPEN_FOR_BIDDING, AWARDED, PICKUP_IN_PROGRESS, COMPLETED, CANCELLED
    winning_vendor_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("vendors.id"), nullable=True)
    winning_vendor_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    winning_bid_amount: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 2), nullable=True)
    location_name: Mapped[str] = mapped_column(String(255))
    pincode: Mapped[str] = mapped_column(String(10), index=True)
    bidding_ends_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    bids: Mapped[List["CorporateLotBid"]] = relationship("CorporateLotBid", back_populates="lot", cascade="all, delete-orphan")


class CorporateLotBid(Base):
    __tablename__ = "b2b_corporate_lot_bids"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    lot_id: Mapped[str] = mapped_column(String(36), ForeignKey("b2b_corporate_lots.id", ondelete="CASCADE"), index=True)
    vendor_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendors.id"), index=True)
    vendor_name: Mapped[str] = mapped_column(String(255))
    bid_amount: Mapped[Decimal] = mapped_column(Numeric(18, 2))
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(30), default="SUBMITTED", index=True)  # SUBMITTED, ACCEPTED, REJECTED, SUPERSEDED
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    lot: Mapped["CorporateLot"] = relationship("CorporateLot", back_populates="bids")


class RFQ(Base):
    __tablename__ = "b2b_rfqs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    rfq_number: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    corporate_customer_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), index=True)
    corporate_name: Mapped[str] = mapped_column(String(255))
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[Text] = mapped_column(Text)
    category: Mapped[str] = mapped_column(String(100), index=True)
    expected_volume_kg: Mapped[float] = mapped_column(default=0.0)
    sla_requirements: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(30), default="OPEN", index=True)  # OPEN, UNDER_EVALUATION, AWARDED, CLOSED
    deadline_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    bids: Mapped[List["RFQBid"]] = relationship("RFQBid", back_populates="rfq", cascade="all, delete-orphan")


class RFQBid(Base):
    __tablename__ = "b2b_rfq_bids"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    rfq_id: Mapped[str] = mapped_column(String(36), ForeignKey("b2b_rfqs.id", ondelete="CASCADE"), index=True)
    vendor_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendors.id"), index=True)
    vendor_name: Mapped[str] = mapped_column(String(255))
    proposed_rate_per_kg: Mapped[Decimal] = mapped_column(Numeric(18, 2))
    total_quote_amount: Mapped[Decimal] = mapped_column(Numeric(18, 2))
    proposal_text: Mapped[Text] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(30), default="SUBMITTED", index=True)  # SUBMITTED, SHORTLISTED, ACCEPTED, REJECTED
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    rfq: Mapped["RFQ"] = relationship("RFQ", back_populates="bids")


class EnterpriseContract(Base):
    __tablename__ = "b2b_enterprise_contracts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    contract_number: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    corporate_customer_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), index=True)
    corporate_name: Mapped[str] = mapped_column(String(255))
    vendor_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendors.id"), index=True)
    vendor_name: Mapped[str] = mapped_column(String(255))
    title: Mapped[str] = mapped_column(String(255))
    contract_value: Mapped[Decimal] = mapped_column(Numeric(18, 2))
    status: Mapped[str] = mapped_column(String(30), default="ACTIVE", index=True)  # DRAFT, ACTIVE, EXPIRED, TERMINATED
    start_date: Mapped[str] = mapped_column(String(20))
    end_date: Mapped[str] = mapped_column(String(20))
    sla_details_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    rate_card_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class FleetVehicle(Base):
    __tablename__ = "b2b_fleet_vehicles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    vendor_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendors.id", ondelete="CASCADE"), index=True)
    registration_number: Mapped[str] = mapped_column(String(30), unique=True, index=True)
    vehicle_type: Mapped[str] = mapped_column(String(50))  # MINI_TRUCK, MEDIUM_TRUCK, HEAVY_CONTAINER, ELECTRIC_VAN
    capacity_kg: Mapped[float] = mapped_column(default=1000.0)
    driver_name: Mapped[str] = mapped_column(String(255))
    driver_phone: Mapped[str] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(30), default="AVAILABLE", index=True)  # AVAILABLE, DISPATCHED, MAINTENANCE
    puc_expiry: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    insurance_expiry: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)


class WarehouseInventory(Base):
    __tablename__ = "b2b_warehouse_inventory"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    vendor_id: Mapped[str] = mapped_column(String(36), ForeignKey("vendors.id", ondelete="CASCADE"), index=True)
    batch_number: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    category_id: Mapped[str] = mapped_column(String(50), index=True)
    category_name: Mapped[str] = mapped_column(String(255))
    weight_kg: Mapped[float] = mapped_column(default=0.0)
    storage_location: Mapped[str] = mapped_column(String(100))  # ZONE_A, BIN_402, PALLET_12
    status: Mapped[str] = mapped_column(String(30), default="IN_STOCK", index=True)  # IN_STOCK, PROCESSING, TRANSFERRED, RECYCLED, DISPATCHED
    chain_of_custody_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    received_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

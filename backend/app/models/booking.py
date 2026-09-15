import uuid
from decimal import Decimal
from datetime import datetime, timezone
from typing import Optional, List
from sqlalchemy import String, Boolean, DateTime, ForeignKey, Text, Numeric, JSON, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Booking(Base):
    __tablename__ = "bookings"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    booking_number: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    customer_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), index=True)
    customer_name: Mapped[str] = mapped_column(String(255))
    customer_phone: Mapped[str] = mapped_column(String(20))
    customer_email: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    customer_type: Mapped[str] = mapped_column(String(20), default="INDIVIDUAL")  # INDIVIDUAL, BUSINESS
    commercial_model: Mapped[str] = mapped_column(String(30), default="BWM_PURCHASE")  # BWM_PURCHASE, VENDOR_PURCHASE, CORPORATE_CONTRACT
    assigned_vendor_id: Mapped[Optional[str]] = mapped_column(String(36), ForeignKey("vendors.id"), nullable=True, index=True)
    assigned_vendor_name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    assigned_vendor_phone: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="CREATED", index=True)
    scheduled_date: Mapped[str] = mapped_column(String(20), index=True)
    scheduled_slot: Mapped[str] = mapped_column(String(50))
    pickup_address_json: Mapped[dict] = mapped_column(JSON)
    pincode: Mapped[str] = mapped_column(String(10), index=True)
    lat: Mapped[float] = mapped_column(default=0.0)
    lng: Mapped[float] = mapped_column(default=0.0)
    estimated_value: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0.00"))
    final_value: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 2), nullable=True)
    arrival_otp: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    arrival_otp_verified_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    payment_status: Mapped[str] = mapped_column(String(30), default="UNPAID", index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    items: Mapped[List["BookingItem"]] = relationship("BookingItem", back_populates="booking", cascade="all, delete-orphan")
    status_history: Mapped[List["BookingStatusHistory"]] = relationship("BookingStatusHistory", back_populates="booking", cascade="all, delete-orphan")
    schedule_changes: Mapped[List["BookingScheduleChange"]] = relationship("BookingScheduleChange", back_populates="booking", cascade="all, delete-orphan")


class BookingItem(Base):
    __tablename__ = "booking_items"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    booking_id: Mapped[str] = mapped_column(String(36), ForeignKey("bookings.id", ondelete="CASCADE"), index=True)
    category_id: Mapped[str] = mapped_column(String(50))
    category_name: Mapped[str] = mapped_column(String(255))
    product_name: Mapped[str] = mapped_column(String(255))
    variant_name: Mapped[str] = mapped_column(String(255))
    declared_quantity: Mapped[int] = mapped_column(Integer, default=1)
    declared_condition: Mapped[str] = mapped_column(String(30), default="GOOD")
    estimated_unit_price: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0.00"))
    estimated_total_price: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0.00"))
    verified_quantity: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    verified_condition: Mapped[Optional[str]] = mapped_column(String(30), nullable=True)
    verified_unit_price: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 2), nullable=True)
    verified_total_price: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 2), nullable=True)
    photos: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    dynamic_fields: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    brand: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    model: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    serial_number: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    booking: Mapped["Booking"] = relationship("Booking", back_populates="items")


class BookingStatusHistory(Base):
    __tablename__ = "booking_status_history"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    booking_id: Mapped[str] = mapped_column(String(36), ForeignKey("bookings.id", ondelete="CASCADE"), index=True)
    from_status: Mapped[str] = mapped_column(String(50))
    to_status: Mapped[str] = mapped_column(String(50))
    changed_by: Mapped[str] = mapped_column(String(255))
    changed_by_role: Mapped[str] = mapped_column(String(50))
    reason: Mapped[Text] = mapped_column(Text)
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    metadata_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    booking: Mapped["Booking"] = relationship("Booking", back_populates="status_history")


class BookingScheduleChange(Base):
    __tablename__ = "booking_schedule_changes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    booking_id: Mapped[str] = mapped_column(String(36), ForeignKey("bookings.id", ondelete="CASCADE"), index=True)
    old_date: Mapped[str] = mapped_column(String(20))
    old_slot: Mapped[str] = mapped_column(String(50))
    new_date: Mapped[str] = mapped_column(String(20))
    new_slot: Mapped[str] = mapped_column(String(50))
    changed_by: Mapped[str] = mapped_column(String(255))
    reason: Mapped[Text] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)

    booking: Mapped["Booking"] = relationship("Booking", back_populates="schedule_changes")


class Cart(Base):
    __tablename__ = "carts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    items: Mapped[List["CartItem"]] = relationship("CartItem", back_populates="cart", cascade="all, delete-orphan")


class CartItem(Base):
    __tablename__ = "cart_items"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    cart_id: Mapped[str] = mapped_column(String(36), ForeignKey("carts.id", ondelete="CASCADE"), index=True)
    category_id: Mapped[str] = mapped_column(String(50))
    product_name: Mapped[str] = mapped_column(String(255))
    variant_name: Mapped[str] = mapped_column(String(255))
    quantity: Mapped[int] = mapped_column(Integer, default=1)
    condition: Mapped[str] = mapped_column(String(30), default="GOOD")
    estimated_unit_price: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0.00"))
    estimated_total_price: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0.00"))
    photos: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)

    cart: Mapped["Cart"] = relationship("Cart", back_populates="items")

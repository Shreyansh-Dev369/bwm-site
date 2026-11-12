import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import String, Float, Integer, Boolean, DateTime, JSON, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


def _prefixed_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:10].upper()}"


class VendorVehicle(Base):
    """Registered B2C pickup vehicle profile with configured payload, volume, and compatibility."""
    __tablename__ = "vendor_vehicles"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: _prefixed_id("VEH"))
    vendor_id: Mapped[str] = mapped_column(ForeignKey("vendors.id", ondelete="CASCADE"), index=True)
    vehicle_type: Mapped[str] = mapped_column(String(48), index=True)
    display_name: Mapped[str] = mapped_column(String(120))
    registration_number: Mapped[Optional[str]] = mapped_column(String(48), nullable=True)

    # Actual configured carrying capacity
    max_payload_kg: Mapped[float] = mapped_column(Float, default=100.0)
    current_load_kg: Mapped[float] = mapped_column(Float, default=0.0)
    usable_volume_liters: Mapped[float] = mapped_column(Float, default=250.0)
    current_load_volume_liters: Mapped[float] = mapped_column(Float, default=0.0)
    cargo_length_cm: Mapped[float] = mapped_column(Float, default=120.0)
    cargo_width_cm: Mapped[float] = mapped_column(Float, default=90.0)
    cargo_height_cm: Mapped[float] = mapped_column(Float, default=90.0)

    # Capabilities & operational restrictions
    supported_categories: Mapped[list] = mapped_column(JSON, default=list)
    operational_restrictions: Mapped[dict] = mapped_column(JSON, default=dict)
    service_zones: Mapped[list] = mapped_column(JSON, default=list)

    # Assigned driver snapshot & status
    assigned_driver_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    assigned_driver_name: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    assigned_driver_phone: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    driver_available: Mapped[bool] = mapped_column(Boolean, default=True)

    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    availability_status: Mapped[str] = mapped_column(String(32), default="AVAILABLE")  # AVAILABLE, ON_TRIP, MAINTENANCE, OFFLINE
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))


class DriverProfile(Base):
    """Assigned collector or driver operating a vendor vehicle."""
    __tablename__ = "driver_profiles"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: _prefixed_id("DRV"))
    vendor_id: Mapped[str] = mapped_column(ForeignKey("vendors.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(120))
    phone: Mapped[str] = mapped_column(String(32))
    masked_phone: Mapped[str] = mapped_column(String(32))
    license_number: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    availability_status: Mapped[str] = mapped_column(String(32), default="AVAILABLE")  # AVAILABLE, ASSIGNED, EN_ROUTE, OFF_DUTY
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    current_booking_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)

    # Explicit opt-in real location tracking (never simulated or fabricated)
    share_live_location: Mapped[bool] = mapped_column(Boolean, default=False)
    last_known_lat: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    last_known_lng: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    location_updated_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


class B2CMaterialSpec(Base):
    """Configurable consumer recyclable item specs for B2C catalog, estimation, and pricing."""
    __tablename__ = "b2c_material_specs"

    material_code: Mapped[str] = mapped_column(String(64), primary_key=True)
    category_key: Mapped[str] = mapped_column(String(32), index=True)
    category_label: Mapped[str] = mapped_column(String(80))
    display_name: Mapped[str] = mapped_column(String(140))
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    unit_label: Mapped[str] = mapped_column(String(32), default="unit")  # kg, unit, bundle
    condition_options: Mapped[list] = mapped_column(JSON, default=lambda: ["GOOD", "FAIR", "SCRAP"])

    # Physical estimation reference ranges (subject to physical doorstep inspection)
    avg_weight_kg: Mapped[float] = mapped_column(Float, default=1.0)
    min_weight_kg: Mapped[float] = mapped_column(Float, default=0.5)
    max_weight_kg: Mapped[float] = mapped_column(Float, default=2.0)
    volume_liters: Mapped[float] = mapped_column(Float, default=5.0)
    length_cm: Mapped[float] = mapped_column(Float, default=30.0)
    width_cm: Mapped[float] = mapped_column(Float, default=20.0)
    height_cm: Mapped[float] = mapped_column(Float, default=15.0)

    min_vehicle_type: Mapped[str] = mapped_column(String(48), default="BICYCLE_HANDCART")
    handling_requirement: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    is_available_b2c: Mapped[bool] = mapped_column(Boolean, default=True)
    specialist_only: Mapped[bool] = mapped_column(Boolean, default=False)
    specialist_notice: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # DB-backed indicative rate range (never hardcoded/invented in AI responses)
    indicative_rate_min: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    indicative_rate_max: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    rate_unit: Mapped[str] = mapped_column(String(16), default="kg")  # kg or unit
    popular_rank: Mapped[int] = mapped_column(Integer, default=100)


class BookingDispatchMeta(Base):
    """Per-booking B2C estimation, progressive wave dispatch, driver, and cancellation metadata."""
    __tablename__ = "booking_dispatch_meta"

    booking_id: Mapped[str] = mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"), primary_key=True)
    pickup_estimate_json: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    estimated_weight_kg: Mapped[float] = mapped_column(Float, default=0.0)
    estimated_volume_liters: Mapped[float] = mapped_column(Float, default=0.0)
    required_vehicle_types: Mapped[list] = mapped_column(JSON, default=list)
    handling_requirements: Mapped[list] = mapped_column(JSON, default=list)
    ai_execution_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)

    # Assigned vehicle & driver snapshot
    assigned_vehicle_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    assigned_vehicle_type: Mapped[Optional[str]] = mapped_column(String(48), nullable=True)
    assigned_vehicle_label: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    assigned_vehicle_reg: Mapped[Optional[str]] = mapped_column(String(48), nullable=True)
    assigned_driver_id: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    assigned_driver_name: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    assigned_driver_masked_phone: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)

    # Explicit opt-in live tracking coordinates
    driver_share_location: Mapped[bool] = mapped_column(Boolean, default=False)
    driver_lat: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    driver_lng: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    driver_location_updated_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    # Progressive dispatch state
    current_wave: Mapped[int] = mapped_column(Integer, default=1)
    wave_radius_km: Mapped[float] = mapped_column(Float, default=5.0)
    wave_started_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    wave_expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    excluded_vendor_ids: Mapped[list] = mapped_column(JSON, default=list)

    # Inspection / verification & cancellation metadata
    verified_weight_kg: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    inspection_photos_json: Mapped[list] = mapped_column(JSON, default=list)
    inspection_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    final_offer_submitted_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    handover_confirmed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    rescheduled_date: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    rescheduled_slot: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    reschedule_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    cancellation_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))


class DispatchWaveLog(Base):
    """Audit trail of progressive dispatch waves and vendor recipient offers."""
    __tablename__ = "dispatch_wave_logs"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: _prefixed_id("DWV"))
    lead_id: Mapped[str] = mapped_column(ForeignKey("leads.id", ondelete="CASCADE"), index=True)
    booking_id: Mapped[str] = mapped_column(ForeignKey("bookings.id", ondelete="CASCADE"), index=True)
    wave_number: Mapped[int] = mapped_column(Integer, default=1)
    radius_km: Mapped[float] = mapped_column(Float, default=5.0)
    vendor_ids_notified: Mapped[list] = mapped_column(JSON, default=list)
    status: Mapped[str] = mapped_column(String(32), default="ACTIVE")  # ACTIVE, EXPIRED, ACCEPTED, EXHAUSTED
    expires_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

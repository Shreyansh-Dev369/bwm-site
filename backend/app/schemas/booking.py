from typing import Optional, List, Dict, Any
from decimal import Decimal
from pydantic import BaseModel, Field


class AddressSchema(BaseModel):
    id: Optional[str] = None
    label: str = "Home"
    line1: str
    line2: Optional[str] = None
    city: str
    state: str
    pincode: str
    lat: float = 0.0
    lng: float = 0.0
    contact_name: str
    contact_phone: str
    is_default: bool = False


class BookingItemSchema(BaseModel):
    id: Optional[str] = None
    category_id: str
    category_name: str
    product_name: str
    variant_name: str
    material_code: Optional[str] = None
    approx_weight_kg: Optional[float] = None
    ai_detected: bool = False
    declared_quantity: int = 1
    declared_condition: str = "GOOD"
    estimated_unit_price: Decimal = Decimal("0.00")
    estimated_total_price: Decimal = Decimal("0.00")
    photos: List[str] = []
    brand: Optional[str] = None
    model: Optional[str] = None
    serial_number: Optional[str] = None


class BookingCreateRequest(BaseModel):
    customer_id: str
    customer_name: str
    customer_phone: str
    customer_email: Optional[str] = None
    customer_type: str = "INDIVIDUAL"
    commercial_model: str = "BWM_PURCHASE"
    pickup_address: AddressSchema
    scheduled_date: str
    scheduled_slot: str
    items: List[BookingItemSchema]
    pickup_mode: str = "IMMEDIATE"
    auto_dispatch: bool = True
    ai_execution_id: Optional[str] = None
    pickup_notes: Optional[str] = None


class BookingTransitionRequest(BaseModel):
    action: str = "TRANSITION"
    bookingId: str
    toStatus: str
    changedBy: str
    role: str
    reason: str


class ArrivalOTPVerifyRequest(BaseModel):
    action: str = "VERIFY_ARRIVAL_OTP"
    bookingId: str
    otp: str
    changedBy: Optional[str] = "Vendor"
    role: Optional[str] = "VENDOR_B2C"


class PriceDecisionRequest(BaseModel):
    action: str = "RESPOND_PRICE"
    bookingId: str
    decision: str  # ACCEPT or REJECT
    changedBy: str
    reason: Optional[str] = ""


class QCInspectionRequest(BaseModel):
    booking_id: str
    vendor_id: str
    vendor_name: str
    items: List[BookingItemSchema]
    before_photos: List[str]
    after_photos: List[str]
    weight_slip_photo: Optional[str] = None
    estimated_value: Decimal
    final_value: Decimal
    notes: str

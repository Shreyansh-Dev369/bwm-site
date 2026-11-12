from typing import Dict, Set, Tuple, Optional
from app.core.exceptions import InvalidStateTransitionError

# Matrix of legal transitions: FROM_STATE -> set of valid TO_STATES
ALLOWED_TRANSITIONS: Dict[str, Set[str]] = {
    "DRAFT": {"CREATED", "CANCELLED"},
    "CREATED": {"VENDOR_SEARCHING", "VENDOR_ASSIGNED", "RESCHEDULE_REQUESTED", "CANCELLED"},
    "VENDOR_SEARCHING": {"VENDOR_ASSIGNED", "NO_VENDOR_AVAILABLE", "RESCHEDULE_REQUESTED", "CANCELLED", "FAILED"},
    "NO_VENDOR_AVAILABLE": {"VENDOR_SEARCHING", "RESCHEDULE_REQUESTED", "CANCELLED", "FAILED"},
    "RESCHEDULE_REQUESTED": {"VENDOR_SEARCHING", "PICKUP_SCHEDULED", "CANCELLED"},
    "VENDOR_ASSIGNED": {"PICKUP_SCHEDULED", "VENDOR_EN_ROUTE", "RESCHEDULE_REQUESTED", "CANCELLED"},
    "PICKUP_SCHEDULED": {"VENDOR_EN_ROUTE", "RESCHEDULE_REQUESTED", "CANCELLED"},
    "VENDOR_EN_ROUTE": {"ARRIVED", "CANCELLED"},
    "ARRIVED": {"QC_STARTED", "PICKUP_IN_PROGRESS", "CANCELLED"},
    "QC_STARTED": {"QC_COMPLETED", "FAILED", "CANCELLED"},
    "QC_COMPLETED": {"PRICE_SUBMITTED", "FAILED"},
    "PRICE_SUBMITTED": {"CUSTOMER_ACCEPTED", "CUSTOMER_REJECTED", "RETENTION", "CANCELLED"},
    "CUSTOMER_ACCEPTED": {"ITEMS_HANDED_OVER", "PAYMENT_PROCESSING", "PICKUP_IN_PROGRESS", "PICKUP_COMPLETED", "CANCELLED"},
    "CUSTOMER_REJECTED": {"RETENTION", "PRICE_SUBMITTED", "CANCELLED", "CLOSED"},
    "RETENTION": {"CUSTOMER_ACCEPTED", "CLOSED", "CANCELLED"},
    "ITEMS_HANDED_OVER": {"PICKUP_COMPLETED", "PAYMENT_PROCESSING", "SETTLEMENT_PENDING"},
    "PAYMENT_PROCESSING": {"PAYMENT_COMPLETED", "FAILED"},
    "PAYMENT_COMPLETED": {"PICKUP_IN_PROGRESS", "PICKUP_COMPLETED", "SETTLEMENT_PENDING", "COMPLETED"},
    "PICKUP_IN_PROGRESS": {"ITEMS_HANDED_OVER", "PICKUP_COMPLETED", "QC_STARTED", "FAILED"},
    "PICKUP_COMPLETED": {"SETTLEMENT_PENDING", "COMPLETED"},
    "SETTLEMENT_PENDING": {"COMPLETED", "PAYMENT_COMPLETED"},
    "COMPLETED": {"CLOSED"},
    "CANCELLED": {"CLOSED"},
    "FAILED": {"RETENTION", "CLOSED"},
    "CLOSED": set(),  # Terminal state
}


class BookingStateMachine:
    """Strict Rapido-style B2C & legacy compatible booking transition validation engine."""

    STAGE_MAP = {
        "DRAFT": {"step": 1, "code": "DRAFT", "label": "Draft Request"},
        "CREATED": {"step": 2, "code": "REQUEST_CREATED", "label": "Pickup Confirmed"},
        "VENDOR_SEARCHING": {"step": 3, "code": "SEARCHING_FOR_VENDOR", "label": "Finding Nearby Partner"},
        "NO_VENDOR_AVAILABLE": {"step": 3, "code": "NO_VENDOR_AVAILABLE", "label": "No Partner Available Yet"},
        "RESCHEDULE_REQUESTED": {"step": 2, "code": "RESCHEDULE_REQUESTED", "label": "Reschedule Requested"},
        "VENDOR_ASSIGNED": {"step": 4, "code": "VENDOR_ACCEPTED", "label": "Partner & Driver Assigned"},
        "PICKUP_SCHEDULED": {"step": 4, "code": "PICKUP_SCHEDULED", "label": "Pickup Scheduled"},
        "VENDOR_EN_ROUTE": {"step": 5, "code": "DRIVER_EN_ROUTE", "label": "Driver On The Way"},
        "ARRIVED": {"step": 6, "code": "ARRIVED_AT_LOCATION", "label": "Driver Arrived • Share OTP"},
        "PICKUP_IN_PROGRESS": {"step": 7, "code": "PICKUP_STARTED", "label": "Pickup In Progress"},
        "QC_STARTED": {"step": 7, "code": "ITEM_INSPECTION", "label": "Inspecting & Weighing Items"},
        "QC_COMPLETED": {"step": 8, "code": "INSPECTION_DONE", "label": "Inspection Completed"},
        "PRICE_SUBMITTED": {"step": 8, "code": "FINAL_OFFER_READY", "label": "Final Offer Ready"},
        "CUSTOMER_ACCEPTED": {"step": 9, "code": "OFFER_ACCEPTED", "label": "Valuation Accepted"},
        "CUSTOMER_REJECTED": {"step": 9, "code": "OFFER_DECLINED", "label": "Valuation Declined"},
        "RETENTION": {"step": 9, "code": "SUPPORT_REVIEW", "label": "Support Review Active"},
        "ITEMS_HANDED_OVER": {"step": 10, "code": "ITEMS_HANDED_OVER", "label": "Items Handed Over"},
        "PICKUP_COMPLETED": {"step": 10, "code": "ITEMS_HANDED_OVER", "label": "Pickup Handed Over"},
        "PAYMENT_PROCESSING": {"step": 11, "code": "SETTLEMENT_PROCESSING", "label": "Settlement Processing"},
        "PAYMENT_COMPLETED": {"step": 12, "code": "SETTLED", "label": "Payment Credited"},
        "SETTLEMENT_PENDING": {"step": 11, "code": "SETTLEMENT_PROCESSING", "label": "Settlement Processing"},
        "COMPLETED": {"step": 12, "code": "SETTLED", "label": "Pickup & Settlement Completed"},
        "CLOSED": {"step": 12, "code": "CLOSED", "label": "Closed"},
        "CANCELLED": {"step": 0, "code": "CANCELLED", "label": "Cancelled"},
        "FAILED": {"step": 0, "code": "FAILED", "label": "Failed"},
    }

    @classmethod
    def get_stage_info(cls, state: str) -> dict:
        return cls.STAGE_MAP.get(state, {"step": 1, "code": state, "label": state.replace("_", " ").title()})
    @staticmethod
    def validate_transition(from_status: str, to_status: str, actor_role: Optional[str] = None) -> bool:
        if from_status not in ALLOWED_TRANSITIONS:
            raise InvalidStateTransitionError(from_status, to_status, f"Unknown source state '{from_status}'")
        
        valid_next_states = ALLOWED_TRANSITIONS[from_status]
        if to_status not in valid_next_states:
            raise InvalidStateTransitionError(from_status, to_status, f"Transition from '{from_status}' to '{to_status}' is not permitted")
        
        return True

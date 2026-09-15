from typing import Dict, Set, Tuple, Optional
from app.core.exceptions import InvalidStateTransitionError

# Matrix of legal transitions: FROM_STATE -> set of valid TO_STATES
ALLOWED_TRANSITIONS: Dict[str, Set[str]] = {
    "DRAFT": {"CREATED", "CANCELLED"},
    "CREATED": {"VENDOR_SEARCHING", "VENDOR_ASSIGNED", "CANCELLED"},
    "VENDOR_SEARCHING": {"VENDOR_ASSIGNED", "CANCELLED", "FAILED"},
    "VENDOR_ASSIGNED": {"PICKUP_SCHEDULED", "VENDOR_EN_ROUTE", "CANCELLED"},
    "PICKUP_SCHEDULED": {"VENDOR_EN_ROUTE", "CANCELLED"},
    "VENDOR_EN_ROUTE": {"ARRIVED", "CANCELLED"},
    "ARRIVED": {"QC_STARTED", "CANCELLED"},
    "QC_STARTED": {"QC_COMPLETED", "FAILED", "CANCELLED"},
    "QC_COMPLETED": {"PRICE_SUBMITTED", "FAILED"},
    "PRICE_SUBMITTED": {"CUSTOMER_ACCEPTED", "CUSTOMER_REJECTED", "CANCELLED"},
    "CUSTOMER_ACCEPTED": {"PAYMENT_PROCESSING", "PICKUP_IN_PROGRESS", "CANCELLED"},
    "CUSTOMER_REJECTED": {"RETENTION", "CANCELLED", "CLOSED"},
    "RETENTION": {"CUSTOMER_ACCEPTED", "CLOSED", "CANCELLED"},
    "PAYMENT_PROCESSING": {"PAYMENT_COMPLETED", "FAILED"},
    "PAYMENT_COMPLETED": {"PICKUP_IN_PROGRESS", "PICKUP_COMPLETED"},
    "PICKUP_IN_PROGRESS": {"PICKUP_COMPLETED", "FAILED"},
    "PICKUP_COMPLETED": {"SETTLEMENT_PENDING", "COMPLETED"},
    "SETTLEMENT_PENDING": {"COMPLETED"},
    "COMPLETED": {"CLOSED"},
    "CANCELLED": {"CLOSED"},
    "FAILED": {"RETENTION", "CLOSED"},
    "CLOSED": set(),  # Terminal state
}


class BookingStateMachine:
    @staticmethod
    def validate_transition(from_status: str, to_status: str, actor_role: Optional[str] = None) -> bool:
        if from_status not in ALLOWED_TRANSITIONS:
            raise InvalidStateTransitionError(from_status, to_status, f"Unknown source state '{from_status}'")
        
        valid_next_states = ALLOWED_TRANSITIONS[from_status]
        if to_status not in valid_next_states:
            raise InvalidStateTransitionError(from_status, to_status, f"Transition from '{from_status}' to '{to_status}' is not permitted")
        
        return True

import pytest
from app.engines.booking_state_machine import BookingStateMachine
from app.core.exceptions import InvalidStateTransitionError


def test_valid_transitions():
    assert BookingStateMachine.validate_transition("DRAFT", "CREATED") is True
    assert BookingStateMachine.validate_transition("CREATED", "VENDOR_SEARCHING") is True
    assert BookingStateMachine.validate_transition("VENDOR_SEARCHING", "VENDOR_ASSIGNED") is True
    assert BookingStateMachine.validate_transition("VENDOR_ASSIGNED", "VENDOR_EN_ROUTE") is True
    assert BookingStateMachine.validate_transition("VENDOR_EN_ROUTE", "ARRIVED") is True
    assert BookingStateMachine.validate_transition("ARRIVED", "QC_STARTED") is True
    assert BookingStateMachine.validate_transition("QC_STARTED", "QC_COMPLETED") is True
    assert BookingStateMachine.validate_transition("QC_COMPLETED", "PRICE_SUBMITTED") is True
    assert BookingStateMachine.validate_transition("PRICE_SUBMITTED", "CUSTOMER_ACCEPTED") is True
    assert BookingStateMachine.validate_transition("PRICE_SUBMITTED", "CUSTOMER_REJECTED") is True
    assert BookingStateMachine.validate_transition("CUSTOMER_REJECTED", "RETENTION") is True


def test_invalid_transitions():
    with pytest.raises(InvalidStateTransitionError):
        # Cannot jump from CREATED directly to COMPLETED
        BookingStateMachine.validate_transition("CREATED", "COMPLETED")

    with pytest.raises(InvalidStateTransitionError):
        # Cannot jump from DRAFT to QC_COMPLETED
        BookingStateMachine.validate_transition("DRAFT", "QC_COMPLETED")

    with pytest.raises(InvalidStateTransitionError):
        # Terminal state CLOSED cannot transition anywhere
        BookingStateMachine.validate_transition("CLOSED", "CREATED")

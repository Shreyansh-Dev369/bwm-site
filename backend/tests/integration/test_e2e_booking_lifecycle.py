import pytest
from decimal import Decimal
from app.engines.booking_state_machine import BookingStateMachine
from app.engines.matching_engine import MatchingEngine


def test_complete_e2e_state_machine_transition_sequence():
    sequence = [
        ("CREATED", "VENDOR_SEARCHING"),
        ("VENDOR_SEARCHING", "VENDOR_ASSIGNED"),
        ("VENDOR_ASSIGNED", "VENDOR_EN_ROUTE"),
        ("VENDOR_EN_ROUTE", "ARRIVED"),
        ("ARRIVED", "QC_STARTED"),
        ("QC_STARTED", "QC_COMPLETED"),
        ("QC_COMPLETED", "PRICE_SUBMITTED"),
        ("PRICE_SUBMITTED", "CUSTOMER_ACCEPTED"),
        ("CUSTOMER_ACCEPTED", "PAYMENT_PROCESSING"),
        ("PAYMENT_PROCESSING", "PAYMENT_COMPLETED"),
        ("PAYMENT_COMPLETED", "PICKUP_COMPLETED"),
        ("PICKUP_COMPLETED", "SETTLEMENT_PENDING"),
        ("SETTLEMENT_PENDING", "COMPLETED"),
        ("COMPLETED", "CLOSED")
    ]

    for from_st, to_st in sequence:
        valid = BookingStateMachine.validate_transition(from_st, to_st)
        assert valid is True


def test_customer_rejection_retention_flow():
    assert BookingStateMachine.validate_transition("PRICE_SUBMITTED", "CUSTOMER_REJECTED") is True
    assert BookingStateMachine.validate_transition("CUSTOMER_REJECTED", "RETENTION") is True
    assert BookingStateMachine.validate_transition("RETENTION", "CUSTOMER_ACCEPTED") is True
    assert BookingStateMachine.validate_transition("CUSTOMER_ACCEPTED", "PICKUP_IN_PROGRESS") is True

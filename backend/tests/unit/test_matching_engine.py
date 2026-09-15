import pytest
from decimal import Decimal
from app.engines.matching_engine import MatchingEngine


def test_transaction_classification():
    # Customer type INDIVIDUAL with small total value -> B2C
    pool_1 = MatchingEngine.classify_transaction(
        customer_type="INDIVIDUAL",
        total_estimated_value=Decimal("8000.00"),
        items_count=2
    )
    assert pool_1 == "B2C"

    # Customer type INDIVIDUAL with large transaction scale (>= 50000) -> B2B pool!
    # Proves customer type alone DOES NOT select vendor pool. Transaction scale decides.
    pool_2 = MatchingEngine.classify_transaction(
        customer_type="INDIVIDUAL",
        total_estimated_value=Decimal("75000.00"),
        items_count=10
    )
    assert pool_2 == "B2B"

    # Customer type BUSINESS with bulk items (> 20 items) -> B2B pool
    pool_3 = MatchingEngine.classify_transaction(
        customer_type="BUSINESS",
        total_estimated_value=Decimal("120000.00"),
        items_count=25
    )
    assert pool_3 == "B2B"


def test_matching_hard_filters_and_ranking():
    vendors = [
        {
            "id": "VEND-1",
            "vendor_type": "B2C",
            "approval_status": "APPROVED",
            "operational_status": "ACTIVE",
            "online_status": "ONLINE",
            "capacity": 10,
            "current_load": 2,
            "wallet_available_balance": 500.0,
            "lat": 19.1176,
            "lng": 72.8804,
            "service_radius_km": 15.0,
            "trust_score": 95.0,
            "performance_score": 90.0
        },
        {
            "id": "VEND-INELIGIBLE-BALANCE",
            "vendor_type": "B2C",
            "approval_status": "APPROVED",
            "operational_status": "ACTIVE",
            "online_status": "ONLINE",
            "capacity": 10,
            "current_load": 2,
            "wallet_available_balance": 50.0,  # Below lead_fee 250.0
            "lat": 19.1176,
            "lng": 72.8804,
            "service_radius_km": 15.0,
            "trust_score": 99.0,
            "performance_score": 99.0
        },
        {
            "id": "VEND-INELIGIBLE-OFFLINE",
            "vendor_type": "B2C",
            "approval_status": "APPROVED",
            "operational_status": "ACTIVE",
            "online_status": "OFFLINE",  # Offline
            "capacity": 10,
            "current_load": 2,
            "wallet_available_balance": 500.0,
            "lat": 19.1176,
            "lng": 72.8804,
            "service_radius_km": 15.0,
            "trust_score": 99.0,
            "performance_score": 99.0
        }
    ]

    eligible = MatchingEngine.filter_and_rank_vendors(
        vendors=vendors,
        booking_lat=19.1176,
        booking_lng=72.8804,
        booking_pincode="400059",
        required_vendor_type="B2C",
        lead_fee=Decimal("250.00")
    )

    # Only VEND-1 satisfies all hard filters
    assert len(eligible) == 1
    assert eligible[0]["id"] == "VEND-1"

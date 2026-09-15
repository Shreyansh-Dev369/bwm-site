import pytest
from app.engines.trust_risk_engine import TrustRiskEngine


def test_customer_trust_score_price_rejection_neutrality():
    # Customer trust score calculation with 1 cancellation and 5 completed bookings
    breakdown = TrustRiskEngine.calculate_score_breakdown(
        entity_type="CUSTOMER_TRUST",
        entity_id="USR-1001",
        data={"cancellations": 1, "completed_bookings": 5, "price_rejections": 3}
    )

    assert breakdown["score_type"] == "CUSTOMER_TRUST"
    assert breakdown["total_score"] == 95.0
    
    # Verify neutrality rule: Price rejections do NOT reduce trust score
    neutrality_factor = [f for f in breakdown["factors"] if "Price Choice" in f["name"]]
    assert len(neutrality_factor) == 1
    assert neutrality_factor[0]["impact"] == 0.0
    assert neutrality_factor[0]["status"] == "NEUTRAL"


def test_vendor_trust_score():
    breakdown = TrustRiskEngine.calculate_score_breakdown(
        entity_type="VENDOR_TRUST",
        entity_id="VEND-2003",
        data={"qc_accuracy": 95.0, "acceptance_rate": 90.0, "cancellation_rate": 2.0}
    )

    assert breakdown["score_type"] == "VENDOR_TRUST"
    assert breakdown["total_score"] > 90.0
    assert breakdown["rating_label"] == "PLATINUM"

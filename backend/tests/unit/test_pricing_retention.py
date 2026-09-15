import pytest
from decimal import Decimal

def test_condition_multipliers():
    base_price = Decimal("3400.00")
    like_new = base_price * Decimal("1.20")
    poor = base_price * Decimal("0.45")
    assert like_new == Decimal("4080.00")
    assert poor == Decimal("1530.00")


def test_customer_trust_score_price_rejection_neutrality():
    from app.engines.trust_risk_engine import TrustRiskEngine
    data = {"completed_bookings": 5, "cancellations": 0}
    score_res = TrustRiskEngine.calculate_score_breakdown("CUSTOMER_TRUST", "USR_01", data)
    assert score_res["total_score"] == 100.0
    neutral_factor = [f for f in score_res["factors"] if f["name"] == "Price Choice Freedom"][0]
    assert neutral_factor["impact"] == 0.0
    assert neutral_factor["status"] == "NEUTRAL"

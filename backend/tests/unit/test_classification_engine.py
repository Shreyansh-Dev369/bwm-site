import pytest
from decimal import Decimal
from app.engines.classification_engine import ClassificationEngine


def test_b2c_classification_default():
    res = ClassificationEngine.classify(
        category_code="EWASTE",
        total_estimated_value=Decimal("8000.00"),
        total_weight_kg=10.0,
        total_items_count=3,
        customer_type="INDIVIDUAL"
    )
    assert res["transaction_class"] == "B2C"
    assert res["target_vendor_pool"] == "B2C"
    assert "BASIC_PICKUP" in res["required_capabilities"]


def test_b2b_classification_high_value():
    res = ClassificationEngine.classify(
        category_code="EWASTE",
        total_estimated_value=Decimal("75000.00"),
        total_weight_kg=100.0,
        total_items_count=5,
        customer_type="INDIVIDUAL"
    )
    assert res["transaction_class"] == "B2B"
    assert res["target_vendor_pool"] == "B2B"
    assert any("VALUE_EXCEEDS_THRESHOLD" in signal for signal in res["classification_signals"])


def test_b2b_classification_business_customer():
    res = ClassificationEngine.classify(
        category_code="PAPER",
        total_estimated_value=Decimal("5000.00"),
        total_weight_kg=50.0,
        total_items_count=2,
        customer_type="BUSINESS"
    )
    assert res["transaction_class"] == "B2B"
    assert "CUSTOMER_TYPE_BUSINESS" in res["classification_signals"]


def test_b2b_classification_hazardous():
    res = ClassificationEngine.classify(
        category_code="HAZARDOUS",
        total_estimated_value=Decimal("12000.00"),
        total_weight_kg=200.0,
        total_items_count=4,
        is_hazardous=True
    )
    assert res["transaction_class"] == "B2B"
    assert "MPCB_HAZARDOUS_LICENSED" in res["required_capabilities"]

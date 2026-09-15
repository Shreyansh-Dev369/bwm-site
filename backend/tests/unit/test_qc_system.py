import pytest
from decimal import Decimal
from app.engines.qc_engine import QCEngine


def test_qc_template_retrieval():
    template = QCEngine.get_template_for_category("CAT_BATTERY")
    assert template["template_id"] == "QC_TEMPLATE_BATTERY"
    assert template["variance_threshold_percent"] == 10.0
    field_ids = [f["field_id"] for f in template["fields"]]
    assert "battery_type" in field_ids
    assert "casing_condition" in field_ids


def test_qc_variance_evaluation_within_threshold():
    declared = Decimal("10000.00")
    qc_val = Decimal("10500.00")
    val, var_pct, flagged, warnings = QCEngine.evaluate_qc_submission("CAT_EWASTE", declared, qc_val, {})
    assert val == qc_val
    assert var_pct == 5.0
    assert flagged is False
    assert len(warnings) == 0


def test_qc_variance_evaluation_exceeds_threshold():
    declared = Decimal("10000.00")
    qc_val = Decimal("7500.00")
    val, var_pct, flagged, warnings = QCEngine.evaluate_qc_submission("CAT_EWASTE", declared, qc_val, {})
    assert var_pct == 25.0
    assert flagged is True
    assert len(warnings) > 0
    assert "exceeds maximum allowable threshold" in warnings[0]

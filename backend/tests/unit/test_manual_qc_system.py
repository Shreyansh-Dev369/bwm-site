import pytest
from decimal import Decimal
from unittest.mock import MagicMock, AsyncMock
from app.engines.qc_engine import QCEngine


def test_qc_engine_weight_math_valid():
    res = QCEngine.validate_weight_math(
        gross_weight_kg=120.0,
        tare_weight_kg=20.0,
        submitted_net_kg=100.0,
        contamination_percent=5.0
    )
    assert res["valid"] is True
    assert res["computed_net_kg"] == 100.0
    assert res["usable_net_kg"] == 95.0
    assert res["error"] is None


def test_qc_engine_weight_math_discrepancy():
    res = QCEngine.validate_weight_math(
        gross_weight_kg=100.0,
        tare_weight_kg=20.0,
        submitted_net_kg=90.0,  # Math says 80.0
        contamination_percent=0.0
    )
    assert res["valid"] is False
    assert res["computed_net_kg"] == 80.0
    assert "does not match Gross - Tare math" in res["error"]


def test_qc_engine_ai_vs_manual_comparison_match():
    ai_pre = {
        "predicted_category": "CAT_EWASTE",
        "estimated_weight_kg": 15.0,
        "estimated_quantity": 2
    }
    manual_qc = {
        "category_code": "CAT_EWASTE",
        "actual_weight_kg": 15.2,
        "actual_quantity": 2
    }
    comp = QCEngine.compare_ai_vs_manual(ai_pre, manual_qc)
    assert comp["match"] is True
    assert comp["severity"] == "NONE"
    assert comp["manual_authoritative_applied"] is True


def test_qc_engine_ai_vs_manual_category_mismatch():
    ai_pre = {
        "predicted_category": "CAT_NONFERROUS",
        "estimated_weight_kg": 50.0
    }
    manual_qc = {
        "category_code": "CAT_FERROUS",
        "actual_weight_kg": 50.0
    }
    comp = QCEngine.compare_ai_vs_manual(ai_pre, manual_qc)
    assert comp["match"] is False
    assert comp["severity"] == "CRITICAL"
    assert any("Category mismatch" in d for d in comp["discrepancies"])


def test_qc_engine_quality_score():
    manual_qc = {"category_code": "CAT_EWASTE"}
    media = {
        "before_photos": {"urls": ["/b.jpg"]},
        "after_photos": {"urls": ["/a.jpg"]},
        "weight_slip_photo": "/w.jpg"
    }
    score = QCEngine.calculate_quality_score(
        manual_qc=manual_qc,
        evidence_media=media,
        variance_pct=2.0,
        weight_math_valid=True,
        safety_passed=True
    )
    assert score == 100.0

    # With missing photo & weight math failure
    score_low = QCEngine.calculate_quality_score(
        manual_qc=manual_qc,
        evidence_media={},
        variance_pct=30.0,
        weight_math_valid=False,
        safety_passed=False
    )
    assert score_low < 50.0


@pytest.mark.asyncio
async def test_qc_engine_resolve_qc_template_fallback():
    mock_result = MagicMock()
    mock_result.scalar_one_or_none.return_value = None

    db_mock = AsyncMock()
    db_mock.execute.return_value = mock_result

    tmpl = await QCEngine.resolve_qc_template(db_mock, category_id="CAT_BATTERY")
    assert tmpl["name"] == "Used Battery & Accumulator QC Template"
    assert tmpl["variance_threshold_percent"] == 10.0

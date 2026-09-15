import pytest
from app.models.catalogue import Category, DynamicForm
from app.engines.form_validation_engine import DynamicFormValidationEngine


def test_catalogue_category_structure():
    cat = Category(
        code="EWASTE",
        name="E-Waste & IT Assets",
        description="Laptops & smartphones",
        photo_required=True,
        min_quantity=1,
        max_quantity=100
    )
    assert cat.code == "EWASTE"
    assert cat.photo_required is True
    assert cat.min_quantity == 1


def test_dynamic_form_validation_valid():
    schema = {
        "fields": [
            {"field_id": "quantity", "label": "Quantity", "type": "number", "required": True, "min_value": 1},
            {"field_id": "condition", "label": "Condition", "type": "select", "options": ["GOOD", "FAIR"], "required": True},
            {"field_id": "imei", "label": "IMEI", "type": "imei", "required": False}
        ]
    }
    submission = {"quantity": 2, "condition": "GOOD", "imei": "354891002938471"}
    is_valid, errors = DynamicFormValidationEngine.validate_submission(schema, submission)
    assert is_valid is True
    assert len(errors) == 0


def test_dynamic_form_validation_invalid_imei():
    schema = {
        "fields": [
            {"field_id": "imei", "label": "IMEI", "type": "imei", "required": True}
        ]
    }
    submission = {"imei": "12345"}  # Invalid IMEI (less than 15 digits)
    is_valid, errors = DynamicFormValidationEngine.validate_submission(schema, submission)
    assert is_valid is False
    assert any("IMEI" in err for err in errors)


def test_dynamic_form_validation_bounds():
    schema = {
        "fields": [
            {"field_id": "weight", "label": "Weight (kg)", "type": "number", "required": True, "min_value": 5.0, "max_value": 100.0}
        ]
    }
    submission = {"weight": 2.0}  # Below min bound
    is_valid, errors = DynamicFormValidationEngine.validate_submission(schema, submission)
    assert is_valid is False
    assert any("must be at least 5.0" in err for err in errors)

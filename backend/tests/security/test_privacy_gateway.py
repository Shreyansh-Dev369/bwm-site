import pytest
from app.core.privacy import AntiCircumventionGateway, PrivacyDTO


def test_anti_circumvention_scanner_detects_phone():
    text = "Hey, call me directly on 9876543210 for a better price!"
    is_safe, sanitized, pattern, action, score = AntiCircumventionGateway.scan_text(text)

    assert is_safe is False
    assert pattern == "PHONE"
    assert "[PHONE MASKED BY BWM PRIVACY]" in sanitized
    assert score > 0


def test_anti_circumvention_scanner_detects_email():
    text = "Send your quotation to vendor@gmail.com please"
    is_safe, sanitized, pattern, action, score = AntiCircumventionGateway.scan_text(text)

    assert pattern == "EMAIL"
    assert "[EMAIL MASKED BY BWM PRIVACY]" in sanitized


def test_anti_circumvention_scanner_detects_upi():
    text = "Transfer money directly to merchant@paytm"
    is_safe, sanitized, pattern, action, score = AntiCircumventionGateway.scan_text(text)

    assert pattern == "UPI"
    assert "[UPI MASKED BY BWM PRIVACY]" in sanitized


def test_privacy_dto_sanitizes_vendor_view():
    raw_booking = {
        "id": "BK-TEST-100",
        "customer_id": "USR_AARAV_1001",
        "customer_name": "Aarav Mehta",
        "customer_phone": "+91 98765 41001",
        "customer_email": "aarav@demo.bwmgroup.in",
        "pincode": "400059",
        "pickup_address": {
            "line1": "Flat 402, Sunshine Heights",
            "city": "Mumbai",
            "pincode": "400059"
        }
    }

    sanitized = PrivacyDTO.sanitize_booking_for_vendor(raw_booking)

    # Must NOT contain real phone or email
    assert sanitized["customer_phone"] == "[PROTECTED — CALL VIA BWM TELEPHONY]"
    assert sanitized["customer_email"] is None
    assert "Sunshine Heights" not in sanitized["pickup_address"]["line1"]
    assert "bwm_chat_endpoint" in sanitized
    assert "bwm_call_endpoint" in sanitized

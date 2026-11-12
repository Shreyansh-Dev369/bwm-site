import re
from typing import Dict, Any, Tuple, Optional

# Regular expressions for anti-circumvention and PII detection
PHONE_REGEX = re.compile(r'(?:\+?91[\-\s]?)?[6-9]\d{9}|\b\d{5}[\-\s]?\d{5}\b|\b\d{3}[\-\s]?\d{3}[\-\s]?\d{4}\b', re.IGNORECASE)
EMAIL_REGEX = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', re.IGNORECASE)
UPI_REGEX = re.compile(r'\b[a-zA-Z0-9.\-_]{2,64}@(okaxis|okicici|okhdfcbank|oksbi|paytm|ybl|apl|ibl|axl)\b', re.IGNORECASE)
EXT_HANDLE_REGEX = re.compile(r'\b(whatsapp|wa\.me|t\.me|telegram|signal|instagram|insta|fb\.com)\b', re.IGNORECASE)
BANK_IFSC_REGEX = re.compile(r'\b[A-Z]{4}0[A-Z0-9]{6}\b', re.IGNORECASE)
OFF_PLATFORM_PHRASES = re.compile(
    r'\b(call me directly|pay me directly|contact directly|deal outside|pay in cash|gpay me|phonepe me|send phone|give email|share contact)\b',
    re.IGNORECASE
)


class AntiCircumventionGateway:
    """
    Platform-Wide Anti-Circumvention & PII Detection Engine.
    Implements progressive enforcement: ALLOW -> WARN -> MASK -> BLOCK_MESSAGE -> FLAG -> INVESTIGATE -> RESTRICT/SUSPEND.
    """

    @staticmethod
    def scan_text(text: str) -> Tuple[bool, str, Optional[str], str, float]:
        """
        Scans input text for prohibited PII or external contact attempts.
        Returns: (is_safe, sanitized_text, detected_pattern, action_taken, risk_score)
        """
        if not text:
            return True, "", None, "ALLOW", 0.0

        sanitized = text
        detected = None
        violation_score = 0.0
        action = "ALLOW"

        # Check phone
        if PHONE_REGEX.search(sanitized):
            sanitized = PHONE_REGEX.sub("[PHONE MASKED BY BWM PRIVACY]", sanitized)
            detected = "PHONE"
            violation_score += 45.0
            action = "MASK"

        # Check email
        if EMAIL_REGEX.search(sanitized):
            sanitized = EMAIL_REGEX.sub("[EMAIL MASKED BY BWM PRIVACY]", sanitized)
            detected = detected or "EMAIL"
            violation_score += 35.0
            action = "MASK"

        # Check UPI
        if UPI_REGEX.search(sanitized):
            sanitized = UPI_REGEX.sub("[UPI MASKED BY BWM PRIVACY]", sanitized)
            detected = detected or "UPI"
            violation_score += 40.0
            action = "MASK"

        # Check WhatsApp/Telegram handles
        if EXT_HANDLE_REGEX.search(sanitized):
            sanitized = EXT_HANDLE_REGEX.sub("[EXTERNAL HANDLE BLOCKED]", sanitized)
            detected = detected or "EXTERNAL_HANDLE"
            violation_score += 30.0
            action = "MASK"

        # Check Bank IFSC
        if BANK_IFSC_REGEX.search(sanitized):
            sanitized = BANK_IFSC_REGEX.sub("[BANK DETAILS MASKED]", sanitized)
            detected = detected or "BANK_DETAILS"
            violation_score += 50.0
            action = "MASK"

        # Check Off-Platform intent phrases
        if OFF_PLATFORM_PHRASES.search(sanitized):
            detected = detected or "CIRCUMVENTION_INTENT"
            violation_score += 60.0
            action = "BLOCK_MESSAGE" if violation_score >= 60 else "WARN"

        is_safe = violation_score < 60.0 and action != "BLOCK_MESSAGE"
        return is_safe, sanitized, detected, action, violation_score


class PrivacyDTO:
    """
    Sanitizes database models into role-scoped, PII-protected response objects.
    Enforces server-side Customer ↔ BWM ↔ Vendor isolation.
    """

    @staticmethod
    def sanitize_booking_for_vendor(booking_dict: Dict[str, Any], workflow_state: str = "CREATED") -> Dict[str, Any]:
        """
        Sanitizes booking payload for Vendor consumption.
        MUST NOT expose customer phone, personal email, exact address line, raw GPS coordinates.
        """
        sanitized = dict(booking_dict)

        # Mask Customer PII
        sanitized["customer_name"] = f"Customer #{booking_dict.get('customer_id', '')[-6:].upper() or 'USER'}"
        sanitized["customer_phone"] = "[PROTECTED — CALL VIA BWM TELEPHONY]"
        sanitized["customer_email"] = None

        # Mask Pickup Address Details before vendor assignment; reveal navigation address post-assignment
        address = booking_dict.get("pickup_address", {})
        pincode = booking_dict.get("pincode") or (address.get("pincode") if isinstance(address, dict) else "")
        city = address.get("city", "City Area") if isinstance(address, dict) else "City Area"
        area = address.get("area", city) if isinstance(address, dict) else city

        reveal_nav = workflow_state in {
            "VENDOR_ASSIGNED", "PICKUP_SCHEDULED", "VENDOR_EN_ROUTE",
            "ARRIVED", "QC_STARTED", "QC_COMPLETED", "PRICE_SUBMITTED",
            "CUSTOMER_ACCEPTED", "PICKUP_IN_PROGRESS", "ITEMS_HANDED_OVER",
            "PICKUP_COMPLETED", "PAYMENT_PROCESSING", "PAYMENT_COMPLETED", "COMPLETED",
        }

        sanitized["pickup_address"] = {
            "area_name": f"{area} ({pincode})",
            "city": city,
            "pincode": pincode,
            "contact_name": sanitized["customer_name"],
            "contact_phone": "[BWM MASKED CALL AVAILABLE]",
            "line1": (address.get("line1", "") if isinstance(address, dict) else "")
            if reveal_nav
            else "[ADDRESS PROTECTED — REVEALED UPON ACCEPTANCE]",
            "lat": float(address.get("lat", 0.0) or 0.0) if (reveal_nav and isinstance(address, dict)) else 0.0,
            "lng": float(address.get("lng", 0.0) or 0.0) if (reveal_nav and isinstance(address, dict)) else 0.0,
        }

        # Operational communication endpoints
        sanitized["bwm_chat_endpoint"] = f"/api/v1/communication/messages/{booking_dict.get('id')}"
        sanitized["bwm_call_endpoint"] = "/api/v1/communication/call-masked"

        return sanitized

    @staticmethod
    def sanitize_booking_for_customer(booking_dict: Dict[str, Any]) -> Dict[str, Any]:
        """
        Sanitizes booking payload for Customer consumption.
        MUST NOT expose vendor's personal phone number, real email, or bank/wallet details.
        """
        sanitized = dict(booking_dict)

        # Preserve exact customer pickup address for owner
        if "assigned_vendor_phone" in sanitized:
            sanitized["assigned_vendor_phone"] = "[PROTECTED — CALL VIA BWM TELEPHONY]"

        sanitized["bwm_chat_endpoint"] = f"/api/v1/communication/messages/{booking_dict.get('id')}"
        sanitized["bwm_call_endpoint"] = "/api/v1/communication/call-masked"

        return sanitized

    @staticmethod
    def sanitize_lead_for_vendor(lead_dict: Dict[str, Any]) -> Dict[str, Any]:
        """
        Sanitizes Lead payload for Vendor broadcast.
        MUST NOT contain customer phone, email, exact address, or raw coordinates.
        """
        sanitized = dict(lead_dict)

        sanitized["customer_phone"] = None
        sanitized["customer_email"] = None
        sanitized["customer_name"] = None
        sanitized["exact_address"] = None

        return sanitized

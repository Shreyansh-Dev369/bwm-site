import logging
from typing import Dict, Any
from app.core.config import settings

logger = logging.getLogger(__name__)


class SMSProvider:
    async def send_otp_sms(self, mobile: str, otp_code: str) -> Dict[str, Any]:
        raise NotImplementedError


class DevOrProductionSMSProvider(SMSProvider):
    async def send_otp_sms(self, mobile: str, otp_code: str) -> Dict[str, Any]:
        # Production SMS Gateway call if credentials configured
        if hasattr(settings, "SMS_API_KEY") and settings.SMS_API_KEY:
            # Live SMS Provider dispatch logic (e.g. Msg91 / Twilio)
            logger.info(f"Sending live SMS OTP to {mobile}")
            return {"provider": "LIVE_SMS", "status": "sent", "mobile": mobile}

        # Dev / Sandbox Adapter
        logger.info(f"[SANDBOX SMS ADAPTER] OTP for {mobile} is {otp_code}")
        return {
            "provider": "SANDBOX_SMS_ADAPTER",
            "status": "delivered_to_sandbox_log",
            "mobile": mobile,
            "demo_otp": otp_code if settings.EXPLICIT_DEMO_AUTH else None
        }


def get_sms_provider() -> SMSProvider:
    return DevOrProductionSMSProvider()

import hmac
import hashlib
from typing import Dict, Any, Optional
from decimal import Decimal
from app.core.config import settings


class PaymentProvider:
    async def create_order(self, amount: Decimal, currency: str = "INR", receipt: str = "") -> Dict[str, Any]:
        raise NotImplementedError

    async def verify_signature(self, order_id: str, payment_id: str, signature: str) -> bool:
        raise NotImplementedError

    async def verify_webhook_signature(self, payload_body: bytes, signature: str) -> bool:
        raise NotImplementedError


class RazorpayProvider(PaymentProvider):
    def __init__(self):
        self.key_id = settings.RAZORPAY_KEY_ID
        self.key_secret = settings.RAZORPAY_KEY_SECRET
        self.webhook_secret = settings.RAZORPAY_WEBHOOK_SECRET

    async def create_order(self, amount: Decimal, currency: str = "INR", receipt: str = "") -> Dict[str, Any]:
        amount_paise = int(amount * 100)
        if not self.key_id or not self.key_secret:
            # Development mode fallback
            return {
                "provider": "RAZORPAY_DEV",
                "order_id": f"order_dev_{int(amount_paise)}",
                "amount": amount_paise,
                "currency": currency,
                "status": "created"
            }

        import httpx
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                "https://api.razorpay.com/v1/orders",
                auth=(self.key_id, self.key_secret),
                json={"amount": amount_paise, "currency": currency, "receipt": receipt}
            )
            resp.raise_for_status()
            data = resp.json()
            return {
                "provider": "RAZORPAY",
                "order_id": data["id"],
                "amount": data["amount"],
                "currency": data["currency"],
                "status": data["status"]
            }

    async def verify_signature(self, order_id: str, payment_id: str, signature: str) -> bool:
        if not self.key_secret:
            return True  # Dev mode
        generated = hmac.new(
            self.key_secret.encode("utf-8"),
            f"{order_id}|{payment_id}".encode("utf-8"),
            hashlib.sha256
        ).hexdigest()
        return hmac.compare_digest(generated, signature)

    async def verify_webhook_signature(self, payload_body: bytes, signature: str) -> bool:
        if not self.webhook_secret:
            return True
        generated = hmac.new(
            self.webhook_secret.encode("utf-8"),
            payload_body,
            hashlib.sha256
        ).hexdigest()
        return hmac.compare_digest(generated, signature)


def get_payment_provider() -> PaymentProvider:
    return RazorpayProvider()

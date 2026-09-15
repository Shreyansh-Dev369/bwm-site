import pytest
from decimal import Decimal
from app.providers.payments import RazorpayProvider


@pytest.mark.anyio
async def test_razorpay_order_creation_dev():
    provider = RazorpayProvider()
    order = await provider.create_order(Decimal("5000.00"), currency="INR", receipt="rcpt_1")
    assert order["amount"] == 500000
    assert order["currency"] == "INR"
    assert "order_" in order["order_id"]


@pytest.mark.anyio
async def test_razorpay_signature_verification_dev():
    provider = RazorpayProvider()
    valid = await provider.verify_signature("order_123", "pay_456", "sig_789")
    assert valid is True

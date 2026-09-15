import pytest
from app.core.security import (
    generate_6digit_otp,
    hash_otp,
    create_access_token,
    decode_access_token
)


def test_otp_generation_and_hashing():
    otp1 = generate_6digit_otp()
    assert len(otp1) == 6
    assert otp1.isdigit()

    hash1 = hash_otp(otp1)
    hash2 = hash_otp(otp1)
    assert hash1 == hash2

    hash_different = hash_otp("000000")
    assert hash1 != hash_different


def test_jwt_access_token_lifecycle():
    payload = {
        "sub": "USR-1001",
        "mobile": "+91 98765 41001",
        "role": "CUSTOMER_INDIVIDUAL",
        "user_type": "CUSTOMER"
    }

    token = create_access_token(payload)
    assert isinstance(token, str)

    decoded = decode_access_token(token)
    assert decoded["sub"] == "USR-1001"
    assert decoded["role"] == "CUSTOMER_INDIVIDUAL"
    assert decoded["type"] == "access"


def test_invalid_jwt_token_rejection():
    with pytest.raises(ValueError):
        decode_access_token("invalid.jwt.token.string")

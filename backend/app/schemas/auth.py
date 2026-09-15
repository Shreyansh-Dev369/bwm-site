from typing import Optional
from pydantic import BaseModel, Field


class OTPRequest(BaseModel):
    action: str = Field(..., example="REQUEST_OTP")
    mobile: str = Field(..., min_length=10, max_length=15)
    role: Optional[str] = "CUSTOMER_INDIVIDUAL"


class OTPVerifyRequest(BaseModel):
    action: str = Field(..., example="VERIFY_OTP")
    mobile: str = Field(..., min_length=10, max_length=15)
    otp: str = Field(..., min_length=4, max_length=6)
    role: Optional[str] = "CUSTOMER_INDIVIDUAL"


class SessionResponse(BaseModel):
    id: str
    mobile: str
    name: str
    user_type: str
    active_role: str
    access_token: str
    refresh_token: str


class AuthResponse(BaseModel):
    success: bool
    message: str
    session: Optional[SessionResponse] = None
    otp_demo_code: Optional[str] = None
    expires_in_seconds: Optional[int] = 300

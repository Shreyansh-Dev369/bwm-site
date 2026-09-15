from typing import Any, Dict, Optional


class BWMDomainError(Exception):
    def __init__(self, code: str, message: str, status_code: int = 400, details: Optional[Dict[str, Any]] = None):
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details or {}
        super().__init__(message)


class UnauthorizedError(BWMDomainError):
    def __init__(self, message: str = "Authentication credentials were invalid or missing"):
        super().__init__(code="UNAUTHORIZED", message=message, status_code=401)


class ForbiddenError(BWMDomainError):
    def __init__(self, message: str = "You do not have permission to perform this action"):
        super().__init__(code="FORBIDDEN", message=message, status_code=403)


class NotFoundError(BWMDomainError):
    def __init__(self, message: str = "The requested resource was not found"):
        super().__init__(code="NOT_FOUND", message=message, status_code=404)


class ValidationError(BWMDomainError):
    def __init__(self, message: str = "Form or request validation failed"):
        super().__init__(code="VALIDATION_ERROR", message=message, status_code=400)


class InvalidStateTransitionError(BWMDomainError):
    def __init__(self, from_state: str, to_state: str, reason: str = ""):
        message = f"Cannot transition booking status from '{from_state}' to '{to_state}'."
        if reason:
            message += f" Reason: {reason}"
        super().__init__(code="INVALID_STATE_TRANSITION", message=message, status_code=400)


class LeadAlreadyAllocatedError(BWMDomainError):
    def __init__(self, message: str = "This lead has already been accepted by another vendor."):
        super().__init__(code="LEAD_ALREADY_ALLOCATED", message=message, status_code=409)


class InsufficientWalletBalanceError(BWMDomainError):
    def __init__(self, required: float, available: float):
        message = f"Insufficient wallet balance. Required: ₹{required:.2f}, Available: ₹{available:.2f}"
        super().__init__(code="INSUFFICIENT_WALLET_BALANCE", message=message, status_code=400)


class PaymentVerificationError(BWMDomainError):
    def __init__(self, message: str = "Payment verification failed or invalid signature"):
        super().__init__(code="PAYMENT_VERIFICATION_FAILED", message=message, status_code=400)

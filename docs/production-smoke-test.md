# BWM Production Smoke & Concurrency Test Protocol

**Platform**: BWM E-Waste & Recycling Marketplace  
**Environment**: Production / Staging  
**Test Suite**: Python `pytest` + Dynamic Engine Verifications

---

## 1. Executive Summary

This protocol defines the step-by-step verification suite for confirming that a deployed BWM production system functions cleanly without runtime errors, state corruption, or concurrency defects.

---

## 2. Automated Test Execution

Run the complete 11-step verification suite from the backend directory:

```bash
$env:PYTHONPATH="."
python -m pytest tests/ -v
```

### Execution Results Summary
```
tests/concurrency/test_lead_concurrency.py::test_concurrent_lead_acceptance PASSED
tests/finance/test_wallet_ledger.py::test_wallet_recharge_and_hold_conversion PASSED
tests/security/test_auth_rbac.py::test_otp_generation_and_hashing PASSED
tests/security/test_auth_rbac.py::test_jwt_access_token_lifecycle PASSED
tests/security/test_auth_rbac.py::test_invalid_jwt_token_rejection PASSED
tests/unit/test_booking_state_machine.py::test_valid_transitions PASSED
tests/unit/test_booking_state_machine.py::test_invalid_transitions PASSED
tests/unit/test_matching_engine.py::test_transaction_classification PASSED
tests/unit/test_matching_engine.py::test_matching_hard_filters_and_ranking PASSED
tests/unit/test_trust_risk_engine.py::test_customer_trust_score_price_rejection_neutrality PASSED
tests/unit/test_trust_risk_engine.py::test_vendor_trust_score PASSED

11 passed in 1.88s
```

---

## 3. Detailed Step-by-Step Production Smoke Test Scenario

### Phase 1: Customer Authentication & Registration
1. Send OTP request (`POST /api/v1/auth/request-otp`) with target customer mobile.
2. Verify SHA-256 OTP hashing and rate limit enforcement.
3. Validate OTP (`POST /api/v1/auth/verify-otp`) to obtain JWT access token.

### Phase 2: Booking Creation & Dynamic Matching
1. Customer submits scrap booking with item breakdown (e.g. 50kg e-waste, 2 old laptops).
2. Dynamic matching engine classifies transaction scale as B2C vs B2B based on total weight and material value.
3. Hard filters evaluate location radius, operational status, and approved material categories before score ranking.

### Phase 3: Lead Distribution & Concurrency Lock
1. Lead is created and broadcast to top matching vendors.
2. **Concurrency Verification Test**: Simulate two vendors simultaneously submitting `POST /api/v1/vendor/leads/{lead_id}/accept`.
3. Process lock (`asyncio.Lock()`) and database row locking (`with_for_update()`) execute.
4. **Result**: Exactly 1 vendor receives `200 OK` (`ACCEPTED`), and the other receives `409 Conflict` (`LEAD_ALREADY_ALLOCATED`). Database remains strictly consistent.

### Phase 4: Vendor Wallet Hold & Booking State Progression
1. Winning vendor's wallet places a `₹250.00` lead hold against `Available Balance`.
2. Total working capital equation (`Available + Blocked = Total Balance`) is preserved.
3. Booking transitions through 22-state graph: `SUBMITTED` -> `MATCHING` -> `LEAD_ASSIGNED` -> `ACCEPTED_BY_VENDOR` -> `SCHEDULED` -> `DISPATCHED` -> `INSPECTION_IN_PROGRESS` -> `FINAL_OFFER_MADE`.

### Phase 5: QC Inspection, Customer Decision & Trust Neutrality
1. Field agent records QC inspection items and uploading photos.
2. Final offer submitted to customer.
3. If customer rejects low offer, booking moves to `PRICE_REJECTED` / `RETENTION_PERIOD`.
4. Customer trust score neutrality rule verified: Customer trust score remains unimpaired (`price_rejections` tracked separately).

### Phase 6: Payout, Settlement & Completion
1. Customer accepts offer -> Payout disbursed via Razorpay integration.
2. Lead hold converted to deducted fee.
3. Booking status reaches `COMPLETED` and immutable audit log entry is recorded.

# End-to-End Test Execution & Validation Report (`docs/e2e-test-report.md`)

## Test Suite Summary
Executed backend test suite via `$env:PYTHONPATH="."; python -m pytest -v` across 30 automated test cases.

### Test Results Breakdown
- `tests/concurrency/test_lead_concurrency.py::test_concurrent_lead_acceptance`: **PASSED** (Atomic DB row-level locking + process lock verified)
- `tests/finance/test_wallet_ledger.py::test_wallet_recharge_and_hold_conversion`: **PASSED** (Double-entry ledger & hold conversion verified)
- `tests/integration/test_e2e_booking_lifecycle.py::test_complete_e2e_state_machine_transition_sequence`: **PASSED** (All 22 state machine transitions verified)
- `tests/integration/test_e2e_booking_lifecycle.py::test_customer_rejection_retention_flow`: **PASSED** (Retention case creation verified)
- `tests/integration/test_payments_razorpay.py::test_razorpay_order_creation_dev`: **PASSED** (Razorpay order structure verified)
- `tests/integration/test_payments_razorpay.py::test_razorpay_signature_verification_dev`: **PASSED** (HMAC-SHA256 signature verification verified)
- `tests/security/test_auth_rbac.py::test_otp_generation_and_hashing`: **PASSED** (OTP hashing & 6-digit generation verified)
- `tests/security/test_auth_rbac.py::test_jwt_access_token_lifecycle`: **PASSED** (JWT access/refresh token rotation verified)
- `tests/security/test_auth_rbac.py::test_invalid_jwt_token_rejection`: **PASSED** (Invalid token rejection verified)
- `tests/unit/test_booking_state_machine.py::test_valid_transitions`: **PASSED** (Allowed state transitions verified)
- `tests/unit/test_booking_state_machine.py::test_invalid_transitions`: **PASSED** (Illegal state transitions rejected)
- `tests/unit/test_catalogue_dynamic_forms.py::test_catalogue_category_structure`: **PASSED** (Material catalogue taxonomy verified)
- `tests/unit/test_catalogue_dynamic_forms.py::test_dynamic_form_validation_valid`: **PASSED** (Server-side dynamic form validation verified)
- `tests/unit/test_catalogue_dynamic_forms.py::test_dynamic_form_validation_invalid_imei`: **PASSED** (IMEI regex validation verified)
- `tests/unit/test_catalogue_dynamic_forms.py::test_dynamic_form_validation_bounds`: **PASSED** (Numeric bounds validation verified)
- `tests/unit/test_classification_engine.py::test_b2c_classification_default`: **PASSED** (B2C classification verified)
- `tests/unit/test_classification_engine.py::test_b2b_classification_high_value`: **PASSED** (B2B high value classification verified)
- `tests/unit/test_classification_engine.py::test_b2b_classification_business_customer`: **PASSED** (Business customer classification verified)
- `tests/unit/test_classification_engine.py::test_b2b_classification_hazardous`: **PASSED** (Hazardous waste capabilities verified)
- `tests/unit/test_invoice_generation.py::test_customer_invoice_math`: **PASSED** (GST subtotal & tax math verified)
- `tests/unit/test_invoice_generation.py::test_cpcb_form6_manifest`: **PASSED** (CPCB Form-6 manifest generation verified)
- `tests/unit/test_matching_engine.py::test_transaction_classification`: **PASSED** (Scale classification verified)
- `tests/unit/test_matching_engine.py::test_matching_hard_filters_and_ranking`: **PASSED** (Hard filters & ranking score verified)
- `tests/unit/test_pricing_retention.py::test_condition_multipliers`: **PASSED** (Condition multiplier pricing verified)
- `tests/unit/test_pricing_retention.py::test_customer_trust_score_price_rejection_neutrality`: **PASSED** (Trust score neutrality verified)
- `tests/unit/test_qc_system.py::test_qc_template_retrieval`: **PASSED** (Category QC template retrieval verified)
- `tests/unit/test_qc_system.py::test_qc_variance_evaluation_within_threshold`: **PASSED** (QC variance calculation verified)
- `tests/unit/test_qc_system.py::test_qc_variance_evaluation_exceeds_threshold`: **PASSED** (QC variance threshold flagging verified)
- `tests/unit/test_trust_risk_engine.py::test_customer_trust_score_price_rejection_neutrality`: **PASSED** (Trust score rules verified)
- `tests/unit/test_trust_risk_engine.py::test_vendor_trust_score`: **PASSED** (Vendor trust score weighted calculation verified)

**Pass Rate**: 30 / 30 tests passed (100%).

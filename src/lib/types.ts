export type UserRole = 
  | "CUSTOMER_INDIVIDUAL"
  | "CUSTOMER_BUSINESS"
  | "VENDOR_B2C"
  | "VENDOR_B2B"
  | "SUPER_ADMIN"
  | "ADMIN"
  | "OPERATIONS_MANAGER"
  | "OPERATIONS_EXECUTIVE"
  | "VENDOR_MANAGER"
  | "VENDOR_VERIFICATION_EXECUTIVE"
  | "QC_MANAGER"
  | "QC_EXECUTIVE"
  | "FINANCE_MANAGER"
  | "FINANCE_EXECUTIVE"
  | "RETENTION_MANAGER"
  | "RETENTION_EXECUTIVE"
  | "SUPPORT_MANAGER"
  | "SUPPORT_EXECUTIVE"
  | "COMPLIANCE_MANAGER"
  | "COMPLIANCE_EXECUTIVE"
  | "FRAUD_RISK"
  | "TECH_SUPPORT";

export type SurfaceType = "WEBSITE" | "MOBILE_APP" | "ADMIN_PANEL";

export interface UserSession {
  id: string;
  mobile: string;
  email: string;
  name: string;
  user_type: "CUSTOMER" | "VENDOR" | "EMPLOYEE";
  active_role: UserRole;
  status: "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION";
  avatar_url?: string;
  created_at: string;
}

export type CommercialModel = "BWM_PURCHASE" | "VENDOR_PURCHASE" | "CORPORATE_CONTRACT";

export type BookingState =
  | "DRAFT"
  | "CREATED"
  | "VENDOR_SEARCHING"
  | "VENDOR_ASSIGNED"
  | "PICKUP_SCHEDULED"
  | "VENDOR_EN_ROUTE"
  | "ARRIVED"
  | "QC_STARTED"
  | "QC_COMPLETED"
  | "PRICE_SUBMITTED"
  | "CUSTOMER_ACCEPTED"
  | "CUSTOMER_REJECTED"
  | "RETENTION"
  | "PAYMENT_PROCESSING"
  | "PAYMENT_COMPLETED"
  | "PICKUP_IN_PROGRESS"
  | "PICKUP_COMPLETED"
  | "SETTLEMENT_PENDING"
  | "COMPLETED"
  | "CANCELLED"
  | "FAILED"
  | "CLOSED";

export interface BookingStatusHistoryEntry {
  id: string;
  booking_id: string;
  from_status: BookingState;
  to_status: BookingState;
  changed_by: string;
  changed_by_role: string;
  reason: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface BookingItem {
  id: string;
  category_id: string;
  category_name: string;
  product_name: string;
  variant_name: string;
  declared_quantity: number;
  declared_condition: "LIKE_NEW" | "GOOD" | "FAIR" | "POOR" | "SCRAP";
  estimated_unit_price: number;
  estimated_total_price: number;
  verified_quantity?: number;
  verified_condition?: "LIKE_NEW" | "GOOD" | "FAIR" | "POOR" | "SCRAP";
  verified_unit_price?: number;
  verified_total_price?: number;
  photos: string[];
  dynamic_fields?: Record<string, string | number | boolean>;
  brand?: string;
  model?: string;
  serial_number?: string;
}

export interface Address {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
  contact_name: string;
  contact_phone: string;
  is_default?: boolean;
}

export interface Booking {
  id: string;
  booking_number: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  customer_type: "INDIVIDUAL" | "BUSINESS";
  commercial_model: CommercialModel;
  assigned_vendor_id?: string;
  assigned_vendor_name?: string;
  assigned_vendor_phone?: string;
  status: BookingState;
  pickup_address: Address;
  scheduled_date: string;
  scheduled_slot: string;
  items: BookingItem[];
  estimated_value: number;
  final_value?: number;
  arrival_otp?: string;
  arrival_otp_verified_at?: string;
  vendor_location?: { lat: number; lng: number; updated_at: string; eta_minutes: number };
  qc_id?: string;
  retention_case_id?: string;
  payment_status: "UNPAID" | "HOLD_PLACED" | "PAID_TO_CUSTOMER" | "COLLECTED_BY_VENDOR" | "SETTLED";
  created_at: string;
  updated_at: string;
  status_history: BookingStatusHistoryEntry[];
}

export type LeadStatus = "NEW" | "NOTIFIED" | "VIEWED" | "ACCEPTED" | "REJECTED" | "EXPIRED" | "LOST";

export interface LeadRecipient {
  vendor_id: string;
  vendor_name: string;
  notified_at: string;
  viewed_at?: string;
  status: LeadStatus;
  responded_at?: string;
}

export interface Lead {
  id: string;
  booking_id: string;
  booking_number: string;
  category_summary: string;
  area_name: string;
  pincode: string;
  approx_distance_km: number;
  scheduled_date: string;
  scheduled_slot: string;
  estimated_value: number;
  lead_fee: number;
  expires_at: string;
  recipients: LeadRecipient[];
  status: LeadStatus;
  accepted_vendor_id?: string;
  created_at: string;
}

export type WalletTransactionType =
  | "RECHARGE"
  | "LEAD_HOLD"
  | "LEAD_CHARGE"
  | "HOLD_RELEASE"
  | "COMMISSION"
  | "CUSTOMER_PAYOUT"
  | "VENDOR_SETTLEMENT"
  | "REFUND"
  | "PENALTY"
  | "BONUS"
  | "ADMIN_ADJUSTMENT";

export interface WalletTransaction {
  id: string;
  vendor_id: string;
  type: WalletTransactionType;
  amount: number;
  balance_after: number;
  hold_balance_after: number;
  reference_id: string;
  description: string;
  created_at: string;
}

export interface WalletHold {
  id: string;
  vendor_id: string;
  booking_id: string;
  amount: number;
  status: "ACTIVE" | "CONVERTED" | "RELEASED";
  created_at: string;
}

export interface VendorWallet {
  vendor_id: string;
  available_balance: number;
  blocked_balance: number;
  pending_commission: number;
  total_earned: number;
  transactions: WalletTransaction[];
  holds: WalletHold[];
}

export interface QCInspection {
  id: string;
  booking_id: string;
  vendor_id: string;
  vendor_name: string;
  items: BookingItem[];
  before_photos: string[];
  after_photos: string[];
  weight_slip_photo?: string;
  serial_numbers: string[];
  estimated_value: number;
  final_value: number;
  variance_percentage: number;
  variance_flagged: boolean;
  notes: string;
  submitted_at: string;
  approved_by?: string;
}

export interface RetentionCase {
  id: string;
  booking_id: string;
  booking_number: string;
  customer_name: string;
  customer_phone: string;
  vendor_name: string;
  original_estimate: number;
  qc_price: number;
  latest_revised_offer?: number;
  status: "OPEN_NEW" | "CONTACTED" | "NEGOTIATING" | "REVISED_OFFER_PROPOSED" | "ACCEPTED" | "DECLINED_CLOSED";
  assigned_staff_id?: string;
  assigned_staff_name?: string;
  sla_expires_at: string;
  notes: { author: string; text: string; timestamp: string }[];
  revisions: { proposed_by: string; offer_amount: number; reason: string; timestamp: string }[];
  created_at: string;
}

export interface VendorDocument {
  id: string;
  vendor_id: string;
  type: "PAN" | "GST" | "ADDRESS_PROOF" | "BANK_PROOF" | "EPR_AUTHORIZATION" | "TRADE_LICENCE";
  title: string;
  document_url: string;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  ocr_extracted_data?: Record<string, string>;
  expiry_date?: string;
  rejection_comment?: string;
  reviewed_at?: string;
  reviewed_by?: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  user_name: string;
  user_role: UserRole;
  action: string;
  entity_type: string;
  entity_id: string;
  old_value?: Record<string, unknown> | string;
  new_value?: Record<string, unknown> | string;
  reason?: string;
  timestamp: string;
  ip_address: string;
}

export interface FraudFlag {
  id: string;
  entity_type: "VENDOR" | "CUSTOMER" | "BOOKING" | "WALLET";
  entity_id: string;
  entity_name: string;
  risk_score: number;
  signals: string[];
  status: "OPEN" | "UNDER_REVIEW" | "DISMISSED" | "ACTION_TAKEN";
  detected_at: string;
}

export interface VisionAIAnalysis {
  confidence_score: number;
  detected_category: string;
  detected_brand?: string;
  detected_model?: string;
  condition_grade: "A" | "B" | "C" | "D";
  estimated_weight_kg: number;
  suggested_rate_per_unit: number;
  qc_photo_match_score?: number;
  qc_mismatch_flags?: string[];
}

export interface DocumentAIExtraction {
  document_type: string;
  confidence: number;
  fields: {
    gstin?: string;
    pan?: string;
    account_number?: string;
    ifsc?: string;
    name?: string;
    issue_date?: string;
    expiry_date?: string;
  };
  expiry_warning?: boolean;
}

export interface CopilotResponse {
  answer: string;
  suggested_actions: { label: string; action_code: string; payload?: Record<string, unknown> }[];
  sources_referenced: string[];
}

export interface ScoreFactor {
  name: string;
  impact: number;
  weight: number;
  description: string;
  status: "GOOD" | "NEUTRAL" | "WARNING" | "CRITICAL";
}

export interface ScoreBreakdown {
  score_type: "CUSTOMER_TRUST" | "VENDOR_TRUST" | "LEAD_QUALITY" | "TRANSACTION_RISK" | "COLLUSION_RISK" | "PAYMENT_RISK" | "VENDOR_PERFORMANCE" | "LEAD_FAIRNESS";
  entity_id: string;
  entity_name: string;
  total_score: number;
  rating_label: string;
  factors: ScoreFactor[];
  updated_at: string;
}

export interface FacilityLocation {
  id: string;
  facility_name: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  contact_person: string;
  contact_phone: string;
  gstin?: string;
  is_active: boolean;
}

export interface ITADInventoryItem {
  id: string;
  asset_tag: string;
  category: string;
  brand: string;
  model: string;
  serial_number: string;
  condition: "LIKE_NEW" | "GOOD" | "FAIR" | "POOR" | "SCRAP";
  data_wiping_required: boolean;
  est_weight_kg: number;
  est_value_inr: number;
}

export interface OffPlatformReport {
  id: string;
  reporter_type: "CUSTOMER" | "VENDOR";
  reporter_id: string;
  reporter_name: string;
  target_id: string;
  target_name: string;
  booking_id: string;
  reason: "OFF_PLATFORM_CANCELLATION_REQUEST" | "DIRECT_CASH_SOLICITATION" | "WHATSAPP_DIVERSION" | "PRICE_MANIPULATION_OUTSIDE_APP" | "SUSPICIOUS_PAYMENT_QR";
  details: string;
  evidence_photo?: string;
  status: "PENDING_REVIEW" | "INVESTIGATING" | "ACTION_TAKEN" | "DISMISSED";
  reported_at: string;
}

export interface RiskRelationshipNode {
  id: string;
  type: "CUSTOMER" | "VENDOR" | "BOOKING" | "DEVICE" | "LOCATION" | "PAYMENT_ACCOUNT" | "FRAUD_FLAG";
  label: string;
  sub_label?: string;
  risk_level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  details?: Record<string, unknown>;
}

export interface RiskRelationshipEdge {
  source: string;
  target: string;
  relation: string;
  risk_signal?: string;
}


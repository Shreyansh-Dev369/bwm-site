/**
 * BWM B2C On-Demand Pickup Marketplace — Strongly Typed API & Real-Time WebSocket Client.
 * Routes all API requests via same-origin `/api/v1/*` (Next.js rewrite -> FastAPI backend)
 * for seamless operation in mobile Android WebView, iOS WKWebView, and desktop browsers.
 */

export interface B2CMaterialItem {
  material_code: string;
  category_key: string;
  category_label: string;
  display_name: string;
  description?: string | null;
  unit_label: string;
  condition_options: string[];
  avg_weight_kg: number;
  min_weight_kg: number;
  max_weight_kg: number;
  volume_liters: number;
  min_vehicle_type: string;
  handling_requirement?: string | null;
  is_available_b2c: boolean;
  specialist_only: boolean;
  specialist_notice?: string | null;
  indicative_rate_min?: number | null;
  indicative_rate_max?: number | null;
  rate_unit: string;
  popular_rank: number;
}

export interface B2CCategorySummary {
  category_key: string;
  category_label: string;
  items_count: number;
}

export interface VehicleSpecMeta {
  rank: number;
  label: string;
  description: string;
  default_max_payload_kg: number;
  default_volume_liters: number;
  default_dims_cm: [number, number, number];
}

export interface B2CCatalogueResponse {
  success: boolean;
  categories: B2CCategorySummary[];
  items: B2CMaterialItem[];
  popular_items: B2CMaterialItem[];
  restricted_items: B2CMaterialItem[];
  vehicle_specs: Record<string, VehicleSpecMeta>;
}

export interface VisionIdentifiedItem {
  item_id: string;
  source_photo_index: number;
  category_key: string;
  category_label?: string;
  material_code: string;
  label: string;
  unit_label?: string;
  estimated_count: number;
  count_confidence: number;
  classification_confidence: number;
  is_ambiguous: boolean;
  is_unsupported_or_hazardous: boolean;
  unsupported_reason?: string | null;
  requires_customer_confirmation: boolean;
  possible_materials?: Array<{
    material_code: string;
    display_name: string;
    confidence: number;
  }>;
  pricing_available?: boolean;
  indicative_rate_min?: number | null;
  indicative_rate_max?: number | null;
  rate_unit?: string;
  indicative_value_range_inr?: [number, number] | null;
}

export interface VisionQualityReport {
  photo_index?: number;
  is_blurry?: boolean;
  is_dark?: boolean;
  is_duplicate?: boolean;
  width?: number;
  height?: number;
  quality_status: string;
  quality_guidance?: string;
}

export interface PickupEstimateSummary {
  total_item_count: number;
  material_categories: string[];
  estimated_weight_kg_min: number;
  estimated_weight_kg_max: number;
  estimated_weight_kg: number;
  max_single_item_kg: number;
  estimated_volume_liters: number;
  max_item_dimensions_cm: { length: number; width: number; height: number };
  special_handling_requirements: string[];
  estimated_loading_minutes: number;
  recommended_vehicle_type: string;
  recommended_vehicle_label: string;
  eligible_vehicle_types: string[];
  indicative_value_min: number | null;
  indicative_value_max: number | null;
  indicative_only: boolean;
  has_unpriced_items: boolean;
  blocked_items: Array<{
    index: number;
    material_code: string;
    label: string;
    quantity: number;
    reason: string;
  }>;
  has_blocked_items: boolean;
  nearby_matching_vendors_count?: number;
  serviceable_now?: boolean;
  nearest_eta_minutes?: number | null;
  disclaimer: string;
  pickup_options: Array<{ option_id: string; label: string; description: string }>;
}

export interface VisionIntelligenceResponse {
  success: boolean;
  execution_record_id: string;
  requires_human_review: boolean;
  vision_ai_analysis: {
    provider: string;
    model_version: string;
    images_processed_count: number;
    quality_report: VisionQualityReport;
    image_quality_reports?: VisionQualityReport[];
    identified_items: VisionIdentifiedItem[];
    unsupported_items: VisionIdentifiedItem[];
    status: string;
    can_authorize_payout: boolean;
    visual_is_indicative_only: boolean;
    guardrail_notice: string;
  };
  indicative_pickup_estimate: PickupEstimateSummary;
  guardrails: {
    authority: string;
    visual_determines_exact_weight: boolean;
    wallet_payout_controlled_by_ai: boolean;
    settlement_controlled_by_ai: boolean;
  };
}

export interface DispatchMetaSnapshot {
  pickup_estimate?: PickupEstimateSummary | null;
  estimated_weight_kg: number;
  estimated_volume_liters: number;
  required_vehicle_types: string[];
  handling_requirements: string[];
  assigned_vehicle_id?: string | null;
  assigned_vehicle_type?: string | null;
  assigned_vehicle_label?: string | null;
  assigned_vehicle_reg?: string | null;
  assigned_driver_id?: string | null;
  assigned_driver_name?: string | null;
  assigned_driver_masked_phone?: string | null;
  live_location_available?: boolean;
  driver_share_location?: boolean;
  driver_lat?: number | null;
  driver_lng?: number | null;
  driver_location_updated_at?: string | null;
  current_wave?: number;
  wave_radius_km?: number;
  wave_expires_at?: string | null;
  verified_weight_kg?: number | null;
  inspection_photos?: string[];
  inspection_notes?: string | null;
  cancellation_reason?: string | null;
}

export interface B2CBooking {
  id: string;
  booking_number: string;
  customer_id: string;
  customer_name: string;
  assigned_vendor_id?: string | null;
  assigned_vendor_name?: string | null;
  status: string;
  stage_info?: { step: number; code: string; label: string };
  scheduled_date: string;
  scheduled_slot: string;
  pincode: string;
  pickup_address: {
    label?: string;
    area_name?: string;
    area?: string;
    line1?: string;
    city?: string;
    state?: string;
    pincode?: string;
    lat?: number;
    lng?: number;
  };
  estimated_value: number;
  final_value?: number | null;
  arrival_otp?: string | null;
  payment_status: string;
  settlement_status?: string;
  created_at: string;
  updated_at: string;
  lead_id?: string | null;
  dispatch_meta?: DispatchMetaSnapshot | null;
  items: Array<{
    id: string;
    category_id?: string;
    category_name: string;
    product_name: string;
    variant_name: string;
    declared_quantity: number;
    declared_condition: string;
    estimated_unit_price?: number;
    estimated_total_price: number;
    verified_quantity?: number | null;
    verified_condition?: string | null;
    verified_total_price?: number | null;
  }>;
  status_history?: Array<{
    id: string;
    from_status: string;
    to_status: string;
    changed_by: string;
    changed_by_role: string;
    reason: string;
    timestamp: string;
  }>;
}

export interface VendorVehicleProfile {
  id: string;
  vehicle_type: string;
  vehicle_type_label: string;
  display_name: string;
  registration_number?: string | null;
  max_payload_kg: number;
  current_load_kg: number;
  remaining_payload_kg: number;
  usable_volume_liters: number;
  current_load_volume_liters: number;
  cargo_length_cm: number;
  cargo_width_cm: number;
  cargo_height_cm: number;
  supported_categories: string[];
  operational_restrictions: Record<string, unknown>;
  assigned_driver_id?: string | null;
  assigned_driver_name?: string | null;
  driver_available: boolean;
  is_active: boolean;
  availability_status: string;
}

export interface IncomingPickupRequest {
  lead_id: string;
  booking_id: string;
  booking_number: string;
  area_name: string;
  pincode: string;
  city: string;
  approx_distance_km: number;
  eta_minutes: number;
  scheduled_date: string;
  scheduled_slot: string;
  estimated_value: number;
  category_summary: string;
  estimated_weight_kg: number;
  estimated_volume_liters: number;
  required_vehicle_types: string[];
  recommended_vehicle_label: string;
  handling_requirements: string[];
  current_wave: number;
  expires_at?: string | null;
  seconds_remaining: number;
  status: string;
}

export interface VendorWorkspaceResponse {
  success: boolean;
  vendor: {
    id: string;
    vendor_type: string;
    display_name: string;
    legal_name: string;
    approval_status: string;
    operational_status: string;
    online_status: boolean;
    trust_score: number;
    performance_score: number;
    capacity: number;
    current_load: number;
    service_radius_km: number;
    service_pincodes: string[];
    lat: number;
    lng: number;
  };
  vehicles: VendorVehicleProfile[];
  drivers: Array<{
    id: string;
    name: string;
    masked_phone: string;
    availability_status: string;
    is_active: boolean;
    current_booking_id?: string | null;
    share_live_location: boolean;
  }>;
  incoming_requests: IncomingPickupRequest[];
  active_jobs: B2CBooking[];
  completed_jobs: B2CBooking[];
  wallet: {
    available_balance: number;
    blocked_balance: number;
    total_settled_value: number;
  };
  notifications: Array<{
    id: string;
    title: string;
    body: string;
    is_read: boolean;
    created_at?: string | null;
  }>;
  vehicle_catalog: Record<string, VehicleSpecMeta>;
}

export interface CustomerSettlementHistory {
  success: boolean;
  customer_id: string;
  total_settled_inr: number;
  pending_settlement_inr: number;
  completed_pickups_count: number;
  payouts: Array<{
    id: string;
    booking_id: string;
    booking_number: string;
    amount: number;
    status: string;
    reference: string;
    created_at?: string | null;
  }>;
}

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    throw new Error(`Unexpected response (${res.status}) from ${url}`);
  }
  if (!res.ok) {
    const detail = data?.detail as string | { message?: string } | undefined;
    const errObj = data?.error as { message?: string } | undefined;
    const msg =
      typeof detail === "string"
        ? detail
        : detail?.message ||
          errObj?.message ||
          (typeof data?.message === "string" ? data.message : `HTTP ${res.status}`);
    throw new Error(msg);
  }
  return data as T;
}

export function getBwmWebSocketUrl(role: string, entityId: string, bookingId?: string): string {
  if (typeof window === "undefined") return "";
  const custom = process.env.NEXT_PUBLIC_BACKEND_WS_URL;
  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  const base = custom || `${proto}//${window.location.hostname}:8000/ws`;
  const params = new URLSearchParams({ role, entity_id: entityId });
  if (bookingId) params.set("booking_id", bookingId);
  return `${base}?${params.toString()}`;
}

export const b2cApi = {
  getCatalogueItems: () => apiJson<B2CCatalogueResponse>("/api/v1/catalogue/b2c-items"),

  checkServiceability: (pincode: string, lat = 19.1197, lng = 72.9051) =>
    apiJson<{
      success: boolean;
      serviceable: boolean;
      pincode: string;
      available_vendors_count: number;
      estimated_arrival_minutes: number | null;
    }>("/api/v1/location/check-serviceability", {
      method: "POST",
      body: JSON.stringify({ pincode, lat, lng }),
    }),

  getSavedAddresses: (userId: string) =>
    apiJson<{
      success: boolean;
      addresses: Array<{
        id: string;
        label: string;
        line1: string;
        line2?: string | null;
        city: string;
        state: string;
        pincode: string;
        lat: number;
        lng: number;
        contact_name: string;
        contact_phone: string;
        is_default: boolean;
      }>;
    }>(`/api/v1/location/addresses/${encodeURIComponent(userId)}`),

  saveAddress: (payload: {
    user_id: string;
    label: string;
    line1: string;
    city: string;
    state: string;
    pincode: string;
    lat: number;
    lng: number;
    contact_name: string;
    contact_phone: string;
  }) =>
    apiJson<{ success: boolean; address: Record<string, unknown> }>("/api/v1/location/addresses", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  analyzePhotos: (payload: { image_urls: string[]; query?: string; pincode?: string }) =>
    apiJson<VisionIntelligenceResponse>("/api/v1/ai/intelligence", {
      method: "POST",
      body: JSON.stringify({ ...payload, customer_type: "INDIVIDUAL" }),
    }),

  submitAiFeedback: (payload: {
    execution_record_id: string;
    corrected_material_code: string;
    correction_reason: string;
    user_id: string;
  }) =>
    apiJson<{ success: boolean }>("/api/v1/ai/feedback", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  estimatePickup: (payload: {
    items: Array<{
      material_code: string;
      category_key?: string;
      label: string;
      quantity: number;
      condition: string;
      approx_weight_kg?: number;
    }>;
    pincode?: string;
    lat?: number;
    lng?: number;
  }) =>
    apiJson<{ success: boolean; estimate: PickupEstimateSummary }>("/api/v1/bookings/estimate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  createPickup: (payload: Record<string, unknown>) =>
    apiJson<{
      success: boolean;
      booking: {
        id: string;
        booking_number: string;
        status: string;
        arrival_otp: string;
        estimated_value: number;
      };
      estimate: PickupEstimateSummary;
      dispatch: Record<string, unknown> | null;
    }>("/api/v1/bookings", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getCustomerBookings: (customerId: string) =>
    apiJson<{ success: boolean; count: number; bookings: B2CBooking[] }>(
      `/api/v1/bookings?role=CUSTOMER&customer_id=${encodeURIComponent(customerId)}`
    ),

  getBookingDetail: (bookingId: string, role: "CUSTOMER" | "VENDOR" = "CUSTOMER") =>
    apiJson<{ success: boolean; booking: B2CBooking }>(
      `/api/v1/bookings/${encodeURIComponent(bookingId)}?role=${role}`
    ),

  escalateDispatch: (bookingId: string) =>
    apiJson<{ success: boolean; dispatch: Record<string, unknown> | null; status: string }>(
      `/api/v1/bookings/${encodeURIComponent(bookingId)}/escalate-dispatch`,
      { method: "POST", body: JSON.stringify({}) }
    ),

  cancelBooking: (bookingId: string, reason: string) =>
    apiJson<{ success: boolean; status: string }>(
      `/api/v1/bookings/${encodeURIComponent(bookingId)}/cancel`,
      { method: "POST", body: JSON.stringify({ reason }) }
    ),

  rescheduleBooking: (bookingId: string, scheduled_date: string, scheduled_slot: string, reason?: string) =>
    apiJson<{ success: boolean; status: string }>(
      `/api/v1/bookings/${encodeURIComponent(bookingId)}/reschedule`,
      { method: "POST", body: JSON.stringify({ scheduled_date, scheduled_slot, reason }) }
    ),

  submitCustomerOfferDecision: (bookingId: string, decision: "ACCEPT" | "REJECT", reason?: string) =>
    apiJson<{ success: boolean; status: string }>(
      `/api/v1/bookings/${encodeURIComponent(bookingId)}/customer-decision`,
      { method: "POST", body: JSON.stringify({ decision, reason }) }
    ),

  getCustomerSettlements: (customerId: string) =>
    apiJson<CustomerSettlementHistory>(
      `/api/v1/finance/customer/${encodeURIComponent(customerId)}`
    ),

  // B2C Vendor / Partner Operations
  getVendorWorkspace: (vendorId: string) =>
    apiJson<VendorWorkspaceResponse>(
      `/api/v1/vendor/b2c/${encodeURIComponent(vendorId)}/workspace`
    ),

  setVendorOnlineStatus: (vendorId: string, online: boolean) =>
    apiJson<{ success: boolean; online_status: boolean }>(
      `/api/v1/vendor/b2c/${encodeURIComponent(vendorId)}/online-status`,
      { method: "POST", body: JSON.stringify({ online }) }
    ),

  saveVendorVehicle: (vendorId: string, payload: Record<string, unknown>) =>
    apiJson<{ success: boolean; vehicle_id: string }>(
      `/api/v1/vendor/b2c/${encodeURIComponent(vendorId)}/vehicles`,
      { method: "POST", body: JSON.stringify(payload) }
    ),

  updateVendorSettings: (vendorId: string, payload: { service_radius_km?: number; capacity?: number }) =>
    apiJson<{ success: boolean }>(
      `/api/v1/vendor/b2c/${encodeURIComponent(vendorId)}/profile-settings`,
      { method: "PATCH", body: JSON.stringify(payload) }
    ),

  acceptPickupRequest: (leadId: string, vendorId: string, vehicleId?: string) =>
    apiJson<{ success: boolean; booking_id: string; booking_number: string; status: string }>(
      `/api/v1/vendor/b2c/requests/${encodeURIComponent(leadId)}/accept`,
      { method: "POST", body: JSON.stringify({ vendor_id: vendorId, vehicle_id: vehicleId }) }
    ),

  rejectPickupRequest: (leadId: string, vendorId: string, reason?: string) =>
    apiJson<{ success: boolean }>(
      `/api/v1/vendor/b2c/requests/${encodeURIComponent(leadId)}/reject`,
      { method: "POST", body: JSON.stringify({ vendor_id: vendorId, reason }) }
    ),

  startDriverJourney: (bookingId: string, vendorId: string) =>
    apiJson<{ success: boolean; status: string }>(
      `/api/v1/vendor/b2c/bookings/${encodeURIComponent(bookingId)}/start-journey`,
      { method: "POST", body: JSON.stringify({ vendor_id: vendorId }) }
    ),

  shareDriverLocation: (bookingId: string, sharing_enabled: boolean, lat?: number, lng?: number) =>
    apiJson<{ success: boolean; sharing_enabled: boolean }>(
      `/api/v1/vendor/b2c/bookings/${encodeURIComponent(bookingId)}/driver-location`,
      { method: "POST", body: JSON.stringify({ sharing_enabled, lat, lng }) }
    ),

  markDriverArrived: (bookingId: string) =>
    apiJson<{ success: boolean; status: string }>(
      `/api/v1/vendor/b2c/bookings/${encodeURIComponent(bookingId)}/mark-arrived`,
      { method: "POST", body: JSON.stringify({}) }
    ),

  verifyOtpAndStartInspection: (bookingId: string, otp: string) =>
    apiJson<{ success: boolean; status: string; otp_verified: boolean }>(
      `/api/v1/vendor/b2c/bookings/${encodeURIComponent(bookingId)}/verify-otp-and-start`,
      { method: "POST", body: JSON.stringify({ otp }) }
    ),

  submitInspectionOffer: (
    bookingId: string,
    payload: {
      verified_weight_kg: number;
      final_offer_amount: number;
      notes?: string;
      inspection_photos?: string[];
    }
  ) =>
    apiJson<{ success: boolean; status: string; final_offer_amount: number }>(
      `/api/v1/vendor/b2c/bookings/${encodeURIComponent(bookingId)}/submit-inspection`,
      { method: "POST", body: JSON.stringify(payload) }
    ),

  confirmHandoverAndSettle: (bookingId: string, payout_mode = "UPI_INSTANT") =>
    apiJson<{ success: boolean; status: string; settled_amount: number; settlement_ref: string }>(
      `/api/v1/vendor/b2c/bookings/${encodeURIComponent(bookingId)}/confirm-handover`,
      { method: "POST", body: JSON.stringify({ payout_mode }) }
    ),

  // Masked Communication & Notifications
  getNotifications: (recipientId: string) =>
    apiJson<{ success: boolean; notifications: Array<{ id: string; title: string; body: string; is_read: boolean; created_at: string }> }>(
      `/api/v1/notifications/${encodeURIComponent(recipientId)}`
    ),

  getChatMessages: (bookingId: string) =>
    apiJson<{ success: boolean; messages: Array<{ id: string; sender_id: string; sender_name: string; sender_role: string; sanitized_text: string; blocked: boolean; created_at: string }> }>(
      `/api/v1/communication/messages/${encodeURIComponent(bookingId)}`
    ),

  sendChatMessage: (payload: {
    booking_id: string;
    sender_id: string;
    sender_name: string;
    sender_role: "CUSTOMER" | "VENDOR";
    text: string;
  }) =>
    apiJson<{ success: boolean; sanitized_text: string; blocked: boolean; warning?: string }>(
      "/api/v1/communication/messages",
      { method: "POST", body: JSON.stringify(payload) }
    ),

  initiateMaskedCall: (booking_id: string, initiator_id: string, initiator_role: "CUSTOMER" | "VENDOR") =>
    apiJson<{ success: boolean; virtual_bridge_number: string; notice: string }>(
      "/api/v1/communication/call-masked",
      { method: "POST", body: JSON.stringify({ booking_id, initiator_id, initiator_role }) }
    ),
};

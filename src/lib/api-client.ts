export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export type ApiPayload = Record<string, unknown>;

export interface ApiMaterialVariant {
  variant_name?: string;
  name?: string;
  base_rate?: number;
}

export interface ApiMaterialRecord {
  id?: string | number;
  code?: string;
  material_code?: string;
  name?: string;
  display_name?: string;
  category?: string;
  category_name?: string;
  category_code?: string;
  subcategory?: string;
  subcategory_code?: string;
  subcategory_name?: string;
  unit?: string;
  rate?: number;
  baseRate?: number;
  indicative_rate_min?: number;
  indicative_rate_max?: number;
  icon?: string;
  aliases?: string[];
  variants?: ApiMaterialVariant[];
  compositions?: unknown[];
}

export interface ApiSubcategoryRecord {
  code: string;
  name?: string;
}

export interface ApiCategoryRecord {
  code: string;
  name?: string;
  materials_count?: number;
  subcategories?: ApiSubcategoryRecord[];
}

export interface ApiBookingItem {
  name?: string;
  product_name?: string;
  qty?: number;
  quantity?: number;
  declared_quantity?: number;
  unit?: string;
  rate?: number;
  estimated_price?: number;
  estimated_total_price?: number;
  final_price?: number;
  status?: string;
}

export interface ApiBookingRecord {
  id?: string;
  booking_number: string;
  status: string;
  status_label?: string;
  arrival_otp?: string;
  agent_name?: string;
  address?: string;
  items?: ApiBookingItem[];
}

export async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;
  try {
    const res = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      ...options,
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData?.error?.message || errData?.detail || `HTTP Error ${res.status}`);
    }
    return await res.json();
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.warn(`[BWM API Client] Request failed for ${endpoint}:`, msg);
    throw err;
  }
}

export const bwmApiClient = {
  // Authentication & Session Management
  requestOtp: async (mobile: string, role?: string) => {
    return apiFetch<{ success: boolean; message: string; otp_demo_code?: string; expires_in_seconds?: number }>(
      "/auth/otp/request",
      { method: "POST", body: JSON.stringify({ mobile, role }) }
    );
  },
  verifyOtp: async (mobile: string, otp: string, role?: string) => {
    return apiFetch<{ success: boolean; message: string; session: ApiPayload }>(
      "/auth/otp/verify",
      { method: "POST", body: JSON.stringify({ mobile, otp, role }) }
    );
  },
  logout: async (token?: string) => {
    return apiFetch<{ success: boolean; message: string }>("/auth/logout", {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },

  // Bookings & Customer
  getBookings: async (role?: "CUSTOMER" | "VENDOR") => {
    return apiFetch<{ success: boolean; count: number; bookings: ApiBookingRecord[] }>(
      `/bookings${role ? `?role=${role}` : ""}`
    );
  },
  createBooking: async (bookingData: ApiPayload) => {
    return apiFetch<{ success: boolean; booking: { id: string; booking_number: string; status: string; arrival_otp?: string } }>(
      "/bookings",
      { method: "POST", body: JSON.stringify(bookingData) }
    );
  },
  postBookingStateAction: async (actionPayload: ApiPayload) => {
    return apiFetch<{ success: boolean; message?: string; booking?: ApiBookingRecord; retention_case_id?: string }>(
      "/bookings/state",
      { method: "POST", body: JSON.stringify(actionPayload) }
    );
  },

  // Leads & Wallet (B2C)
  getLeads: async () => {
    return apiFetch<{ success: boolean; count: number; leads: ApiPayload[] }>("/leads");
  },
  acceptLead: async (leadId: string, vendorId: string, vendorName: string) => {
    return apiFetch<{ success: boolean; message: string; booking: ApiBookingRecord }>("/leads", {
      method: "POST",
      body: JSON.stringify({ action: "ACCEPT_LEAD", leadId, vendorId, vendorName }),
    });
  },
  getWallet: async (vendorId: string) => {
    return apiFetch<{ success: boolean; wallet: ApiPayload }>("/leads", {
      method: "POST",
      body: JSON.stringify({ action: "GET_WALLET", vendorId }),
    });
  },
  rechargeWallet: async (vendorId: string, amount: number, paymentRef: string) => {
    return apiFetch<{ success: boolean; message: string; wallet: ApiPayload }>("/leads", {
      method: "POST",
      body: JSON.stringify({ action: "RECHARGE_WALLET", vendorId, amount, paymentRef }),
    });
  },

  // Secure Communication & Masked Calling
  sendChatMessage: async (messageData: {
    booking_id: string;
    sender_id: string;
    sender_name: string;
    sender_role: string;
    text: string;
    attachment_url?: string;
  }) => {
    return apiFetch<{
      success: boolean;
      blocked?: boolean;
      sanitized_text?: string;
      pii_detected?: boolean;
      message?: string;
    }>("/communication/messages", {
      method: "POST",
      body: JSON.stringify(messageData),
    });
  },
  getChatHistory: async (bookingId: string) => {
    return apiFetch<{ success: boolean; count: number; messages: ApiPayload[] }>(
      `/communication/messages/${bookingId}`
    );
  },
  initiateMaskedCall: async (bookingId: string, initiatorId: string, initiatorRole: string) => {
    return apiFetch<{
      success: boolean;
      virtual_bridge_number: string;
      message: string;
    }>("/communication/call-masked", {
      method: "POST",
      body: JSON.stringify({ booking_id: bookingId, initiator_id: initiatorId, initiator_role: initiatorRole }),
    });
  },

  // Disputes & Support
  raiseDispute: async (disputeData: ApiPayload) => {
    return apiFetch<{ success: boolean; dispute_id: string; message: string }>("/disputes", {
      method: "POST",
      body: JSON.stringify(disputeData),
    });
  },

  // Documents & Certificates
  listDocuments: async (userId?: string, bookingId?: string) => {
    const params = new URLSearchParams();
    if (userId) params.append("user_id", userId);
    if (bookingId) params.append("booking_id", bookingId);
    return apiFetch<{ success: boolean; count: number; documents: ApiPayload[] }>(
      `/documents?${params.toString()}`
    );
  },
  generateDocument: async (docData: {
    booking_id?: string;
    user_id: string;
    user_role: string;
    doc_type: string;
    title: string;
  }) => {
    return apiFetch<{ success: boolean; document_number: string; file_url: string }>("/documents/generate", {
      method: "POST",
      body: JSON.stringify(docData),
    });
  },

  // B2B Enterprise Operations
  getB2BDashboard: async (vendorId?: string) => {
    return apiFetch<{ success: boolean; metrics: ApiPayload }>(
      `/b2b/dashboard${vendorId ? `?vendor_id=${vendorId}` : ""}`
    );
  },
  getCorporateLots: async () => {
    return apiFetch<{ success: boolean; count: number; lots: ApiPayload[] }>("/b2b/lots");
  },
  submitLotBid: async (lotId: string, bidData: { vendor_id: string; vendor_name: string; bid_amount: number; notes?: string }) => {
    return apiFetch<{ success: boolean; current_highest_bid: number }>(`/b2b/lots/${lotId}/bids`, {
      method: "POST",
      body: JSON.stringify(bidData),
    });
  },
  getRFQs: async () => {
    return apiFetch<{ success: boolean; count: number; rfqs: ApiPayload[] }>("/b2b/rfqs");
  },
  submitRFQBid: async (rfqId: string, rfqBidData: ApiPayload) => {
    return apiFetch<{ success: boolean; bid_id: string }>(`/b2b/rfqs/${rfqId}/bids`, {
      method: "POST",
      body: JSON.stringify(rfqBidData),
    });
  },
  getFleetVehicles: async (vendorId?: string) => {
    return apiFetch<{ success: boolean; count: number; vehicles: ApiPayload[] }>(
      `/b2b/fleet${vendorId ? `?vendor_id=${vendorId}` : ""}`
    );
  },
  getWarehouseInventory: async (vendorId?: string) => {
    return apiFetch<{ success: boolean; count: number; inventory: ApiPayload[] }>(
      `/b2b/warehouse${vendorId ? `?vendor_id=${vendorId}` : ""}`
    );
  },

  // BWM Materials Master Taxonomy
  getMaterialCategories: async (role?: "b2c" | "b2b") => {
    const params = new URLSearchParams();
    if (role === "b2c") params.append("b2c_only", "true");
    if (role === "b2b") params.append("b2b_only", "true");
    return apiFetch<{ success: boolean; count: number; categories: ApiCategoryRecord[] }>(
      `/materials/categories?${params.toString()}`
    );
  },
  getMaterialCategoryDetail: async (code: string) => {
    return apiFetch<{ success: boolean; category: ApiCategoryRecord }>(`/materials/categories/${code}`);
  },
  searchMaterials: async (query: string, limit = 20) => {
    return apiFetch<{ success: boolean; count: number; query: string; results: ApiMaterialRecord[] }>(
      `/materials/search?q=${encodeURIComponent(query)}&limit=${limit}`
    );
  },
  getMaterialDetail: async (materialCode: string) => {
    return apiFetch<{ success: boolean; material: ApiMaterialRecord }>(`/materials/detail/${materialCode}`);
  },
  getMaterialTaxonomyTree: async () => {
    return apiFetch<{ success: boolean; count: number; taxonomy_tree: ApiPayload[] }>("/materials/tree");
  },
  getMaterialStats: async () => {
    return apiFetch<{ success: boolean; stats: ApiPayload }>("/materials/stats");
  },
  getAllMaterials: async (categoryCode?: string, subcategoryCode?: string) => {
    const params = new URLSearchParams();
    if (categoryCode) params.append("category_code", categoryCode);
    if (subcategoryCode) params.append("subcategory_code", subcategoryCode);
    return apiFetch<{ success: boolean; count: number; materials: ApiMaterialRecord[] }>(
      `/materials/all?${params.toString()}`
    );
  },

  // Production Vision AI Classification & Feedback APIs
  analyzePhotosWithVisionAI: async (images: string[], query = "") => {
    return apiFetch<{
      success: boolean;
      vision_ai_analysis: ApiPayload;
      deterministic_routing: ApiPayload;
      execution_record_id: string;
      requires_human_review: boolean;
    }>("/ai/intelligence", {
      method: "POST",
      body: JSON.stringify({ images, query }),
    });
  },
  sendAIFeedback: async (executionRecordId: string, correctedMaterialCode: string, correctionReason = "User manual override") => {
    return apiFetch<{ success: boolean; message: string }>("/ai/feedback", {
      method: "POST",
      body: JSON.stringify({
        execution_record_id: executionRecordId,
        corrected_material_code: correctedMaterialCode,
        correction_reason: correctionReason,
      }),
    });
  },
};

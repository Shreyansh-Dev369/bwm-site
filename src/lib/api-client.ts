export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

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
  } catch (err: any) {
    console.warn(`[BWM API Client] Request failed for ${endpoint}:`, err?.message || err);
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
    return apiFetch<{ success: boolean; message: string; session: any }>(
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
    return apiFetch<{ success: boolean; count: number; bookings: any[] }>(
      `/bookings${role ? `?role=${role}` : ""}`
    );
  },
  createBooking: async (bookingData: any) => {
    return apiFetch<{ success: boolean; booking: { id: string; booking_number: string; status: string } }>(
      "/bookings",
      { method: "POST", body: JSON.stringify(bookingData) }
    );
  },
  postBookingStateAction: async (actionPayload: any) => {
    return apiFetch<{ success: boolean; message?: string; booking?: any; retention_case_id?: string }>(
      "/bookings/state",
      { method: "POST", body: JSON.stringify(actionPayload) }
    );
  },

  // Leads & Wallet (B2C)
  getLeads: async () => {
    return apiFetch<{ success: boolean; count: number; leads: any[] }>("/leads");
  },
  acceptLead: async (leadId: string, vendorId: string, vendorName: string) => {
    return apiFetch<{ success: boolean; message: string; booking: any }>("/leads", {
      method: "POST",
      body: JSON.stringify({ action: "ACCEPT_LEAD", leadId, vendorId, vendorName }),
    });
  },
  getWallet: async (vendorId: string) => {
    return apiFetch<{ success: boolean; wallet: any }>("/leads", {
      method: "POST",
      body: JSON.stringify({ action: "GET_WALLET", vendorId }),
    });
  },
  rechargeWallet: async (vendorId: string, amount: number, paymentRef: string) => {
    return apiFetch<{ success: boolean; message: string; wallet: any }>("/leads", {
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
    return apiFetch<{ success: boolean; count: number; messages: any[] }>(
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
  raiseDispute: async (disputeData: any) => {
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
    return apiFetch<{ success: boolean; count: number; documents: any[] }>(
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
    return apiFetch<{ success: boolean; metrics: any }>(
      `/b2b/dashboard${vendorId ? `?vendor_id=${vendorId}` : ""}`
    );
  },
  getCorporateLots: async () => {
    return apiFetch<{ success: boolean; count: number; lots: any[] }>("/b2b/lots");
  },
  submitLotBid: async (lotId: string, bidData: { vendor_id: string; vendor_name: string; bid_amount: number; notes?: string }) => {
    return apiFetch<{ success: boolean; current_highest_bid: number }>(`/b2b/lots/${lotId}/bids`, {
      method: "POST",
      body: JSON.stringify(bidData),
    });
  },
  getRFQs: async () => {
    return apiFetch<{ success: boolean; count: number; rfqs: any[] }>("/b2b/rfqs");
  },
  submitRFQBid: async (rfqId: string, rfqBidData: any) => {
    return apiFetch<{ success: boolean; bid_id: string }>(`/b2b/rfqs/${rfqId}/bids`, {
      method: "POST",
      body: JSON.stringify(rfqBidData),
    });
  },
  getFleetVehicles: async (vendorId?: string) => {
    return apiFetch<{ success: boolean; count: number; vehicles: any[] }>(
      `/b2b/fleet${vendorId ? `?vendor_id=${vendorId}` : ""}`
    );
  },
  getWarehouseInventory: async (vendorId?: string) => {
    return apiFetch<{ success: boolean; count: number; inventory: any[] }>(
      `/b2b/warehouse${vendorId ? `?vendor_id=${vendorId}` : ""}`
    );
  },

  // BWM Materials Master Taxonomy
  getMaterialCategories: async (role?: "b2c" | "b2b") => {
    const params = new URLSearchParams();
    if (role === "b2c") params.append("b2c_only", "true");
    if (role === "b2b") params.append("b2b_only", "true");
    return apiFetch<{ success: boolean; count: number; categories: any[] }>(
      `/materials/categories?${params.toString()}`
    );
  },
  getMaterialCategoryDetail: async (code: string) => {
    return apiFetch<{ success: boolean; category: any }>(`/materials/categories/${code}`);
  },
  searchMaterials: async (query: string, limit = 20) => {
    return apiFetch<{ success: boolean; count: number; query: string; results: any[] }>(
      `/materials/search?q=${encodeURIComponent(query)}&limit=${limit}`
    );
  },
  getMaterialDetail: async (materialCode: string) => {
    return apiFetch<{ success: boolean; material: any }>(`/materials/detail/${materialCode}`);
  },
  getMaterialTaxonomyTree: async () => {
    return apiFetch<{ success: boolean; count: number; taxonomy_tree: any[] }>("/materials/tree");
  },
  getMaterialStats: async () => {
    return apiFetch<{ success: boolean; stats: any }>("/materials/stats");
  },
  getAllMaterials: async (categoryCode?: string, subcategoryCode?: string) => {
    const params = new URLSearchParams();
    if (categoryCode) params.append("category_code", categoryCode);
    if (subcategoryCode) params.append("subcategory_code", subcategoryCode);
    return apiFetch<{ success: boolean; count: number; materials: any[] }>(
      `/materials/all?${params.toString()}`
    );
  },

  // Production Vision AI Classification & Feedback APIs
  analyzePhotosWithVisionAI: async (images: string[], query = "") => {
    return apiFetch<{ success: boolean; vision_ai_analysis: any; deterministic_routing: any; execution_record_id: string; requires_human_review: boolean }>("/ai/intelligence", {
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

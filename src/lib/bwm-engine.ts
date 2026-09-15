import {
  AuditLog,
  Booking,
  BookingState,
  BookingStatusHistoryEntry,
  FraudFlag,
  Lead,
  QCInspection,
  RetentionCase,
  VendorDocument,
  VendorWallet,
  WalletHold,
  WalletTransaction,
  ScoreBreakdown,
  OffPlatformReport,
  RiskRelationshipNode,
  RiskRelationshipEdge
} from "./types";

// In-Memory & LocalStorage Persisted State
const STORAGE_KEY = "bwm_platform_engine_state_v1";

let idSeq = 1000;
function genUniqueId(prefix: string): string {
  idSeq = (idSeq + 1) % 10000;
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${Date.now().toString().slice(-5)}-${idSeq}${rand}`;
}

interface PlatformEngineState {
  bookings: Booking[];
  leads: Lead[];
  wallets: Record<string, VendorWallet>;
  qc_inspections: QCInspection[];
  retention_cases: RetentionCase[];
  documents: VendorDocument[];
  audit_logs: AuditLog[];
  fraud_flags: FraudFlag[];
}

const SEED_BOOKINGS: Booking[] = [
  {
    id: "BK-98214",
    booking_number: "BM-98214",
    customer_id: "USR_AARAV_1001",
    customer_name: "Aarav Mehta",
    customer_phone: "+91 98765 41001",
    customer_email: "aarav@demo.bwmgroup.in",
    customer_type: "INDIVIDUAL",
    commercial_model: "BWM_PURCHASE",
    status: "VENDOR_EN_ROUTE",
    assigned_vendor_id: "VEND_METRO_2003",
    assigned_vendor_name: "Metro Scrap Pickups (Gaurav Reddy)",
    assigned_vendor_phone: "+91 98765 43003",
    arrival_otp: "4819",
    pickup_address: {
      id: "ADR-01",
      label: "Home",
      line1: "Flat 402, Sunshine Heights, Marol",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400059",
      lat: 19.1176,
      lng: 72.8804,
      contact_name: "Aarav Mehta",
      contact_phone: "+91 98765 41001",
      is_default: true
    },
    scheduled_date: "2026-09-10",
    scheduled_slot: "10:30 AM - 12:30 PM",
    items: [
      {
        id: "ITM-101",
        category_id: "CAT_EWASTE",
        category_name: "E-Waste & IT Assets",
        product_name: "Laptop",
        variant_name: "Intel i5 / 8GB RAM",
        declared_quantity: 2,
        declared_condition: "GOOD",
        estimated_unit_price: 3400,
        estimated_total_price: 6800,
        photos: ["/demo-laptop-1.jpg"],
        brand: "Dell",
        model: "Inspiron 15"
      },
      {
        id: "ITM-102",
        category_id: "CAT_EWASTE",
        category_name: "E-Waste & IT Assets",
        product_name: "Smartphone",
        variant_name: "64GB / Working Screen",
        declared_quantity: 1,
        declared_condition: "FAIR",
        estimated_unit_price: 1200,
        estimated_total_price: 1200,
        photos: ["/demo-phone-1.jpg"],
        brand: "Samsung",
        model: "Galaxy A20"
      }
    ],
    estimated_value: 8000,
    vendor_location: {
      lat: 19.115,
      lng: 72.878,
      updated_at: new Date().toISOString(),
      eta_minutes: 12
    },
    payment_status: "UNPAID",
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
    updated_at: new Date().toISOString(),
    status_history: [
      {
        id: "HIS-01",
        booking_id: "BK-98214",
        from_status: "DRAFT",
        to_status: "CREATED",
        changed_by: "Aarav Mehta",
        changed_by_role: "CUSTOMER_INDIVIDUAL",
        reason: "Initial customer booking creation",
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString()
      },
      {
        id: "HIS-02",
        booking_id: "BK-98214",
        from_status: "CREATED",
        to_status: "VENDOR_ASSIGNED",
        changed_by: "System Concurrency Engine",
        changed_by_role: "SYSTEM",
        reason: "Lead accepted by Metro Scrap Pickups",
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: "HIS-03",
        booking_id: "BK-98214",
        from_status: "VENDOR_ASSIGNED",
        to_status: "VENDOR_EN_ROUTE",
        changed_by: "Gaurav Reddy",
        changed_by_role: "VENDOR_B2C",
        reason: "Driver departed for pickup location",
        timestamp: new Date(Date.now() - 1800000).toISOString()
      }
    ]
  },
  {
    id: "BK-98176",
    booking_number: "BM-98176",
    customer_id: "USR_ATLAS_CORPORATE",
    customer_name: "Atlas Offices India Pvt Ltd",
    customer_phone: "+91 98765 42099",
    customer_email: "facilities@atlasoffices.in",
    customer_type: "BUSINESS",
    commercial_model: "CORPORATE_CONTRACT",
    status: "PRICE_SUBMITTED",
    assigned_vendor_id: "VEND_APEX_2001",
    assigned_vendor_name: "Apex E-Waste Recyclers (Nisha Rao)",
    assigned_vendor_phone: "+91 98765 42001",
    arrival_otp: "9123",
    arrival_otp_verified_at: new Date(Date.now() - 7200000).toISOString(),
    pickup_address: {
      id: "ADR-02",
      label: "Corporate HQ",
      line1: "Tower B, 7th Floor, Maker Maxity, BKC",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400051",
      lat: 19.0657,
      lng: 72.868,
      contact_name: "Rohan Varma (Facilities Manager)",
      contact_phone: "+91 98765 42099"
    },
    scheduled_date: "2026-09-09",
    scheduled_slot: "02:00 PM - 04:00 PM",
    items: [
      {
        id: "ITM-201",
        category_id: "CAT_ITAD",
        category_name: "IT Asset Disposal (ITAD)",
        product_name: "Enterprise Workstation Monitors",
        variant_name: "24-inch IPS Dual Display",
        declared_quantity: 42,
        declared_condition: "GOOD",
        estimated_unit_price: 1100,
        estimated_total_price: 46200,
        photos: ["/demo-monitors.jpg"],
        brand: "Dell",
        model: "P2419H"
      }
    ],
    estimated_value: 46200,
    final_value: 41800,
    qc_id: "QC-98176",
    payment_status: "HOLD_PLACED",
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date().toISOString(),
    status_history: [
      {
        id: "HIS-20",
        booking_id: "BK-98176",
        from_status: "ARRIVED",
        to_status: "QC_COMPLETED",
        changed_by: "Nisha Rao",
        changed_by_role: "VENDOR_B2B",
        reason: "Physical inspection completed with revised monitor screen test results",
        timestamp: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: "HIS-21",
        booking_id: "BK-98176",
        from_status: "QC_COMPLETED",
        to_status: "PRICE_SUBMITTED",
        changed_by: "System QC Engine",
        changed_by_role: "SYSTEM",
        reason: "Final valuation submitted for customer approval",
        timestamp: new Date(Date.now() - 3000000).toISOString()
      }
    ]
  }
];

const SEED_LEADS: Lead[] = [
  {
    id: "LD-204",
    booking_id: "BK-98214",
    booking_number: "BM-98214",
    category_summary: "E-Waste (2 Laptops, 1 Mobile)",
    area_name: "Marol, Andheri East",
    pincode: "400059",
    approx_distance_km: 2.4,
    scheduled_date: "2026-09-10",
    scheduled_slot: "10:30 AM - 12:30 PM",
    estimated_value: 8000,
    lead_fee: 150,
    expires_at: new Date(Date.now() + 180000).toISOString(),
    status: "ACCEPTED",
    accepted_vendor_id: "VEND_METRO_2003",
    recipients: [
      {
        vendor_id: "VEND_METRO_2003",
        vendor_name: "Metro Scrap Pickups",
        notified_at: new Date(Date.now() - 3600000 * 2).toISOString(),
        viewed_at: new Date(Date.now() - 3600000 * 2 + 15000).toISOString(),
        status: "ACCEPTED",
        responded_at: new Date(Date.now() - 3600000 * 2 + 30000).toISOString()
      },
      {
        vendor_id: "VEND_CITY_902",
        vendor_name: "City Wide Recyclers",
        notified_at: new Date(Date.now() - 3600000 * 2).toISOString(),
        status: "LOST"
      }
    ],
    created_at: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: "LD-205",
    booking_id: "BK-NEW-9901",
    booking_number: "BM-99014",
    category_summary: "Copper & Mixed Metal Scrap",
    area_name: "Powai, Hiranandani",
    pincode: "400076",
    approx_distance_km: 4.1,
    scheduled_date: "2026-09-10",
    scheduled_slot: "03:00 PM - 05:00 PM",
    estimated_value: 12400,
    lead_fee: 250,
    expires_at: new Date(Date.now() + 300000).toISOString(),
    status: "NEW",
    recipients: [
      {
        vendor_id: "VEND_APEX_2001",
        vendor_name: "Apex E-Waste Recyclers",
        notified_at: new Date().toISOString(),
        status: "NOTIFIED"
      },
      {
        vendor_id: "VEND_METRO_2003",
        vendor_name: "Metro Scrap Pickups",
        notified_at: new Date().toISOString(),
        status: "NOTIFIED"
      }
    ],
    created_at: new Date().toISOString()
  }
];

const SEED_WALLETS: Record<string, VendorWallet> = {
  VEND_APEX_2001: {
    vendor_id: "VEND_APEX_2001",
    available_balance: 42800,
    blocked_balance: 1500,
    pending_commission: 3400,
    total_earned: 246000,
    holds: [
      {
        id: "HLD-101",
        vendor_id: "VEND_APEX_2001",
        booking_id: "BK-98176",
        amount: 1500,
        status: "ACTIVE",
        created_at: new Date(Date.now() - 86400000).toISOString()
      }
    ],
    transactions: [
      {
        id: "TX-901",
        vendor_id: "VEND_APEX_2001",
        type: "RECHARGE",
        amount: 50000,
        balance_after: 50000,
        hold_balance_after: 0,
        reference_id: "PAY_RAZORPAY_8819",
        description: "Wallet recharge via Razorpay UPI",
        created_at: new Date(Date.now() - 86400000 * 3).toISOString()
      },
      {
        id: "TX-902",
        vendor_id: "VEND_APEX_2001",
        type: "LEAD_HOLD",
        amount: -1500,
        balance_after: 48500,
        hold_balance_after: 1500,
        reference_id: "BK-98176",
        description: "Lead fee hold for corporate ITAD booking BM-98176",
        created_at: new Date(Date.now() - 86400000).toISOString()
      }
    ]
  },
  VEND_METRO_2003: {
    vendor_id: "VEND_METRO_2003",
    available_balance: 4290,
    blocked_balance: 150,
    pending_commission: 320,
    total_earned: 28760,
    holds: [
      {
        id: "HLD-102",
        vendor_id: "VEND_METRO_2003",
        booking_id: "BK-98214",
        amount: 150,
        status: "ACTIVE",
        created_at: new Date(Date.now() - 3600000 * 2).toISOString()
      }
    ],
    transactions: [
      {
        id: "TX-801",
        vendor_id: "VEND_METRO_2003",
        type: "RECHARGE",
        amount: 5000,
        balance_after: 5000,
        hold_balance_after: 0,
        reference_id: "PAY_UPI_11029",
        description: "UPI Wallet Recharge",
        created_at: new Date(Date.now() - 86400000 * 5).toISOString()
      },
      {
        id: "TX-802",
        vendor_id: "VEND_METRO_2003",
        type: "LEAD_HOLD",
        amount: -150,
        balance_after: 4850,
        hold_balance_after: 150,
        reference_id: "BK-98214",
        description: "Lead fee hold for doorstep pickup BM-98214",
        created_at: new Date(Date.now() - 3600000 * 2).toISOString()
      }
    ]
  }
};

const SEED_RETENTION: RetentionCase[] = [
  {
    id: "RET-109",
    booking_id: "BK-98102",
    booking_number: "BM-98102",
    customer_name: "Karan Johar",
    customer_phone: "+91 98200 11223",
    vendor_name: "Apex E-Waste Recyclers",
    original_estimate: 14500,
    qc_price: 11000,
    latest_revised_offer: 13000,
    status: "NEGOTIATING",
    assigned_staff_id: "EMP_RET_02",
    assigned_staff_name: "Pooja Hegde (Retention Lead)",
    sla_expires_at: new Date(Date.now() + 3600000 * 2).toISOString(),
    notes: [
      { author: "Karan Johar", text: "Customer rejected initial QC deduction for minor cosmetic scratch on OLED panel.", timestamp: new Date(Date.now() - 7200000).toISOString() },
      { author: "Pooja Hegde", text: "Contacted customer over phone. Offered 50% discount split on cosmetic grade.", timestamp: new Date(Date.now() - 3600000).toISOString() }
    ],
    revisions: [
      { proposed_by: "Pooja Hegde (Retention Executive)", offer_amount: 13000, reason: "Goodwill gesture for repeat corporate customer", timestamp: new Date(Date.now() - 3600000).toISOString() }
    ],
    created_at: new Date(Date.now() - 7200000).toISOString()
  }
];

const SEED_DOCUMENTS: VendorDocument[] = [
  {
    id: "DOC-301",
    vendor_id: "VEND_APEX_2001",
    type: "GST",
    title: "GST Registration Certificate",
    document_url: "https://bwmgroup.in/vault/docs/27AABCU9603R1ZM.pdf",
    status: "VERIFIED",
    ocr_extracted_data: {
      gstin: "27AABCU9603R1ZM",
      legal_name: "APEX E-WASTE RECYCLERS PRIVATE LIMITED",
      state: "Maharashtra",
      date_of_registration: "2021-04-12"
    },
    reviewed_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    reviewed_by: "Compliance Exec (Siddharth)"
  },
  {
    id: "DOC-302",
    vendor_id: "VEND_APEX_2001",
    type: "EPR_AUTHORIZATION",
    title: "State Pollution Control Board / EPR License",
    document_url: "https://bwmgroup.in/vault/docs/MPCB_EPR_2024.pdf",
    status: "VERIFIED",
    expiry_date: "2027-03-31",
    reviewed_at: new Date(Date.now() - 86400000 * 8).toISOString(),
    reviewed_by: "Compliance Exec (Siddharth)"
  }
];

class BWMPlatformEngine {
  private state: PlatformEngineState;

  constructor() {
    this.state = this.loadState();
  }

  private loadState(): PlatformEngineState {
    let state: PlatformEngineState;
    if (typeof window === "undefined") {
      state = {
        bookings: SEED_BOOKINGS,
        leads: SEED_LEADS,
        wallets: SEED_WALLETS,
        qc_inspections: [],
        retention_cases: SEED_RETENTION,
        documents: SEED_DOCUMENTS,
        audit_logs: [],
        fraud_flags: []
      };
    } else {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          state = JSON.parse(saved) as PlatformEngineState;
        } else {
          state = {
            bookings: SEED_BOOKINGS,
            leads: SEED_LEADS,
            wallets: SEED_WALLETS,
            qc_inspections: [],
            retention_cases: SEED_RETENTION,
            documents: SEED_DOCUMENTS,
            audit_logs: [],
            fraud_flags: []
          };
        }
      } catch (e) {
        console.warn("Failed to load engine state from localStorage", e);
        state = {
          bookings: SEED_BOOKINGS,
          leads: SEED_LEADS,
          wallets: SEED_WALLETS,
          qc_inspections: [],
          retention_cases: SEED_RETENTION,
          documents: SEED_DOCUMENTS,
          audit_logs: [],
          fraud_flags: []
        };
      }
    }

    if (state.audit_logs && Array.isArray(state.audit_logs)) {
      const seen = new Set<string>();
      state.audit_logs = state.audit_logs.map((log) => {
        if (!log.id || seen.has(log.id)) {
          log = { ...log, id: genUniqueId("AUD") };
        }
        seen.add(log.id);
        return log;
      });
    }

    return state;
  }

  private persistState(): void {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.error("Failed to persist engine state", e);
    }
  }

  // --- BOOKING STATE MACHINE ENGINE ---
  public getBookings(): Booking[] {
    return this.state.bookings;
  }

  public getBookingById(id: string): Booking | undefined {
    return this.state.bookings.find(b => b.id === id || b.booking_number === id);
  }

  public transitionBookingState(
    bookingId: string,
    toStatus: BookingState,
    changedBy: string,
    changedByRole: string,
    reason: string,
    metadata?: Record<string, unknown>
  ): { success: boolean; booking?: Booking; error?: string } {
    const booking = this.getBookingById(bookingId);
    if (!booking) return { success: false, error: "Booking not found" };

    const fromStatus = booking.status;

    // Validate state machine rule
    if (fromStatus === "CLOSED" || fromStatus === "CANCELLED") {
      return { success: false, error: `Cannot transition from terminal state ${fromStatus}` };
    }

    const historyEntry: BookingStatusHistoryEntry = {
      id: genUniqueId("HIS"),
      booking_id: booking.id,
      from_status: fromStatus,
      to_status: toStatus,
      changed_by: changedBy,
      changed_by_role: changedByRole,
      reason,
      timestamp: new Date().toISOString(),
      metadata
    };

    booking.status = toStatus;
    booking.updated_at = new Date().toISOString();
    booking.status_history.push(historyEntry);

    this.logAudit(changedBy, changedByRole, "TRANSITION_BOOKING_STATE", "BOOKING", booking.id, fromStatus, toStatus, reason);
    this.persistState();

    // Async sync with FastAPI backend
    if (typeof window !== "undefined") {
      fetch("/api/bookings/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "TRANSITION", bookingId, toStatus, changedBy, role: changedByRole, reason })
      }).catch(err => console.warn("Backend API sync warning:", err));
    }

    return { success: true, booking };
  }

  // --- LEAD DISTRIBUTION & CONCURRENCY LOCK ENGINE ---
  public getLeads(): Lead[] {
    return this.state.leads;
  }

  public acceptLead(
    leadId: string,
    vendorId: string,
    vendorName: string
  ): { success: boolean; message: string; booking?: Booking } {
    const lead = this.state.leads.find(l => l.id === leadId || l.booking_id === leadId);
    if (!lead) return { success: false, message: "Lead record not found" };

    // Concurrency Lock Check (Database atomic lock simulation)
    if (lead.status === "ACCEPTED" || (lead.accepted_vendor_id && lead.accepted_vendor_id !== vendorId)) {
      return { success: false, message: "LEAD_ALREADY_ALLOCATED: Another vendor accepted this lead a fraction of a second earlier." };
    }

    // Check Vendor Wallet Balance Gate
    const wallet = this.getWallet(vendorId);
    if (wallet.available_balance < lead.lead_fee) {
      return { success: false, message: `INSUFFICIENT_WALLET_BALANCE: Minimum available balance of ₹${lead.lead_fee} required. Please recharge your wallet.` };
    }

    // Place Lead Hold on Wallet
    this.createWalletHold(vendorId, lead.booking_id, lead.lead_fee, `Lead fee hold for booking ${lead.booking_number}`);

    // Commit Lead acceptance
    lead.status = "ACCEPTED";
    lead.accepted_vendor_id = vendorId;

    const recipient = lead.recipients.find(r => r.vendor_id === vendorId);
    if (recipient) {
      recipient.status = "ACCEPTED";
      recipient.responded_at = new Date().toISOString();
    }

    // Mark other recipients as LOST
    lead.recipients.forEach(r => {
      if (r.vendor_id !== vendorId) {
        r.status = "LOST";
      }
    });

    // Update Booking Record
    const booking = this.getBookingById(lead.booking_id);
    if (booking) {
      booking.assigned_vendor_id = vendorId;
      booking.assigned_vendor_name = vendorName;
      this.transitionBookingState(booking.id, "VENDOR_ASSIGNED", vendorName, "VENDOR_B2C", "Lead accepted via concurrency lock engine");
    }

    this.persistState();

    if (typeof window !== "undefined") {
      fetch("/api/vendor/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ACCEPT_LEAD", leadId, vendorId, vendorName })
      }).catch(err => console.warn("Backend API lead sync warning:", err));
    }

    return { success: true, message: "Lead accepted successfully!", booking };
  }

  // --- QC & VALUATION ENGINE ---
  public submitQCInspection(
    bookingId: string,
    vendorId: string,
    vendorName: string,
    items: Booking["items"],
    finalValue: number,
    beforePhotos: string[],
    afterPhotos: string[],
    serialNumbers: string[],
    notes: string
  ): { success: boolean; qc?: QCInspection; booking?: Booking } {
    const booking = this.getBookingById(bookingId);
    if (!booking) return { success: false };

    const estimatedValue = booking.estimated_value;
    const variancePercentage = Math.round(Math.abs((finalValue - estimatedValue) / estimatedValue) * 100);
    const varianceFlagged = variancePercentage > 15;

    const qc: QCInspection = {
      id: genUniqueId("QC"),
      booking_id: booking.id,
      vendor_id: vendorId,
      vendor_name: vendorName,
      items,
      before_photos: beforePhotos,
      after_photos: afterPhotos,
      serial_numbers: serialNumbers,
      estimated_value: estimatedValue,
      final_value: finalValue,
      variance_percentage: variancePercentage,
      variance_flagged: varianceFlagged,
      notes,
      submitted_at: new Date().toISOString()
    };

    this.state.qc_inspections.push(qc);
    booking.qc_id = qc.id;
    booking.final_value = finalValue;

    if (varianceFlagged) {
      this.flagFraud(
        "BOOKING",
        booking.id,
        booking.booking_number,
        75,
        [`High QC Price Variance: ${variancePercentage}% difference between estimate (₹${estimatedValue}) and final QC (₹${finalValue})`]
      );
    }

    this.transitionBookingState(
      booking.id,
      "PRICE_SUBMITTED",
      vendorName,
      "VENDOR",
      `QC submitted with final value ₹${finalValue} (${variancePercentage}% variance)`
    );

    this.persistState();
    return { success: true, qc, booking };
  }

  // --- RETENTION ENGINE ---
  public respondToFinalPrice(
    bookingId: string,
    decision: "ACCEPT" | "REJECT",
    customerName: string,
    reason?: string
  ): { success: boolean; booking?: Booking; retentionCase?: RetentionCase } {
    const booking = this.getBookingById(bookingId);
    if (!booking) return { success: false };

    if (decision === "ACCEPT") {
      this.transitionBookingState(booking.id, "CUSTOMER_ACCEPTED", customerName, "CUSTOMER", "Customer accepted final QC price");
      this.transitionBookingState(booking.id, "PAYMENT_PROCESSING", "System Payment Engine", "SYSTEM", "Initiated customer payout / settlement");
      booking.payment_status = "SETTLED";
      this.transitionBookingState(booking.id, "PICKUP_COMPLETED", "System Logistics Engine", "SYSTEM", "Material handed over and confirmed");
      this.transitionBookingState(booking.id, "COMPLETED", "System Engine", "SYSTEM", "Booking completed and closed");

      // Convert Vendor Wallet Hold to Charge
      if (booking.assigned_vendor_id) {
        this.convertWalletHold(booking.assigned_vendor_id, booking.id);
      }

      this.persistState();
      return { success: true, booking };
    } else {
      this.transitionBookingState(booking.id, "CUSTOMER_REJECTED", customerName, "CUSTOMER", reason || "Customer rejected QC price modification");
      this.transitionBookingState(booking.id, "RETENTION", "System Retention Engine", "SYSTEM", "Auto-routed to Retention Team queue");

      // Auto Create Retention Case
      const retentionCase: RetentionCase = {
        id: genUniqueId("RET"),
        booking_id: booking.id,
        booking_number: booking.booking_number,
        customer_name: booking.customer_name,
        customer_phone: booking.customer_phone,
        vendor_name: booking.assigned_vendor_name || "Assigned Vendor",
        original_estimate: booking.estimated_value,
        qc_price: booking.final_value || booking.estimated_value,
        status: "OPEN_NEW",
        sla_expires_at: new Date(Date.now() + 7200000).toISOString(), // 2 hr SLA
        notes: [{ author: customerName, text: reason || "Customer declined final QC price.", timestamp: new Date().toISOString() }],
        revisions: [],
        created_at: new Date().toISOString()
      };

      this.state.retention_cases.push(retentionCase);
      booking.retention_case_id = retentionCase.id;

      this.persistState();
      return { success: true, booking, retentionCase };
    }
  }

  public submitRevisedRetentionOffer(
    caseId: string,
    staffName: string,
    offerAmount: number,
    reason: string
  ): { success: boolean; retentionCase?: RetentionCase } {
    const rCase = this.state.retention_cases.find(r => r.id === caseId);
    if (!rCase) return { success: false };

    rCase.latest_revised_offer = offerAmount;
    rCase.status = "REVISED_OFFER_PROPOSED";
    rCase.revisions.push({
      proposed_by: staffName,
      offer_amount: offerAmount,
      reason,
      timestamp: new Date().toISOString()
    });
    rCase.notes.push({
      author: staffName,
      text: `Proposed revised valuation offer of ₹${offerAmount}. Reason: ${reason}`,
      timestamp: new Date().toISOString()
    });

    this.logAudit(staffName, "RETENTION_MANAGER", "PROPOSE_REVISED_RETENTION_OFFER", "RETENTION_CASE", caseId, undefined, offerAmount, reason);
    this.persistState();
    return { success: true, retentionCase: rCase };
  }

  // --- VENDOR WALLET LEDGER ENGINE ---
  public getWallet(vendorId: string): VendorWallet {
    if (!this.state.wallets[vendorId]) {
      this.state.wallets[vendorId] = {
        vendor_id: vendorId,
        available_balance: 5000,
        blocked_balance: 0,
        pending_commission: 0,
        total_earned: 15000,
        transactions: [],
        holds: []
      };
      this.persistState();
    }
    return this.state.wallets[vendorId];
  }

  public rechargeWallet(vendorId: string, amount: number, paymentRef: string): VendorWallet {
    const wallet = this.getWallet(vendorId);
    wallet.available_balance += amount;

    const tx: WalletTransaction = {
      id: genUniqueId("TX"),
      vendor_id: vendorId,
      type: "RECHARGE",
      amount,
      balance_after: wallet.available_balance,
      hold_balance_after: wallet.blocked_balance,
      reference_id: paymentRef,
      description: `Wallet recharge of ₹${amount} via Payment Gateway`,
      created_at: new Date().toISOString()
    };

    wallet.transactions.unshift(tx);
    this.logAudit(vendorId, "VENDOR", "RECHARGE_WALLET", "WALLET", vendorId, wallet.available_balance - amount, wallet.available_balance, `Recharge ref: ${paymentRef}`);
    this.persistState();
    return wallet;
  }

  public createWalletHold(vendorId: string, bookingId: string, amount: number, description: string): WalletHold {
    const wallet = this.getWallet(vendorId);
    wallet.available_balance -= amount;
    wallet.blocked_balance += amount;

    const hold: WalletHold = {
      id: genUniqueId("HLD"),
      vendor_id: vendorId,
      booking_id: bookingId,
      amount,
      status: "ACTIVE",
      created_at: new Date().toISOString()
    };

    wallet.holds.push(hold);

    const tx: WalletTransaction = {
      id: genUniqueId("TX"),
      vendor_id: vendorId,
      type: "LEAD_HOLD",
      amount: -amount,
      balance_after: wallet.available_balance,
      hold_balance_after: wallet.blocked_balance,
      reference_id: bookingId,
      description,
      created_at: new Date().toISOString()
    };

    wallet.transactions.unshift(tx);
    this.persistState();
    return hold;
  }

  public convertWalletHold(vendorId: string, bookingId: string): void {
    const wallet = this.getWallet(vendorId);
    const hold = wallet.holds.find(h => h.booking_id === bookingId && h.status === "ACTIVE");
    if (!hold) return;

    hold.status = "CONVERTED";
    wallet.blocked_balance -= hold.amount;

    const tx: WalletTransaction = {
      id: genUniqueId("TX"),
      vendor_id: vendorId,
      type: "LEAD_CHARGE",
      amount: -hold.amount,
      balance_after: wallet.available_balance,
      hold_balance_after: wallet.blocked_balance,
      reference_id: bookingId,
      description: `Lead fee hold converted to completed lead charge`,
      created_at: new Date().toISOString()
    };

    wallet.transactions.unshift(tx);
    this.persistState();
  }

  // --- FRAUD & AUDIT LOGGING ENGINE ---
  public flagFraud(
    entityType: FraudFlag["entity_type"],
    entityId: string,
    entityName: string,
    score: number,
    signals: string[]
  ): FraudFlag {
    const flag: FraudFlag = {
      id: genUniqueId("FRD"),
      entity_type: entityType,
      entity_id: entityId,
      entity_name: entityName,
      risk_score: score,
      signals,
      status: "OPEN",
      detected_at: new Date().toISOString()
    };

    this.state.fraud_flags.unshift(flag);
    this.persistState();
    return flag;
  }

  public getFraudFlags(): FraudFlag[] {
    return this.state.fraud_flags;
  }

  public logAudit(
    userId: string,
    userRole: string,
    action: string,
    entityType: string,
    entityId: string,
    oldValue?: unknown,
    newValue?: unknown,
    reason?: string
  ): AuditLog {
    const log: AuditLog = {
      id: genUniqueId("AUD"),
      user_id: userId,
      user_name: userId,
      user_role: userRole as AuditLog["user_role"],
      action,
      entity_type: entityType,
      entity_id: entityId,
      old_value: oldValue as AuditLog["old_value"],
      new_value: newValue as AuditLog["new_value"],
      reason,
      timestamp: new Date().toISOString(),
      ip_address: "127.0.0.1"
    };

    this.state.audit_logs.unshift(log);
    this.persistState();
    return log;
  }

  public getAuditLogs(): AuditLog[] {
    return this.state.audit_logs;
  }

  public getRetentionCases(): RetentionCase[] {
    return this.state.retention_cases;
  }

  public getDocuments(): VendorDocument[] {
    return this.state.documents;
  }

  // --- SCORING ARCHITECTURE ENGINE ---
  public getScoreBreakdown(scoreType: string, entityId: string): ScoreBreakdown {
    if (scoreType === "VENDOR_TRUST") {
      return {
        score_type: "VENDOR_TRUST",
        entity_id: entityId,
        entity_name: "Apex E-Waste Recyclers",
        total_score: 94,
        rating_label: "A+ Verified Partner",
        factors: [
          { name: "CPCB & SPCB Compliance", impact: +25, weight: 25, description: "Active Form-6 authorization & valid license through March 2027", status: "GOOD" },
          { name: "QC Inspection Accuracy", impact: +22, weight: 25, description: "Average valuation variance <4.2% across 142 completed jobs", status: "GOOD" },
          { name: "Pickup SLA Performance", impact: +20, weight: 20, description: "98.6% on-time doorstep arrival rate within scheduled slot", status: "GOOD" },
          { name: "Wallet Balance Ratio", impact: +15, weight: 15, description: "Healthy working capital reserve maintained (>₹40,000 balance)", status: "GOOD" },
          { name: "Customer Rating Average", impact: +12, weight: 15, description: "4.92 / 5 stars based on 118 verified customer reviews", status: "GOOD" }
        ],
        updated_at: new Date().toISOString()
      };
    }

    if (scoreType === "CUSTOMER_TRUST") {
      return {
        score_type: "CUSTOMER_TRUST",
        entity_id: entityId,
        entity_name: "Aarav Mehta",
        total_score: 91,
        rating_label: "High Reliability Customer",
        factors: [
          { name: "Completed Pickups History", impact: +30, weight: 30, description: "8 successful doorstep pickups completed with zero cancellations", status: "GOOD" },
          { name: "Material Estimation Accuracy", impact: +25, weight: 25, description: "Declared item count matches physical QC in 92% of pickups", status: "GOOD" },
          { name: "Doorstep Availability", impact: +20, weight: 20, description: "Arrival OTP verified on first attempt without delay", status: "GOOD" },
          { name: "Account Verification", impact: +16, weight: 25, description: "Verified mobile OTP, email, and saved home address", status: "GOOD" }
        ],
        updated_at: new Date().toISOString()
      };
    }

    if (scoreType === "LEAD_QUALITY") {
      return {
        score_type: "LEAD_QUALITY",
        entity_id: entityId,
        entity_name: "Lead BM-98214",
        total_score: 88,
        rating_label: "Premium Lead (High Conversion)",
        factors: [
          { name: "Customer Trust Score", impact: +35, weight: 35, description: "Originating customer has 91/100 trust score", status: "GOOD" },
          { name: "High-Demand Category", impact: +25, weight: 25, description: "E-Waste & Laptops have rapid secondary market turnover", status: "GOOD" },
          { name: "Accurate Photo Evidence", impact: +18, weight: 20, description: "Listing photos clear with Vision AI confidence of 94%", status: "GOOD" },
          { name: "Optimal Geofence Distance", impact: +10, weight: 20, description: "Distance is 2.4 km from vendor operational hub", status: "GOOD" }
        ],
        updated_at: new Date().toISOString()
      };
    }

    return {
      score_type: "TRANSACTION_RISK",
      entity_id: entityId,
      entity_name: entityId,
      total_score: 18,
      rating_label: "Low Risk",
      factors: [
        { name: "Valuation Variance Risk", impact: 5, weight: 30, description: "Minor difference between indicative rate and physical inspection", status: "GOOD" },
        { name: "Collusion Signal", impact: 0, weight: 35, description: "No prior relationship detected between customer and assigned vendor", status: "GOOD" },
        { name: "Payment Route Risk", impact: 3, weight: 35, description: "Standard automated BWM wallet settlement flow", status: "GOOD" }
      ],
      updated_at: new Date().toISOString()
    };
  }

  // --- OFF-PLATFORM PROTECTION ENGINE ---
  public reportOffPlatform(
    reporterType: "CUSTOMER" | "VENDOR",
    reporterId: string,
    reporterName: string,
    targetId: string,
    targetName: string,
    bookingId: string,
    reason: OffPlatformReport["reason"],
    details: string
  ): { success: boolean; report: OffPlatformReport } {
    const report: OffPlatformReport = {
      id: genUniqueId("REP"),
      reporter_type: reporterType,
      reporter_id: reporterId,
      reporter_name: reporterName,
      target_id: targetId,
      target_name: targetName,
      booking_id: bookingId,
      reason,
      details,
      status: "PENDING_REVIEW",
      reported_at: new Date().toISOString()
    };

    this.flagFraud(
      reporterType === "CUSTOMER" ? "VENDOR" : "CUSTOMER",
      targetId,
      targetName,
      82,
      [`Off-Platform Diversion Reported: ${reason} on booking ${bookingId}`]
    );

    this.logAudit(reporterName, reporterType, "REPORT_OFF_PLATFORM_DIVERSION", "BOOKING", bookingId, undefined, report, details);
    this.persistState();
    return { success: true, report };
  }

  // --- RISK RELATIONSHIP GRAPH DATA ENGINE ---
  public getRiskRelationshipGraph(): { nodes: RiskRelationshipNode[]; edges: RiskRelationshipEdge[] } {
    const nodes: RiskRelationshipNode[] = [
      { id: "USR_AARAV_1001", type: "CUSTOMER", label: "Aarav Mehta", sub_label: "+91 98765 41001", risk_level: "LOW" },
      { id: "BK-98214", type: "BOOKING", label: "BM-98214", sub_label: "E-Waste (₹8,000)", risk_level: "LOW" },
      { id: "VEND_METRO_2003", type: "VENDOR", label: "Metro Scrap Pickups", sub_label: "Gaurav Reddy", risk_level: "LOW" },
      { id: "DEV-MOB-8819", type: "DEVICE", label: "Samsung Galaxy A54", sub_label: "IMEI 3548910029", risk_level: "LOW" },
      { id: "BK-98176", type: "BOOKING", label: "BM-98176", sub_label: "ITAD Monitors (₹41,800)", risk_level: "MEDIUM" },
      { id: "VEND_APEX_2001", type: "VENDOR", label: "Apex E-Waste Recyclers", sub_label: "Nisha Rao", risk_level: "LOW" },
      { id: "FRD-VARIANCE-901", type: "FRAUD_FLAG", label: "QC Variance >15%", sub_label: "Score: 75/100", risk_level: "HIGH" }
    ];

    const edges: RiskRelationshipEdge[] = [
      { source: "USR_AARAV_1001", target: "BK-98214", relation: "SUBMITTED" },
      { source: "VEND_METRO_2003", target: "BK-98214", relation: "ACCEPTED_LEAD" },
      { source: "BK-98214", target: "DEV-MOB-8819", relation: "CONTAINS_DEVICE" },
      { source: "VEND_APEX_2001", target: "BK-98176", relation: "QC_INSPECTED" },
      { source: "BK-98176", target: "FRD-VARIANCE-901", relation: "TRIGGERED_FLAG", risk_signal: "Monitor screen grade discrepancy" }
    ];

    return { nodes, edges };
  }
}

export const bwmPlatformEngine = new BWMPlatformEngine();


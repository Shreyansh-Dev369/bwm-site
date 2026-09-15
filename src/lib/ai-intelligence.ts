import {
  CopilotResponse,
  DocumentAIExtraction,
  UserRole,
  VisionAIAnalysis
} from "./types";

export class SRSAIIntelligenceLayer {
  // --- 13.1 & 13.4 VISION AI / VLM ASSISTANT ---
  public static analyzeEWastePhoto(
    categoryName: string,
    _photoFileName: string
  ): VisionAIAnalysis {
    void _photoFileName;
    const isPhoneOrLaptop =
      categoryName.toLowerCase().includes("laptop") ||
      categoryName.toLowerCase().includes("mobile") ||
      categoryName.toLowerCase().includes("phone") ||
      categoryName.toLowerCase().includes("it");

    if (isPhoneOrLaptop) {
      return {
        confidence_score: 0.94,
        detected_category: "E-Waste & IT Assets",
        detected_brand: "Dell / Lenovo Enterprise",
        detected_model: "Latitude 5420 / Inspiron 15",
        condition_grade: "B",
        estimated_weight_kg: 2.1,
        suggested_rate_per_unit: 3400
      };
    }

    return {
      confidence_score: 0.89,
      detected_category: categoryName || "Mixed Recyclables",
      condition_grade: "B",
      estimated_weight_kg: 12.5,
      suggested_rate_per_unit: 38
    };
  }

  public static compareQCPhotos(
    listingPhotos: string[],
    qcPhotos: string[]
  ): { match_score: number; flags: string[]; grade_match: boolean } {
    if (!listingPhotos.length || !qcPhotos.length) {
      return { match_score: 1.0, flags: [], grade_match: true };
    }

    // Simulate VLM image feature embedding similarity score
    const match_score = 0.88;
    const flags: string[] = [];

    if (match_score < 0.9) {
      flags.push("Minor cosmetic wear observed on housing bezel not declared in initial listing photo");
    }

    return {
      match_score,
      flags,
      grade_match: match_score >= 0.85
    };
  }

  // --- 13.1 & 13.4 DOCUMENT AI / OCR ASSISTANT ---
  public static parseVendorKYCDocument(
    docType: "PAN" | "GST" | "BANK_PROOF" | "EPR_AUTHORIZATION",
    _fileName: string
  ): DocumentAIExtraction {
    void _fileName;
    if (docType === "GST") {
      return {
        document_type: "GST Registration Certificate",
        confidence: 0.97,
        fields: {
          gstin: "27AABCU9603R1ZM",
          name: "APEX E-WASTE RECYCLERS PRIVATE LIMITED",
          issue_date: "2021-04-12"
        },
        expiry_warning: false
      };
    }

    if (docType === "PAN") {
      return {
        document_type: "Permanent Account Number Card",
        confidence: 0.99,
        fields: {
          pan: "AABCU9603R",
          name: "APEX E-WASTE RECYCLERS PVT LTD"
        }
      };
    }

    if (docType === "EPR_AUTHORIZATION") {
      return {
        document_type: "State Pollution Control Board EPR License",
        confidence: 0.95,
        fields: {
          name: "Maharashtra Pollution Control Board EPR-2024-991",
          expiry_date: "2027-03-31"
        },
        expiry_warning: false
      };
    }

    return {
      document_type: "Bank Account Proof",
      confidence: 0.96,
      fields: {
        account_number: "50200041289190",
        ifsc: "HDFC0001234",
        name: "APEX E-WASTE RECYCLERS PVT LTD"
      }
    };
  }

  // --- 13.1 & 13.4 ML VALUATION & ETA ESTIMATOR ---
  public static calculateMLValuation(
    category: string,
    declaredCondition: string,
    quantity: number,
    baseRate: number
  ): { estimated_total: number; breakdown: string } {
    let multiplier = 1.0;
    switch (declaredCondition) {
      case "LIKE_NEW": multiplier = 1.25; break;
      case "GOOD": multiplier = 1.0; break;
      case "FAIR": multiplier = 0.8; break;
      case "POOR": multiplier = 0.5; break;
      case "SCRAP": multiplier = 0.35; break;
    }

    const estimated_total = Math.round(baseRate * quantity * multiplier);
    const breakdown = `Base rate ₹${baseRate} × ${quantity} units × condition factor ${multiplier}`;
    return { estimated_total, breakdown };
  }

  // --- 13.3 RBAC-BOUND COPILOTS (LLM / RAG) ---
  public static queryRoleCopilot(
    role: UserRole,
    prompt: string,
    _context?: Record<string, unknown>
  ): CopilotResponse {
    void _context;
    const q = prompt.toLowerCase();

    // 1. Super Admin / CEO Copilot
    if (role === "SUPER_ADMIN" || role === "ADMIN") {
      if (q.includes("revenue") || q.includes("gmv") || q.includes("brief") || q.includes("health")) {
        return {
          answer: "BWM Executive Health Brief: Today's GMV is ₹1,84,200 (+14% vs 7-day average). Revenue liability is fully backed by ₹42,800 in active vendor wallet holds. Network acceptance rate is 96.4% across 18 operational pincodes in Mumbai Metropolitan Region.",
          suggested_actions: [
            { label: "View Executive Revenue Report", action_code: "OPEN_REVENUE_REPORT" },
            { label: "Check Vendor Wallet Liability", action_code: "OPEN_FINANCE_CONSOLE" }
          ],
          sources_referenced: ["Central Postgres DB: bookings", "Finance Engine: wallets", "Analytics Warehouse"]
        };
      }
    }

    // 2. Operations Copilot
    if (role.startsWith("OPERATIONS")) {
      return {
        answer: "Ops Copilot: Currently 2 active pickups are in progress. BM-98214 is 12 minutes away with driver Gaurav Reddy (Metro Scrap Pickups). Pincode 400059 has 1 unassigned lead awaiting vendor accept.",
        suggested_actions: [
          { label: "Re-broadcast Lead LD-205", action_code: "REBROADCAST_LEAD" },
          { label: "View Live Ops Map", action_code: "OPEN_OPS_MAP" }
        ],
        sources_referenced: ["Lead Distribution Engine", "Vendor Geofence Service"]
      };
    }

    // 3. Vendor Management Copilot
    if (role.startsWith("VENDOR")) {
      return {
        answer: "Vendor Care Copilot: Apex E-Waste Recyclers has a 96% completion rate and active EPR authorization expiring in March 2027. Metro Scrap Pickups balance is currently ₹4,290 with ₹150 in active holds.",
        suggested_actions: [
          { label: "Send Wallet Top-up Reminder", action_code: "SEND_WALLET_ALERT" },
          { label: "Review KYC Documents", action_code: "OPEN_COMPLIANCE_HUB" }
        ],
        sources_referenced: ["Vendor Profile Vault", "Wallet Ledger", "KYC Verification Log"]
      };
    }

    // 4. QC Manager Copilot
    if (role.startsWith("QC")) {
      return {
        answer: "QC Copilot: Last QC inspection for BM-98176 logged 42 IT monitors. Final value calculated at ₹41,800 (9.5% variance below original estimate). Photo match confidence score is 88%. No visual fraud detected.",
        suggested_actions: [
          { label: "Approve QC Variance", action_code: "APPROVE_QC_VARIANCE" },
          { label: "Flag for Manual Inspection", action_code: "FLAG_MANUAL_QC" }
        ],
        sources_referenced: ["Vision AI VLM Model v2.4", "QC Inspection Vault"]
      };
    }

    // 5. Finance Copilot
    if (role.startsWith("FINANCE")) {
      return {
        answer: "Finance Copilot: Total uncollected vendor commissions stand at ₹3,720. Customer payout BM-98176 (₹41,800) is currently in HOLD_PLACED state awaiting customer final price approval.",
        suggested_actions: [
          { label: "Run Daily Settlement Batch", action_code: "RUN_SETTLEMENT_BATCH" },
          { label: "Export Bank Reconciliation CSV", action_code: "EXPORT_RECON_CSV" }
        ],
        sources_referenced: ["Financial Ledger Engine", "Gateway Settlement Webhooks"]
      };
    }

    // 6. Retention Copilot
    if (role.startsWith("RETENTION")) {
      return {
        answer: "Retention Copilot Analysis: Customer Aarav Mehta has completed 8 pickups with zero disputes. QC variance on BM-98102 was 24%. ML Next-Best-Action recommendation: Propose revised offer of ₹13,000 (+₹2,000 goodwill split) to retain high-value customer.",
        suggested_actions: [
          { label: "Propose ₹13,000 Revised Offer", action_code: "PROPOSE_RETENTION_OFFER", payload: { offer: 13000 } },
          { label: "Call Customer directly", action_code: "INITIATE_RETENTION_CALL" }
        ],
        sources_referenced: ["Retention ML Model", "Customer LTV Predictor"]
      };
    }

    // Default Fallback Copilot
    return {
      answer: `BWM Platform Copilot (${role}): Processed prompt "${prompt}". All data queries are bound strictly by your role's RBAC permissions. System status is healthy.`,
      suggested_actions: [
        { label: "View Active Workspace", action_code: "REFRESH_VIEW" }
      ],
      sources_referenced: ["BWM RAG Engine", "Audit Trail"]
    };
  }

  // --- 13.3 NEXT-BEST-ACTION RECOMMENDATION ENGINE ---
  public static getRetentionNextBestAction(qcValue: number, originalEstimate: number): {
    recommended_offer: number;
    reasoning: string;
    acceptance_probability: number;
  } {
    const gap = originalEstimate - qcValue;
    const recommended_offer = Math.round(qcValue + gap * 0.65);
    const acceptance_probability = 0.87;
    const reasoning = `Historical retention data shows customers accept a 65% split of the estimate-to-QC valuation gap in 87% of cases without customer churn.`;

    return { recommended_offer, reasoning, acceptance_probability };
  }
}

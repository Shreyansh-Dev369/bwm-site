"use client";

import React from "react";
import { ArrowDown, DollarSign, Wallet, ShieldCheck, PieChart, TrendingUp, Info } from "lucide-react";

interface MoneyFlowProps {
  grossValue?: number;
  customerPayout?: number;
  bwmFee?: number;
  vendorLeadFee?: number;
  vendorGrossMargin?: number;
  isDemo?: boolean;
}

export function MoneyFlowVisualizer({
  grossValue = 50000,
  customerPayout = 41800,
  bwmFee = 2500,
  vendorLeadFee = 1500,
  vendorGrossMargin = 4200,
  isDemo = true
}: MoneyFlowProps) {
  return (
    <div
      style={{
        backgroundColor: "#0f231c",
        borderRadius: 16,
        padding: "20px 24px",
        color: "#ffffff",
        border: "1px solid rgba(74, 222, 128, 0.2)",
        boxShadow: "0 10px 30px rgba(0,0,0,0.3)"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#4ade80", display: "flex", alignItems: "center", gap: 8 }}>
            <TrendingUp size={18} />
            BWM Circular Financial Flow Model
          </div>
          <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>
            Transparent breakdown of downstream material valuation & fee distribution
          </div>
        </div>
        {isDemo && (
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              padding: "3px 8px",
              borderRadius: 12,
              backgroundColor: "rgba(56, 189, 248, 0.15)",
              color: "#38bdf8",
              border: "1px solid rgba(56, 189, 248, 0.3)"
            }}
          >
            DEMO / ILLUSTRATIVE
          </span>
        )}
      </div>

      {/* Waterfall Steps */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {/* Step 1: Gross Material Recovery Value */}
        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.05)",
            borderRadius: 10,
            padding: "12px 16px",
            borderLeft: "4px solid #38bdf8",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#e0f2fe" }}>1. Downstream Recoverable Value</div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>Refined metal yield & secondary market processing quote</div>
          </div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#38bdf8" }}>₹{grossValue.toLocaleString()}</div>
        </div>

        <div style={{ display: "flex", justifyContent: "center" }}>
          <ArrowDown size={14} style={{ color: "#64748b" }} />
        </div>

        {/* Step 2: Customer Payout */}
        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.05)",
            borderRadius: 10,
            padding: "12px 16px",
            borderLeft: "4px solid #4ade80",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#dcfce7" }}>2. Customer Instant Payout (~10 Min)</div>
            <div style={{ fontSize: 11, color: "#86efac" }}>Direct bank/UPI cashout reserved in vendor wallet</div>
          </div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#4ade80" }}>₹{customerPayout.toLocaleString()}</div>
        </div>

        <div style={{ display: "flex", justifyContent: "center" }}>
          <ArrowDown size={14} style={{ color: "#64748b" }} />
        </div>

        {/* Step 3: Split (BWM Fee + Vendor Margin) */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div
            style={{
              backgroundColor: "rgba(255,255,255,0.05)",
              borderRadius: 10,
              padding: "10px 14px",
              borderLeft: "4px solid #f59e0b"
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: "#fde68a" }}>3A. BWM Platform & Lead Fee</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: "#f59e0b", marginTop: 4 }}>
              ₹{(bwmFee + vendorLeadFee).toLocaleString()}
            </div>
            <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>Platform commission + lead fee</div>
          </div>

          <div
            style={{
              backgroundColor: "rgba(255,255,255,0.05)",
              borderRadius: 10,
              padding: "10px 14px",
              borderLeft: "4px solid #a855f7"
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: "#f3e8ff" }}>3B. Vendor Net Operating Margin</div>
            <div style={{ fontSize: 14, fontWeight: 800, color: "#c084fc", marginTop: 4 }}>
              ₹{vendorGrossMargin.toLocaleString()}
            </div>
            <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>After logistics, QC & processing costs</div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: 14, fontSize: 11, color: "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
        <Info size={14} style={{ color: "#4ade80" }} />
        <span>Vendor recharge balance is strictly working capital backing customer payouts, not vendor profit.</span>
      </div>
    </div>
  );
}

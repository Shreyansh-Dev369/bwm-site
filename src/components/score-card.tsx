"use client";

import React, { useState } from "react";
import { ScoreBreakdown } from "@/lib/types";
import { ShieldCheck, ChevronDown, ChevronUp, AlertTriangle, CheckCircle2, Info } from "lucide-react";

interface ScoreCardProps {
  scoreData: ScoreBreakdown;
  compact?: boolean;
}

export function ScoreCard({ scoreData, compact = false }: ScoreCardProps) {
  const [expanded, setExpanded] = useState(!compact);

  const getScoreColor = (score: number, type: string) => {
    if (type === "TRANSACTION_RISK" || type === "COLLUSION_RISK" || type === "PAYMENT_RISK") {
      if (score < 25) return { bg: "#ecfdf5", border: "#a7f3d0", text: "#047857", badge: "Low Risk" };
      if (score < 60) return { bg: "#fffbebe", border: "#fde68a", text: "#b45309", badge: "Moderate Risk" };
      return { bg: "#fef2f2", border: "#fecaca", text: "#b91c1c", badge: "High Risk" };
    }
    if (score >= 85) return { bg: "#ecfdf5", border: "#a7f3d0", text: "#047857", badge: "Excellent" };
    if (score >= 70) return { bg: "#f0fdf4", border: "#bbf7d0", text: "#15803d", badge: "Good" };
    if (score >= 50) return { bg: "#fffbebe", border: "#fde68a", text: "#b45309", badge: "Average" };
    return { bg: "#fef2f2", border: "#fecaca", text: "#b91c1c", badge: "Needs Attention" };
  };

  const colors = getScoreColor(scoreData.total_score, scoreData.score_type);

  return (
    <div
      style={{
        borderRadius: 14,
        border: `1.5px solid ${colors.border}`,
        backgroundColor: colors.bg,
        padding: compact ? "12px 16px" : "18px 20px",
        transition: "all 0.2s ease"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: compact ? 40 : 48,
              height: compact ? 40 : 48,
              borderRadius: "50%",
              backgroundColor: "#ffffff",
              border: `2px solid ${colors.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: compact ? 15 : 18,
              color: colors.text,
              boxShadow: "0 2px 6px rgba(0,0,0,0.06)"
            }}
          >
            {scoreData.total_score}
          </div>
          <div>
            <div style={{ fontSize: compact ? 13 : 15, fontWeight: 700, color: "#111827" }}>
              {scoreData.score_type.replace(/_/g, " ")} — {scoreData.entity_name}
            </div>
            <div style={{ fontSize: 12, color: colors.text, fontWeight: 600, marginTop: 2 }}>
              {scoreData.rating_label}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: 20,
              backgroundColor: "#ffffff",
              color: colors.text,
              border: `1px solid ${colors.border}`
            }}
          >
            {colors.badge}
          </span>
          <button
            onClick={() => setExpanded(!expanded)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 4,
              color: "#6b7280",
              display: "flex",
              alignItems: "center"
            }}
          >
            {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px stroke rgba(0,0,0,0.08)" }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "#374151", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>
            Score Factor Breakdown
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {scoreData.factors.map((factor, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 12,
                  backgroundColor: "#ffffff",
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1px solid rgba(0,0,0,0.06)"
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                  {factor.status === "GOOD" && <CheckCircle2 size={15} style={{ color: "#047857", marginTop: 2 }} />}
                  {factor.status === "WARNING" && <AlertTriangle size={15} style={{ color: "#b45309", marginTop: 2 }} />}
                  {factor.status === "CRITICAL" && <AlertTriangle size={15} style={{ color: "#b91c1c", marginTop: 2 }} />}
                  {factor.status === "NEUTRAL" && <Info size={15} style={{ color: "#4b5563", marginTop: 2 }} />}
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#111827" }}>{factor.name}</div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>{factor.description}</div>
                  </div>
                </div>
                <div style={{ fontSize: 12, fontWeight: 800, color: factor.impact >= 0 ? "#047857" : "#b91c1c" }}>
                  {factor.impact >= 0 ? `+${factor.impact}` : factor.impact} pt
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

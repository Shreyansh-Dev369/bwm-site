"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Boxes,
  Scan,
  Cpu,
  Network,
  SearchCheck,
  Scale,
  Calculator,
  ThumbsUp,
  CreditCard,
  RefreshCw,
  ArrowRight,
  CheckCircle2
} from "lucide-react";

interface StoryStep {
  step: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  description: string;
  highlightText: string;
  badgeColor: string;
}

const STORY_STEPS: StoryStep[] = [
  {
    step: "01",
    title: "PHYSICAL MATERIAL",
    subtitle: "Raw Scrap & IT Equipment Collection",
    icon: Boxes,
    description: "Physical scrap items (laptops, circuit boards, copper cables, industrial metal, batteries) enter the BWM ecosystem through direct pickup requests or bulk corporate listings.",
    highlightText: "Real materials with intrinsic elemental value",
    badgeColor: "#15803d"
  },
  {
    step: "02",
    title: "IDENTIFICATION",
    subtitle: "Category Tagging & CPCB Classification",
    icon: Scan,
    description: "Every item is indexed under official Govt CPCB codes (e.g. E-WASTE-CAT-I, NON-FERROUS-CU) to establish compliant handling protocols.",
    highlightText: "Regulatory compliant material tagging",
    badgeColor: "#0284c7"
  },
  {
    step: "03",
    title: "MATERIAL INTELLIGENCE",
    subtitle: "AI Vision Scan & Elemental Composition",
    icon: Cpu,
    description: "AI vision models scan visual features and cross-reference BWM's master material pricing engine to project yield estimates for precious metals and polymers.",
    highlightText: "AI ASSISTS. PHYSICAL QC VERIFIES.",
    badgeColor: "#166534"
  },
  {
    step: "04",
    title: "VENDOR MATCHING",
    subtitle: "Automated Routing to Smelters & Recyclers",
    icon: Network,
    description: "BWM matches the material lot with the optimal CPCB-authorized recycling facility or smelter based on distance, capacity, and current market demand rates.",
    highlightText: "Direct marketplace network dispatch",
    badgeColor: "#0369a1"
  },
  {
    step: "05",
    title: "PHYSICAL INSPECTION",
    subtitle: "Doorstep Fleet Arrival & Scale Calibration",
    icon: SearchCheck,
    description: "BWM's authorized doorstep agent arrives with Bluetooth-calibrated digital scales and handheld diagnostic tools to inspect item condition.",
    highlightText: "Tamper-proof Bluetooth scale weighing",
    badgeColor: "#b45309"
  },
  {
    step: "06",
    title: "PHYSICAL QC",
    subtitle: "Verification & Data Destruction Logging",
    icon: Scale,
    description: "Physical grade verification is recorded. IT storage drives receive DoD 5220.22-M data wiping or degaussing with instant serialized destruction certificates.",
    highlightText: "100% Verified weight & condition",
    badgeColor: "#15803d"
  },
  {
    step: "07",
    title: "FINAL VALUATION",
    subtitle: "Transparent Final Offer Generation",
    icon: Calculator,
    description: "The initial indicative estimate updates automatically into a final verified valuation based on exact weight, purity grade, and live market commodity rates.",
    highlightText: "Guaranteed transparent pricing",
    badgeColor: "#0284c7"
  },
  {
    step: "08",
    title: "CUSTOMER DECISION",
    subtitle: "Instant Accept or Decline Option",
    icon: ThumbsUp,
    description: "The customer reviews the verified valuation line-by-line on their mobile screen and approves the transaction with a single tap.",
    highlightText: "Zero-pressure customer control",
    badgeColor: "#166534"
  },
  {
    step: "09",
    title: "TRANSACTION",
    subtitle: "Instant Bank UPI Payout & CPCB Form-6",
    icon: CreditCard,
    description: "Payment is transferred directly to the customer's UPI/Bank account in real-time, accompanied by an instant digital CPCB Form-6 legal manifest.",
    highlightText: "Instant payout before vehicle departure",
    badgeColor: "#0369a1"
  },
  {
    step: "10",
    title: "RECOVERY & REUSE",
    subtitle: "100% Zero-Landfill Circular Economy",
    icon: RefreshCw,
    description: "Materials enter high-efficiency smelting and refining. Pure copper, gold, aluminium, and polymers return to manufacturing supply chains.",
    highlightText: "Circular rebirth of raw resources",
    badgeColor: "#15803d"
  }
];

export function MaterialTransformationStory() {
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  const activeStep = STORY_STEPS[activeStepIndex];
  const IconComponent = activeStep.icon;

  return (
    <section
      id="transformation-story"
      style={{
        padding: "clamp(48px, 7vw, 96px) 0",
        background: "#faf8f5",
        position: "relative",
        zIndex: 5
      }}
    >
      <div className="container">
        {/* Header */}
        <div style={{ textAlign: "center", maxWidth: 760, margin: "0 auto 48px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 16px",
              borderRadius: 20,
              background: "#152922",
              color: "#4ade80",
              fontSize: 11,
              fontWeight: 900,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: 12,
              boxShadow: "0 4px 12px rgba(21, 41, 34, 0.12)"
            }}
          >
            <RefreshCw size={14} color="#4ade80" /> BWM CORE MATERIAL JOURNEY
          </div>

          <h2
            style={{
              fontSize: "clamp(28px, 4vw, 44px)",
              fontWeight: 900,
              color: "#12231c",
              letterSpacing: "-0.03em",
              lineHeight: 1.12,
              margin: "0 0 14px"
            }}
          >
            From Physical Scrap to Verified Circular Value
          </h2>

          <p style={{ color: "#4f675e", fontSize: 16, fontWeight: 600, lineHeight: 1.6, margin: 0 }}>
            BWM connects material intelligence, vendor networks, physical inspection, and instant transactions into one continuous circular ecosystem.
          </p>
        </div>

        {/* 10-Step Interactive Process Timeline Track */}
        <div
          style={{
            display: "flex",
            gap: 8,
            overflowX: "auto",
            paddingBottom: 16,
            marginBottom: 32,
            scrollbarWidth: "thin",
            WebkitOverflowScrolling: "touch"
          }}
        >
          {STORY_STEPS.map((s, idx) => {
            const isActive = idx === activeStepIndex;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => setActiveStepIndex(idx)}
                style={{
                  flex: "0 0 auto",
                  padding: "10px 14px",
                  borderRadius: 14,
                  fontSize: 12,
                  fontWeight: 900,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  border: "2px solid #152922",
                  background: isActive ? "#152922" : "#ffffff",
                  color: isActive ? "#4ade80" : "#152922",
                  boxShadow: isActive ? "0 4px 0 #0b1713" : "2px 2px 0 #152922",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  whiteSpace: "nowrap"
                }}
              >
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 900,
                    padding: "2px 6px",
                    borderRadius: 6,
                    background: isActive ? "#4ade80" : "#f0fdf4",
                    color: isActive ? "#081410" : "#15803d"
                  }}
                >
                  {s.step}
                </span>
                {s.title}
              </button>
            );
          })}
        </div>

        {/* Active Stage Detail Showcase Card */}
        <div
          className="neo-card"
          style={{
            background: "#ffffff",
            border: "2.5px solid #152922",
            boxShadow: "8px 8px 0 #152922",
            borderRadius: 24,
            padding: "clamp(24px, 4vw, 36px)",
            position: "relative"
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep.step}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
                gap: 32,
                alignItems: "center"
              }}
            >
              {/* Left Column: Stage Info & Icon */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 14,
                      background: "#152922",
                      color: "#4ade80",
                      display: "grid",
                      placeItems: "center",
                      border: "2px solid #152922",
                      boxShadow: "3px 3px 0 #152922"
                    }}
                  >
                    <IconComponent size={26} />
                  </div>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 900, color: "#15803d", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                      STAGE {activeStep.step} OF 10
                    </span>
                    <h3 style={{ fontSize: 24, fontWeight: 900, color: "#12231c", margin: "2px 0 0", letterSpacing: "-0.03em" }}>
                      {activeStep.title}
                    </h3>
                  </div>
                </div>

                <h4 style={{ fontSize: 16, fontWeight: 800, color: "#365247", margin: "0 0 12px" }}>
                  {activeStep.subtitle}
                </h4>

                <p style={{ fontSize: 15, color: "#4f675e", lineHeight: 1.65, margin: "0 0 20px", fontWeight: 600 }}>
                  {activeStep.description}
                </p>

                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 14px",
                    borderRadius: 12,
                    background: "#f0fdf4",
                    border: "1px solid #bbf7d0",
                    fontSize: 13,
                    fontWeight: 900,
                    color: "#166534"
                  }}
                >
                  <CheckCircle2 size={16} color="#166534" />
                  {activeStep.highlightText}
                </div>
              </div>

              {/* Right Column: Visual Stage Telemetry Box */}
              <div
                style={{
                  background: "#0d1b16",
                  color: "#ffffff",
                  borderRadius: 20,
                  padding: 24,
                  border: "2px solid #152922",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  minHeight: 240
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 11, fontWeight: 900, color: "#4ade80", letterSpacing: "0.06em" }}>
                    BWM SYSTEM STATE: ACTIVE
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 900, color: "#38bdf8" }}>
                    {activeStepIndex + 1} / 10
                  </span>
                </div>

                <div style={{ margin: "20px 0" }}>
                  <strong style={{ fontSize: 18, fontWeight: 900, color: "#ffffff", display: "block", marginBottom: 6 }}>
                    {activeStep.subtitle}
                  </strong>
                  <p style={{ fontSize: 12, color: "#a7c7ba", fontWeight: 700, margin: 0, lineHeight: 1.5 }}>
                    Ensuring physical accuracy, data compliance, and market pricing transparency at every step.
                  </p>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <button
                    type="button"
                    disabled={activeStepIndex === 0}
                    onClick={() => setActiveStepIndex((prev) => Math.max(0, prev - 1))}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 800,
                      background: activeStepIndex === 0 ? "rgba(255, 255, 255, 0.08)" : "rgba(74, 222, 128, 0.2)",
                      color: activeStepIndex === 0 ? "#61776c" : "#4ade80",
                      border: "none",
                      cursor: activeStepIndex === 0 ? "default" : "pointer"
                    }}
                  >
                    ← Previous
                  </button>

                  <button
                    type="button"
                    disabled={activeStepIndex === STORY_STEPS.length - 1}
                    onClick={() => setActiveStepIndex((prev) => Math.min(STORY_STEPS.length - 1, prev + 1))}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 900,
                      background: activeStepIndex === STORY_STEPS.length - 1 ? "rgba(255, 255, 255, 0.08)" : "#4ade80",
                      color: activeStepIndex === STORY_STEPS.length - 1 ? "#61776c" : "#081410",
                      border: "none",
                      cursor: activeStepIndex === STORY_STEPS.length - 1 ? "default" : "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4
                    }}
                  >
                    Next Stage <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

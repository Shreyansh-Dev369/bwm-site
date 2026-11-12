"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  Cpu,
  Scan,
  ShieldCheck,
  Database
} from "lucide-react";

interface SampleMaterial {
  id: string;
  name: string;
  category: string;
  image: string;
  cpcbCode: string;
  confidence: number;
  aiComposition: { element: string; pct: string; valueRate: string }[];
  qcVerificationNote: string;
}

const SAMPLE_MATERIALS: SampleMaterial[] = [
  {
    id: "motherboard",
    name: "Server Motherboard & PCB Gold-Finger Scrap",
    category: "High-Grade E-Waste",
    image: "/images/bwm_ai_scan.jpg",
    cpcbCode: "E-WASTE-PCB-HIGH",
    confidence: 98.4,
    aiComposition: [
      { element: "Base Polymer & Epoxy", pct: "55%", valueRate: "Low Recyclability" },
      { element: "Copper Conductive Traces", pct: "28%", valueRate: "₹420 / kg" },
      { element: "Gold/Silver Electroplate Contacts", pct: "4.2%", valueRate: "₹4,800 / kg yield" },
      { element: "Aluminium Heat Spreaders", pct: "12%", valueRate: "₹165 / kg" }
    ],
    qcVerificationNote: "XRF Metal Analyzer & Gross Weight verification at pickup hub required before final payout settlement."
  },
  {
    id: "laptops",
    name: "Enterprise Laptop Fleet (Dell / HP / Lenovo)",
    category: "IT Asset Recovery",
    image: "/images/bwm_hero_cinematic.jpg",
    cpcbCode: "E-WASTE-CAT-I",
    confidence: 96.8,
    aiComposition: [
      { element: "Aluminium-Magnesium Chassis", pct: "45%", valueRate: "₹185 / kg" },
      { element: "Lithium-Ion Battery Cell", pct: "18%", valueRate: "₹195 / kg (HazMat)" },
      { element: "LCD Display & LED Glass", pct: "22%", valueRate: "Refurb / Recovery" },
      { element: "Logic Board & CPU", pct: "15%", valueRate: "High Yield" }
    ],
    qcVerificationNote: "Physical serial number logging, DoD data erasure wipe, and battery swelling health check during QC."
  },
  {
    id: "industrial_copper",
    name: "Heavy Insulated Copper Armored Cable",
    category: "Non-Ferrous Metals",
    image: "/images/bwm_enterprise_facility.jpg",
    cpcbCode: "NON-FERROUS-CU-01",
    confidence: 99.1,
    aiComposition: [
      { element: "High-Purity Bare Copper Core", pct: "68%", valueRate: "₹420 / kg" },
      { element: "XLPE / PVC Insulation Sheath", pct: "22%", valueRate: "Polymer Recycle" },
      { element: "Galvanized Steel Armor Wire", pct: "10%", valueRate: "₹38 / kg" }
    ],
    qcVerificationNote: "Calibrated digital scale recovery weighing after outer sheath stripping inspection."
  }
];

export function AIMaterialIntelligence() {
  const [selectedMaterialIndex, setSelectedMaterialIndex] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const reduceMotion = useReducedMotion();

  const material = SAMPLE_MATERIALS[selectedMaterialIndex];

  const handleSelectMaterial = (idx: number) => {
    if (idx === selectedMaterialIndex) return;
    setIsScanning(true);
    setSelectedMaterialIndex(idx);
    setTimeout(() => {
      setIsScanning(false);
    }, 600);
  };

  return (
    <section
      id="ai-intelligence"
      style={{
        padding: "clamp(48px, 7vw, 80px) 0",
        background: "rgba(255, 255, 255, 0.56)",
        borderTop: "1px solid #e6dfd3",
        borderBottom: "1px solid #e6dfd3",
        position: "relative",
        zIndex: 5
      }}
    >
      <div className="container">
        {/* Section Header */}
        <div style={{ textAlign: "center", maxWidth: 740, margin: "0 auto 36px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 14px",
              borderRadius: 999,
              background: "#eef4f1",
              border: "1px solid #d5e2da",
              color: "#15803d",
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: 12
            }}
          >
            <Cpu size={14} color="#15803d" /> BWM AI MATERIAL INTELLIGENCE
          </div>

          <h2
            style={{
              fontFamily: "var(--font-display), Georgia, serif",
              fontSize: "clamp(28px, 4vw, 42px)",
              fontWeight: 600,
              color: "#12231c",
              letterSpacing: "-0.025em",
              lineHeight: 1.12,
              margin: "0 0 12px"
            }}
          >
            Instant Vision Scanning &amp; Material Classification
          </h2>

          <p style={{ color: "#4f675e", fontSize: 15, fontWeight: 500, lineHeight: 1.6, margin: 0 }}>
            Photos help identify items and surface indicative rate references from BWM by R-Cube (R3). Physical inspection and weighing at your doorstep determine the final valuation.
          </p>
        </div>

        {/* Interactive Material Switcher Tabs */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 10,
            flexWrap: "wrap",
            marginBottom: 32
          }}
        >
          {SAMPLE_MATERIALS.map((item, idx) => {
            const isActive = idx === selectedMaterialIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectMaterial(idx)}
                style={{
                  minHeight: 44,
                  padding: "10px 16px",
                  borderRadius: 999,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all 0.18s ease",
                  border: isActive ? "1px solid #152922" : "1px solid #e6dfd3",
                  background: isActive ? "#152922" : "#ffffff",
                  color: isActive ? "#4ade80" : "#152922",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8
                }}
              >
                <Scan size={15} color={isActive ? "#4ade80" : "#15803d"} />
                {item.name.split("&")[0]}
              </button>
            );
          })}
        </div>

        {/* Visual Scanner HUD Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
            gap: 24,
            alignItems: "stretch"
          }}
        >
          {/* Left Column: Interactive Image Scan Box */}
          <div
            style={{
              background: "#10231c",
              color: "#ffffff",
              border: "1px solid #234237",
              boxShadow: "0 16px 36px rgba(16, 35, 28, 0.14)",
              borderRadius: 22,
              padding: "clamp(18px, 3vw, 24px)",
              position: "relative",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: 360
            }}
          >
            {/* Top Scan Telemetry */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                zIndex: 10,
                marginBottom: 16
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 10px",
                  borderRadius: 20,
                  background: "rgba(74, 222, 128, 0.15)",
                  border: "1px solid rgba(74, 222, 128, 0.4)",
                  fontSize: 11,
                  fontWeight: 900,
                  color: "#4ade80"
                }}
              >
                <Scan size={13} className="animate-pulse" /> LIVE VISION SCAN
              </div>

              <span
                style={{
                  fontSize: 11,
                  fontWeight: 900,
                  color: "#38bdf8",
                  background: "rgba(56, 189, 248, 0.15)",
                  padding: "4px 10px",
                  borderRadius: 20,
                  border: "1px solid rgba(56, 189, 248, 0.4)"
                }}
              >
                {material.cpcbCode}
              </span>
            </div>

            {/* Image Preview & Animated Laser Overlay */}
            <div
              style={{
                position: "relative",
                width: "100%",
                height: 230,
                borderRadius: 16,
                overflow: "hidden",
                border: "1.5px solid rgba(74, 222, 128, 0.3)",
                background: "#081410"
              }}
            >
              {/* Image */}
              <Image
                src={material.image}
                alt={material.name}
                width={640}
                height={380}
                unoptimized
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: isScanning ? 0.65 : 0.95,
                  transition: "opacity 0.25s ease"
                }}
              />

              {/* Laser Scanning Animation (respects reduced motion) */}
              {!reduceMotion && (
                <motion.div
                  animate={{ y: ["0%", "100%", "0%"] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    height: 3,
                    background: "linear-gradient(90deg, transparent, #4ade80, #38bdf8, transparent)",
                    zIndex: 5
                  }}
                />
              )}

              {/* Bounding Box Simulation */}
              <div
                style={{
                  position: "absolute",
                  top: "20%",
                  left: "25%",
                  width: "50%",
                  height: "55%",
                  border: "1.5px stroke #4ade80",
                  outline: "2px dashed #4ade80",
                  borderRadius: 8,
                  zIndex: 4,
                  pointerEvents: "none"
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    top: -22,
                    left: 0,
                    background: "#4ade80",
                    color: "#081410",
                    fontSize: 10,
                    fontWeight: 900,
                    padding: "2px 6px",
                    borderRadius: 4
                  }}
                >
                  DETECTED: {material.confidence}% MATCH
                </span>
              </div>
            </div>

            {/* Bottom Status Badge */}
            <div
              style={{
                marginTop: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: 12,
                color: "#a7c7ba",
                fontWeight: 700
              }}
            >
              <span>Algorithm: ResNet-50 + BWM Master DB</span>
              <span style={{ color: "#4ade80", fontWeight: 900 }}>Scan Latency: 42ms</span>
            </div>
          </div>

          {/* Right Column: Intelligent Material Composition Breakdown */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e6dfd3",
              boxShadow: "0 8px 24px rgba(21, 41, 34, 0.05)",
              borderRadius: 22,
              padding: "clamp(18px, 3vw, 24px)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between"
            }}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <span style={{ fontSize: 11, fontWeight: 900, color: "#15803d", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    {material.category}
                  </span>
                  <h3 style={{ fontSize: 20, fontWeight: 900, color: "#12231c", margin: "2px 0 0", letterSpacing: "-0.02em" }}>
                    {material.name}
                  </h3>
                </div>

                <div style={{ textAlign: "right" }}>
                  <span style={{ fontSize: 10, fontWeight: 900, color: "#61776c", display: "block" }}>AI CONFIDENCE</span>
                  <strong style={{ fontSize: 20, fontWeight: 900, color: "#15803d" }}>
                    {material.confidence}%
                  </strong>
                </div>
              </div>

              <div style={{ borderTop: "1.5px solid #e2ece7", paddingTop: 14, marginBottom: 16 }}>
                <span style={{ fontSize: 12, fontWeight: 900, color: "#14261f", display: "block", marginBottom: 10 }}>
                  ESTIMATED ELEMENTAL COMPOSITION:
                </span>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {material.aiComposition.map((comp, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: "8px 12px",
                        borderRadius: 10,
                        background: "#f4f8f6",
                        border: "1px solid #d8e5df",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <Database size={14} color="#15803d" />
                        <span style={{ fontSize: 13, fontWeight: 800, color: "#14261f" }}>
                          {comp.element}
                        </span>
                      </div>

                      <div style={{ textAlign: "right" }}>
                        <span style={{ fontSize: 12, fontWeight: 900, color: "#15803d", marginRight: 10 }}>
                          {comp.pct}
                        </span>
                        <small style={{ fontSize: 11, fontWeight: 700, color: "#546e63" }}>
                          {comp.valueRate}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Critical BWM Concept Banner */}
            <div
              style={{
                background: "#eef4f1",
                borderRadius: 14,
                padding: "12px 16px",
                display: "flex",
                alignItems: "center",
                gap: 12
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: "#152922",
                  color: "#4ade80",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0
                }}
              >
                <ShieldCheck size={20} />
              </div>
              <div>
                <strong style={{ fontSize: 13, fontWeight: 900, color: "#12231c", display: "block" }}>
                  AI ASSISTS. PHYSICAL QC VERIFIES.
                </strong>
                <p style={{ fontSize: 11, color: "#365247", fontWeight: 700, margin: 0, lineHeight: 1.4 }}>
                  {material.qcVerificationNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Truck,
  ShieldCheck,
  Zap,
  Recycle,
  Sparkles,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Cpu,
  Flame,
  Award,
  Scale,
  Activity,
  HardDrive,
  Lock,
  MapPin,
  TrendingUp,
  FileText
} from "lucide-react";

interface StoryStage {
  id: number;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  items: string[];
  statusText: string;
  color: string;
  borderColor: string;
  accentColor: string;
}

const STORY_STAGES: StoryStage[] = [
  {
    id: 1,
    badge: "STAGE 01 · SMART AI CATALOGING & VALUATION",
    title: "Household & Corporate E-Waste Identified",
    subtitle: "Step 1: Reduce Raw Mining & Tag Waste",
    description:
      "AI vision scanners scan laptops, motherboards, copper coils, and UPS batteries. Instant CPCB-approved market pricing is locked in before doorstep fleet dispatch.",
    items: ["💻 Laptops & IT Hardware", "📟 Circuit PCBs", "🔌 Pure Copper Wires", "🔋 UPS Batteries"],
    statusText: "📍 Doorstep Location Tagged · Live Market Payout Locked",
    color: "#f0fdf4",
    borderColor: "#bbf7d0",
    accentColor: "#166534"
  },
  {
    id: 2,
    badge: "STAGE 02 · DOORSTEP FLEET & DIGITAL SCALE QC",
    title: "BWM Smart Fleet Dispatch & Digital Weighing",
    subtitle: "Step 2: Collect & Weigh with Calibrated Precision",
    description:
      "BWM Electric Pickup Van arrives at your doorstep equipped with calibrated Bluetooth digital scales. Automatic gross/tare calculations eliminate weight tampering.",
    items: ["⚖️ Bluetooth Scale QC", "🚚 Electric Pickup Fleet", "💳 Instant UPI Cashout"],
    statusText: "⚖️ Net Weight Verified (45.80 kg) · UPI Payment Dispatched",
    color: "#e0f2fe",
    borderColor: "#bae6fd",
    accentColor: "#0369a1"
  },
  {
    id: 3,
    badge: "STAGE 03 · REVERSE LOGISTICS & GPS TRANSIT",
    title: "Encrypted Chain-of-Custody Fleet Transit",
    subtitle: "Step 3: Secure GPS Transport to Smelter",
    description:
      "Encrypted GPS telematics stream live speed, location, and tamper-proof lock status as the BWM fleet transports scrap to the Authorized Smelting Plant.",
    items: ["📡 Live GPS Telematics", "🔒 Electronic Escrow Lock", "🏭 Direct Smelter Route"],
    statusText: "🚚 Live Fleet Transit (14.2 km) · NIST 800-88 Escrow Sealed",
    color: "#fef3c7",
    borderColor: "#fde68a",
    accentColor: "#92400e"
  },
  {
    id: 4,
    badge: "STAGE 04 · FACTORY SMELTING & DATA DESTRUCTION",
    title: "DoD Degaussing, Dismantling & Metal Refining",
    subtitle: "Step 4: Recycle & Extract 99.9% Pure Metals",
    description:
      "Hard drives undergo DoD 5220.22-M electromagnetic degaussing with video proof. Smelting furnaces melt scrap into 99.9% pure Copper and Gold ingots.",
    items: ["🔨 DoD Hard Drive Degausser", "🏭 Smelting Furnace (1,085°C)", "📜 Form-6 E-Manifest"],
    statusText: "🔒 DoD Data Erasure Complete · CPCB Form-6 Certificate Issued",
    color: "#f3e8ff",
    borderColor: "#e9d5ff",
    accentColor: "#6d28d9"
  },
  {
    id: 5,
    badge: "STAGE 05 · 3Rs CIRCULAR REBIRTH & ZERO LANDFILL",
    title: "Sustainable Rebirth into Green Manufacturing",
    subtitle: "Step 5: Reuse, Reduce & Recycle Complete",
    description:
      "Refined secondary metals and eco-plastic polymers re-enter green manufacturing pipelines. 100% Zero Landfill achieved with verified CPCB audit logs.",
    items: ["🌱 100% Zero Landfill", "🪙 Pure Copper & Gold Ingots", "🏅 Green Audit Certified"],
    statusText: "🌱 100% Circular Rebirth Complete · Zero Landfill Unlocked",
    color: "#dcfce7",
    borderColor: "#86efac",
    accentColor: "#15803d"
  }
];

// ============================================================================
// REALISTIC VECTOR GRAPHIC SCENES FOR EACH STAGE
// ============================================================================

// Scene 1: Smart AI Scanner & Material Tagging
function GraphicStage1() {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      {/* AI Scanner Header Pill */}
      <div style={{ background: "#152922", color: "#4ade80", padding: "6px 14px", borderRadius: 20, fontSize: 11, fontWeight: 900, display: "flex", alignItems: "center", gap: 6, marginBottom: 16, boxShadow: "3px 3px 0 #152922" }}>
        <Sparkles size={13} /> AI SCANNED &amp; CATALOGED · GRADE-A RECYCLABLE
      </div>

      {/* Material Vector Cards Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, width: "100%", maxWidth: 440 }}>
        {/* Card 1: Laptop */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          style={{ background: "#ffffff", border: "2px solid #152922", borderRadius: 14, padding: 12, textAlign: "center", boxShadow: "3px 3px 0 #152922" }}
        >
          <div style={{ fontSize: 32, marginBottom: 4 }}>💻</div>
          <span style={{ fontSize: 11, fontWeight: 900, color: "#14261f", display: "block" }}>IT Laptops</span>
          <small style={{ color: "#15803d", fontWeight: 800, fontSize: 10 }}>₹350 / unit</small>
        </motion.div>

        {/* Card 2: PCB Motherboard */}
        <motion.div
          animate={{ y: [-4, 4, -4] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          style={{ background: "#ffffff", border: "2px solid #152922", borderRadius: 14, padding: 12, textAlign: "center", boxShadow: "3px 3px 0 #152922" }}
        >
          <div style={{ fontSize: 32, marginBottom: 4 }}>📟</div>
          <span style={{ fontSize: 11, fontWeight: 900, color: "#14261f", display: "block" }}>Server PCBs</span>
          <small style={{ color: "#0369a1", fontWeight: 800, fontSize: 10 }}>₹480 / kg</small>
        </motion.div>

        {/* Card 3: Heavy Copper Wire */}
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          style={{ background: "#ffffff", border: "2px solid #152922", borderRadius: 14, padding: 12, textAlign: "center", boxShadow: "3px 3px 0 #152922" }}
        >
          <div style={{ fontSize: 32, marginBottom: 4 }}>🔌</div>
          <span style={{ fontSize: 11, fontWeight: 900, color: "#14261f", display: "block" }}>Copper Wire</span>
          <small style={{ color: "#b45309", fontWeight: 800, fontSize: 10 }}>₹420 / kg</small>
        </motion.div>
      </div>

      {/* Valuation Banner */}
      <div style={{ marginTop: 18, background: "#f0fdf4", border: "1.5px solid #152922", borderRadius: 12, padding: "10px 18px", display: "flex", alignItems: "center", gap: 10, boxShadow: "2px 2px 0 #152922" }}>
        <TrendingUp size={16} color="#15803d" />
        <span style={{ fontSize: 12, fontWeight: 800, color: "#166534" }}>
          Estimated Valuation: <strong>₹19,236</strong> (45.80 kg Total Weight)
        </span>
      </div>
    </div>
  );
}

// Scene 2: BWM Electric Truck & Bluetooth Industrial Scale HUD
function GraphicStage2() {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      {/* BWM Fleet Truck & Doorstep Loading Graphic */}
      <motion.div
        animate={{ x: [-40, 0] }}
        transition={{ duration: 0.7, type: "spring", stiffness: 100 }}
        style={{
          background: "#ffffff",
          border: "2px solid #152922",
          borderRadius: 18,
          padding: 16,
          width: "100%",
          maxWidth: 460,
          boxShadow: "5px 5px 0 #152922",
          marginBottom: 14
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: "#152922", color: "#4ade80", display: "grid", placeItems: "center", boxShadow: "2px 2px 0 #152922" }}>
              <Truck size={22} />
            </div>
            <div>
              <span style={{ fontSize: 11, fontWeight: 900, color: "#166534", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                BWM DOORSTEP FLEET #802
              </span>
              <strong style={{ display: "block", fontSize: 14, color: "#14261f" }}>
                Electric Dispatch Van
              </strong>
            </div>
          </div>
          <span style={{ fontSize: 10, fontWeight: 900, background: "#dcfce7", color: "#15803d", border: "1px solid #152922", padding: "4px 8px", borderRadius: 6 }}>
            🟢 Bluetooth Connected
          </span>
        </div>

        {/* LED Digital Scale Readout Box (Cleaned & Formatted Row Spacing) */}
        <div style={{ background: "#0f2018", border: "2px solid #152922", borderRadius: 12, padding: "14px 18px", color: "#ffffff", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: "#a7c7ba", textTransform: "uppercase", display: "flex", alignItems: "center", gap: 6 }}>
              <Scale size={14} color="#4ade80" /> Digital Scale QC Readout
            </span>
            <span style={{ fontSize: 10, fontWeight: 900, color: "#4ade80", background: "rgba(74, 222, 128, 0.15)", padding: "2px 6px", borderRadius: 4 }}>
              Zero Tamper Verified
            </span>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "1px dashed rgba(255,255,255,0.15)", paddingBottom: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: "#d1e7dd" }}>Net Payable Weight:</span>
            <span style={{ fontSize: 26, fontWeight: 900, color: "#4ade80", letterSpacing: -0.5, fontFamily: "monospace" }}>
              45.80 kg
            </span>
          </div>

          {/* Gross and Tare Breakdown */}
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 700, color: "#a7c7ba" }}>
            <span>Gross Weight: <strong style={{ color: "#ffffff" }}>48.20 kg</strong></span>
            <span>Tare Container: <strong style={{ color: "#fbbf24" }}>-2.40 kg</strong></span>
          </div>
        </div>
      </motion.div>

      {/* Payment Confirmation Badges */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <span style={{ fontSize: 12, fontWeight: 800, background: "#f0fdf4", border: "1.5px solid #152922", padding: "6px 14px", borderRadius: 10, color: "#166534", boxShadow: "2px 2px 0 #152922", display: "flex", alignItems: "center", gap: 6 }}>
          💳 UPI Payment Dispatched (GPay/PhonePe)
        </span>
        <span style={{ fontSize: 12, fontWeight: 800, background: "#e0f2fe", border: "1.5px solid #152922", padding: "6px 14px", borderRadius: 10, color: "#0369a1", boxShadow: "2px 2px 0 #152922", display: "flex", alignItems: "center", gap: 6 }}>
          📜 CPCB Manifest Signed
        </span>
      </div>
    </div>
  );
}

// Scene 3: Dynamic Highway Transit with Moving Road & Live Telematics
function GraphicStage3() {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      {/* Highway Animated Canvas */}
      <div
        style={{
          width: "100%",
          maxWidth: 460,
          height: 140,
          background: "#152922",
          borderRadius: 18,
          border: "2px solid #152922",
          boxShadow: "5px 5px 0 #152922",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 16,
          marginBottom: 14
        }}
      >
        {/* Animated Moving Road Marks */}
        <div style={{ position: "absolute", bottom: 25, left: 0, right: 0, height: 4, background: "repeating-linear-gradient(90deg, #4ade80, #4ade80 20px, transparent 20px, transparent 40px)", opacity: 0.6 }} />

        {/* Driving Truck Graphic */}
        <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 11, fontWeight: 900, color: "#4ade80", background: "rgba(74, 222, 128, 0.15)", padding: "4px 8px", borderRadius: 6 }}>
            📍 Sakinaka Hub -&gt; Thane Facility
          </span>
          <span style={{ fontSize: 11, fontWeight: 900, color: "#ffffff", display: "flex", alignItems: "center", gap: 4 }}>
            <Activity size={13} color="#4ade80" /> Speed: 42 km/h
          </span>
        </div>

        {/* Moving Truck Icon with Wheel Motion */}
        <motion.div
          animate={{ x: [-80, 80] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          style={{
            alignSelf: "center",
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "#ffffff",
            padding: "8px 16px",
            borderRadius: 14,
            border: "2px solid #4ade80",
            boxShadow: "0 6px 16px rgba(0,0,0,0.3)"
          }}
        >
          <span style={{ fontSize: 32 }}>🚚</span>
          <div>
            <strong style={{ fontSize: 12, color: "#14261f", display: "block" }}>BWM Transit Fleet #802</strong>
            <small style={{ color: "#15803d", fontWeight: 800, fontSize: 10 }}>🔒 Escrow Lock: Active</small>
          </div>
        </motion.div>

        {/* Bottom Distance Bar */}
        <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", fontSize: 10, fontWeight: 800, color: "#a7c7ba" }}>
          <span>Departed: 14:10 IST</span>
          <span>ETA Thane Plant: 12 Mins</span>
        </div>
      </div>

      <span style={{ fontSize: 12, fontWeight: 800, color: "#92400e", background: "#fef3c7", border: "1.5px solid #152922", padding: "6px 14px", borderRadius: 10, boxShadow: "2px 2px 0 #152922" }}>
        📡 Real-Time Encrypted Telematics &amp; NIST 800-88 Escrow Sealed
      </span>
    </div>
  );
}

// Scene 4: Factory Smelting, DoD Degausser & Metal Refining
function GraphicStage4() {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      {/* Factory Floor Visual Box */}
      <div
        style={{
          width: "100%",
          maxWidth: 460,
          background: "#ffffff",
          border: "2px solid #152922",
          borderRadius: 18,
          padding: 20,
          boxShadow: "5px 5px 0 #152922",
          marginBottom: 14
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <span style={{ fontSize: 12, fontWeight: 900, color: "#6d28d9", background: "#f3e8ff", border: "1px solid #152922", padding: "4px 10px", borderRadius: 6, display: "flex", alignItems: "center", gap: 6 }}>
            <HardDrive size={14} /> DoD Degausser &amp; Smelter Active
          </span>
          <span style={{ fontSize: 11, fontWeight: 800, color: "#dc2626" }}>🔥 1,085°C Smelter</span>
        </div>

        {/* Animation Stage Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          {/* DoD Degaussing Machine Box */}
          <div style={{ background: "#f3e8ff", border: "1.5px solid #152922", borderRadius: 12, padding: 12, textAlign: "center" }}>
            <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.5, repeat: Infinity }} style={{ fontSize: 32, marginBottom: 4 }}>
              🔨💽
            </motion.div>
            <strong style={{ fontSize: 11, color: "#6d28d9", display: "block" }}>DoD 5220.22-M Wipe</strong>
            <small style={{ fontSize: 10, color: "#4c1d95", fontWeight: 700 }}>Hard Drive Shredded</small>
          </div>

          {/* Smelting Furnace Box */}
          <div style={{ background: "#fef2f2", border: "1.5px solid #152922", borderRadius: 12, padding: 12, textAlign: "center" }}>
            <motion.div animate={{ rotate: [0, 8, -8, 0] }} transition={{ duration: 1.8, repeat: Infinity }} style={{ fontSize: 32, marginBottom: 4 }}>
              🏭🔥
            </motion.div>
            <strong style={{ fontSize: 11, color: "#dc2626", display: "block" }}>Metal Refinery</strong>
            <small style={{ fontSize: 10, color: "#991b1b", fontWeight: 700 }}>Pure Copper Extracted</small>
          </div>
        </div>

        {/* Form-6 Certificate Notification */}
        <div style={{ background: "#f0fdf4", border: "1px solid #152922", borderRadius: 10, padding: "8px 12px", display: "flex", alignItems: "center", gap: 8 }}>
          <FileText size={16} color="#15803d" />
          <span style={{ fontSize: 11, fontWeight: 800, color: "#166534" }}>
            CPCB Form-6 Serial-Matched Certificate Generated
          </span>
        </div>
      </div>

      <span style={{ fontSize: 12, fontWeight: 800, color: "#6d28d9", background: "#f3e8ff", border: "1.5px solid #152922", padding: "6px 14px", borderRadius: 10, boxShadow: "2px 2px 0 #152922" }}>
        🔒 High-Gauss Degaussing Video Proof Logged in Portal
      </span>
    </div>
  );
}

// Scene 5: 3Rs Circular Rebirth & Sustainable Impact
function GraphicStage5() {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      {/* 3Rs Circular Infinity Visual Box */}
      <div
        style={{
          width: "100%",
          maxWidth: 460,
          background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)",
          border: "2px solid #152922",
          borderRadius: 20,
          padding: 24,
          boxShadow: "5px 5px 0 #152922",
          textAlign: "center",
          marginBottom: 14
        }}
      >
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} style={{ fontSize: 56, display: "inline-block", marginBottom: 10 }}>
          ♻️
        </motion.div>

        <h4 style={{ fontSize: 22, fontWeight: 900, color: "#14532d", margin: "0 0 6px" }}>
          100% Circular Rebirth Complete!
        </h4>
        <p style={{ fontSize: 13, color: "#166534", lineHeight: 1.5, margin: "0 0 16px", fontWeight: 700 }}>
          Secondary raw materials (Copper, Gold, Eco-Plastics) re-enter green manufacturing pipelines with Zero Landfill waste.
        </p>

        {/* Outcome Badges Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          <div style={{ background: "#ffffff", border: "1px solid #152922", borderRadius: 10, padding: 8 }}>
            <span style={{ fontSize: 18 }}>🪙</span>
            <strong style={{ fontSize: 10, display: "block", color: "#152922" }}>Pure Copper</strong>
          </div>
          <div style={{ background: "#ffffff", border: "1px solid #152922", borderRadius: 10, padding: 8 }}>
            <span style={{ fontSize: 18 }}>✨</span>
            <strong style={{ fontSize: 10, display: "block", color: "#152922" }}>Eco Gold</strong>
          </div>
          <div style={{ background: "#ffffff", border: "1px solid #152922", borderRadius: 10, padding: 8 }}>
            <span style={{ fontSize: 18 }}>📦</span>
            <strong style={{ fontSize: 10, display: "block", color: "#152922" }}>Recycled Polymer</strong>
          </div>
        </div>
      </div>

      <span style={{ fontSize: 12, fontWeight: 900, background: "#15803d", color: "#ffffff", padding: "8px 18px", borderRadius: 20, boxShadow: "2px 2px 0 #152922" }}>
        🌱 CPCB Certified Zero Landfill Audit Completed
      </span>
    </div>
  );
}

// MAIN SCROLLYTELLING STORY COMPONENT
export function BWMScrollytellingStory() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [activeStageIndex, setActiveStageIndex] = useState<number>(0);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Auto-play interval fallback option
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setActiveStageIndex((prev) => (prev + 1) % STORY_STAGES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPlaying]);

  // Scroll Progress calculation with reverse scroll support
  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Calculate relative position within section
      const totalDist = rect.height - windowHeight;
      if (totalDist <= 0) return;

      const currentTop = -rect.top;
      const progress = Math.min(Math.max(currentTop / totalDist, 0), 1);
      setScrollProgress(progress);

      // Determine active stage based on scroll progress percentage
      if (!isPlaying) {
        const stage = Math.min(
          Math.floor(progress * STORY_STAGES.length),
          STORY_STAGES.length - 1
        );
        setActiveStageIndex(stage);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isPlaying]);

  const currentStage = STORY_STAGES[activeStageIndex];

  return (
    <section
      ref={sectionRef}
      id="story"
      style={{
        padding: "72px 0",
        background: "linear-gradient(180deg, #faf8f5 0%, #ffffff 50%, #f0fdf4 100%)",
        borderTop: "2px solid #152922",
        borderBottom: "2px solid #152922",
        position: "relative",
        overflow: "hidden"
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
              background: "#152922",
              color: "#4ade80",
              padding: "6px 14px",
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 900,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              marginBottom: 12
            }}
          >
            <Recycle size={14} className="bwm-spin" /> INTERACTIVE CIRCULAR JOURNEY (3Rs)
          </div>
          <h2 style={{ fontSize: 34, fontWeight: 900, margin: "6px 0 10px", color: "#14261f" }}>
            Watch How Waste Transforms into Pure Resources
          </h2>
          <p style={{ color: "#546e63", fontSize: 15, margin: 0 }}>
            Scroll down (or use the interactive controls) to watch the doorstep fleet pickup, Bluetooth scale QC, live GPS transit, DoD data erasure, and 100% Zero Landfill smelting.
          </p>
        </div>

        {/* Stage Timeline Navigation Bar */}
        <div
          style={{
            background: "#ffffff",
            border: "2px solid #152922",
            borderRadius: 18,
            padding: 16,
            boxShadow: "4px 4px 0 #152922",
            marginBottom: 32
          }}
        >
          {/* Top Progress & Play Controls */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
              flexWrap: "wrap",
              gap: 12
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 900, color: "#152922" }}>
                Stage {activeStageIndex + 1} of {STORY_STAGES.length}
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  color: "#166534",
                  background: "#dcfce7",
                  padding: "3px 8px",
                  borderRadius: 6,
                  border: "1px solid #bbf7d0"
                }}
              >
                {Math.round((activeStageIndex + 1) * 20)}% Complete
              </span>
            </div>

            {/* Interactive Mode Toggles */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className="neo-btn"
                style={{
                  padding: "6px 14px",
                  fontSize: 12,
                  fontWeight: 800,
                  background: isPlaying ? "#fef3c7" : "#f0fdf4",
                  color: isPlaying ? "#92400e" : "#166534"
                }}
              >
                {isPlaying ? <Pause size={13} /> : <Play size={13} />}
                {isPlaying ? "Pause Auto Story" : "Play Auto Story"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStageIndex(0);
                }}
                className="neo-btn"
                style={{ padding: "6px 12px", fontSize: 12, fontWeight: 800 }}
                title="Reset to Stage 1"
              >
                <RotateCcw size={13} /> Reset
              </button>
            </div>
          </div>

          {/* Interactive Progress Bar */}
          <div
            style={{
              width: "100%",
              height: 10,
              background: "#e2ebe5",
              borderRadius: 20,
              overflow: "hidden",
              border: "1px solid #152922",
              marginBottom: 16
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${((activeStageIndex + 1) / STORY_STAGES.length) * 100}%`,
                background: "linear-gradient(90deg, #15803d 0%, #4ade80 100%)",
                transition: "width 0.4s cubic-bezier(0.16, 1, 0.3, 1)"
              }}
            />
          </div>

          {/* Stage Selector Pills */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: 8
            }}
            className="story-stage-pills-grid"
          >
            {STORY_STAGES.map((s, idx) => {
              const isActive = activeStageIndex === idx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveStageIndex(idx);
                  }}
                  style={{
                    padding: "8px 10px",
                    borderRadius: 10,
                    border: isActive ? "2px solid #152922" : "1.5px solid #d1e7dd",
                    background: isActive ? s.color : "#ffffff",
                    color: isActive ? "#152922" : "#61776c",
                    fontWeight: isActive ? 900 : 700,
                    fontSize: 11,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    boxShadow: isActive ? "3px 3px 0 #152922" : "none",
                    textAlign: "center",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 2
                  }}
                >
                  <span style={{ fontSize: 10, opacity: 0.8 }}>0{s.id}</span>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", width: "100%" }}>
                    {s.title.split(" ")[0]} {s.title.split(" ")[1]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Interactive Stage Graphics & Content Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr",
            gap: 28,
            alignItems: "stretch"
          }}
          className="story-interactive-grid"
        >
          {/* Left Canvas: Vector Animation Graphic Box */}
          <div
            className="neo-card"
            style={{
              background: "#ffffff",
              border: "2px solid #152922",
              boxShadow: "6px 6px 0 #152922",
              borderRadius: 20,
              padding: 24,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              position: "relative",
              overflow: "hidden",
              minHeight: 440
            }}
          >
            {/* Live Stage Status Banner */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: currentStage.color,
                border: `1.5px solid ${currentStage.borderColor}`,
                padding: "8px 14px",
                borderRadius: 12,
                fontSize: 12,
                fontWeight: 800,
                color: currentStage.accentColor,
                zIndex: 2
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <CheckCircle2 size={15} /> {currentStage.statusText}
              </span>
              <span style={{ fontSize: 10, textTransform: "uppercase", fontWeight: 900 }}>
                Live Simulation
              </span>
            </div>

            {/* Dynamic Vector Stage Graphic Canvas */}
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                margin: "20px 0"
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStage.id}
                  initial={{ opacity: 0, scale: 0.94, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -15 }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}
                >
                  {currentStage.id === 1 && <GraphicStage1 />}
                  {currentStage.id === 2 && <GraphicStage2 />}
                  {currentStage.id === 3 && <GraphicStage3 />}
                  {currentStage.id === 4 && <GraphicStage4 />}
                  {currentStage.id === 5 && <GraphicStage5 />}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Controls Indicator */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, fontWeight: 800, color: "#61776c", borderTop: "1px dashed #c9d8d0", paddingTop: 12 }}>
              <span>Scroll down or up to control story frames</span>
              <span style={{ color: "#15803d" }}>Progress: {Math.round(scrollProgress * 100)}%</span>
            </div>
          </div>

          {/* Right Column: Stage Description & Key Metrics */}
          <div
            className="neo-card"
            style={{
              background: currentStage.color,
              border: `2px solid #152922`,
              boxShadow: "6px 6px 0 #152922",
              borderRadius: 20,
              padding: 28,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between"
            }}
          >
            <div>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 900,
                  background: "#152922",
                  color: "#4ade80",
                  padding: "4px 10px",
                  borderRadius: 6,
                  display: "inline-block",
                  marginBottom: 12,
                  letterSpacing: "0.05em"
                }}
              >
                {currentStage.badge}
              </span>

              <h3 style={{ fontSize: 24, fontWeight: 900, color: "#14261f", margin: "0 0 8px" }}>
                {currentStage.title}
              </h3>

              <div style={{ fontSize: 12, fontWeight: 800, color: currentStage.accentColor, marginBottom: 14 }}>
                {currentStage.subtitle}
              </div>

              <p style={{ fontSize: 14, color: "#365446", lineHeight: 1.6, margin: "0 0 20px" }}>
                {currentStage.description}
              </p>

              {/* Items List Pills */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
                {currentStage.items.map((item, idx) => (
                  <span
                    key={idx}
                    style={{
                      fontSize: 12,
                      fontWeight: 800,
                      background: "#ffffff",
                      border: "1.5px solid #152922",
                      padding: "6px 12px",
                      borderRadius: 8,
                      color: "#152922",
                      boxShadow: "2px 2px 0 #152922"
                    }}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom Action Button */}
            <div style={{ borderTop: "1.5px dashed #cbd5e1", paddingTop: 18 }}>
              <button
                type="button"
                onClick={() => {
                  if (activeStageIndex < STORY_STAGES.length - 1) {
                    setActiveStageIndex(activeStageIndex + 1);
                  } else {
                    setActiveStageIndex(0);
                  }
                }}
                className="neo-btn neo-btn-mint"
                style={{ width: "100%", justifyContent: "center", padding: "12px 18px", fontSize: 14, fontWeight: 900 }}
              >
                {activeStageIndex < STORY_STAGES.length - 1 ? (
                  <>
                    Next Stage ({activeStageIndex + 2}/{STORY_STAGES.length}) <ArrowRight size={16} />
                  </>
                ) : (
                  <>
                    Replay Story Journey <RotateCcw size={16} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

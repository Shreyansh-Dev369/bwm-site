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
  Scale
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
    badge: "01 · MATERIAL IDENTIFICATION & REQUEST",
    title: "Household & Corporate E-Waste Tagged",
    subtitle: "Step 1: Reduce & Tag Waste Material",
    description:
      "End-of-life laptops, circuit motherboards, server racks, copper cables, and batteries are cataloged. Smart valuation calculates daily market prices before dispatch.",
    items: ["💻 Laptops & PCs", "📟 Circuit Boards", "🔌 Copper Wire", "🔋 UPS Batteries"],
    statusText: "📍 Customer Location Pinned · GPay UPI Cashout Linked",
    color: "#f0fdf4",
    borderColor: "#bbf7d0",
    accentColor: "#166534"
  },
  {
    id: 2,
    badge: "02 · DOORSTEP FLEET & BLUETOOTH SCALE",
    title: "BWM Smart Fleet Dispatch & Digital Weighing",
    subtitle: "Step 2: Collect & Weigh at Doorstep",
    description:
      "BWM Electric Pickup Truck arrives at your doorstep equipped with calibrated Bluetooth digital scales. Instant weight verification eliminates manual tampering.",
    items: ["⚖️ Bluetooth Scale QC", "🚚 Doorstep Fleet Van", "💳 Instant UPI Payout"],
    statusText: "⚖️ Net Weight Verified (45.8 kg) · UPI Cash Sent",
    color: "#e0f2fe",
    borderColor: "#bae6fd",
    accentColor: "#0369a1"
  },
  {
    id: 3,
    badge: "03 · REVERSE LOGISTICS & RECIRCULATION",
    title: "Chain-of-Custody GPS Fleet Transit",
    subtitle: "Step 3: Transport via Reverse Logistics",
    description:
      "Encrypted GPS telematics track your material in real-time as it travels safely from doorstep or enterprise campus to BWM's Authorized Recycling Facility.",
    items: ["📡 Live GPS Telematics", "🔒 Escrow Locked", "🏭 Direct Smelter Route"],
    statusText: "🚚 Live Fleet Transit · NIST 800-88 Escrow Sealed",
    color: "#fef3c7",
    borderColor: "#fde68a",
    accentColor: "#92400e"
  },
  {
    id: 4,
    badge: "04 · FACTORY SMELTING & DATA DESTRUCTION",
    title: "Degaussing, Dismantling & Metal Refining",
    subtitle: "Step 4: Recycle & Extract Pure Metals",
    description:
      "Hard drives undergo military-grade DoD 5220.22-M data degaussing with video proof. Smelting furnaces recover 99.9% pure Copper, Gold, and Aluminum ingots.",
    items: ["🔨 DoD Hard Drive Wipe", "🏭 Metal Smelting Furnace", "📜 CPCB Form-6 Manifest"],
    statusText: "🔒 DoD Data Destruction Complete · CPCB Form-6 Issued",
    color: "#f3e8ff",
    borderColor: "#e9d5ff",
    accentColor: "#6d28d9"
  },
  {
    id: 5,
    badge: "05 · 3Rs CIRCULAR REBIRTH & ZERO LANDFILL",
    title: "Sustainable Rebirth into Green Manufacturing",
    subtitle: "Step 5: Reuse, Reduce & Recycle Complete",
    description:
      "Refined secondary metals and eco-plastic polymers are reintroduced into new technology manufacturing. 100% Zero Landfill achieved with full audit trail.",
    items: ["🌱 100% Zero Landfill", "🪙 Pure Copper & Gold", "🏅 Green Audit Certified"],
    statusText: "🌱 100% Circular Rebirth Complete · Zero Landfill Unlocked",
    color: "#dcfce7",
    borderColor: "#86efac",
    accentColor: "#15803d"
  }
];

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
            Scroll down (or use the interactive stage controls) to watch the doorstep fleet pickup, live GPS transit, DoD data erasure, and 100% Zero Landfill smelting in real-time.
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
          {/* Left Canvas: Live Story Animation Graphic Box */}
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
              minHeight: 420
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

            {/* Dynamic Stage Graphic Canvas */}
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                margin: "24px 0"
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStage.id}
                  initial={{ opacity: 0, scale: 0.92, y: 15 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: -15 }}
                  transition={{ duration: 0.45, ease: "easeInOut" }}
                  style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}
                >
                  {/* STAGE 1 GRAPHIC: Waste Collection Request */}
                  {currentStage.id === 1 && (
                    <div style={{ textAlign: "center", width: "100%" }}>
                      <div style={{ display: "flex", justifyContent: "center", gap: 16, marginBottom: 20 }}>
                        <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity }} style={{ fontSize: 44, background: "#f0fdf4", border: "2px solid #152922", padding: 12, borderRadius: 16, boxShadow: "3px 3px 0 #152922" }}>
                          💻
                        </motion.div>
                        <motion.div animate={{ y: [-5, 5, -5] }} transition={{ duration: 2.4, repeat: Infinity }} style={{ fontSize: 44, background: "#e0f2fe", border: "2px solid #152922", padding: 12, borderRadius: 16, boxShadow: "3px 3px 0 #152922" }}>
                          📟
                        </motion.div>
                        <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2.2, repeat: Infinity }} style={{ fontSize: 44, background: "#fef3c7", border: "2px solid #152922", padding: 12, borderRadius: 16, boxShadow: "3px 3px 0 #152922" }}>
                          🔋
                        </motion.div>
                      </div>
                      <div style={{ display: "inline-block", background: "#152922", color: "#4ade80", padding: "8px 18px", borderRadius: 30, fontSize: 13, fontWeight: 900, boxShadow: "3px 3px 0 #152922" }}>
                        🏷️ 45.8 kg Material Cataloged · Instant Valuation Active
                      </div>
                    </div>
                  )}

                  {/* STAGE 2 GRAPHIC: Doorstep Truck & Bluetooth Scale */}
                  {currentStage.id === 2 && (
                    <div style={{ textAlign: "center", width: "100%" }}>
                      <motion.div
                        animate={{ x: [-80, 0] }}
                        transition={{ duration: 0.8, type: "spring", stiffness: 120 }}
                        style={{ display: "inline-flex", alignItems: "center", gap: 16, background: "#f0fdf4", border: "2px solid #152922", padding: "16px 24px", borderRadius: 20, boxShadow: "4px 4px 0 #152922", marginBottom: 16 }}
                      >
                        <span style={{ fontSize: 48 }}>🚚</span>
                        <div style={{ textAlign: "left" }}>
                          <span style={{ fontSize: 12, fontWeight: 900, color: "#166534", display: "block" }}>BWM DOORSTEP FLEET #802</span>
                          <span style={{ fontSize: 18, fontWeight: 900, color: "#152922" }}>⚖️ Bluetooth Weight: 45.8 kg</span>
                          <small style={{ color: "#047857", fontWeight: 800 }}>Gross: 48.2 kg · Tare: 2.4 kg</small>
                        </div>
                      </motion.div>
                      <div style={{ display: "flex", justifyContent: "center", gap: 8, fontSize: 12, fontWeight: 800, color: "#15803d" }}>
                        <span style={{ background: "#dcfce7", padding: "4px 10px", borderRadius: 8, border: "1px solid #152922" }}>💳 UPI Payment Dispatched</span>
                        <span style={{ background: "#e0f2fe", padding: "4px 10px", borderRadius: 8, border: "1px solid #152922", color: "#0369a1" }}>📜 Manifest Signed</span>
                      </div>
                    </div>
                  )}

                  {/* STAGE 3 GRAPHIC: GPS Truck Transit */}
                  {currentStage.id === 3 && (
                    <div style={{ width: "100%", textAlign: "center" }}>
                      {/* Animated Road Track */}
                      <div style={{ position: "relative", width: "100%", height: 100, background: "#152922", borderRadius: 16, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #152922", boxShadow: "4px 4px 0 #152922", marginBottom: 16 }}>
                        <div style={{ position: "absolute", inset: "0", background: "repeating-linear-gradient(90deg, transparent, transparent 20px, rgba(74, 222, 128, 0.2) 20px, rgba(74, 222, 128, 0.2) 40px)" }} />
                        <motion.div
                          animate={{ x: [-120, 120] }}
                          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                          style={{ display: "flex", alignItems: "center", gap: 10, background: "#ffffff", padding: "8px 16px", borderRadius: 14, border: "2px solid #4ade80", boxShadow: "0 4px 12px rgba(0,0,0,0.3)" }}
                        >
                          <span style={{ fontSize: 28 }}>🚚</span>
                          <span style={{ fontSize: 12, fontWeight: 900, color: "#152922" }}>In Transit to Thane Plant</span>
                        </motion.div>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 800, color: "#92400e", background: "#fef3c7", padding: "4px 12px", borderRadius: 8, border: "1px solid #152922" }}>
                        📡 Live GPS Telemetry · Sakinaka -&gt; Thane Facility (14.2 km)
                      </span>
                    </div>
                  )}

                  {/* STAGE 4 GRAPHIC: Factory Smelting & Data Wipe */}
                  {currentStage.id === 4 && (
                    <div style={{ textAlign: "center", width: "100%" }}>
                      <div style={{ display: "flex", justifyContent: "center", gap: 16, marginBottom: 16 }}>
                        <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 1.5, repeat: Infinity }} style={{ fontSize: 42, background: "#f3e8ff", border: "2px solid #152922", padding: 12, borderRadius: 16, boxShadow: "3px 3px 0 #152922" }}>
                          🏭
                        </motion.div>
                        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.2, repeat: Infinity }} style={{ fontSize: 42, background: "#fef2f2", border: "2px solid #152922", padding: 12, borderRadius: 16, boxShadow: "3px 3px 0 #152922" }}>
                          🔥
                        </motion.div>
                        <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 1.8, repeat: Infinity }} style={{ fontSize: 42, background: "#f0fdf4", border: "2px solid #152922", padding: 12, borderRadius: 16, boxShadow: "3px 3px 0 #152922" }}>
                          🪙
                        </motion.div>
                      </div>
                      <div style={{ background: "#f3e8ff", border: "2px solid #152922", borderRadius: 12, padding: "10px 16px", color: "#6d28d9", fontWeight: 900, fontSize: 13, boxShadow: "3px 3px 0 #152922" }}>
                        🔒 DoD 5220.22-M Wipe Completed · 99.9% Pure Copper Smelted
                      </div>
                    </div>
                  )}

                  {/* STAGE 5 GRAPHIC: 3Rs Circular Rebirth */}
                  {currentStage.id === 5 && (
                    <div style={{ textAlign: "center", width: "100%" }}>
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 18, repeat: Infinity, ease: "linear" }} style={{ fontSize: 64, display: "inline-block", marginBottom: 14 }}>
                        ♻️
                      </motion.div>
                      <h4 style={{ fontSize: 20, fontWeight: 900, color: "#15803d", margin: "0 0 6px" }}>
                        100% Circular Rebirth Achieved!
                      </h4>
                      <p style={{ fontSize: 13, color: "#166534", margin: "0 0 14px", fontWeight: 700 }}>
                        Secondary raw materials re-entered into green manufacturing with zero landfill footprint.
                      </p>
                      <span style={{ fontSize: 12, fontWeight: 900, background: "#15803d", color: "#ffffff", padding: "6px 16px", borderRadius: 20 }}>
                        📜 Official CPCB Form-6 Audit Certificate Issued
                      </span>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Controls Indicator */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, fontWeight: 800, color: "#61776c", borderTop: "1px dashed #c9d8d0", paddingTop: 12 }}>
              <span>Scroll down or up to control animation frame</span>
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

"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  Award,
  Building2,
  Calculator,
  ChevronDown,
  Clock,
  Cpu,
  FileCheck,
  HardDrive,
  Mail,
  MapPin,
  Menu,
  Phone,
  Recycle,
  Server,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Truck,
  User,
  X,
  Zap
} from "lucide-react";
import Link from "next/link";
import { AnimatedCounter, GlowCard, ScrollReveal, SVGRecycleWheel, TechParticleOverlay, GSAPHeroEntrance, FloatingBadgeMotion, motion, AnimatePresence } from "./bwm-motion";
import { EnterBWMModal, ModalView } from "./enter-bwm-modal";
import { BWMCinematicScrollSection } from "./bwm-cinematic-scroll-section";
import { AmbientMaterialBackground } from "./ambient-material-background";
import { AIMaterialIntelligence } from "./ai-material-intelligence";
import { MatchingNetworkVisualizer } from "./matching-network-visualizer";
import { MaterialTransformationStory } from "./material-transformation-story";
import { bwmApiClient } from "@/lib/api-client";

export function Brand({ theme = "light" }: { theme?: "light" | "dark" }) {
  const isDark = theme === "dark";
  return (
    <span className="brand" style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <span
        className="brand-mark"
        style={{
          width: 38,
          height: 38,
          borderRadius: 10,
          background: isDark
            ? "linear-gradient(135deg, #15803d 0%, #4ade80 100%)"
            : "linear-gradient(135deg, #122b24 0%, #1e4d40 100%)",
          color: isDark ? "#0f2018" : "#4ade80",
          display: "grid",
          placeItems: "center",
          fontWeight: 900,
          fontSize: 13,
          border: isDark ? "1.5px solid #4ade80" : "1.5px solid #152922",
          boxShadow: isDark ? "none" : "2px 2px 0 #152922"
        }}
      >
        BWM
      </span>
      <span style={{ display: "flex", flexDirection: "column" }}>
        <strong style={{ fontSize: 18, fontWeight: 900, letterSpacing: "-0.04em", color: isDark ? "#ffffff" : "#14261f" }}>
          BWM <span style={{ color: isDark ? "#4ade80" : "#15803d" }}>GROUP</span>
        </strong>
        <small style={{ fontSize: 10, color: isDark ? "#a7c7ba" : "#61776c", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>
          Bhangarwala Waste Management
        </small>
      </span>
    </span>
  );
}

export function HomeExperience() {
  const [modalOpen, setModalOpen] = useState(false);
  const [initialView, setInitialView] = useState<ModalView>("select_role");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive Scrap Calculator State
  const [calcCategory, setCalcCategory] = useState("laptops");
  const [calcQty, setCalcQty] = useState(5);
  const [rateFilterGroup, setRateFilterGroup] = useState("all");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const initialScrapRates: Record<
    string,
    {
      name: string;
      rate: number;
      unit: string;
      icon: string;
      trend: string;
      cpcbCode: string;
      group: "ewaste" | "metals" | "batteries" | "appliances" | "paper";
      groupLabel: string;
      examples: string;
    }
  > = {
    // E-Waste & IT
    laptops: {
      name: "Laptops & IT Computers",
      rate: 350,
      unit: "unit",
      icon: "💻",
      trend: "+4.5%",
      cpcbCode: "E-WASTE-CAT-I",
      group: "ewaste",
      groupLabel: "E-WASTE",
      examples: "💻 Dell, HP, Lenovo, Apple MacBooks, Workstations"
    },
    smartphones: {
      name: "Smartphones & Tablets",
      rate: 120,
      unit: "unit",
      icon: "📱",
      trend: "+3.1%",
      cpcbCode: "E-WASTE-MOB",
      group: "ewaste",
      groupLabel: "E-WASTE",
      examples: "📱 iPhones, Android Phones, iPads, Tablets"
    },
    motherboards: {
      name: "Motherboards & Server PCBs",
      rate: 480,
      unit: "kg",
      icon: "📟",
      trend: "+8.0%",
      cpcbCode: "E-WASTE-PCB",
      group: "ewaste",
      groupLabel: "E-WASTE",
      examples: "📟 Green/Gold Boards, RAM, GPU Graphics Cards"
    },
    desktops: {
      name: "Desktop PCs & Monitors",
      rate: 450,
      unit: "unit",
      icon: "🖥️",
      trend: "+3.8%",
      cpcbCode: "E-WASTE-MON",
      group: "ewaste",
      groupLabel: "E-WASTE",
      examples: "🖥️ CPU Towers, All-in-One PCs, LCD/LED Monitors"
    },

    // Non-Ferrous & Ferrous Metals
    copper: {
      name: "Copper Wire & Heavy Cable",
      rate: 420,
      unit: "kg",
      icon: "🔌",
      trend: "+6.2%",
      cpcbCode: "NON-FERROUS-CU",
      group: "metals",
      groupLabel: "METALS",
      examples: "🔌 Winding Wire, Bare Copper, Armored Cable"
    },
    aluminium: {
      name: "Aluminium Scrap & Frames",
      rate: 165,
      unit: "kg",
      icon: "🧱",
      trend: "+2.1%",
      cpcbCode: "NON-FERROUS-AL",
      group: "metals",
      groupLabel: "METALS",
      examples: "🧱 Door Frames, Sheet Metal, Utensils, Alloy"
    },
    brass: {
      name: "Yellow Brass & Valve Fittings",
      rate: 310,
      unit: "kg",
      icon: "🎺",
      trend: "+4.0%",
      cpcbCode: "NON-FERROUS-BR",
      group: "metals",
      groupLabel: "METALS",
      examples: "🎺 Brass Fittings, Pipes, Water Meter Valves"
    },

    // Batteries & Power
    batteries: {
      name: "Lead Batteries & UPS Units",
      rate: 85,
      unit: "kg",
      icon: "🔋",
      trend: "+1.8%",
      cpcbCode: "HAZ-BATTERY",
      group: "batteries",
      groupLabel: "BATTERIES",
      examples: "🔋 Car Batteries, Inverter Batteries, UPS Batteries"
    },
    lithium: {
      name: "Li-Ion Battery Modules",
      rate: 195,
      unit: "kg",
      icon: "⚡",
      trend: "+5.4%",
      cpcbCode: "HAZ-LITHIUM",
      group: "batteries",
      groupLabel: "BATTERIES",
      examples: "⚡ EV Batteries, Laptop Power Cells, Powerbanks"
    },

    // Appliances
    appliances: {
      name: "Heavy Appliances (AC/Fridge)",
      rate: 45,
      unit: "kg",
      icon: "🧊",
      trend: "+1.2%",
      cpcbCode: "LARGE-APPLIANCE",
      group: "appliances",
      groupLabel: "APPLIANCES",
      examples: "🧊 Split AC Outdoor Units, Refrigerators, Chillers"
    },
    washing: {
      name: "Washing Machines & Microwaves",
      rate: 35,
      unit: "kg",
      icon: "🧺",
      trend: "+0.9%",
      cpcbCode: "LARGE-APPLIANCE",
      group: "appliances",
      groupLabel: "APPLIANCES",
      examples: "🧺 Washing Drums, Microwave Ovens, Heavy Motors"
    },

    // Paper & Plastics
    cardboard: {
      name: "Corrugated Cardboard Cartons",
      rate: 14,
      unit: "kg",
      icon: "📦",
      trend: "+2.5%",
      cpcbCode: "PAPER-RECYCLE",
      group: "paper",
      groupLabel: "PACKAGING",
      examples: "📦 Shipping Cartons, Kraft Paper, Office Files"
    },
    plastics: {
      name: "Industrial HDPE & PVC Plastics",
      rate: 28,
      unit: "kg",
      icon: "🪣",
      trend: "+1.9%",
      cpcbCode: "POLYMER-RECYCLE",
      group: "paper",
      groupLabel: "PACKAGING",
      examples: "🪣 Plastic Pallets, Crates, HDPE Storage Drums"
    }
  };

  const [scrapRates, setScrapRates] = useState<Record<string, any>>(initialScrapRates);

  useEffect(() => {
    bwmApiClient.getAllMaterials()
      .then(res => {
        if (res?.success && Array.isArray(res.materials) && res.materials.length > 0) {
          const dynamicRates: Record<string, any> = {};
          res.materials.forEach((m: any) => {
            const key = m.material_code.toLowerCase().replace(/[^a-z0-9]/g, "_");
            const catCode = m.category_code || "EW";
            let group: "ewaste" | "metals" | "batteries" | "appliances" | "paper" = "ewaste";
            let groupLabel = "E-WASTE";
            if (["EW", "CE", "MOB", "COMP", "TEL", "TV", "AUD", "PCB"].includes(catCode)) {
              group = "ewaste"; groupLabel = "E-WASTE";
            } else if (["FM", "NFM", "CU", "AL", "BR", "PM"].includes(catCode)) {
              group = "metals"; groupLabel = "METALS";
            } else if (["BAT", "SOL"].includes(catCode)) {
              group = "batteries"; groupLabel = "BATTERIES";
            } else if (["APPL", "COOL", "WASH", "ELEC"].includes(catCode)) {
              group = "appliances"; groupLabel = "APPLIANCES";
            } else {
              group = "paper"; groupLabel = "PACKAGING";
            }

            const baseRate = m.variants && m.variants.length > 0 ? m.variants[0].base_rate : (m.unit === "kg" ? 180 : 350);
            dynamicRates[key] = {
              name: m.display_name || m.name,
              rate: baseRate,
              unit: m.unit || "kg",
              icon: m.icon || (group === "ewaste" ? "💻" : group === "metals" ? "⚡" : group === "batteries" ? "🔋" : group === "appliances" ? "🧊" : "📦"),
              trend: "+4.2%",
              cpcbCode: m.material_code,
              group,
              groupLabel,
              examples: m.aliases && m.aliases.length > 0 ? m.aliases.join(", ") : (m.description || m.name)
            };
          });
          if (Object.keys(dynamicRates).length > 0) {
            setScrapRates(dynamicRates);
            const firstKey = Object.keys(dynamicRates)[0];
            setCalcCategory(firstKey);
          }
        }
      })
      .catch(err => console.warn("[BWM Home Experience] Error fetching dynamic materials:", err));
  }, []);

  const selectedScrap = scrapRates[calcCategory] || scrapRates.laptops;
  const estimatedPayout = calcQty * selectedScrap.rate;

  const openEnterBWM = (view: ModalView = "select_role") => {
    setInitialView(view);
    setModalOpen(true);
  };

  return (
    <main className="site-shell" style={{ background: "#faf8f5", minHeight: "100vh", color: "#14261f" }}>
      <AmbientMaterialBackground />
      <style>{`
        @media (max-width: 850px) {
          .desktop-nav { display: none !important; }
          .mobile-nav-toggle { display: flex !important; }
        }
        .bwm-drawer-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.65);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          z-index: 998;
        }
        .bwm-mobile-drawer {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: min(320px, 85vw);
          background: #ffffff;
          border-left: 2.5px solid #152922;
          z-index: 999;
          padding: max(20px, env(safe-area-inset-top, 20px)) 20px max(24px, env(safe-area-inset-bottom, 24px)) 20px;
          display: flex;
          flex-direction: column;
          box-shadow: -10px 0 30px rgba(0, 0, 0, 0.3);
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
        }
        .bwm-hover-card {
          transition: transform 0.22s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.22s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.22s ease !important;
        }
        .bwm-hover-card:hover {
          transform: translateY(-4px) !important;
          box-shadow: 8px 8px 0 #152922 !important;
        }
        .bwm-live-pulse {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: #4ade80;
          animation: bwmGlowPulse 1.8s ease-in-out infinite;
          box-shadow: 0 0 6px rgba(74, 222, 128, 0.8);
        }
        @keyframes bwmGlowPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.35); opacity: 0.5; }
        }
        .bwm-btn-glow {
          transition: all 0.2s ease !important;
        }
        .bwm-btn-glow:hover {
          transform: scale(1.02) !important;
          filter: brightness(1.05);
        }
      `}</style>
      {/* 0. LIVE COMMODITY MARKET RATES TICKER BAR */}
      <div className="bwm-rates-ticker-bar">
        <div className="bwm-rates-ticker-track">
          {[1, 2].map((setIndex) => (
            <React.Fragment key={setIndex}>
              <span className="ticker-item" style={{ color: "#4ade80", fontWeight: 900 }}>⚡ LIVE RECYCLING MARKET RATES:</span>
              <span className="ticker-item">🔌 Heavy Copper Cable: <strong>₹420 / kg</strong> <span className="ticker-trend-up">▲ +6.2%</span></span>
              <span className="ticker-item">🧱 Aluminium Extrusion: <strong>₹165 / kg</strong> <span className="ticker-trend-up">▲ +2.1%</span></span>
              <span className="ticker-item">💻 Laptops &amp; IT Gear: <strong>₹350 / unit</strong> <span className="ticker-trend-up">▲ +4.5%</span></span>
              <span className="ticker-item">🔋 Lead Acid Batteries: <strong>₹85 / kg</strong> <span className="ticker-trend-down">▼ -1.8%</span></span>
              <span className="ticker-item">📟 Server PCBs &amp; RAM: <strong>₹480 / kg</strong> <span className="ticker-trend-up">▲ +8.0%</span></span>
              <span className="ticker-item">📄 Paper &amp; Cartons: <strong>₹14 / kg</strong> <span className="ticker-trend-down">▼ -0.5%</span></span>
              <span className="ticker-item">🛢️ Heavy Industrial Steel: <strong>₹38 / kg</strong> <span className="ticker-trend-down">▼ -2.4%</span></span>
              <span className="ticker-item">🪣 Industrial HDPE Plastic: <strong>₹28 / kg</strong> <span className="ticker-trend-up">▲ +1.9%</span></span>
              <span className="ticker-item">🎺 Yellow Brass Valves: <strong>₹310 / kg</strong> <span className="ticker-trend-down">▼ -1.2%</span></span>
              <span className="ticker-item" style={{ paddingRight: 28 }} />
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* 1. TOP LIVE ANNOUNCEMENT & CONTACT STRIP (Scraped from bwmgroup.in) */}
      <div
        style={{
          background: "#12261e",
          color: "#b4d0c4",
          fontSize: 12,
          padding: "8px 0",
          borderBottom: "1px solid #1f3d31"
        }}
      >
        <div className="container" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Phone size={13} color="#4ade80" /> +91-8655113333 / +91-7710903010
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Mail size={13} color="#4ade80" /> info@bwmgroup.in
            </span>
          </div>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <MapPin size={13} color="#38bdf8" /> Sakinaka, Andheri (E), Mumbai
            </span>
            <span className="platform-badge doorstep" style={{ padding: "2px 8px", fontSize: 10 }}>
              CPCB Certified Recycler · Pan India
            </span>
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER WITH ENTER BWM STANDOUT ACTION & MOBILE DRAWER */}
      <header
        style={{
          background: "#ffffff",
          borderBottom: "2px solid #152922",
          paddingTop: "max(14px, env(safe-area-inset-top, 14px))",
          paddingBottom: 14,
          position: "sticky",
          top: 0,
          zIndex: 50,
          boxShadow: "0 2px 0 #152922"
        }}
      >

        <div className="container" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Link href="/">
            <Brand />
          </Link>

          {/* Desktop Navigation Menus */}
          <nav className="desktop-nav" style={{ display: "flex", gap: 20, alignItems: "center", fontSize: 13, fontWeight: 800 }}>
            <Link href="#rates" style={{ color: "#15803d", display: "flex", alignItems: "center", gap: 4 }}><Calculator size={13} /> Scrap Rates</Link>
            <Link href="#services" style={{ color: "#365247" }}>What We Do</Link>
            <Link href="#process" style={{ color: "#365247" }}>Our Process</Link>
            <Link href="#certifications" style={{ color: "#365247" }}>Certifications</Link>
            <Link href="#contact" style={{ color: "#365247" }}>Contact</Link>

            {/* THE PROMINENT ENTER BWM BUTTON */}
            <button
              type="button"
              onClick={() => openEnterBWM("select_role")}
              className="neo-btn neo-btn-primary"
              style={{
                padding: "10px 22px",
                fontSize: 14,
                fontWeight: 900,
                background: "#152922",
                color: "#4ade80",
                boxShadow: "0 4px 0 #0b1713"
              }}
            >
              <Zap size={16} color="#4ade80" /> Enter BWM <ArrowRight size={16} />
            </button>
          </nav>

          {/* Mobile Menu Action Triggers */}
          <div className="mobile-nav-toggle" style={{ display: "none", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              onClick={() => openEnterBWM("select_role")}
              className="neo-btn neo-btn-primary"
              style={{ padding: "8px 14px", fontSize: 12, fontWeight: 900 }}
            >
              <Zap size={14} color="#4ade80" /> Enter
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{
                padding: 8,
                background: "#f0fdf4",
                border: "1.5px solid #152922",
                borderRadius: 10,
                color: "#152922",
                boxShadow: "2px 2px 0 #152922"
              }}
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE SLIDING NAVIGATION DRAWER */}
      {mobileMenuOpen && (
        <>
          <div className="bwm-drawer-backdrop" onClick={() => setMobileMenuOpen(false)} />
          <div className="bwm-mobile-drawer">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <Brand />
              <button onClick={() => setMobileMenuOpen(false)} style={{ background: "none", border: "none", padding: 6 }}>
                <X size={20} />
              </button>
            </div>

            <nav style={{ display: "flex", flexDirection: "column", gap: 16, fontSize: 15, fontWeight: 800 }}>
              <Link href="#rates" onClick={() => setMobileMenuOpen(false)} style={{ color: "#15803d", display: "flex", alignItems: "center", gap: 8 }}>
                <Calculator size={16} /> Scrap Rates
              </Link>
              <Link href="#services" onClick={() => setMobileMenuOpen(false)} style={{ color: "#365247" }}>What We Do</Link>
              <Link href="#process" onClick={() => setMobileMenuOpen(false)} style={{ color: "#365247" }}>Our Process</Link>
              <Link href="#certifications" onClick={() => setMobileMenuOpen(false)} style={{ color: "#365247" }}>Certifications</Link>
              <Link href="#contact" onClick={() => setMobileMenuOpen(false)} style={{ color: "#365247" }}>Contact</Link>
            </nav>

            <div style={{ marginTop: "auto", paddingTop: 20, display: "flex", flexDirection: "column", gap: 10 }}>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); openEnterBWM("select_role"); }}
                className="neo-btn neo-btn-primary"
                style={{ width: "100%", justifyContent: "center" }}
              >
                <Zap size={16} color="#4ade80" /> Enter BWM
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); openEnterBWM("user_auth"); }}
                className="neo-btn neo-btn-mint"
                style={{ width: "100%", justifyContent: "center" }}
              >
                <User size={16} /> User Portal
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); openEnterBWM("select_vendor"); }}
                className="neo-btn neo-btn-cyan"
                style={{ width: "100%", justifyContent: "center" }}
              >
                <Truck size={16} /> Vendor Portal
              </button>
            </div>
          </div>
        </>
      )}

      {/* 3. HERO SECTION (Directly with Scraped Tagline & Value Props) */}
      <GSAPHeroEntrance>
        <section style={{ padding: "clamp(32px, 6vw, 64px) 0", position: "relative" }}>
          <div className="container">
            <div className="hero-grid">
              <div>
                <div className="eyebrow gsap-hero-badge" style={{ marginBottom: 14 }}>
                  <span className="eyebrow-dot" /> AUTHORIZED E-WASTE RECYCLER · CPCB &amp; MPCB GOVT. OF INDIA
                </div>

                {/* Scraped BWM Headline */}
                <h1
                  className="gsap-hero-title"
                  style={{
                    fontSize: "clamp(38px, 4.8vw, 62px)",
                    fontWeight: 900,
                    letterSpacing: "-0.04em",
                    lineHeight: 1.08,
                    margin: "0 0 16px",
                    color: "#12231c"
                  }}
                >
                  SUSTAINABILITY through <br />
                  <em style={{ color: "#15803d", fontStyle: "italic" }}>CIRCULARITY</em>
                </h1>

                <div className="gsap-hero-sub" style={{ fontSize: 20, fontWeight: 800, color: "#284439", marginBottom: 16 }}>
                  Turning Today&apos;s Trash into Tomorrow&apos;s Treasure
                </div>

                <p className="gsap-hero-sub" style={{ fontSize: 16, color: "#4f675e", lineHeight: 1.6, margin: "0 0 24px", maxWidth: 580 }}>
                  Bhangarwala Waste Management is India&apos;s leading CPCB-authorized e-waste recycler and IT waste management provider. We provide end-to-end electronic recycling, IT asset recovery, and 100% compliant data destruction for corporates, SMEs, and individuals.
                </p>

                {/* Action Buttons */}
                <div className="gsap-hero-actions" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", maxWidth: "100%" }}>
                  <button
                    type="button"
                    onClick={() => openEnterBWM("select_role")}
                    className="neo-btn neo-btn-primary"
                    style={{
                      flex: "1 1 140px",
                      minWidth: 120,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      padding: "12px 14px",
                      fontSize: 13,
                      background: "#152922",
                      color: "#4ade80",
                      fontWeight: 900,
                      whiteSpace: "nowrap"
                    }}
                  >
                    <Zap size={15} color="#4ade80" /> Enter BWM <ArrowRight size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => openEnterBWM("user_auth")}
                    className="neo-btn neo-btn-mint"
                    style={{
                      flex: "1 1 120px",
                      minWidth: 110,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      padding: "12px 14px",
                      fontSize: 13,
                      fontWeight: 900,
                      whiteSpace: "nowrap"
                    }}
                  >
                    <User size={15} /> User Login
                  </button>

                  <button
                    type="button"
                    onClick={() => openEnterBWM("select_vendor")}
                    className="neo-btn neo-btn-cyan"
                    style={{
                      flex: "1 1 120px",
                      minWidth: 110,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      padding: "12px 14px",
                      fontSize: 13,
                      fontWeight: 900,
                      whiteSpace: "nowrap"
                    }}
                  >
                    <Truck size={15} /> Vendor Login
                  </button>
                </div>
              </div>

            {/* Quick Interactive Role Gateway Card on Hero Right */}
            <div
              className="neo-card"
              style={{
                background: "#ffffff",
                border: "2.5px solid #152922",
                boxShadow: "7px 7px 0 #152922",
                borderRadius: 20,
                padding: 24,
                display: "flex",
                flexDirection: "column"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <span className="platform-badge bulk" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 900 }}>
                  <Zap size={12} color="#4ade80" /> Direct Portal Gate
                </span>
                <span className="arriving-today-pill" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 900 }}>
                  <span className="eyebrow-dot" style={{ width: 8, height: 8, background: "#16a34a", boxShadow: "0 0 0 3px #dcfce7", animation: "redDotBlink 1.2s ease-in-out infinite alternate" }} /> Live 24/7 Access
                </span>
              </div>

              <h3 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 900, color: "#12231c", letterSpacing: "-0.02em" }}>Enter BWM Workspace</h3>
              <p style={{ color: "#546e63", fontSize: 13, margin: "0 0 14px", lineHeight: 1.5, fontWeight: 600 }}>
                Select your portal role below to log in or create a free account:
              </p>

              {/* Live Feature Micro-Stats Grid (Fills Space Productively & Intuitively) */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(95px, 1fr))", gap: 8, marginBottom: 14 }}>
                <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "6px 8px", borderRadius: 8, textAlign: "center" }}>
                  <span style={{ fontSize: 10, fontWeight: 900, color: "#166534", display: "block" }}>⚡ LIVE PAYOUTS</span>
                  <small style={{ fontSize: 9, color: "#15803d", fontWeight: 700 }}>Instant UPI Payout</small>
                </div>
                <div style={{ background: "#eff6ff", border: "1px solid #bae6fd", padding: "6px 8px", borderRadius: 8, textAlign: "center" }}>
                  <span style={{ fontSize: 10, fontWeight: 900, color: "#0369a1", display: "block" }}>📜 FORM-6 LEGAL</span>
                  <small style={{ fontSize: 9, color: "#0284c7", fontWeight: 700 }}>CPCB Manifest</small>
                </div>
                <div style={{ background: "#fffbeb", border: "1px solid #fde68a", padding: "6px 8px", borderRadius: 8, textAlign: "center" }}>
                  <span style={{ fontSize: 10, fontWeight: 900, color: "#b45309", display: "block" }}>🚚 LIVE FLEET</span>
                  <small style={{ fontSize: 9, color: "#d97706", fontWeight: 700 }}>GPS &amp; Scale QC</small>
                </div>
              </div>

              {/* 3 Clickable Pathway Buttons */}
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {/* 1. User */}
                <button
                  type="button"
                  onClick={() => openEnterBWM("user_auth")}
                  className="neo-card bwm-hover-card"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    flexWrap: "wrap",
                    padding: "12px 14px",
                    background: "#f0fdf4",
                    border: "2px solid #152922",
                    boxShadow: "3px 3px 0 #152922",
                    borderRadius: 12,
                    cursor: "pointer",
                    textAlign: "left"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flex: "1 1 180px", minWidth: 0 }}>
                    <div className="metric-icon-box mint" style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 8 }}>
                      <User size={18} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ display: "block", fontSize: 13, color: "#12231c" }}>User (Customer) <span style={{ fontSize: 11, fontWeight: 700, color: "#166534" }}>💻 📱 🚚 💳</span></strong>
                      <small style={{ color: "#4f675e", fontWeight: 700, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Pickups · Estimates · Instant UPI Payouts</small>
                    </div>
                  </div>
                  <span className="neo-btn neo-btn-mint" style={{ padding: "5px 10px", fontSize: 11, fontWeight: 900, whiteSpace: "nowrap", flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 4 }}>
                    Login / Join →
                  </span>
                </button>

                {/* 2. Vendor B2B */}
                <button
                  type="button"
                  onClick={() => openEnterBWM("vendor_b2b_auth")}
                  className="neo-card bwm-hover-card"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    flexWrap: "wrap",
                    padding: "12px 14px",
                    background: "#eff6ff",
                    border: "2px solid #152922",
                    boxShadow: "3px 3px 0 #152922",
                    borderRadius: 12,
                    cursor: "pointer",
                    textAlign: "left"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flex: "1 1 180px", minWidth: 0 }}>
                    <div className="metric-icon-box cyan" style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 8 }}>
                      <Building2 size={18} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ display: "block", fontSize: 13, color: "#12231c" }}>Vendor B2B <span style={{ fontSize: 11, fontWeight: 700, color: "#0369a1" }}>🏢 🗄️ 📜</span></strong>
                      <small style={{ color: "#3b566e", fontWeight: 700, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Enterprise ITAD · Bulk Recycler · Form-6</small>
                    </div>
                  </div>
                  <span className="neo-btn neo-btn-cyan" style={{ padding: "5px 10px", fontSize: 11, fontWeight: 900, whiteSpace: "nowrap", flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 4 }}>
                    Login / Join →
                  </span>
                </button>

                {/* 3. Vendor B2C */}
                <button
                  type="button"
                  onClick={() => openEnterBWM("vendor_b2c_auth")}
                  className="neo-card bwm-hover-card"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    flexWrap: "wrap",
                    padding: "12px 14px",
                    background: "#fffbeb",
                    border: "2px solid #152922",
                    boxShadow: "3px 3px 0 #152922",
                    borderRadius: 12,
                    cursor: "pointer",
                    textAlign: "left"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flex: "1 1 180px", minWidth: 0 }}>
                    <div className="metric-icon-box amber" style={{ width: 36, height: 36, flexShrink: 0, borderRadius: 8 }}>
                      <Truck size={18} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ display: "block", fontSize: 13, color: "#12231c" }}>Vendor B2C <span style={{ fontSize: 11, fontWeight: 700, color: "#b45309" }}>🚚 ⚖️ 📍</span></strong>
                      <small style={{ color: "#6e523b", fontWeight: 700, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Doorstep Fleet · Driver Dispatch · Bluetooth Weigh</small>
                    </div>
                  </div>
                  <span className="neo-btn neo-btn-amber" style={{ padding: "5px 10px", fontSize: 11, fontWeight: 900, whiteSpace: "nowrap", flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 4 }}>
                    Login / Join →
                  </span>
                </button>
              </div>

              {/* Bottom Trust Security Footer inside Card */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", background: "#f8faf8", border: "1px solid #dce5dd", borderRadius: 10, fontSize: 11, fontWeight: 800, color: "#476156", marginTop: 14 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <ShieldCheck size={13} color="#15803d" /> 256-Bit Encrypted Portal
                </span>
                <span style={{ color: "#166534", fontWeight: 900 }}>CPCB Govt Manifest ✓</span>
              </div>
            </div>
          </div>

          {/* 4 Value Pillars - Spanning Full Width Symmetrically Below Hero Grid */}
          <div className="metric-grid-4" style={{ marginTop: 40 }}>
            <div className="neo-card" style={{ display: "flex", gap: 12, alignItems: "center", padding: "14px 16px", background: "#ffffff", border: "2px solid #152922", boxShadow: "3px 3px 0 #152922", borderRadius: 12 }}>
              <div className="metric-icon-box mint" style={{ width: 38, height: 38, flexShrink: 0, borderRadius: 8 }}>
                <ShieldCheck size={20} />
              </div>
              <div>
                <span style={{ fontSize: 13, fontWeight: 900, color: "#152922", display: "block" }}>
                  Certified Recycler
                </span>
                <small style={{ fontSize: 11, fontWeight: 700, color: "#166534" }}>📜 CPCB / MPCB Govt Approved</small>
              </div>
            </div>

            <div className="neo-card" style={{ display: "flex", gap: 12, alignItems: "center", padding: "14px 16px", background: "#ffffff", border: "2px solid #152922", boxShadow: "3px 3px 0 #152922", borderRadius: 12 }}>
              <div className="metric-icon-box cyan" style={{ width: 38, height: 38, flexShrink: 0, borderRadius: 8 }}>
                <MapPin size={20} />
              </div>
              <div>
                <span style={{ fontSize: 13, fontWeight: 900, color: "#152922", display: "block" }}>
                  Pan-India Hubs
                </span>
                <small style={{ fontSize: 11, fontWeight: 700, color: "#0369a1" }}>📍 18+ Logistics Centers</small>
              </div>
            </div>

            <div className="neo-card" style={{ display: "flex", gap: 12, alignItems: "center", padding: "14px 16px", background: "#ffffff", border: "2px solid #152922", boxShadow: "3px 3px 0 #152922", borderRadius: 12 }}>
              <div className="metric-icon-box mint" style={{ width: 38, height: 38, flexShrink: 0, borderRadius: 8 }}>
                <Recycle size={20} />
              </div>
              <div>
                <span style={{ fontSize: 13, fontWeight: 900, color: "#152922", display: "block" }}>
                  Circular Process
                </span>
                <small style={{ fontSize: 11, fontWeight: 700, color: "#166534" }}>🌱 100% Zero Landfill</small>
              </div>
            </div>

            <div className="neo-card" style={{ display: "flex", gap: 12, alignItems: "center", padding: "14px 16px", background: "#ffffff", border: "2px solid #152922", boxShadow: "3px 3px 0 #152922", borderRadius: 12 }}>
              <div className="metric-icon-box amber" style={{ width: 38, height: 38, flexShrink: 0, borderRadius: 8 }}>
                <FileCheck size={20} />
              </div>
              <div>
                <span style={{ fontSize: 13, fontWeight: 900, color: "#152922", display: "block" }}>
                  Form-6 Compliant
                </span>
                <small style={{ fontSize: 11, fontWeight: 700, color: "#b45309" }}>✅ Instant Legal Certificate</small>
              </div>
            </div>
          </div>
        </div>
      </section>
      </GSAPHeroEntrance>

      {/* 3.1 DEDICATED SCROLL-CONTROLLED CINEMATIC BWM MOTION SECTION */}
      <BWMCinematicScrollSection />

      {/* 3.2 AI MATERIAL INTELLIGENCE VISUALIZER */}
      <AIMaterialIntelligence />

      {/* 3.3 MARKETPLACE MATCHING NETWORK */}
      <MatchingNetworkVisualizer />

      {/* 3.4 10-STEP MATERIAL TRANSFORMATION STORY */}
      <MaterialTransformationStory />

      {/* 3.5 ENTERPRISE TRUST & PARTNER PROOF MOVING TAPE */}
      <section style={{ background: "#ffffff", borderTop: "2px solid #152922", borderBottom: "2px solid #152922", padding: "18px 0", overflow: "hidden" }}>
        <div className="container" style={{ marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 11, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.08em", color: "#166534", display: "flex", alignItems: "center", gap: 8 }}>
            <span className="eyebrow-dot" style={{ width: 8, height: 8, background: "#16a34a" }} />
            TRUSTED BY 1,200+ CORPORATE PARTNERS &amp; PAN-INDIA ENTERPRISES:
          </div>
          <span style={{ fontSize: 11, fontWeight: 800, color: "#61776c", background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 10px", borderRadius: 20 }}>
            🔒 Certified Reverse Logistics &amp; ITAD
          </span>
        </div>

        {/* Marquee Infinite Moving Tape (Right to Left) */}
        <div className="partner-marquee-container">
          <div className="partner-marquee-track">
            {/* Corporate Partners Repeated Twice for Seamless Continuous Loop */}
            {[...Array(2)].map((_, loopIdx) => (
              <React.Fragment key={loopIdx}>
                <div className="neo-card" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 18px", background: "#f0fdf4", border: "1.5px solid #152922", borderRadius: 30, boxShadow: "3px 3px 0 #152922", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 16 }}>🏢</span>
                  <span style={{ fontWeight: 900, fontSize: 13, color: "#152922" }}>Tata Consultancy Services</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "#166534", background: "#dcfce7", padding: "2px 6px", borderRadius: 4 }}>ITAD Partner</span>
                </div>

                <div className="neo-card" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 18px", background: "#eff6ff", border: "1.5px solid #152922", borderRadius: 30, boxShadow: "3px 3px 0 #152922", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 16 }}>🏦</span>
                  <span style={{ fontWeight: 900, fontSize: 13, color: "#152922" }}>HDFC Bank Ltd</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "#0369a1", background: "#e0f2fe", padding: "2px 6px", borderRadius: 4 }}>E-Waste Retain</span>
                </div>

                <div className="neo-card" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 18px", background: "#f3e8ff", border: "1.5px solid #152922", borderRadius: 30, boxShadow: "3px 3px 0 #152922", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 16 }}>💼</span>
                  <span style={{ fontWeight: 900, fontSize: 13, color: "#152922" }}>Infosys Technologies</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "#6d28d9", background: "#f3e8ff", padding: "2px 6px", borderRadius: 4 }}>Hardware Disposal</span>
                </div>

                <div className="neo-card" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 18px", background: "#fef2f2", border: "1.5px solid #152922", borderRadius: 30, boxShadow: "3px 3px 0 #152922", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 16 }}>⚡</span>
                  <span style={{ fontWeight: 900, fontSize: 13, color: "#152922" }}>Reliance Industries</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "#b91c1c", background: "#fee2e2", padding: "2px 6px", borderRadius: 4 }}>Bulk Scrap</span>
                </div>

                <div className="neo-card" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 18px", background: "#fff7ed", border: "1.5px solid #152922", borderRadius: 30, boxShadow: "3px 3px 0 #152922", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 16 }}>🏭</span>
                  <span style={{ fontWeight: 900, fontSize: 13, color: "#152922" }}>Larsen &amp; Toubro</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "#c2410c", background: "#ffedd5", padding: "2px 6px", borderRadius: 4 }}>Heavy Plant</span>
                </div>

                <div className="neo-card" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 18px", background: "#f5f3ff", border: "1.5px solid #152922", borderRadius: 30, boxShadow: "3px 3px 0 #152922", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 16 }}>💻</span>
                  <span style={{ fontWeight: 900, fontSize: 13, color: "#152922" }}>Wipro Digital</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "#7c3aed", background: "#ede9fe", padding: "2px 6px", borderRadius: 4 }}>Form-6 Certified</span>
                </div>

                <div className="neo-card" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 18px", background: "#fef2f2", border: "1.5px solid #152922", borderRadius: 30, boxShadow: "3px 3px 0 #152922", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 16 }}>🚗</span>
                  <span style={{ fontWeight: 900, fontSize: 13, color: "#152922" }}>Mahindra Group</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "#dc2626", background: "#fee2e2", padding: "2px 6px", borderRadius: 4 }}>Fleet &amp; Battery</span>
                </div>

                <div className="neo-card" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 18px", background: "#f0fdf4", border: "1.5px solid #152922", borderRadius: 30, boxShadow: "3px 3px 0 #152922", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 16 }}>🏦</span>
                  <span style={{ fontWeight: 900, fontSize: 13, color: "#152922" }}>State Bank of India</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "#15803d", background: "#dcfce7", padding: "2px 6px", borderRadius: 4 }}>Branch Disposal</span>
                </div>

                <div className="neo-card" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 18px", background: "#eff6ff", border: "1.5px solid #152922", borderRadius: 30, boxShadow: "3px 3px 0 #152922", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 16 }}>🌐</span>
                  <span style={{ fontWeight: 900, fontSize: 13, color: "#152922" }}>Tech Mahindra</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "#0284c7", background: "#e0f2fe", padding: "2px 6px", borderRadius: 4 }}>Data Shredding</span>
                </div>

                <div className="neo-card" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 18px", background: "#f0fdf4", border: "1.5px solid #152922", borderRadius: 30, boxShadow: "3px 3px 0 #152922", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 16 }}>🌱</span>
                  <span style={{ fontWeight: 900, fontSize: 13, color: "#152922" }}>Godrej Industries</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "#166534", background: "#dcfce7", padding: "2px 6px", borderRadius: 4 }}>Zero Landfill</span>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* 4. REAL SCRAPED LIVE STATS COUNTER STRIP */}
      <section style={{ background: "#ffffff", borderBottom: "2px solid #152922", padding: "32px 0" }}>
        <div className="container">
          <div className="hero-stats-grid" style={{ gap: 20, textAlign: "center" }}>
            <div>
              <div style={{ fontSize: 36, fontWeight: 900, color: "#15803d", letterSpacing: -1 }}>
                <AnimatedCounter value={50000} suffix="+ MT" />
              </div>
              <small style={{ fontWeight: 800, color: "#4f675e", textTransform: "uppercase", fontSize: 11 }}>Total Material Recycled</small>
            </div>
            <div>
              <div style={{ fontSize: 36, fontWeight: 900, color: "#0369a1", letterSpacing: -1 }}>
                <AnimatedCounter value={1200} suffix="+" />
              </div>
              <small style={{ fontWeight: 800, color: "#4f675e", textTransform: "uppercase", fontSize: 11 }}>Enterprise Corporate Clients</small>
            </div>
            <div>
              <div style={{ fontSize: 36, fontWeight: 900, color: "#d97706", letterSpacing: -1 }}>
                <AnimatedCounter value={3500} suffix="+" />
              </div>
              <small style={{ fontWeight: 800, color: "#4f675e", textTransform: "uppercase", fontSize: 11 }}>Verified Vendor Network</small>
            </div>
            <div>
              <div style={{ fontSize: 36, fontWeight: 900, color: "#7c3aed", letterSpacing: -1 }}>
                <AnimatedCounter value={125000} suffix=" MT" />
              </div>
              <small style={{ fontWeight: 800, color: "#4f675e", textTransform: "uppercase", fontSize: 11 }}>CO₂ Carbon Offset Saved</small>
            </div>
          </div>
        </div>
      </section>

      {/* 4.5 B2B VS B2C DUAL PATHWAY CARDS */}
      <section style={{ background: "#fbf9f4", padding: "48px 0", borderBottom: "2px solid #152922" }}>
        <div className="container">
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>CHOOSE YOUR PATHWAY</span>
            <h2 style={{ fontSize: 32, fontWeight: 900, margin: "8px 0 0", color: "#14261f" }}>
              Tailored Circular Solutions for Everyone
            </h2>
          </div>

          <div className="dual-pathway-grid">
            <div className="dual-pathway-card" style={{ background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)" }}>
              <span style={{ fontSize: 11, fontWeight: 900, background: "#15803d", color: "#ffffff", padding: "6px 12px", borderRadius: 20, textTransform: "uppercase", display: "inline-block", maxWidth: "100%", lineHeight: 1.3 }}>FOR HOUSEHOLDS &amp; INDIVIDUALS</span>
              <h3 style={{ fontSize: 26, fontWeight: 900, margin: "16px 0 10px", color: "#14532d" }}>Instant Household Doorstep Pickup</h3>
              <p style={{ color: "#166534", fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
                Sell old laptops, copper wire, air conditioners, and household scrap. Free doorstep pickup, digital Bluetooth scale weighing, and instant UPI cashout.
              </p>
              <div style={{ display: "flex", gap: 12 }}>
                <button type="button" onClick={() => openEnterBWM("user_auth")} className="neo-btn neo-btn-primary">
                  Book Doorstep Pickup <ArrowRight size={14} />
                </button>
              </div>
            </div>

            <div className="dual-pathway-card" style={{ background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)" }}>
              <span style={{ fontSize: 11, fontWeight: 900, background: "#0284c7", color: "#ffffff", padding: "6px 12px", borderRadius: 20, textTransform: "uppercase", display: "inline-block", maxWidth: "100%", lineHeight: 1.3 }}>FOR ENTERPRISES &amp; FACTORIES</span>
              <h3 style={{ fontSize: 26, fontWeight: 900, margin: "16px 0 10px", color: "#0c4a6e" }}>Enterprise Bulk &amp; ITAD Disposal</h3>
              <p style={{ color: "#0369a1", fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
                CPCB Form-6 e-filing manifest, NIST 800-88 hard drive degaussing, corporate tenders, and escrow-backed multi-party settlements.
              </p>
              <div style={{ display: "flex", gap: 12 }}>
                <button type="button" onClick={() => openEnterBWM("select_vendor")} className="neo-btn neo-btn-cyan">
                  Enterprise Vendor Portal <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4.6 FEATURED VERIFIED RECYCLER MARKETPLACE TEASER */}
      <section style={{ background: "#ffffff", padding: "48px 0", borderBottom: "2px solid #152922" }}>
        <div className="container">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
            <div>
              <span className="eyebrow">FEATURED VERIFIED NETWORK</span>
              <h2 style={{ fontSize: 28, fontWeight: 900, margin: "6px 0 0" }}>Top-Rated CPCB Recycler Marketplace</h2>
            </div>
            <button type="button" onClick={() => openEnterBWM("select_vendor")} className="neo-btn neo-btn-mint">
              Browse All 3,500+ Vendors →
            </button>
          </div>

          <div className="vendor-teaser-scroll">
            {[
              { name: "Green Route Recyclers", rating: "4.95 ★", location: "Koramangala, BLR", distance: "1.8 km", time: "< 12 mins", category: "Doorstep & E-Waste", badge: "CPCB Grade A" },
              { name: "Apex Metals & Smelters", rating: "4.98 ★", location: "Bommasandra, BLR", distance: "4.2 km", time: "< 20 mins", category: "Heavy Copper & Steel", badge: "ISO 14001" },
              { name: "Metro Eco Recovery", rating: "4.92 ★", location: "Sakinaka, MUM", distance: "2.1 km", time: "< 15 mins", category: "Batteries & UPS", badge: "NIST Certified" },
              { name: "Deccan Circular Hub", rating: "4.89 ★", location: "Whitefield, BLR", distance: "3.5 km", time: "< 18 mins", category: "Bulk ITAD Disposal", badge: "EPR Authorized" }
            ].map((v, i) => (
              <div key={i} className="vendor-card-marketplace">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#166534", background: "#dcfce7", padding: "2px 8px", borderRadius: 6, border: "1px solid #152922" }}>
                    {v.badge}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 900, color: "#b45309" }}>{v.rating}</span>
                </div>
                <h4 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 800, color: "#14261f" }}>{v.name}</h4>
                <div style={{ fontSize: 12, color: "#61776c", fontWeight: 600, marginBottom: 12 }}>📍 {v.location} ({v.distance})</div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 800, color: "#365446", borderTop: "1px dashed #c9d8d0", paddingTop: 10 }}>
                  <span>Fast Response: {v.time}</span>
                  <span>{v.category}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HERE IS WHAT WE MANAGE & RECYCLE (Scraped from bwmgroup.in) */}
      <section id="services" style={{ padding: "64px 0" }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 700, margin: "0 auto 48px" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>HERE&apos;S WHAT WE MANAGE & RECYCLE</span>
            <h2 style={{ fontSize: 34, fontWeight: 900, margin: "10px 0", letterSpacing: -0.5 }}>
              Comprehensive Waste & E-Waste Solutions
            </h2>
            <p style={{ color: "#61776c", fontSize: 15, margin: 0 }}>
              End-to-end collection, transportation, disassembly, recycling, and environmentally sound disposal across India.
            </p>
          </div>

          <div className="solutions-three-grid" style={{ gap: 24 }}>
            {/* Service 1 */}
            <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div className="metric-icon-box mint" style={{ width: 48, height: 48 }}>
                    <Cpu size={24} />
                  </div>
                  <span className="platform-badge doorstep" style={{ fontSize: 10 }}>
                    💻 📱 🖥️ Household &amp; IT
                  </span>
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}>Electronic Waste Recycling</h3>
                <p style={{ fontSize: 13, color: "#546e63", lineHeight: 1.6, margin: "0 0 16px" }}>
                  Full range of collection, transportation, disassembly, and certified smelting of electronic devices, circuit boards, and telecommunications gear.
                </p>

                {/* Visual Item Objects Strip (Easy visual identification) */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                  <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#166534" }}>💻 Laptops &amp; PCs</span>
                  <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#166534" }}>📱 Phones &amp; Tablets</span>
                  <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#166534" }}>🖥️ Monitors &amp; TVs</span>
                  <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#166534" }}>📟 Circuit Boards</span>
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#15803d", paddingTop: 10, borderTop: "1px dashed #dcfce7" }}>✓ 100% Eco-friendly processing &amp; metal recovery</div>
            </div>

            {/* Service 2 */}
            <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div className="metric-icon-box cyan" style={{ width: 48, height: 48 }}>
                    <HardDrive size={24} />
                  </div>
                  <span className="platform-badge itad" style={{ fontSize: 10 }}>
                    🏢 💻 🖨️ Corporate Hardware
                  </span>
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}>IT Asset Disposal (ITAD)</h3>
                <p style={{ fontSize: 13, color: "#546e63", lineHeight: 1.6, margin: "0 0 16px" }}>
                  Systematic decommissioning, safe retirement, remarketing, and compliant disposal of corporate IT hardware (laptops, servers, networking).
                </p>

                {/* Visual Item Objects Strip */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                  <span style={{ fontSize: 11, background: "#e0f2fe", border: "1px solid #bae6fd", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#0369a1" }}>💻 Office Laptops</span>
                  <span style={{ fontSize: 11, background: "#e0f2fe", border: "1px solid #bae6fd", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#0369a1" }}>🖨️ Office Printers</span>
                  <span style={{ fontSize: 11, background: "#e0f2fe", border: "1px solid #bae6fd", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#0369a1" }}>🌐 Routers &amp; Switches</span>
                  <span style={{ fontSize: 11, background: "#e0f2fe", border: "1px solid #bae6fd", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#0369a1" }}>💼 Asset Tags</span>
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#0369a1", paddingTop: 10, borderTop: "1px dashed #e0f2fe" }}>✓ Chain-of-custody tracking &amp; barcode audit</div>
            </div>

            {/* Service 3 */}
            <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div className="metric-icon-box lavender" style={{ width: 48, height: 48 }}>
                    <Server size={24} />
                  </div>
                  <span className="platform-badge bulk" style={{ fontSize: 10 }}>
                    🗄️ ⚡ ⚙️ Heavy Data Center
                  </span>
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}>Server &amp; Data Center Recycling</h3>
                <p style={{ fontSize: 13, color: "#546e63", lineHeight: 1.6, margin: "0 0 16px" }}>
                  Breaking down decommissioned server hardware to recover precious metals (copper, gold, aluminum) and safely neutralize hazardous components.
                </p>

                {/* Visual Item Objects Strip */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                  <span style={{ fontSize: 11, background: "#f3e8ff", border: "1px solid #e9d5ff", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#6d28d9" }}>🗄️ Rack Servers</span>
                  <span style={{ fontSize: 11, background: "#f3e8ff", border: "1px solid #e9d5ff", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#6d28d9" }}>💾 Storage Arrays</span>
                  <span style={{ fontSize: 11, background: "#f3e8ff", border: "1px solid #e9d5ff", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#6d28d9" }}>⚡ Heavy UPS Units</span>
                  <span style={{ fontSize: 11, background: "#f3e8ff", border: "1px solid #e9d5ff", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#6d28d9" }}>🪙 Gold &amp; Copper</span>
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#6d28d9", paddingTop: 10, borderTop: "1px dashed #f3e8ff" }}>✓ Heavy-duty hardware handling &amp; refinery</div>
            </div>

            {/* Service 4 */}
            <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div className="metric-icon-box amber" style={{ width: 48, height: 48 }}>
                    <ShieldCheck size={24} />
                  </div>
                  <span className="platform-badge" style={{ fontSize: 10, background: "#fef3c7", color: "#92400e" }}>
                    🔒 💽 🔨 Data Destruction
                  </span>
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}>Data Destruction &amp; Sanitization</h3>
                <p style={{ fontSize: 13, color: "#546e63", lineHeight: 1.6, margin: "0 0 16px" }}>
                  Permanent military-grade data erasure (DoD 5220.22-M / NIST 800-88) and high-gauss physical degaussing/shredding with video evidence.
                </p>

                {/* Visual Item Objects Strip */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                  <span style={{ fontSize: 11, background: "#fef3c7", border: "1px solid #fde68a", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#92400e" }}>💽 Hard Drives (HDD/SSD)</span>
                  <span style={{ fontSize: 11, background: "#fef3c7", border: "1px solid #fde68a", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#92400e" }}>📼 Magnetic Tapes</span>
                  <span style={{ fontSize: 11, background: "#fef3c7", border: "1px solid #fde68a", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#92400e" }}>🔨 Physical Shredding</span>
                  <span style={{ fontSize: 11, background: "#fef3c7", border: "1px solid #fde68a", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#92400e" }}>📹 Video Proof</span>
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#b45309", paddingTop: 10, borderTop: "1px dashed #fef3c7" }}>✓ Form-6 Serial-matched Certificate issued</div>
            </div>

            {/* Service 5 */}
            <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div className="metric-icon-box mint" style={{ width: 48, height: 48 }}>
                    <Truck size={24} />
                  </div>
                  <span className="platform-badge doorstep" style={{ fontSize: 10 }}>
                    🚚 ⚖️ 📍 Doorstep Pickup
                  </span>
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}>Corporate E-Waste Pickup</h3>
                <p style={{ fontSize: 13, color: "#546e63", lineHeight: 1.6, margin: "0 0 16px" }}>
                  Doorstep scheduled reverse logistics from your corporate campus or branch offices across Mumbai, Thane, and 17 Indian states.
                </p>

                {/* Visual Item Objects Strip */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                  <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#166534" }}>🚚 Pickup Fleet Vans</span>
                  <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#166534" }}>⚖️ Digital Scale QC</span>
                  <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#166534" }}>📍 GPS Tracking</span>
                  <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#166534" }}>💳 Instant Cashout</span>
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#15803d", paddingTop: 10, borderTop: "1px dashed #dcfce7" }}>✓ GPS fleet dispatch &amp; instant Bluetooth weighing</div>
            </div>

            {/* Service 6 */}
            <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div className="metric-icon-box cyan" style={{ width: 48, height: 48 }}>
                    <Recycle size={24} />
                  </div>
                  <span className="platform-badge itad" style={{ fontSize: 10 }}>
                    🔋 🛢️ 🌱 Specialised Eco
                  </span>
                </div>
                <h3 style={{ fontSize: 18, fontWeight: 800, margin: "0 0 8px" }}>Battery &amp; Specialised Recycling</h3>
                <p style={{ fontSize: 13, color: "#546e63", lineHeight: 1.6, margin: "0 0 16px" }}>
                  Lithium-Ion, Alkaline batteries, HDPE/PVC industrial plastics, construction waste, and industrial oils managed with Zero Landfill goals.
                </p>

                {/* Visual Item Objects Strip */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                  <span style={{ fontSize: 11, background: "#e0f2fe", border: "1px solid #bae6fd", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#0369a1" }}>🔋 Lithium Batteries</span>
                  <span style={{ fontSize: 11, background: "#e0f2fe", border: "1px solid #bae6fd", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#0369a1" }}>📦 Industrial Plastics</span>
                  <span style={{ fontSize: 11, background: "#e0f2fe", border: "1px solid #bae6fd", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#0369a1" }}>🛢️ Oils &amp; Solvents</span>
                  <span style={{ fontSize: 11, background: "#e0f2fe", border: "1px solid #bae6fd", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#0369a1" }}>🌱 Zero Landfill</span>
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#0369a1", paddingTop: 10, borderTop: "1px dashed #e0f2fe" }}>✓ EPR Compliance credits &amp; green audit certificate</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5.5 LIVE SCRAP RATE CALCULATOR & MARKET PRICING GRID */}
      <section id="rates" style={{ padding: "64px 0", background: "#faf8f5" }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 36px" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>
              <Calculator size={14} /> LIVE E-WASTE & SCRAP CALCULATOR
            </span>
            <h2 style={{ fontSize: 32, fontWeight: 900, margin: "8px 0" }}>
              Check Scrap Rates & Estimate Instant Payout
            </h2>
            <p style={{ color: "#61776c", fontSize: 14 }}>
              Transparent CPCB-approved daily rates. Get doorstep pickup, live weight verification, and instant UPI cashout.
            </p>
          </div>

          <div className="calculator-two-grid" style={{ gap: 24, alignItems: "stretch" }}>
            {/* Calculator Card */}
            <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 8 }}>
                  <span className="platform-badge doorstep" style={{ fontSize: 12 }}>
                    <Sparkles size={13} /> Instant Payout Estimator
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#166534", background: "#dcfce7", padding: "3px 8px", borderRadius: 6 }}>
                    Live Rate Updated Today
                  </span>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Select Material Category</label>
                  <select
                    value={calcCategory}
                    onChange={(e) => setCalcCategory(e.target.value)}
                    style={{ width: "100%", height: 46, padding: "0 14px", border: "1.5px solid #152922", borderRadius: 10, fontSize: 14, fontWeight: 700, background: "#fff", maxWidth: "100%" }}
                  >
                    <optgroup label="💻 E-WASTE & IT HARDWARE">
                      <option value="laptops">💻 Laptops &amp; IT Computers — ₹350/unit (+4.5%)</option>
                      <option value="smartphones">📱 Smartphones &amp; Tablets — ₹120/unit (+3.1%)</option>
                      <option value="motherboards">📟 Motherboards &amp; Server PCBs — ₹480/kg (+8.0%)</option>
                      <option value="desktops">🖥️ Desktop PCs &amp; Monitors — ₹450/unit (+3.8%)</option>
                    </optgroup>
                    <optgroup label="⚡ NON-FERROUS METALS & CABLES">
                      <option value="copper">🔌 Copper Wire &amp; Heavy Cable — ₹420/kg (+6.2%)</option>
                      <option value="brass">🎺 Yellow Brass &amp; Valve Fittings — ₹310/kg (+4.0%)</option>
                      <option value="aluminium">🧱 Aluminium Scrap &amp; Frames — ₹165/kg (+2.1%)</option>
                    </optgroup>
                    <optgroup label="🔋 BATTERIES & POWER STORAGE">
                      <option value="batteries">🔋 Lead Batteries &amp; UPS Units — ₹85/kg (+1.8%)</option>
                      <option value="lithium">⚡ Li-Ion Battery Modules — ₹195/kg (+5.4%)</option>
                    </optgroup>
                    <optgroup label="🧊 HOME & OFFICE APPLIANCES">
                      <option value="appliances">🧊 Heavy Appliances (AC/Fridge) — ₹45/kg (+1.2%)</option>
                      <option value="washing">🧺 Washing Machines &amp; Microwaves — ₹35/kg (+0.9%)</option>
                    </optgroup>
                    <optgroup label="📦 PAPER, PLASTICS & PACKAGING">
                      <option value="cardboard">📦 Corrugated Cardboard Cartons — ₹14/kg (+2.5%)</option>
                      <option value="plastics">🪣 Industrial HDPE &amp; PVC Plastics — ₹28/kg (+1.9%)</option>
                    </optgroup>
                  </select>

                  {/* Selected Item Visual Examples Tag */}
                  <div style={{ marginTop: 8, fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "6px 10px", borderRadius: 8, color: "#166534", fontWeight: 700 }}>
                    <span style={{ fontWeight: 800 }}>Items Included:</span> {selectedScrap.examples}
                  </div>
                </div>

                <div style={{ marginBottom: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, flexWrap: "wrap", gap: 4 }}>
                    <label style={{ fontSize: 12, fontWeight: 800 }}>Quantity / Estimated Weight ({selectedScrap.unit}s)</label>
                    <span style={{ fontSize: 12, fontWeight: 800, color: "#15803d" }}>Rate: ₹{selectedScrap.rate} / {selectedScrap.unit}</span>
                  </div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <button
                      type="button"
                      onClick={() => setCalcQty(Math.max(1, calcQty - 1))}
                      className="neo-btn"
                      style={{ width: 44, height: 46, fontSize: 18, fontWeight: 900, padding: 0, justifyContent: "center" }}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={calcQty}
                      onChange={(e) => setCalcQty(Math.max(1, parseInt(e.target.value) || 1))}
                      style={{ flex: 1, height: 46, padding: "0 14px", border: "1.5px solid #152922", borderRadius: 10, fontSize: 16, fontWeight: 800, textAlign: "center" }}
                    />
                    <button
                      type="button"
                      onClick={() => setCalcQty(calcQty + 1)}
                      className="neo-btn"
                      style={{ width: 44, height: 46, fontSize: 18, fontWeight: 900, padding: 0, justifyContent: "center" }}
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Total Calculation Display Card */}
                <div style={{ background: "#f0fdf4", border: "1.5px solid #152922", borderRadius: 12, padding: 18, marginBottom: 14, textAlign: "center" }}>
                  <small style={{ fontSize: 11, fontWeight: 800, color: "#166534", textTransform: "uppercase", letterSpacing: "0.05em" }}>Estimated Doorstep Payout</small>
                  <div style={{ fontSize: 34, fontWeight: 900, color: "#14261f", margin: "4px 0" }}>
                    ₹{estimatedPayout.toLocaleString("en-IN")}
                  </div>
                  <div style={{ fontSize: 12, color: "#476156", fontWeight: 700 }}>
                    {calcQty} {selectedScrap.unit}(s) × ₹{selectedScrap.rate}/{selectedScrap.unit} · CPCB Code: {selectedScrap.cpcbCode}
                  </div>
                </div>

                <p style={{ fontSize: 11, color: "#61776c", margin: "0 0 16px", fontStyle: "italic", textAlign: "center" }}>
                  *Note: Rates shown are indicative market rates and finalized upon doorstep Bluetooth scale QC verification before instant payout.
                </p>
              </div>

              <button
                type="button"
                onClick={() => openEnterBWM("user_auth")}
                className="neo-btn neo-btn-mint"
                style={{ width: "100%", height: 48, fontSize: 15, justifyContent: "center" }}
              >
                Schedule Doorstep Pickup at ₹{estimatedPayout.toLocaleString("en-IN")} <ArrowRight size={18} />
              </button>
            </div>

            {/* Daily Market Price Grid Container */}
            <div
              className="neo-card"
              style={{
                background: "#ffffff",
                padding: 24,
                border: "2px solid #152922",
                boxShadow: "6px 6px 0 #152922",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                overflow: "hidden"
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 900, color: "#152922", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    📊 Live Daily Scrap Market Rates
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#15803d" }}>
                    Select item to calculate
                  </span>
                </div>

                {/* Category Filter Tabs Bar */}
                <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 8, marginBottom: 14, flexWrap: "nowrap" }}>
                  {[
                    { id: "all", label: `All Materials (${Object.keys(scrapRates).length})` },
                    { id: "ewaste", label: `💻 E-Waste (${Object.values(scrapRates).filter(i => i.group === "ewaste").length})` },
                    { id: "metals", label: `⚡ Metals (${Object.values(scrapRates).filter(i => i.group === "metals").length})` },
                    { id: "batteries", label: `🔋 Batteries (${Object.values(scrapRates).filter(i => i.group === "batteries").length})` },
                    { id: "appliances", label: `🧊 Appliances (${Object.values(scrapRates).filter(i => i.group === "appliances").length})` },
                    { id: "paper", label: `📦 Paper & Plastics (${Object.values(scrapRates).filter(i => i.group === "paper").length})` }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRateFilterGroup(tab.id)}
                      style={{
                        padding: "6px 12px",
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 800,
                        border: "1.5px solid #152922",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        background: rateFilterGroup === tab.id ? "#152922" : "#ffffff",
                        color: rateFilterGroup === tab.id ? "#4ade80" : "#264237",
                        transition: "all 0.15s ease"
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Scrollable Pricing Cards Grid */}
                <div
                  className="calculator-inner-cards-grid"
                  style={{
                    maxHeight: 460,
                    overflowY: "auto",
                    paddingRight: 6,
                    paddingBottom: 8,
                    gap: 12
                  }}
                >
                  {Object.entries(scrapRates)
                    .filter(([, item]) => rateFilterGroup === "all" || item.group === rateFilterGroup)
                    .map(([key, item]) => (
                      <div
                        key={key}
                        onClick={() => setCalcCategory(key)}
                        style={{
                          background: calcCategory === key ? "#f0fdf4" : "#fbfdfb",
                          border: calcCategory === key ? "2px solid #152922" : "1.5px solid #152922",
                          borderRadius: 12,
                          padding: 12,
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          minHeight: 148
                        }}
                      >
                        <div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <span style={{ fontSize: 20 }}>{item.icon}</span>
                              <span
                                style={{
                                  fontSize: 9,
                                  fontWeight: 900,
                                  padding: "2px 5px",
                                  borderRadius: 4,
                                  background: "#152922",
                                  color: "#4ade80"
                                }}
                              >
                                {item.groupLabel}
                              </span>
                            </div>
                            <span style={{ fontSize: 10, fontWeight: 800, color: "#15803d", background: "#dcfce7", padding: "2px 6px", borderRadius: 4, display: "flex", alignItems: "center", gap: 2 }}>
                              <TrendingUp size={10} /> {item.trend}
                            </span>
                          </div>

                          <h4 style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 800, color: "#14261f", lineHeight: 1.2 }}>{item.name}</h4>
                          <div style={{ fontSize: 16, fontWeight: 900, color: "#15803d" }}>
                            ₹{item.rate} <span style={{ fontSize: 11, color: "#61776c", fontWeight: 700 }}>/ {item.unit}</span>
                          </div>

                          {/* Visual item examples */}
                          <div style={{ fontSize: 10, color: "#476156", margin: "4px 0 0", fontStyle: "italic", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {item.examples}
                          </div>
                        </div>

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8, paddingTop: 6, borderTop: "1px dashed #cbd5e1" }}>
                          <span style={{ fontSize: 10, color: "#728a7e", fontWeight: 700 }}>{item.cpcbCode}</span>
                          <span style={{ fontSize: 10, fontWeight: 800, color: calcCategory === key ? "#15803d" : "#61776c" }}>
                            {calcCategory === key ? "Selected ✓" : "Click →"}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. OUR 6-STEP CIRCULAR PROCESS (Scraped from bwmgroup.in) */}
      <section id="process" style={{ padding: "64px 0", background: "#f2f5f1", borderTop: "2px solid #152922", borderBottom: "2px solid #152922" }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 40px" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>OUR PROVEN METHODOLOGY</span>
            <h2 style={{ fontSize: 32, fontWeight: 900, margin: "8px 0" }}>6 Steps to Circular Sustainability</h2>
            <p style={{ color: "#61776c", fontSize: 14 }}>
              How BWM securely collects, sanitizes, refines, and recycles corporate and domestic waste
            </p>
          </div>

          <div className="process-six-grid" style={{ gap: 14 }}>
            {[
              {
                step: "01",
                title: "Collection",
                desc: "Doorstep pickup and reverse logistics to facility",
                icon: "🚚",
                tag: "Doorstep Van",
                color: "#dcfce7",
                textColor: "#166534",
                items: "🚚 📦 ⚖️ Pick Up"
              },
              {
                step: "02",
                title: "Data Erasure",
                desc: "DoD software wipe or physical shredding",
                icon: "💻🔨",
                tag: "Data Wipe",
                color: "#fef3c7",
                textColor: "#92400e",
                items: "💽 🔒 📼 Shred"
              },
              {
                step: "03",
                title: "Sorting",
                desc: "Categorized into metals, plastics, boards & glass",
                icon: "♻️📦",
                tag: "Multi Sorting",
                color: "#e0f2fe",
                textColor: "#0369a1",
                items: "⚙️ 📟 📦 Sort"
              },
              {
                step: "04",
                title: "Processing",
                desc: "Precious metals (copper, gold) smelted & refined",
                icon: "🏭🔥",
                tag: "Metal Smelt",
                color: "#f3e8ff",
                textColor: "#6d28d9",
                items: "🪙 🏭 ⚡ Refine"
              },
              {
                step: "05",
                title: "Safe Disposal",
                desc: "Mercury, cadmium & hazardous materials neutralized",
                icon: "☣️🛡️",
                tag: "Eco Shield",
                color: "#dcfce7",
                textColor: "#15803d",
                items: "🛡️ 🌱 Zero Landfill"
              },
              {
                step: "06",
                title: "Certification",
                desc: "Official Form 6 Green Certificate issued",
                icon: "📜🏅",
                tag: "Form 6 Seal",
                color: "#fef3c7",
                textColor: "#b45309",
                items: "📜 ✅ Green Audit"
              }
            ].map(item => (
              <div
                key={item.step}
                className="neo-card"
                style={{
                  background: "#ffffff",
                  padding: 16,
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
                  {/* Step Pill */}
                  <span
                    style={{
                      display: "inline-block",
                      fontSize: 10,
                      fontWeight: 900,
                      background: "#152922",
                      color: "#4ade80",
                      padding: "2px 8px",
                      borderRadius: 12,
                      marginBottom: 10
                    }}
                  >
                    Step {item.step}
                  </span>

                  {/* Large Visual Object Icon */}
                  <div
                    style={{
                      fontSize: 32,
                      lineHeight: 1,
                      padding: "10px 16px",
                      background: item.color,
                      borderRadius: 12,
                      marginBottom: 10,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    {item.icon}
                  </div>

                  <h4 style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 900, color: "#14261f" }}>{item.title}</h4>
                  <p style={{ margin: "0 0 10px", fontSize: 11, color: "#61776c", lineHeight: 1.3 }}>{item.desc}</p>
                </div>

                {/* Visual Item Badge */}
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    color: item.textColor,
                    background: item.color,
                    padding: "3px 6px",
                    borderRadius: 6,
                    width: "100%"
                  }}
                >
                  {item.items}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. OFFICIAL CERTIFICATIONS (Scraped from bwmgroup.in) */}
      <section id="certifications" style={{ padding: "64px 0", background: "#f5f8f5" }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 40px" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>
              <Award size={14} /> ACCREDITATIONS & TRUST
            </span>
            <h2 style={{ fontSize: 32, fontWeight: 900, margin: "8px 0" }}>Certified to Manage & Recycle</h2>
            <p style={{ color: "#61776c", fontSize: 14 }}>
              Fully licensed by Central & State Pollution Control Boards and accredited by international ISO standards
            </p>
          </div>

          <div className="cert-three-grid" style={{ gap: 20 }}>
            {/* Cert 1 */}
            <div className="neo-card" style={{ background: "#ffffff", padding: 26, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div className="metric-icon-box mint" style={{ width: 52, height: 52 }}>
                    <Award size={28} />
                  </div>
                  <span className="platform-badge doorstep" style={{ fontSize: 10 }}>
                    🏛️ CPCB Approved
                  </span>
                </div>

                <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 900, color: "#14261f" }}>E-Waste Rules, 2016</h3>
                <p style={{ fontSize: 13, color: "#546e63", lineHeight: 1.6, margin: "0 0 16px" }}>
                  Official permission granted by Central Pollution Control Board (CPCB) for collection, transport, refurbishing, dismantling, and recycling across India.
                </p>

                {/* Visual item badges */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                  <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#166534" }}>📜 CPCB/EW/2016 Reg</span>
                  <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#166534" }}>🇮🇳 17+ Indian States</span>
                  <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#166534" }}>✅ Form-6 Certificate</span>
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#15803d", paddingTop: 12, borderTop: "1px dashed #dcfce7", wordBreak: "break-all" }}>
                ✓ Authorized Recycler No: CPCB/EW/MUM/2016
              </div>
            </div>

            {/* Cert 2 */}
            <div className="neo-card" style={{ background: "#ffffff", padding: 26, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div className="metric-icon-box cyan" style={{ width: 52, height: 52 }}>
                    <ShieldCheck size={28} />
                  </div>
                  <span className="platform-badge itad" style={{ fontSize: 10 }}>
                    🌊 Zero Discharge
                  </span>
                </div>

                <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 900, color: "#14261f" }}>MPCB Consent to Operate</h3>
                <p style={{ fontSize: 13, color: "#546e63", lineHeight: 1.6, margin: "0 0 16px" }}>
                  Maharashtra Pollution Control Board authorized consent to operate recycling plant, ensuring zero liquid discharge and managed solid waste effluents.
                </p>

                {/* Visual item badges */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                  <span style={{ fontSize: 11, background: "#e0f2fe", border: "1px solid #bae6fd", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#0369a1" }}>🏭 Sakinaka &amp; Thane Plant</span>
                  <span style={{ fontSize: 11, background: "#e0f2fe", border: "1px solid #bae6fd", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#0369a1" }}>🛡️ Air &amp; Effluent Clearance</span>
                  <span style={{ fontSize: 11, background: "#e0f2fe", border: "1px solid #bae6fd", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#0369a1" }}>♻️ Closed-Loop Eco</span>
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#0369a1", paddingTop: 12, borderTop: "1px dashed #e0f2fe", wordBreak: "break-all" }}>
                ✓ MPCB Order No: MPCB/RO-MUM/CONSENT/2026
              </div>
            </div>

            {/* Cert 3 */}
            <div className="neo-card" style={{ background: "#ffffff", padding: 26, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div className="metric-icon-box amber" style={{ width: 52, height: 52 }}>
                    <FileCheck size={28} />
                  </div>
                  <span className="platform-badge" style={{ fontSize: 10, background: "#fef3c7", color: "#92400e" }}>
                    🌐 Triple ISO Certified
                  </span>
                </div>

                <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 900, color: "#14261f" }}>ISO 9001 · 14001 · 27001</h3>
                <p style={{ fontSize: 13, color: "#546e63", lineHeight: 1.6, margin: "0 0 16px" }}>
                  Triple international standard certifications for Quality Management System, Environmental Sustainability, and ISO/IEC 27001 Information &amp; Data Security.
                </p>

                {/* Visual item badges */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                  <span style={{ fontSize: 11, background: "#fef3c7", border: "1px solid #fde68a", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#92400e" }}>🏅 ISO 9001 Quality</span>
                  <span style={{ fontSize: 11, background: "#fef3c7", border: "1px solid #fde68a", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#92400e" }}>🌱 ISO 14001 Environment</span>
                  <span style={{ fontSize: 11, background: "#fef3c7", border: "1px solid #fde68a", padding: "3px 8px", borderRadius: 6, fontWeight: 700, color: "#92400e" }}>🔒 ISO 27001 Security</span>
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#b45309", paddingTop: 12, borderTop: "1px dashed #fef3c7", wordBreak: "break-all" }}>
                ✓ Certified Quality, Security &amp; Environmental Audited
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7.5. INTERACTIVE FAQ ACCORDION SECTION */}
      <section id="faq" style={{ padding: "64px 0", background: "#ffffff", borderTop: "2px solid #152922", borderBottom: "2px solid #152922" }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 650, margin: "0 auto 40px" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>FREQUENTLY ASKED QUESTIONS</span>
            <h2 style={{ fontSize: 32, fontWeight: 900, margin: "8px 0" }}>Everything You Need to Know</h2>
            <p style={{ color: "#61776c", fontSize: 14 }}>
              Clear answers about doorstep recycling, legal CPCB compliance, and instant UPI cashouts.
            </p>
          </div>

          <div style={{ maxWidth: 840, margin: "0 auto", display: "grid", gap: 14 }}>
            {[
              {
                q: "What types of e-waste and scrap does BWM collect?",
                a: "BWM collects all categories of e-waste including laptops, computers, networking servers, copper wire, aluminium scrap, circuit motherboards, lead batteries, UPS units, and household appliances with certified CPCB Form-6 tax documentation."
              },
              {
                q: "How does the doorstep pickup and instant UPI payout work?",
                a: "Once you schedule a 2-hour doorstep slot or request valuation, our verified driver arrives with a Bluetooth digital scale, weighs your scrap transparently, and releases instant UPI cashout to your GPay, PhonePe, or bank account on the spot."
              },
              {
                q: "Are BWM's recycling facilities CPCB & MPCB compliant?",
                a: "Yes, BWM operates state-of-the-art facilities with full consent to operate from Maharashtra Pollution Control Board (MPCB) and Central Pollution Control Board (CPCB) authorization under E-Waste Management Rules, 2016."
              },
              {
                q: "How is sensitive corporate data handled during IT Asset Disposal (ITAD)?",
                a: "We provide DoD 5220.22-M compliant software data erasure or physical hard drive degaussing and shredding, accompanied by a serial-number-matched Data Destruction Certificate."
              }
            ].map((faq, idx) => (
              <div
                key={idx}
                className="neo-card"
                onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                style={{
                  background: openFaqIndex === idx ? "#f0fdf4" : "#ffffff",
                  border: "1.5px solid #152922",
                  padding: 20,
                  cursor: "pointer",
                  transition: "all 0.2s ease"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <h4 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: "#14261f" }}>
                    {faq.q}
                  </h4>
                  <ChevronDown
                    size={20}
                    style={{
                      transform: openFaqIndex === idx ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.2s ease",
                      color: "#15803d"
                    }}
                  />
                </div>
                {openFaqIndex === idx && (
                  <p style={{ margin: "12px 0 0", fontSize: 14, color: "#546e63", lineHeight: 1.6, borderTop: "1px dashed #cce7d8", paddingTop: 12 }}>
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. BOTTOM ENTER BWM CALL TO ACTION BANNER */}
      <section style={{ padding: "64px 0", background: "#152922", color: "#ffffff" }}>
        <div className="container">
          <div
            className="neo-card"
            style={{
              background: "linear-gradient(135deg, #12261e 0%, #1e4537 100%)",
              border: "2px solid #4ade80",
              color: "#ffffff",
              padding: 36,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 24,
              boxShadow: "6px 6px 0 #152922"
            }}
          >
            <div>
              <span className="platform-badge doorstep" style={{ display: "inline-block", marginBottom: 12 }}>
                Get Started Today
              </span>
              <h2 style={{ fontSize: 32, fontWeight: 900, margin: "0 0 10px" }}>
                Ready to recycle responsibly with BWM?
              </h2>
              <p style={{ color: "#a7c7ba", fontSize: 15, margin: 0, maxWidth: 580 }}>
                Log in or register your account to book doorstep pickups, manage high-tonnage corporate leads, or dispatch collection vehicles.
              </p>
            </div>

            <button
              type="button"
              onClick={() => openEnterBWM("select_role")}
              className="neo-btn neo-btn-mint"
              style={{ padding: "16px 36px", fontSize: 16, fontWeight: 900 }}
            >
              <Zap size={20} /> Enter BWM Platform <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* 9. AUTHENTIC BWM LIGHT CORPORATE FOOTER (Seamless Light Theme - NO Cards) */}
      <footer id="contact" style={{ background: "#ffffff", borderTop: "2px solid #152922", color: "#14261f", padding: "64px 0 32px" }}>
        <div className="container">
          <div className="footer-four-grid" style={{ marginBottom: 48 }}>
            {/* Col 1: Brand & Mission */}
            <div>
              <Brand theme="light" />
              <p style={{ color: "#546e63", fontSize: 13, lineHeight: 1.6, margin: "16px 0 20px" }}>
                Bhangarwala Waste Management Private Limited is on a mission to Achieve Sustainability through Circularity by providing certified E-Waste &amp; IT Asset Disposal services across India.
              </p>

              {/* Visual badges */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
                <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "4px 10px", borderRadius: 20, fontWeight: 800, color: "#166534" }}>🇮🇳 Made in India</span>
                <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "4px 10px", borderRadius: 20, fontWeight: 800, color: "#166534" }}>🌱 Zero Landfill</span>
                <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "4px 10px", borderRadius: 20, fontWeight: 800, color: "#166534" }}>⚡ 100% Circular</span>
              </div>

              <button
                type="button"
                onClick={() => openEnterBWM("select_role")}
                className="neo-btn neo-btn-mint"
                style={{ padding: "10px 20px", fontSize: 13, fontWeight: 800 }}
              >
                <Zap size={14} /> Enter BWM Workspace
              </button>
            </div>

            {/* Col 2: Corporate Office */}
            <div>
              <div className="footer-section-title">
                🏢 CORPORATE HEADQUARTERS
              </div>
              <p style={{ fontSize: 13, color: "#546e63", lineHeight: 1.6, margin: "14px 0 16px" }}>
                <strong style={{ color: "#14261f", fontSize: 14, display: "block", marginBottom: 4 }}>BWM Group Corporate Office:</strong>
                A/601, 6th Floor, Crescent Business Square,<br />
                Khairani Road, Sakinaka, Andheri (East),<br />
                Mumbai, Maharashtra - 400072.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12, fontWeight: 800 }}>
                <a href="tel:+918655113333" style={{ color: "#15803d", textDecoration: "none", display: "flex", alignItems: "center", gap: 6 }}>
                  📞 <span>Helpline: +91-8655113333 / +91-7710903010</span>
                </a>
                <a href="mailto:info@bwmgroup.in" style={{ color: "#0369a1", textDecoration: "none", display: "flex", alignItems: "center", gap: 6 }}>
                  ✉️ <span>Email: info@bwmgroup.in</span>
                </a>
              </div>
            </div>

            {/* Col 3: Recycling Plant */}
            <div>
              <div className="footer-section-title">
                🏭 RECYCLING &amp; SMELTING PLANT
              </div>
              <p style={{ fontSize: 13, color: "#546e63", lineHeight: 1.6, margin: "14px 0 16px" }}>
                <strong style={{ color: "#14261f", fontSize: 14, display: "block", marginBottom: 4 }}>BWM Authorized Facility:</strong>
                Plot No 13, House Number 475,<br />
                Juna Survey No. 245, New Survey No. 80/2,<br />
                Dahisar Nori, Walivli Taluka,<br />
                Thane, Maharashtra - 421204, India.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12, fontWeight: 800 }}>
                <span style={{ color: "#b45309", display: "flex", alignItems: "center", gap: 6 }}>
                  ⏰ <span>Hours: Mon - Fri 09:30 - 19:00 IST</span>
                </span>
                <span style={{ color: "#15803d", display: "flex", alignItems: "center", gap: 6 }}>
                  ⚡ <span>Capacity: 50,000+ MT / Year</span>
                </span>
              </div>
            </div>

            {/* Col 4: Quick Navigation */}
            <div>
              <div className="footer-section-title">
                🚀 WORKSPACE GATEWAYS
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
                <Link href="/dashboard/user" className="footer-light-link">
                  <span>👤 User Pickup Workspace</span>
                  <ArrowRight size={13} color="#15803d" />
                </Link>
                <Link href="/dashboard/vendor/b2b" className="footer-light-link">
                  <span>💼 Vendor B2B Portal</span>
                  <ArrowRight size={13} color="#15803d" />
                </Link>
                <Link href="/dashboard/vendor/b2c" className="footer-light-link">
                  <span>🚚 Vendor B2C Fleet</span>
                  <ArrowRight size={13} color="#15803d" />
                </Link>
                <a href="#rates" className="footer-light-link">
                  <span>📊 Live Scrap Rates</span>
                  <ArrowRight size={13} color="#15803d" />
                </a>
                <a href="#services" className="footer-light-link">
                  <span>🔒 ITAD Data Erasure</span>
                  <ArrowRight size={13} color="#15803d" />
                </a>
              </div>
            </div>
          </div>

          <div style={{ borderTop: "2px solid #152922", paddingTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
            <small style={{ color: "#61776c", fontWeight: 700, fontSize: 12 }}>
              © 2026 Bhangarwala Waste Management Pvt. Ltd. (BWM Group) · All Rights Reserved.
            </small>
            <div style={{ display: "flex", gap: 16, fontSize: 12, fontWeight: 800 }}>
              <span style={{ background: "#dcfce7", border: "1px solid #152922", color: "#166534", padding: "4px 10px", borderRadius: 20 }}>🟢 CPCB Certified Platform</span>
              <span style={{ background: "#e0f2fe", border: "1px solid #152922", color: "#0369a1", padding: "4px 10px", borderRadius: 20 }}>🛡️ ISO 27001 Secured</span>
            </div>
          </div>
        </div>
      </footer>

      {/* 10. INTERACTIVE ENTER BWM MODAL */}
      <EnterBWMModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialView={initialView}
      />
    </main>
  );
}

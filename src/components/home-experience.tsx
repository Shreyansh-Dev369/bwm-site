"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  Award,
  BarChart3,
  Building2,
  Calculator,
  Camera,
  ChevronDown,
  Clock,
  Cpu,
  Factory,
  FileCheck,
  Globe,
  Leaf,
  LockKeyhole,
  Mail,
  MapPin,
  Menu,
  Phone,
  Plus,
  Recycle,
  Scale,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Truck,
  User,
  Wallet,
  X,
  Zap
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatedCounter, GSAPHeroEntrance } from "./bwm-motion";
import { EnterBWMModal, ModalView } from "./enter-bwm-modal";
import { AmbientMaterialBackground } from "./ambient-material-background";
import { AIMaterialIntelligence } from "./ai-material-intelligence";
import { MatchingNetworkVisualizer } from "./matching-network-visualizer";
import {
  HeroCircularityIllustration,
  R3StoryIllustration,
  DoorstepInspectionIllustration,
  MaterialCategorySpotIllustration,
} from "./bwm-illustrations";
import { bwmApiClient } from "@/lib/api-client";

export function Brand({ theme = "light" }: { theme?: "light" | "dark" }) {
  const isDark = theme === "dark";
  return (
    <span className="brand" style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <span
        className="brand-mark"
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: isDark
            ? "linear-gradient(135deg, #15803d 0%, #4ade80 100%)"
            : "linear-gradient(135deg, #152922 0%, #234c42 100%)",
          color: isDark ? "#0f2018" : "#4ade80",
          display: "grid",
          placeItems: "center",
          fontWeight: 900,
          fontSize: 12,
          border: isDark ? "1px solid #4ade80" : "none"
        }}
      >
        BWM
      </span>
      <span style={{ display: "flex", flexDirection: "column" }}>
        <strong style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.03em", color: isDark ? "#ffffff" : "#14261f" }}>
          BWM <span style={{ color: isDark ? "#4ade80" : "#15803d" }}>· R-Cube</span>
        </strong>
        <small style={{ fontSize: 10, color: isDark ? "#a7c7ba" : "#54665f", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>
          R3 · Reduce · Reuse · Recycle
        </small>
      </span>
    </span>
  );
}

export function HomeExperience() {
  const router = useRouter();
  const scrollBarRef = useRef<HTMLDivElement>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [initialView, setInitialView] = useState<ModalView>("select_role");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroStage, setHeroStage] = useState<"snap" | "weigh" | "settle">("snap");
  const [r3Focus, setR3Focus] = useState<"reduce" | "reuse" | "recycle">("reduce");

  // Interactive Scrap Calculator & Multi-Item Basket State
  const [calcCategory, setCalcCategory] = useState("laptops");
  const [calcQty, setCalcQty] = useState(2);
  const [rateFilterGroup, setRateFilterGroup] = useState("all");
  const [showAllRates, setShowAllRates] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [homeBasket, setHomeBasket] = useState<Array<{ key: string; qty: number }>>([]);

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
      icon: "IT",
      trend: "+4.5%",
      cpcbCode: "E-WASTE-CAT-I",
      group: "ewaste",
      groupLabel: "E-WASTE",
      examples: "Dell, HP, Lenovo, Apple MacBooks, Workstations"
    },
    smartphones: {
      name: "Smartphones & Tablets",
      rate: 120,
      unit: "unit",
      icon: "MOB",
      trend: "+3.1%",
      cpcbCode: "E-WASTE-MOB",
      group: "ewaste",
      groupLabel: "E-WASTE",
      examples: "iPhones, Android Phones, iPads, Tablets"
    },
    motherboards: {
      name: "Motherboards & Server PCBs",
      rate: 480,
      unit: "kg",
      icon: "PCB",
      trend: "+8.0%",
      cpcbCode: "E-WASTE-PCB",
      group: "ewaste",
      groupLabel: "E-WASTE",
      examples: "Green/Gold Boards, RAM, GPU Graphics Cards"
    },
    desktops: {
      name: "Desktop PCs & Monitors",
      rate: 450,
      unit: "unit",
      icon: "PC",
      trend: "+3.8%",
      cpcbCode: "E-WASTE-MON",
      group: "ewaste",
      groupLabel: "E-WASTE",
      examples: "CPU Towers, All-in-One PCs, LCD/LED Monitors"
    },

    // Non-Ferrous & Ferrous Metals
    copper: {
      name: "Copper Wire & Heavy Cable",
      rate: 420,
      unit: "kg",
      icon: "CU",
      trend: "+6.2%",
      cpcbCode: "NON-FERROUS-CU",
      group: "metals",
      groupLabel: "METALS",
      examples: "Winding Wire, Bare Copper, Armored Cable"
    },
    aluminium: {
      name: "Aluminium Scrap & Frames",
      rate: 165,
      unit: "kg",
      icon: "AL",
      trend: "+2.1%",
      cpcbCode: "NON-FERROUS-AL",
      group: "metals",
      groupLabel: "METALS",
      examples: "Door Frames, Sheet Metal, Utensils, Alloy"
    },
    brass: {
      name: "Yellow Brass & Valve Fittings",
      rate: 310,
      unit: "kg",
      icon: "BR",
      trend: "+4.0%",
      cpcbCode: "NON-FERROUS-BR",
      group: "metals",
      groupLabel: "METALS",
      examples: "Brass Fittings, Pipes, Water Meter Valves"
    },

    // Batteries & Power
    batteries: {
      name: "Lead Batteries & UPS Units",
      rate: 85,
      unit: "kg",
      icon: "BAT",
      trend: "+1.8%",
      cpcbCode: "HAZ-BATTERY",
      group: "batteries",
      groupLabel: "BATTERIES",
      examples: "Car Batteries, Inverter Batteries, UPS Batteries"
    },
    lithium: {
      name: "Li-Ion Battery Modules",
      rate: 195,
      unit: "kg",
      icon: "LI",
      trend: "+5.4%",
      cpcbCode: "HAZ-LITHIUM",
      group: "batteries",
      groupLabel: "BATTERIES",
      examples: "EV Batteries, Laptop Power Cells, Powerbanks"
    },

    // Appliances
    appliances: {
      name: "Heavy Appliances (AC/Fridge)",
      rate: 45,
      unit: "kg",
      icon: "APP",
      trend: "+1.2%",
      cpcbCode: "LARGE-APPLIANCE",
      group: "appliances",
      groupLabel: "APPLIANCES",
      examples: "Split AC Outdoor Units, Refrigerators, Chillers"
    },
    washing: {
      name: "Washing Machines & Microwaves",
      rate: 35,
      unit: "kg",
      icon: "APP",
      trend: "+0.9%",
      cpcbCode: "LARGE-APPLIANCE",
      group: "appliances",
      groupLabel: "APPLIANCES",
      examples: "Washing Drums, Microwave Ovens, Heavy Motors"
    },

    // Paper & Plastics
    cardboard: {
      name: "Corrugated Cardboard Cartons",
      rate: 14,
      unit: "kg",
      icon: "BOX",
      trend: "+2.5%",
      cpcbCode: "PAPER-RECYCLE",
      group: "paper",
      groupLabel: "PACKAGING",
      examples: "Shipping Cartons, Kraft Paper, Office Files"
    },
    plastics: {
      name: "Industrial HDPE & PVC Plastics",
      rate: 28,
      unit: "kg",
      icon: "HDPE",
      trend: "+1.9%",
      cpcbCode: "POLYMER-RECYCLE",
      group: "paper",
      groupLabel: "PACKAGING",
      examples: "Plastic Pallets, Crates, HDPE Storage Drums"
    }
  };

  type ScrapRateEntry = {
    name: string;
    rate: number;
    unit: string;
    icon: string;
    trend: string;
    cpcbCode: string;
    group: "ewaste" | "metals" | "batteries" | "appliances" | "paper";
    groupLabel: string;
    examples: string;
  };
  type ApiMaterialRecord = {
    material_code: string;
    category_code?: string;
    display_name?: string;
    name: string;
    unit?: string;
    icon?: string;
    aliases?: string[];
    description?: string;
    variants?: Array<{ base_rate: number }>;
  };

  const [scrapRates, setScrapRates] = useState<Record<string, ScrapRateEntry>>(initialScrapRates);

  useEffect(() => {
    bwmApiClient.getAllMaterials()
      .then(res => {
        if (res?.success && Array.isArray(res.materials) && res.materials.length > 0) {
          const dynamicRates: Record<string, ScrapRateEntry> = {};
          (res.materials as ApiMaterialRecord[]).forEach((m) => {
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

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const el = scrollBarRef.current;
      if (!el) return;
      const doc = document.documentElement;
      const scrollable = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / scrollable));
      el.style.transform = `scaleX(${pct})`;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    updateProgress();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const selectedScrap = scrapRates[calcCategory] || scrapRates.laptops;
  const estimatedPayout = calcQty * selectedScrap.rate;

  const basketTotal = homeBasket.reduce((sum, entry) => {
    const spec = scrapRates[entry.key];
    return sum + (spec ? spec.rate * entry.qty : 0);
  }, 0);

  const addCurrentToBasket = () => {
    setHomeBasket((prev) => {
      const idx = prev.findIndex((p) => p.key === calcCategory);
      if (idx >= 0) {
        return prev.map((p, i) => (i === idx ? { ...p, qty: p.qty + calcQty } : p));
      }
      return [...prev, { key: calcCategory, qty: calcQty }];
    });
  };

  const launchPickupWithBasket = () => {
    const itemsToSend = homeBasket.length > 0 ? homeBasket : [{ key: calcCategory, qty: calcQty }];
    try {
      const mapped = itemsToSend
        .map((entry) => {
          const spec = scrapRates[entry.key];
          if (!spec) return null;
          return {
            material_code: spec.cpcbCode,
            category_key: spec.group.toUpperCase(),
            category_label: spec.groupLabel,
            product_name: spec.name,
            quantity: entry.qty,
            unit_label: spec.unit,
            indicative_rate_min: Math.round(spec.rate * 0.9),
            indicative_rate_max: Math.round(spec.rate * 1.1),
          };
        })
        .filter(Boolean);
      window.sessionStorage.setItem("bwm_prefill_items", JSON.stringify(mapped));
    } catch {
      // non-blocking
    }
    router.push("/dashboard/user?tab=sell");
  };

  const openEnterBWM = (view: ModalView = "select_role") => {
    setInitialView(view);
    setModalOpen(true);
  };

  return (
    <main className="site-shell" style={{ background: "#faf8f5", minHeight: "100vh", color: "#14261f" }}>
      <AmbientMaterialBackground />
      <style>{`
        @media (max-width: 960px) {
          .desktop-nav { gap: 12px !important; font-size: 12px !important; }
          .nav-optional-tablet { display: none !important; }
        }
        @media (max-width: 767px) {
          .desktop-nav { display: none !important; }
          .mobile-nav-toggle { display: flex !important; }
        }
        .bwm-drawer-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(18, 35, 28, 0.65);
          z-index: 998;
        }
        .bwm-mobile-drawer {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: min(320px, 85vw);
          background: #ffffff;
          border-left: 1px solid #e6dfd3;
          z-index: 999;
          padding: max(20px, env(safe-area-inset-top, 20px)) 20px max(24px, env(safe-area-inset-bottom, 24px)) 20px;
          display: flex;
          flex-direction: column;
          box-shadow: -12px 0 36px rgba(18, 35, 28, 0.16);
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
        }
      `}</style>
      {/* 0. INDICATIVE COMMODITY MARKET RATES TICKER BAR (DEMO REFERENCE) */}
      <div className="bwm-rates-ticker-bar">
        <div className="bwm-rates-ticker-track" style={{ paddingLeft: 16 }}>
          {[1, 2].map((setIndex) => (
            <React.Fragment key={setIndex}>
              <span className="ticker-item" style={{ color: "#4ade80", fontWeight: 800 }}>● INDICATIVE RATES (DEMO):</span>
              <span className="ticker-item">Heavy Copper Cable <strong>₹420 / kg</strong> <span className="ticker-trend-up">+6.2%</span></span>
              <span className="ticker-item">Aluminium Extrusion <strong>₹165 / kg</strong> <span className="ticker-trend-up">+2.1%</span></span>
              <span className="ticker-item">Laptops &amp; IT Gear <strong>₹350 / unit</strong> <span className="ticker-trend-up">+4.5%</span></span>
              <span className="ticker-item">Lead Acid Batteries <strong>₹85 / kg</strong> <span className="ticker-trend-down">-1.8%</span></span>
              <span className="ticker-item">Server PCBs &amp; RAM <strong>₹480 / kg</strong> <span className="ticker-trend-up">+8.0%</span></span>
              <span className="ticker-item">Paper &amp; Cartons <strong>₹14 / kg</strong> <span className="ticker-trend-down">-0.5%</span></span>
              <span className="ticker-item">Heavy Industrial Steel <strong>₹38 / kg</strong> <span className="ticker-trend-down">-2.4%</span></span>
              <span className="ticker-item">Industrial HDPE Plastic <strong>₹28 / kg</strong> <span className="ticker-trend-up">+1.9%</span></span>
              <span className="ticker-item">Yellow Brass Valves <strong>₹310 / kg</strong> <span className="ticker-trend-down">-1.2%</span></span>
              <span className="ticker-item" style={{ paddingRight: 28 }} />
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* 1. STICKY HEADER NAVIGATION */}
      <header
        style={{
          background: "rgba(250, 248, 245, 0.94)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          borderBottom: "1px solid #e6dfd3",
          paddingTop: "max(10px, env(safe-area-inset-top, 10px))",
          paddingBottom: 10,
          position: "sticky",
          top: 0,
          zIndex: 50
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 2,
            background: "linear-gradient(90deg, #15803d 0%, #4ade80 100%)",
            transformOrigin: "left center",
            transform: "scaleX(0)",
            pointerEvents: "none"
          }}
          ref={scrollBarRef}
        />
        <div className="container" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <Link href="/">
            <Brand />
          </Link>

          {/* Desktop Navigation Menus */}
          <nav className="desktop-nav" style={{ display: "flex", gap: 20, alignItems: "center", fontSize: 13, fontWeight: 700, whiteSpace: "nowrap" }}>
            <Link href="#r3-story" className="nav-optional-tablet" style={{ color: "#365247" }}>How R3 Works</Link>
            <Link href="#services" style={{ color: "#365247" }}>Materials</Link>
            <Link href="#rates" style={{ color: "#15803d", display: "flex", alignItems: "center", gap: 4 }}><Calculator size={13} /> Rates</Link>
            <Link href="#process" style={{ color: "#365247" }}>Pickup Flow</Link>
            <Link href="#faq" className="nav-optional-tablet" style={{ color: "#365247" }}>FAQ</Link>
            <Link href="/portal" style={{ color: "#152922", padding: "7px 14px", borderRadius: 99, border: "1px solid #d5e2da", background: "#eef4f1" }}>Portal</Link>

            <Link
              href="/dashboard/user"
              className="neo-btn neo-btn-primary"
              style={{
                padding: "9px 16px",
                fontSize: 13,
                fontWeight: 800,
                background: "#152922",
                color: "#4ade80",
                whiteSpace: "nowrap"
              }}
            >
              <Zap size={15} color="#4ade80" /> Sell / Recycle <ArrowRight size={15} />
            </Link>
          </nav>

          {/* Mobile Menu Action Triggers */}
          <div className="mobile-nav-toggle" style={{ display: "none", alignItems: "center", gap: 8 }}>
            <Link
              href="/dashboard/user"
              className="neo-btn neo-btn-primary"
              style={{ padding: "8px 14px", fontSize: 12, fontWeight: 800, background: "#152922", color: "#4ade80" }}
            >
              <Zap size={14} color="#4ade80" /> Sell
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{
                padding: 8,
                minWidth: 44,
                minHeight: 44,
                display: "grid",
                placeItems: "center",
                background: "#ffffff",
                border: "1px solid #e6dfd3",
                borderRadius: 12,
                color: "#152922"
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
              <button onClick={() => setMobileMenuOpen(false)} style={{ background: "none", border: "none", padding: 6, minWidth: 44, minHeight: 44 }} aria-label="Close Menu">
                <X size={20} />
              </button>
            </div>

            <nav style={{ display: "flex", flexDirection: "column", gap: 16, fontSize: 15, fontWeight: 800 }}>
              <Link href="#r3-story" onClick={() => setMobileMenuOpen(false)} style={{ color: "#365247" }}>How R-Cube (R3) Works</Link>
              <Link href="#services" onClick={() => setMobileMenuOpen(false)} style={{ color: "#365247" }}>Accepted Materials</Link>
              <Link href="#rates" onClick={() => setMobileMenuOpen(false)} style={{ color: "#15803d", display: "flex", alignItems: "center", gap: 8 }}>
                <Calculator size={16} /> Scrap Rates &amp; Calculator
              </Link>
              <Link href="#process" onClick={() => setMobileMenuOpen(false)} style={{ color: "#365247" }}>Doorstep Pickup Flow</Link>
              <Link href="#certifications" onClick={() => setMobileMenuOpen(false)} style={{ color: "#365247" }}>Certifications</Link>
              <Link href="#faq" onClick={() => setMobileMenuOpen(false)} style={{ color: "#365247" }}>FAQ</Link>
            </nav>

            <div style={{ marginTop: "auto", paddingTop: 20, display: "flex", flexDirection: "column", gap: 10 }}>
              <Link
                href="/dashboard/user"
                onClick={() => setMobileMenuOpen(false)}
                className="neo-btn neo-btn-primary"
                style={{ width: "100%", justifyContent: "center", background: "#152922", color: "#4ade80" }}
              >
                <Zap size={16} color="#4ade80" /> Sell / Recycle Now
              </Link>
              <Link
                href="/portal?role=user"
                onClick={() => setMobileMenuOpen(false)}
                className="neo-btn neo-btn-mint"
                style={{ width: "100%", justifyContent: "center" }}
              >
                <User size={16} /> Customer Portal
              </Link>
              <Link
                href="/portal?role=vendor"
                onClick={() => setMobileMenuOpen(false)}
                className="neo-btn neo-btn-amber"
                style={{ width: "100%", justifyContent: "center" }}
              >
                <Truck size={16} /> Become a B2C Vendor
              </Link>
            </div>
          </div>
        </>
      )}

      {/* 2. STREAMLINED HERO SECTION (1 PRIMARY + 1 SECONDARY CTA + ORIGINAL ILLUSTRATION) */}
      <GSAPHeroEntrance>
        <section style={{ padding: "clamp(28px, 5vw, 56px) 0", position: "relative", zIndex: 1 }}>
          <div className="container">
            <div className="hero-grid">
              <div>
                <div className="eyebrow gsap-hero-badge" style={{ marginBottom: 14 }}>
                  <span className="eyebrow-dot" /> BWM BY R-CUBE (R3) · REDUCE · REUSE · RECYCLE
                </div>

                <h1
                  className="gsap-hero-title"
                  style={{
                    fontFamily: "var(--font-display), Georgia, serif",
                    fontSize: "clamp(38px, 5.4vw, 66px)",
                    fontWeight: 600,
                    letterSpacing: "-0.03em",
                    lineHeight: 1.05,
                    margin: "0 0 18px",
                    color: "#12231c"
                  }}
                >
                  Give your old materials a{" "}
                  <em style={{ color: "#15803d", fontStyle: "italic" }}>new purpose.</em>
                </h1>

                <p className="gsap-hero-sub" style={{ fontSize: "clamp(15px, 1.8vw, 17px)", color: "#4f675e", lineHeight: 1.65, margin: "0 0 26px", maxWidth: 530 }}>
                  Snap photos or pick items from our catalogue for an indicative range, book a doorstep pickup with a matched B2C partner, and confirm your final value after physical inspection and weighing.
                </p>

                {/* Focused Dual CTAs: 1 Primary + 1 Secondary */}
                <div className="gsap-hero-actions" style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                  <Link
                    href="/dashboard/user"
                    className="neo-btn neo-btn-primary"
                    style={{
                      minHeight: 50,
                      padding: "13px 24px",
                      fontSize: 15,
                      background: "#152922",
                      color: "#4ade80",
                      fontWeight: 900,
                      whiteSpace: "nowrap"
                    }}
                  >
                    <Zap size={16} color="#4ade80" /> Sell / Recycle Now <ArrowRight size={15} />
                  </Link>

                  <Link
                    href="/portal?role=vendor"
                    className="neo-btn neo-btn-amber"
                    style={{
                      minHeight: 50,
                      padding: "13px 22px",
                      fontSize: 14,
                      fontWeight: 900,
                      whiteSpace: "nowrap"
                    }}
                  >
                    <Truck size={16} /> Become a B2C Vendor
                  </Link>
                </div>

                <p style={{ marginTop: 14, fontSize: 12, fontWeight: 600, color: "#546e63", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <Camera size={13} color="#15803d" /> Photos generate an indicative estimate only
                  </span>
                  <span aria-hidden="true">·</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <Scale size={13} color="#b45309" /> Doorstep scale weighing sets final payout
                  </span>
                </p>
              </div>

              {/* Hero Right: Interactive Story Frame */}
              <div
                style={{
                  background: "rgba(255, 255, 255, 0.82)",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                  border: "1px solid rgba(230, 223, 211, 0.9)",
                  boxShadow: "0 18px 46px rgba(21, 41, 34, 0.06)",
                  borderRadius: 24,
                  padding: "clamp(16px, 3vw, 24px)",
                  maxWidth: 560,
                  width: "100%",
                  marginInline: "auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <span className="platform-badge doorstep" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 999, fontSize: 11, fontWeight: 800 }}>
                    <Sparkles size={12} /> BWM × R-Cube (R3)
                  </span>
                  <span className="arriving-today-pill" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 999, fontSize: 11, fontWeight: 700 }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#16a34a", display: "inline-block" }} /> Doorstep Pickup Active
                  </span>
                </div>

                <HeroCircularityIllustration stage={heroStage} />

                {/* Interactive 3-Moment Scene Switcher */}
                <div
                  role="tablist"
                  aria-label="Doorstep pickup journey preview"
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: 6,
                    background: "#faf8f5",
                    border: "1px solid #efe9de",
                    borderRadius: 14,
                    padding: 4
                  }}
                >
                  {(
                    [
                      { id: "snap", label: "1. Snap", icon: Camera },
                      { id: "weigh", label: "2. Weigh", icon: Scale },
                      { id: "settle", label: "3. Settle", icon: Wallet }
                    ] as const
                  ).map((stepItem) => {
                    const StepIcon = stepItem.icon;
                    const active = heroStage === stepItem.id;
                    return (
                      <button
                        key={stepItem.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setHeroStage(stepItem.id)}
                        style={{
                          minHeight: 38,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 5,
                          borderRadius: 10,
                          border: "none",
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                          transition: "background-color 0.18s, color 0.18s",
                          background: active ? "#152922" : "transparent",
                          color: active ? "#4ade80" : "#54665f"
                        }}
                      >
                        <StepIcon size={13} />
                        <span>{stepItem.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

          {/* 4 Value Pillars — Open Editorial Trust Strip */}
          <div
            className="metric-grid-4"
            style={{
              marginTop: 40,
              paddingTop: 28,
              borderTop: "1px solid #e6dfd3"
            }}
          >
            <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "6px 4px" }}>
              <div className="metric-icon-box mint" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 12 }}>
                <ShieldCheck size={20} />
              </div>
              <div>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#152922", display: "block" }}>
                  Certified Recycler
                </span>
                <small style={{ fontSize: 12, fontWeight: 600, color: "#166534" }}>CPCB / MPCB Authorized</small>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "6px 4px" }}>
              <div className="metric-icon-box cyan" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 12 }}>
                <MapPin size={20} />
              </div>
              <div>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#152922", display: "block" }}>
                  Doorstep Collection
                </span>
                <small style={{ fontSize: 12, fontWeight: 600, color: "#0369a1" }}>Matched Nearby Vehicles</small>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "6px 4px" }}>
              <div className="metric-icon-box mint" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 12 }}>
                <Recycle size={20} />
              </div>
              <div>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#152922", display: "block" }}>
                  R-Cube (R3) Loop
                </span>
                <small style={{ fontSize: 12, fontWeight: 600, color: "#166534" }}>Reduce · Reuse · Recycle</small>
              </div>
            </div>

            <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "6px 4px" }}>
              <div className="metric-icon-box amber" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 12 }}>
                <FileCheck size={20} />
              </div>
              <div>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#152922", display: "block" }}>
                  Verified Scale QC
                </span>
                <small style={{ fontSize: 12, fontWeight: 600, color: "#b45309" }}>Inspected Before Payout</small>
              </div>
            </div>
          </div>
        </div>
      </section>
      </GSAPHeroEntrance>

      {/* 3.0 ILLUSTRATION-LED R-CUBE (R3) CIRCULARITY STORY */}
      <section id="r3-story" style={{ padding: "56px 0", background: "#ffffff", borderTop: "1px solid #e6dfd3", borderBottom: "1px solid #e6dfd3" }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 720, margin: "0 auto 30px" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>THE R-CUBE (R3) PHILOSOPHY</span>
            <h2 style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: "clamp(26px, 4vw, 38px)", fontWeight: 600, margin: "8px 0 10px", color: "#12231c", letterSpacing: "-0.025em" }}>
              Reduce clutter. Reuse what works. Recycle the rest.
            </h2>
            <p style={{ color: "#546e63", fontSize: 15, margin: 0, lineHeight: 1.6 }}>
              Every item you list on BWM by R-Cube (R3) is routed responsibly—keeping electronics, metals, paper, and appliances out of landfills and inside a verified circular loop.
            </p>
          </div>
          <R3StoryIllustration />

          {/* Interactive R3 Spotlight */}
          <div style={{ maxWidth: 760, margin: "24px auto 0", display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
              {(
                [
                  { id: "reduce", label: "1. Reduce Landfill" },
                  { id: "reuse", label: "2. Extend Device Life" },
                  { id: "recycle", label: "3. Recover Raw Materials" }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setR3Focus(tab.id)}
                  style={{
                    minHeight: 38,
                    padding: "6px 14px",
                    borderRadius: 999,
                    border: r3Focus === tab.id ? "1px solid #152922" : "1px solid #e6dfd3",
                    background: r3Focus === tab.id ? "#152922" : "#faf8f5",
                    color: r3Focus === tab.id ? "#ffffff" : "#365247",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer"
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <p style={{ margin: 0, textAlign: "center", fontSize: 13, color: "#54665f", lineHeight: 1.55, maxWidth: 620 }}>
              {r3Focus === "reduce"
                ? "Diverting household e-waste, batteries, and metals away from municipal landfills prevents toxic heavy-metal soil leaching."
                : r3Focus === "reuse"
                ? "Working laptops, smartphones, and usable components are evaluated for safe refurbishment and secondary life before dismantling."
                : "End-of-life electronics and scrap are processed at CPCB-authorized facilities to recover pure copper, aluminium, gold traces, and pulp."}
            </p>
          </div>
        </div>
      </section>

      {/* 3.1 ACCEPTED MATERIALS & CONSUMER CATEGORIES */}
      <section id="services" style={{ padding: "56px 0", position: "relative", zIndex: 1 }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 32px" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>WHAT WE ACCEPT &amp; RECYCLE</span>
            <h2 style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 600, margin: "10px 0", letterSpacing: "-0.02em" }}>
              Everyday Materials, Handled Responsibly
            </h2>
            <p style={{ color: "#61776c", fontSize: 15, margin: 0 }}>
              Tap any category to explore rates or start a doorstep pickup with BWM by R-Cube (R3).
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 155px), 1fr))", gap: 12, marginBottom: 32 }}>
            {[
              { key: "EWASTE", label: "E-Waste & Tech" },
              { key: "METAL", label: "Metals & Copper" },
              { key: "PAPER", label: "Paper & Cartons" },
              { key: "PLASTIC", label: "HDPE Plastics" },
              { key: "APPLIANCES", label: "Home Appliances" }
            ].map((cat) => (
              <Link
                key={cat.key}
                href="/dashboard/user"
                style={{
                  padding: "14px 16px",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  background: "#ffffff",
                  border: "1px solid #e6dfd3",
                  borderRadius: 16,
                  transition: "border-color 0.2s, transform 0.2s"
                }}
              >
                <MaterialCategorySpotIllustration categoryKey={cat.key} size={36} />
                <span style={{ fontSize: 13, fontWeight: 700, color: "#152922" }}>{cat.label}</span>
              </Link>
            ))}
          </div>

          <div className="solutions-three-grid" style={{ gap: 24, borderTop: "1px solid #e6dfd3", paddingTop: 28 }}>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "4px 0" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <div className="metric-icon-box mint" style={{ width: 42, height: 42 }}>
                    <Cpu size={20} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#15803d" }}>
                    Tech &amp; E-Waste
                  </span>
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 800, margin: "0 0 8px", color: "#14261f" }}>Laptops, Phones &amp; Circuitry</h3>
                <p style={{ fontSize: 14, color: "#546e63", lineHeight: 1.6, margin: "0 0 12px" }}>
                  Safe recovery and certified dismantling of personal laptops, smartphones, monitors, routers, and circuit boards.
                </p>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#15803d" }}>✓ Responsible disassembly &amp; metal recovery</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "4px 0" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <div className="metric-icon-box amber" style={{ width: 42, height: 42 }}>
                    <ShieldCheck size={20} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#b45309" }}>
                    Metals &amp; Appliances
                  </span>
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 800, margin: "0 0 8px", color: "#14261f" }}>Copper, Aluminium &amp; Cooling Units</h3>
                <p style={{ fontSize: 14, color: "#546e63", lineHeight: 1.6, margin: "0 0 12px" }}>
                  Transparent weighing for copper wiring, brass fittings, aluminium scrap, UPS batteries, ACs, and refrigerators.
                </p>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#b45309" }}>✓ Matched vehicle capacity &amp; scale QC</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "4px 0" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                  <div className="metric-icon-box cyan" style={{ width: 42, height: 42 }}>
                    <Recycle size={20} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#0369a1" }}>
                    Paper &amp; Plastics
                  </span>
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 800, margin: "0 0 8px", color: "#14261f" }}>Cardboard, Books &amp; HDPE</h3>
                <p style={{ fontSize: 14, color: "#546e63", lineHeight: 1.6, margin: "0 0 12px" }}>
                  Clean doorstep collection of corrugated cartons, newspapers, old books, and sorted HDPE household plastics.
                </p>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#0369a1" }}>✓ Zero-landfill circular sorting</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3.2 HOW DOORSTEP COLLECTION & MATCHING WORK */}
      <MatchingNetworkVisualizer />

      {/* 3.3 AI MATERIAL INTELLIGENCE & VALUATION GUARDRAIL */}
      <AIMaterialIntelligence />

      {/* 4. ENVIRONMENTAL IMPACT BENCHMARKS */}
      <section style={{ background: "rgba(255, 255, 255, 0.65)", borderTop: "1px solid #e6dfd3", borderBottom: "1px solid #e6dfd3", padding: "36px 0", position: "relative", zIndex: 1 }}>
        <div className="container">
          <div style={{ textAlign: "center", marginBottom: 18 }}>
            <span style={{ fontSize: 10, fontWeight: 900, letterSpacing: "0.08em", color: "#546e63", textTransform: "uppercase" }}>
              R-Cube (R3) · Reference Platform Benchmarks (Demo)
            </span>
          </div>
          <div className="hero-stats-grid" style={{ gap: 20, textAlign: "center" }}>
            <div>
              <div style={{ fontSize: "clamp(26px, 4vw, 36px)", fontWeight: 900, color: "#15803d", letterSpacing: -1 }}>
                <AnimatedCounter value={50000} suffix="+ MT" />
              </div>
              <small style={{ fontWeight: 800, color: "#4f675e", textTransform: "uppercase", fontSize: 11 }}>Target Recovery Capacity</small>
            </div>
            <div>
              <div style={{ fontSize: "clamp(26px, 4vw, 36px)", fontWeight: 900, color: "#0369a1", letterSpacing: -1 }}>
                <AnimatedCounter value={1200} suffix="+" />
              </div>
              <small style={{ fontWeight: 800, color: "#4f675e", textTransform: "uppercase", fontSize: 11 }}>Partner Network</small>
            </div>
            <div>
              <div style={{ fontSize: "clamp(26px, 4vw, 36px)", fontWeight: 900, color: "#d97706", letterSpacing: -1 }}>
                <AnimatedCounter value={3500} suffix="+" />
              </div>
              <small style={{ fontWeight: 800, color: "#4f675e", textTransform: "uppercase", fontSize: 11 }}>Collection Fleet</small>
            </div>
            <div>
              <div style={{ fontSize: "clamp(26px, 4vw, 36px)", fontWeight: 900, color: "#7c3aed", letterSpacing: -1 }}>
                <AnimatedCounter value={125000} suffix=" MT" />
              </div>
              <small style={{ fontWeight: 800, color: "#4f675e", textTransform: "uppercase", fontSize: 11 }}>CO₂ Offset Milestone</small>
            </div>
          </div>
        </div>
      </section>

      {/* 5.5 LIVE SCRAP RATE CALCULATOR & MARKET PRICING LEDGER */}
      <section id="rates" style={{ padding: "64px 0", background: "transparent", position: "relative", zIndex: 1 }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 32px" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>
              <Calculator size={14} /> LIVE E-WASTE &amp; SCRAP CALCULATOR
            </span>
            <h2 style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 600, margin: "8px 0", letterSpacing: "-0.02em" }}>
              Check Scrap Rates &amp; Estimate Instant Payout
            </h2>
            <p style={{ color: "#61776c", fontSize: 14 }}>
              Transparent CPCB-approved daily rates. Get doorstep pickup, live weight verification, and instant UPI cashout.
            </p>
          </div>

          <div style={{ maxWidth: 620, margin: "0 auto 30px" }}>
            <DoorstepInspectionIllustration />
          </div>

          <div className="calculator-two-grid" style={{ gap: 28, alignItems: "start" }}>
            {/* Calculator Panel */}
            <div style={{ background: "rgba(255, 255, 255, 0.88)", backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", padding: "clamp(20px, 3vw, 28px)", border: "1px solid #e6dfd3", borderRadius: 22, boxShadow: "0 6px 24px rgba(21, 41, 34, 0.04)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 8 }}>
                  <span className="platform-badge doorstep" style={{ fontSize: 12 }}>
                    <Sparkles size={13} /> Instant Payout Estimator
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#166534", background: "#f0fdf4", padding: "4px 10px", borderRadius: 999 }}>
                    Live Rate Updated Today
                  </span>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 6, color: "#152922" }}>Select Material Category</label>
                  <select
                    value={calcCategory}
                    onChange={(e) => setCalcCategory(e.target.value)}
                    style={{ width: "100%", height: 46, padding: "0 14px", border: "1px solid #dfd6c7", borderRadius: 12, fontSize: 14, fontWeight: 600, background: "#faf8f5", maxWidth: "100%" }}
                  >
                    <optgroup label="E-WASTE &amp; IT HARDWARE">
                      <option value="laptops">Laptops &amp; IT Computers — ₹350/unit (+4.5%)</option>
                      <option value="smartphones">Smartphones &amp; Tablets — ₹120/unit (+3.1%)</option>
                      <option value="motherboards">Motherboards &amp; Server PCBs — ₹480/kg (+8.0%)</option>
                      <option value="desktops">Desktop PCs &amp; Monitors — ₹450/unit (+3.8%)</option>
                    </optgroup>
                    <optgroup label="NON-FERROUS METALS &amp; CABLES">
                      <option value="copper">Copper Wire &amp; Heavy Cable — ₹420/kg (+6.2%)</option>
                      <option value="brass">Yellow Brass &amp; Valve Fittings — ₹310/kg (+4.0%)</option>
                      <option value="aluminium">Aluminium Scrap &amp; Frames — ₹165/kg (+2.1%)</option>
                    </optgroup>
                    <optgroup label="BATTERIES &amp; POWER STORAGE">
                      <option value="batteries">Lead Batteries &amp; UPS Units — ₹85/kg (+1.8%)</option>
                      <option value="lithium">Li-Ion Battery Modules — ₹195/kg (+5.4%)</option>
                    </optgroup>
                    <optgroup label="HOME &amp; OFFICE APPLIANCES">
                      <option value="appliances">Heavy Appliances (AC/Fridge) — ₹45/kg (+1.2%)</option>
                      <option value="washing">Washing Machines &amp; Microwaves — ₹35/kg (+0.9%)</option>
                    </optgroup>
                    <optgroup label="PAPER, PLASTICS &amp; PACKAGING">
                      <option value="cardboard">Corrugated Cardboard Cartons — ₹14/kg (+2.5%)</option>
                      <option value="plastics">Industrial HDPE &amp; PVC Plastics — ₹28/kg (+1.9%)</option>
                    </optgroup>
                  </select>

                  {/* Selected Item Visual Examples Tag */}
                  <div style={{ marginTop: 8, fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "6px 10px", borderRadius: 8, color: "#166534", fontWeight: 700 }}>
                    <span style={{ fontWeight: 800 }}>Items Included:</span> {selectedScrap.examples}
                  </div>
                </div>

                <div style={{ marginBottom: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, flexWrap: "wrap", gap: 4 }}>
                    <label style={{ fontSize: 12, fontWeight: 700 }}>Quantity / Estimated Weight ({selectedScrap.unit}s)</label>
                    <span style={{ fontSize: 12, fontWeight: 700, color: "#15803d" }}>Rate: ₹{selectedScrap.rate} / {selectedScrap.unit}</span>
                  </div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <button
                      type="button"
                      onClick={() => setCalcQty(Math.max(1, calcQty - 1))}
                      className="neo-btn"
                      style={{ width: 44, height: 46, fontSize: 18, fontWeight: 800, padding: 0, justifyContent: "center", background: "#faf8f5" }}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={calcQty}
                      onChange={(e) => setCalcQty(Math.max(1, parseInt(e.target.value) || 1))}
                      style={{ flex: 1, height: 46, padding: "0 14px", border: "1px solid #dfd6c7", borderRadius: 12, fontSize: 16, fontWeight: 800, textAlign: "center", background: "#ffffff" }}
                    />
                    <button
                      type="button"
                      onClick={() => setCalcQty(calcQty + 1)}
                      className="neo-btn"
                      style={{ width: 44, height: 46, fontSize: 18, fontWeight: 800, padding: 0, justifyContent: "center", background: "#faf8f5" }}
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Total Calculation Display */}
                <div style={{ background: "#eef4f1", borderRadius: 16, padding: 18, marginBottom: 14, textAlign: "center" }}>
                  <small style={{ fontSize: 11, fontWeight: 700, color: "#166534", textTransform: "uppercase", letterSpacing: "0.05em" }}>Estimated Doorstep Payout</small>
                  <div style={{ fontSize: 34, fontWeight: 900, color: "#14261f", margin: "4px 0" }}>
                    ₹{estimatedPayout.toLocaleString("en-IN")}
                  </div>
                  <div style={{ fontSize: 12, color: "#476156", fontWeight: 600 }}>
                    {calcQty} {selectedScrap.unit}(s) × ₹{selectedScrap.rate}/{selectedScrap.unit} · CPCB Code: {selectedScrap.cpcbCode}
                  </div>
                </div>

                <p style={{ fontSize: 11, color: "#61776c", margin: "0 0 14px", textAlign: "center" }}>
                  Indicative market range · Finalized at your doorstep on calibrated digital scale.
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <button
                    type="button"
                    onClick={addCurrentToBasket}
                    className="neo-btn"
                    style={{ height: 46, fontSize: 13, justifyContent: "center", background: "#eef4f1", color: "#152922" }}
                  >
                    <Plus size={15} /> Add to Basket
                  </button>
                  <button
                    type="button"
                    onClick={launchPickupWithBasket}
                    className="neo-btn neo-btn-primary"
                    style={{ height: 46, fontSize: 13, justifyContent: "center", background: "#152922", color: "#4ade80" }}
                  >
                    Book Pickup <ArrowRight size={15} />
                  </button>
                </div>

                {homeBasket.length > 0 && (
                  <div style={{ borderTop: "1px solid #efe9de", paddingTop: 10, marginTop: 4 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, fontWeight: 700, color: "#152922", marginBottom: 6 }}>
                      <span>Pickup Basket ({homeBasket.length} item{homeBasket.length === 1 ? "" : "s"})</span>
                      <span style={{ color: "#15803d" }}>Est. ₹{basketTotal.toLocaleString("en-IN")}</span>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {homeBasket.map((entry) => {
                        const spec = scrapRates[entry.key];
                        if (!spec) return null;
                        return (
                          <span
                            key={entry.key}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 6,
                              padding: "4px 10px",
                              borderRadius: 999,
                              background: "#faf8f5",
                              border: "1px solid #e6dfd3",
                              fontSize: 11,
                              fontWeight: 600,
                              color: "#152922"
                            }}
                          >
                            <span>{entry.qty}× {spec.name.split(" ")[0]}</span>
                            <button
                              type="button"
                              aria-label={`Remove ${spec.name}`}
                              onClick={() => setHomeBasket((prev) => prev.filter((p) => p.key !== entry.key))}
                              style={{ background: "none", border: "none", padding: 0, display: "inline-flex", color: "#b45309", cursor: "pointer" }}
                            >
                              <Trash2 size={12} />
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Hairline-Divided Editorial Daily Market Rate Ledger (Zero nested boxes / nested scroll) */}
            <div
              style={{
                background: "rgba(255, 255, 255, 0.86)",
                backdropFilter: "blur(8px)",
                WebkitBackdropFilter: "blur(8px)",
                padding: "clamp(18px, 3vw, 24px)",
                border: "1px solid #e6dfd3",
                borderRadius: 22,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between"
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: "#152922", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Daily Scrap Rate Ledger
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "#15803d" }}>
                    Tap a row to calculate
                  </span>
                </div>

                {/* Category Filter Tabs Bar */}
                <div className="bwm-no-scrollbar" style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 8, marginBottom: 10, flexWrap: "nowrap" }}>
                  {[
                    { id: "all", label: `All (${Object.keys(scrapRates).length})` },
                    { id: "ewaste", label: `E-Waste (${Object.values(scrapRates).filter(i => i.group === "ewaste").length})` },
                    { id: "metals", label: `Metals (${Object.values(scrapRates).filter(i => i.group === "metals").length})` },
                    { id: "batteries", label: `Batteries (${Object.values(scrapRates).filter(i => i.group === "batteries").length})` },
                    { id: "appliances", label: `Appliances (${Object.values(scrapRates).filter(i => i.group === "appliances").length})` },
                    { id: "paper", label: `Paper & Plastics (${Object.values(scrapRates).filter(i => i.group === "paper").length})` }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setRateFilterGroup(tab.id);
                        setShowAllRates(false);
                      }}
                      style={{
                        minHeight: 36,
                        padding: "5px 12px",
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 700,
                        border: rateFilterGroup === tab.id ? "1px solid #152922" : "1px solid #e6dfd3",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        background: rateFilterGroup === tab.id ? "#152922" : "#faf8f5",
                        color: rateFilterGroup === tab.id ? "#ffffff" : "#264237",
                        transition: "all 0.15s ease"
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Flat Hairline-Divided Interactive Rows */}
                {(() => {
                  const filteredRates = Object.entries(scrapRates).filter(
                    ([, item]) => rateFilterGroup === "all" || item.group === rateFilterGroup
                  );
                  const visibleRates = showAllRates ? filteredRates : filteredRates.slice(0, 6);
                  return (
                    <>
                      <div style={{ borderTop: "1px solid #efe9de" }}>
                        {visibleRates.map(([key, item]) => {
                          const isSelected = calcCategory === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setCalcCategory(key)}
                              style={{
                                width: "100%",
                                textAlign: "left",
                                background: isSelected ? "#eef4f1" : "transparent",
                                border: "none",
                                borderBottom: "1px solid #efe9de",
                                borderRadius: isSelected ? 12 : 0,
                                padding: "11px 10px",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 12,
                                transition: "background-color 0.15s ease"
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
                                <MaterialCategorySpotIllustration categoryKey={item.group} size={32} />
                                <div style={{ minWidth: 0 }}>
                                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                                    <span style={{ fontSize: 13.5, fontWeight: 700, color: "#14261f" }}>{item.name}</span>
                                    <span style={{ fontSize: 10, fontWeight: 700, color: "#54665f" }}>{item.groupLabel}</span>
                                  </div>
                                  <div style={{ fontSize: 11, color: "#54665f", marginTop: 2, lineHeight: 1.35 }}>
                                    {item.examples}
                                  </div>
                                </div>
                              </div>

                              <div style={{ textAlign: "right", flexShrink: 0 }}>
                                <div style={{ fontSize: 15, fontWeight: 800, color: "#15803d", fontVariantNumeric: "tabular-nums" }}>
                                  ₹{item.rate}{" "}
                                  <span style={{ fontSize: 11, color: "#61776c", fontWeight: 600 }}>/ {item.unit}</span>
                                </div>
                                <div style={{ fontSize: 10, fontWeight: 700, color: isSelected ? "#152922" : "#61776c", display: "inline-flex", alignItems: "center", gap: 3 }}>
                                  <TrendingUp size={10} color="#15803d" /> {item.trend} · {isSelected ? "Active" : "Select"}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {filteredRates.length > 6 && (
                        <button
                          type="button"
                          onClick={() => setShowAllRates((s) => !s)}
                          style={{
                            width: "100%",
                            marginTop: 12,
                            minHeight: 40,
                            borderRadius: 999,
                            border: "1px solid #e6dfd3",
                            background: "#faf8f5",
                            color: "#152922",
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: "pointer"
                          }}
                        >
                          {showAllRates ? "Show fewer materials" : `Show all ${filteredRates.length} accepted materials`}
                        </button>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. OUR 6-STEP CIRCULAR PROCESS */}
      <section id="process" style={{ padding: "64px 0", background: "rgba(255, 255, 255, 0.65)", borderTop: "1px solid #e6dfd3", borderBottom: "1px solid #e6dfd3", position: "relative", zIndex: 1 }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 40px" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>OUR PROVEN METHODOLOGY</span>
            <h2 style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 600, margin: "8px 0", letterSpacing: "-0.02em" }}>6 Steps to Circular Sustainability</h2>
            <p style={{ color: "#61776c", fontSize: 14 }}>
              How BWM securely collects, sanitizes, refines, and recycles corporate and domestic waste
            </p>
          </div>

          <div className="process-six-grid" style={{ gap: 20 }}>
            {[
              {
                step: "01",
                title: "Collection",
                desc: "Doorstep pickup and reverse logistics to facility",
                icon: Truck,
                color: "#dcfce7",
                iconColor: "#15803d"
              },
              {
                step: "02",
                title: "Data Erasure",
                desc: "DoD software wipe or physical shredding",
                icon: LockKeyhole,
                color: "#fef3c7",
                iconColor: "#b45309"
              },
              {
                step: "03",
                title: "Sorting",
                desc: "Categorized into metals, plastics, boards & glass",
                icon: Recycle,
                color: "#e0f2fe",
                iconColor: "#0369a1"
              },
              {
                step: "04",
                title: "Processing",
                desc: "Precious metals (copper, gold) smelted & refined",
                icon: Cpu,
                color: "#ede9fe",
                iconColor: "#6d28d9"
              },
              {
                step: "05",
                title: "Safe Disposal",
                desc: "Mercury, cadmium & hazardous materials neutralized",
                icon: ShieldCheck,
                color: "#dcfce7",
                iconColor: "#15803d"
              },
              {
                step: "06",
                title: "Certification",
                desc: "Official Form 6 Green Certificate issued",
                icon: FileCheck,
                color: "#fef3c7",
                iconColor: "#b45309"
              }
            ].map(item => {
              const StepIcon = item.icon;
              return (
              <div
                key={item.step}
                style={{
                  padding: "16px 12px",
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  borderTop: "2px solid #e6dfd3"
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 800, color: "#15803d", letterSpacing: "0.08em", marginBottom: 10 }}>
                  {item.step}
                </span>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    background: item.color,
                    color: item.iconColor,
                    borderRadius: 14,
                    marginBottom: 12,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}
                >
                  <StepIcon size={22} />
                </div>
                <h4 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 800, color: "#14261f" }}>{item.title}</h4>
                <p style={{ margin: 0, fontSize: 12, color: "#54665f", lineHeight: 1.5 }}>{item.desc}</p>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. OFFICIAL CERTIFICATIONS */}
      <section id="certifications" style={{ padding: "64px 0", background: "transparent", position: "relative", zIndex: 1 }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 40px" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>
              <Award size={14} /> ACCREDITATIONS &amp; TRUST
            </span>
            <h2 style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 600, margin: "8px 0", letterSpacing: "-0.02em" }}>Certified to Manage &amp; Recycle</h2>
            <p style={{ color: "#61776c", fontSize: 14 }}>
              Fully licensed by Central &amp; State Pollution Control Boards and accredited by international ISO standards
            </p>
          </div>

          <div className="cert-three-grid" style={{ gap: 28 }}>
            {/* Cert 1 */}
            <div style={{ borderTop: "2px solid #15803d", paddingTop: 20, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <div className="metric-icon-box mint" style={{ width: 42, height: 42 }}>
                    <Award size={22} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 800, color: "#15803d" }}>CPCB Approved</span>
                </div>
                <h3 style={{ margin: "0 0 8px", fontSize: 19, fontWeight: 800, color: "#14261f" }}>E-Waste Rules, 2016</h3>
                <p style={{ fontSize: 14, color: "#546e63", lineHeight: 1.6, margin: "0 0 14px" }}>
                  Official permission granted by Central Pollution Control Board (CPCB) for collection, transport, refurbishing, dismantling, and recycling across 17+ Indian states.
                </p>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#15803d" }}>
                Reg: CPCB/EW/MUM/2016 · Form-6 Compliant
              </div>
            </div>

            {/* Cert 2 */}
            <div style={{ borderTop: "2px solid #0369a1", paddingTop: 20, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <div className="metric-icon-box cyan" style={{ width: 42, height: 42 }}>
                    <ShieldCheck size={22} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 800, color: "#0369a1" }}>Zero Discharge</span>
                </div>
                <h3 style={{ margin: "0 0 8px", fontSize: 19, fontWeight: 800, color: "#14261f" }}>MPCB Consent to Operate</h3>
                <p style={{ fontSize: 14, color: "#546e63", lineHeight: 1.6, margin: "0 0 14px" }}>
                  Maharashtra Pollution Control Board authorized consent to operate our Thane &amp; Sakinaka facilities with zero liquid discharge and air-effluent clearance.
                </p>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#0369a1" }}>
                Order: MPCB/RO-MUM/CONSENT/2026
              </div>
            </div>

            {/* Cert 3 */}
            <div style={{ borderTop: "2px solid #b45309", paddingTop: 20, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <div className="metric-icon-box amber" style={{ width: 42, height: 42 }}>
                    <FileCheck size={22} />
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 800, color: "#b45309" }}>Triple ISO Certified</span>
                </div>
                <h3 style={{ margin: "0 0 8px", fontSize: 19, fontWeight: 800, color: "#14261f" }}>ISO 9001 · 14001 · 27001</h3>
                <p style={{ fontSize: 14, color: "#546e63", lineHeight: 1.6, margin: "0 0 14px" }}>
                  International certifications for Quality Management (9001), Environmental Sustainability (14001), and Information &amp; Data Security (27001).
                </p>
              </div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#b45309" }}>
                Audited Quality, Security &amp; Environment
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7.5. INTERACTIVE FAQ ACCORDION SECTION */}
      <section id="faq" style={{ padding: "64px 0", background: "rgba(255, 255, 255, 0.65)", borderTop: "1px solid #e6dfd3", borderBottom: "1px solid #e6dfd3", position: "relative", zIndex: 1 }}>
        <div className="container">
          <div style={{ textAlign: "center", maxWidth: 650, margin: "0 auto 36px" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>FREQUENTLY ASKED QUESTIONS</span>
            <h2 style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 600, margin: "8px 0", letterSpacing: "-0.02em" }}>Everything You Need to Know</h2>
            <p style={{ color: "#61776c", fontSize: 14 }}>
              Clear answers about doorstep recycling, legal CPCB compliance, and instant UPI cashouts.
            </p>
          </div>

          <div style={{ maxWidth: 800, margin: "0 auto", borderTop: "1px solid #e6dfd3" }}>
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
              <button
                key={idx}
                type="button"
                onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: openFaqIndex === idx ? "#faf8f5" : "transparent",
                  border: "none",
                  borderBottom: "1px solid #e6dfd3",
                  padding: "18px 14px",
                  cursor: "pointer",
                  transition: "background-color 0.15s ease"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#14261f" }}>
                    {faq.q}
                  </h4>
                  <ChevronDown
                    size={20}
                    style={{
                      flexShrink: 0,
                      transform: openFaqIndex === idx ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.2s ease",
                      color: "#15803d"
                    }}
                  />
                </div>
                {openFaqIndex === idx && (
                  <p style={{ margin: "10px 0 0", fontSize: 14, color: "#546e63", lineHeight: 1.6 }}>
                    {faq.a}
                  </p>
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 8. BOTTOM ENTER BWM CALL TO ACTION BANNER */}
      <section style={{ padding: "56px 0", background: "#152922", color: "#ffffff" }}>
        <div className="container">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 24
            }}
          >
            <div>
              <span style={{ display: "inline-block", marginBottom: 10, fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", color: "#4ade80", textTransform: "uppercase" }}>
                R-Cube (R3) · B2C Marketplace
              </span>
              <h2 style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: "clamp(26px, 4vw, 38px)", fontWeight: 600, margin: "0 0 10px", letterSpacing: "-0.02em" }}>
                Ready to give your old items a new purpose?
              </h2>
              <p style={{ color: "#b6d2c7", fontSize: 15, margin: 0, maxWidth: 580, lineHeight: 1.6 }}>
                Snap photos, pick a doorstep slot, or join as a local B2C collection partner on BWM by R-Cube (R3).
              </p>
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link
                href="/dashboard/user"
                className="neo-btn neo-btn-mint"
                style={{ padding: "14px 26px", fontSize: 15, fontWeight: 800 }}
              >
                <Zap size={18} /> Sell / Recycle Now <ArrowRight size={16} />
              </Link>
              <Link
                href="/portal?role=vendor"
                className="neo-btn neo-btn-amber"
                style={{ padding: "14px 22px", fontSize: 15, fontWeight: 800 }}
              >
                <Truck size={18} /> Become a B2C Vendor
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. AUTHENTIC BWM LIGHT CORPORATE FOOTER */}
      <footer id="contact" style={{ background: "#faf8f5", borderTop: "1px solid #e6dfd3", color: "#14261f", padding: "56px 0 32px" }}>
        <div className="container">
          <div className="footer-four-grid" style={{ marginBottom: 48 }}>
            {/* Col 1: Brand & Mission */}
            <div>
              <Brand theme="light" />
              <p style={{ color: "#546e63", fontSize: 13, lineHeight: 1.6, margin: "16px 0 20px" }}>
                R-Cube (R3) operates the BWM circular marketplace on a mission to Reduce, Reuse, and Recycle electronics, metals, paper, and appliances responsibly across India.
              </p>

              {/* Visual badges */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "4px 10px", borderRadius: 20, fontWeight: 800, color: "#166534" }}>
                  <Globe size={12} /> Made in India
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "4px 10px", borderRadius: 20, fontWeight: 800, color: "#166534" }}>
                  <Leaf size={12} /> Zero Landfill
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "4px 10px", borderRadius: 20, fontWeight: 800, color: "#166534" }}>
                  <Recycle size={12} /> R-Cube (R3)
                </span>
              </div>

              <button
                type="button"
                onClick={() => openEnterBWM("select_role")}
                className="neo-btn neo-btn-mint"
                style={{ padding: "10px 20px", fontSize: 13, fontWeight: 800 }}
              >
                <Zap size={14} /> Open Access Gateway
              </button>
            </div>

            {/* Col 2: Corporate Office */}
            <div>
              <div className="footer-section-title" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Building2 size={14} color="#15803d" />
                <span>CORPORATE HEADQUARTERS</span>
              </div>
              <p style={{ fontSize: 13, color: "#546e63", lineHeight: 1.6, margin: "14px 0 16px" }}>
                <strong style={{ color: "#14261f", fontSize: 14, display: "block", marginBottom: 4 }}>R-Cube (R3) Corporate Office:</strong>
                A/601, 6th Floor, Crescent Business Square,<br />
                Khairani Road, Sakinaka, Andheri (East),<br />
                Mumbai, Maharashtra - 400072.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12, fontWeight: 800 }}>
                <a href="tel:+918655113333" style={{ color: "#15803d", textDecoration: "none", display: "flex", alignItems: "center", gap: 6 }}>
                  <Phone size={13} /> <span>Helpline: +91-8655113333 / +91-7710903010</span>
                </a>
                <a href="mailto:info@bwmgroup.in" style={{ color: "#0369a1", textDecoration: "none", display: "flex", alignItems: "center", gap: 6 }}>
                  <Mail size={13} /> <span>Email: info@bwmgroup.in</span>
                </a>
              </div>
            </div>

            {/* Col 3: Recycling Plant */}
            <div>
              <div className="footer-section-title" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Factory size={14} color="#0369a1" />
                <span>RECYCLING &amp; SMELTING PLANT</span>
              </div>
              <p style={{ fontSize: 13, color: "#546e63", lineHeight: 1.6, margin: "14px 0 16px" }}>
                <strong style={{ color: "#14261f", fontSize: 14, display: "block", marginBottom: 4 }}>R-Cube (R3) Authorized Facility:</strong>
                Plot No 13, House Number 475,<br />
                Juna Survey No. 245, New Survey No. 80/2,<br />
                Dahisar Nori, Walivli Taluka,<br />
                Thane, Maharashtra - 421204, India.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 12, fontWeight: 800 }}>
                <span style={{ color: "#b45309", display: "flex", alignItems: "center", gap: 6 }}>
                  <Clock size={13} /> <span>Hours: Mon - Fri 09:30 - 19:00 IST</span>
                </span>
                <span style={{ color: "#15803d", display: "flex", alignItems: "center", gap: 6 }}>
                  <Zap size={13} /> <span>Capacity: 50,000+ MT / Year</span>
                </span>
              </div>
            </div>

            {/* Col 4: Quick Navigation */}
            <div>
              <div className="footer-section-title" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Sparkles size={14} color="#b45309" />
                <span>B2C MARKETPLACE LINKS</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
                <Link href="/dashboard/user" className="footer-light-link">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><User size={13} color="#15803d" /> Customer App (Sell / Pickup)</span>
                  <ArrowRight size={13} color="#15803d" />
                </Link>
                <Link href="/dashboard/vendor/b2c" className="footer-light-link">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><Truck size={13} color="#0369a1" /> B2C Collector Partner App</span>
                  <ArrowRight size={13} color="#15803d" />
                </Link>
                <Link href="/portal" className="footer-light-link">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><LockKeyhole size={13} color="#152922" /> BWM Access Portal</span>
                  <ArrowRight size={13} color="#15803d" />
                </Link>
                <a href="#rates" className="footer-light-link">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><BarChart3 size={13} color="#b45309" /> Indicative Scrap Rates</span>
                  <ArrowRight size={13} color="#15803d" />
                </a>
                <a href="#services" className="footer-light-link">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}><Recycle size={13} color="#15803d" /> Accepted Materials</span>
                  <ArrowRight size={13} color="#15803d" />
                </a>
              </div>
            </div>
          </div>

          <div style={{ borderTop: "1px solid #e6dfd3", paddingTop: 22, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
            <small style={{ color: "#61776c", fontWeight: 600, fontSize: 12 }}>
              © 2026 R-Cube (R3) · BWM Circular Marketplace · All Rights Reserved.
            </small>
            <div style={{ display: "flex", gap: 10, fontSize: 12, fontWeight: 700, flexWrap: "wrap" }}>
              <span style={{ background: "#eef4f1", color: "#166534", padding: "5px 12px", borderRadius: 999 }}>CPCB Certified Platform</span>
              <span style={{ background: "#e0f2fe", color: "#0369a1", padding: "5px 12px", borderRadius: 999 }}>ISO 27001 Secured</span>
            </div>
          </div>
        </div>
      </footer>

      {/* 10. INTERACTIVE ENTER BWM MODAL */}
      {modalOpen && (
        <EnterBWMModal
          key={initialView}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          initialView={initialView}
        />
      )}
    </main>
  );
}

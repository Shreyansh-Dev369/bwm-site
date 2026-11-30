"use client";

import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  Bell,
  Briefcase,
  Building2,
  Calculator,
  CalendarClock,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Eye,
  FileCheck2,
  FileText,
  Filter,
  Flame,
  Gift,
  HandCoins,
  Info,
  Laptop,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  MapPinned,
  Menu,
  MessageCircle,
  Minus,
  Moon,
  Package,
  PackageCheck,
  Phone,
  Plus,
  Power,
  ReceiptText,
  RefreshCw,
  Search,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Smartphone,
  Snowflake,
  Sparkles,
  Store,
  Sun,
  Tag,
  Trees,
  Truck,
  Upload,
  User,
  Wallet,
  WalletCards,
  Wine,
  X,
  Zap
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { SRSAIIntelligenceLayer } from "@/lib/ai-intelligence";
import { VisionAIAnalysis } from "@/lib/types";
import { Brand } from "./bwm-brand";
import { CommandPalette } from "./command-palette";
import { ToastSystem, type ToastMessage } from "./toast-system";
import { NetworkMap } from "./network-map";
import { ProfileAccountCenter } from "./profile-account-center";
import { bwmApiClient, type ApiBookingItem, type ApiBookingRecord, type ApiCategoryRecord, type ApiMaterialRecord, type ApiMaterialVariant, type ApiPayload } from "@/lib/api-client";
import { DynamicQCForm } from "./qc/DynamicQCForm";

interface QuickMaterialView {
  icon: string;
  name: string;
  code: string;
  baseRate: number;
  rate: number;
  unit: string;
  category: string;
  categoryCode: string;
  subcategory: string;
  aliases: string[];
  variants: ApiMaterialVariant[];
  composition?: unknown[];
}

interface VisionDetectedObject {
  label?: string;
  material_code?: string;
  estimated_unit_rate_range?: [number, number];
  unit?: string;
  condition_grade?: string;
}

interface VisionResultState {
  condition_grade?: string;
  confidence_score?: number;
  detected_brand?: string;
  primary_classification?: {
    display_name?: string;
    material_code?: string;
    unit?: string;
    condition_grade?: string;
    eco_co2_savings_kg?: number;
    confidence_score?: number;
  };
  detected_objects?: VisionDetectedObject[];
  quality_report?: {
    passed?: boolean;
    warnings?: string[];
    quality_score?: number;
    resolution_status?: string;
  };
  [key: string]: unknown;
}

interface CertSummary {
  certNo?: string;
  co2?: string | number;
  date?: string;
  weight?: string | number;
}

interface TimelineStep {
  step: string;
  time: string;
  done: boolean;
  active?: boolean;
}

interface PickupModalRecord extends ApiBookingRecord {
  timeline?: TimelineStep[];
  agent_phone?: string;
  agent_rating?: string | number;
  created_at?: string;
  scheduled_date?: string;
  scheduled_slot?: string;
  estimated_total?: number;
  revised_offer_total?: number;
  payout_tx_ref?: string;
  form6_cert_id?: string;
  action_required?: boolean | { type: string; title: string; desc: string };
}

type Kind = "user" | "b2b" | "b2c";

export function DashboardShell({ type }: { type: Kind }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [dashDrawerOpen, setDashDrawerOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [panelTheme, setPanelTheme] = useState<"dark" | "light">("light");
  const [showPalette, setShowPalette] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showQCModal, setShowQCModal] = useState(false);
  const [qcModalBookingId, setQcModalBookingId] = useState("BK-98214");
  const [qcModalCategory, setQcModalCategory] = useState("CAT_EWASTE");

  const addToast = (text: string, type: "success" | "info" | "warning" = "success") => {
    const id = "toast_" + Date.now() + "_" + Math.random().toString(36).substring(2, 5);
    setToasts(prev => [...prev.slice(-3), { id, text, type }]);
  };

  const handleSetNotice = (msg: string) => {
    setNotice(msg);
    if (msg) addToast(msg, "info");
  };

  const currentRole = type;

  useEffect(() => {
    document.documentElement.setAttribute("data-panel-theme", panelTheme);
  }, [panelTheme]);

  const toggleTheme = () => {
    const nextTheme = panelTheme === "dark" ? "light" : "dark";
    setPanelTheme(nextTheme);
    document.documentElement.setAttribute("data-panel-theme", nextTheme);
  };

  return (
    <main className="dash" style={{ minHeight: "100vh" }}>
      <style>{`
        .dash-card-hover {
          transition: transform 0.2s ease, box-shadow 0.2s ease !important;
        }
        .dash-card-hover:hover {
          transform: translateY(-2px) !important;
        }
        .dash-pulse-dot {
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: #4ade80;
          animation: dashGlow 1.6s ease-in-out infinite;
        }
        @keyframes dashGlow {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.4); opacity: 0.4; }
        }
        .dash-top {
          position: sticky !important;
          top: 0 !important;
          z-index: 80 !important;
          padding-top: max(12px, env(safe-area-inset-top, 12px)) !important;
          padding-left: max(16px, env(safe-area-inset-left, 16px)) !important;
          padding-right: max(16px, env(safe-area-inset-right, 16px)) !important;
          background: #ffffff !important;
          backdrop-filter: blur(8px) !important;
        }
        :root[data-panel-theme="dark"] .dash-top {
          background: #102d29 !important;
        }
        @media (min-width: 851px) {
          .sidebar {
            position: sticky !important;
            top: 72px !important;
            height: calc(100vh - 72px) !important;
            overflow-y: auto !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
          }
        }
        .sidebar-bottom {
          margin-top: auto !important;
          padding-bottom: 24px !important;
        }
        .dash-content {
          padding-bottom: max(38px, env(safe-area-inset-bottom, 38px)) !important;
          padding-left: max(16px, env(safe-area-inset-left, 16px)) !important;
          padding-right: max(16px, env(safe-area-inset-right, 16px)) !important;
        }
        @media (max-width: 850px) {
          .mobile-nav-toggle {
            display: flex !important;
          }
          .dash-role {
            display: none !important;
          }
        }
      `}</style>
      {/* Top Header Bar */}
      <header className="dash-top">
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center" }}>

          <Brand />
        </Link>

        {/* Single Workspace Branding */}
        <div style={{ flex: 1 }} />

        <div className="dash-top-actions">
          <button
            type="button"
            onClick={() => setShowPalette(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 14px",
              background: "#ffffff",
              border: "1.5px solid #152922",
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 800,
              color: "#152922",
              cursor: "pointer",
              boxShadow: "2px 2px 0 #152922"
            }}
            title="Search features (Ctrl+K)"
          >
            <Search size={14} color="#16a34a" />
            <span>Search</span>
            <kbd style={{ padding: "1px 5px", background: "#f0f4f1", border: "1px solid #152922", borderRadius: 4, fontSize: 10 }}>Ctrl+K</kbd>
          </button>

          <span className="dash-role">
            {currentRole === "user" ? <Store size={14} /> : currentRole === "b2b" ? <Building2 size={14} /> : <Truck size={14} />}
            {currentRole === "user"
              ? "Personal workspace"
              : currentRole === "b2b"
              ? "B2B partner workspace"
              : "B2C partner workspace"}
          </span>

          <button
            type="button"
            className="theme-toggle"
            aria-label="Switch theme"
            onClick={toggleTheme}
            title="Toggle Light / Dark Mode"
          >
            <span className={panelTheme === "light" ? "selected" : ""}>
              <Sun size={14} />
            </span>
            <span className={panelTheme === "dark" ? "selected" : ""}>
              <Moon size={14} />
            </span>
          </button>

          <button
            type="button"
            className="notification"
            aria-label="Open notifications"
            onClick={() => handleSetNotice("All circular notifications are up to date.")}
            title="Notifications"
          >
            <Bell size={18} />
          </button>

          <div style={{ position: "relative" }}>
            <div
              style={{ display: "flex", alignItems: "center", gap: 4, cursor: "pointer" }}
              onClick={() => setAvatarMenuOpen(!avatarMenuOpen)}
            >
              <div
                className="avatar"
                style={{
                  background: currentRole === "user" ? "#4ade80" : currentRole === "b2b" ? "#38bdf8" : "#f59e0b",
                  color: "#152922",
                  fontWeight: 800
                }}
              >
                {currentRole === "user" ? "AM" : currentRole === "b2b" ? "NR" : "GR"}
              </div>
              <ChevronDown size={14} color="#8a9e94" />
            </div>

            {/* Header Avatar Dropdown Floating Card */}
            {avatarMenuOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 10px)",
                  right: 0,
                  width: 280,
                  background: "#ffffff",
                  border: "2px solid #152922",
                  borderRadius: 16,
                  boxShadow: "4px 4px 0 #152922",
                  zIndex: 100,
                  padding: 16
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12, borderBottom: "1px dashed #d5e0d9", paddingBottom: 12 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      background: currentRole === "user" ? "#4ade80" : currentRole === "b2b" ? "#38bdf8" : "#f59e0b",
                      color: "#152922",
                      display: "grid",
                      placeItems: "center",
                      fontWeight: 900,
                      fontSize: 16,
                      border: "1.5px solid #152922"
                    }}
                  >
                    {currentRole === "user" ? "AM" : currentRole === "b2b" ? "NR" : "GR"}
                  </div>
                  <div>
                    <strong style={{ display: "block", fontSize: 14, color: "#152922" }}>
                      {currentRole === "user" ? "Aarav Mehta" : currentRole === "b2b" ? "Nexus Recyclers" : "Green Route Express"}
                    </strong>
                    <span style={{ fontSize: 11, color: "#61776c", fontWeight: 700 }}>
                      {currentRole === "user" ? "Personal Account" : currentRole === "b2b" ? "B2B Enterprise Partner" : "B2C Field Partner"}
                    </span>
                  </div>
                </div>

                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 800, color: "#166534", marginBottom: 4 }}>
                    <span>Profile Status</span>
                    <span>86% Complete</span>
                  </div>
                  <div style={{ height: 6, background: "#e2e8f0", borderRadius: 6, overflow: "hidden", border: "1px solid #152922" }}>
                    <div style={{ width: "86%", height: "100%", background: "#16a34a" }} />
                  </div>
                </div>

                <div style={{ display: "grid", gap: 4 }}>
                  <button
                    type="button"
                    onClick={() => { setActiveTab("profile"); setAvatarMenuOpen(false); }}
                    style={{ width: "100%", padding: "8px 12px", textAlign: "left", borderRadius: 8, border: "none", background: "#f0f4f1", fontSize: 12, fontWeight: 800, cursor: "pointer", color: "#152922", display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <User size={14} /> Profile &amp; Account Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => { handleSetNotice("Notifications panel checked."); setAvatarMenuOpen(false); }}
                    style={{ width: "100%", padding: "8px 12px", textAlign: "left", borderRadius: 8, border: "none", background: "transparent", fontSize: 12, fontWeight: 700, cursor: "pointer", color: "#152922", display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <Bell size={14} /> Notifications
                  </button>
                  <button
                    type="button"
                    onClick={() => { toggleTheme(); setAvatarMenuOpen(false); }}
                    style={{ width: "100%", padding: "8px 12px", textAlign: "left", borderRadius: 8, border: "none", background: "transparent", fontSize: 12, fontWeight: 700, cursor: "pointer", color: "#152922", display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <Sun size={14} /> Switch Theme
                  </button>
                  <button
                    type="button"
                    onClick={() => { router.push("/"); }}
                    style={{ width: "100%", padding: "8px 12px", textAlign: "left", borderRadius: 8, border: "none", background: "#fee2e2", fontSize: 12, fontWeight: 800, cursor: "pointer", color: "#991b1b", display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}
                  >
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setDashDrawerOpen(!dashDrawerOpen)}
            className="mobile-nav-toggle"
            style={{
              padding: 8,
              background: "#f0fdf4",
              border: "1.5px solid #152922",
              borderRadius: 10,
              color: "#152922",
              boxShadow: "2px 2px 0 #152922",
              cursor: "pointer"
            }}
            aria-label="Toggle Navigation Drawer"
          >
            {dashDrawerOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* MOBILE DASHBOARD SIDEBAR DRAWER OVERLAY */}
      {dashDrawerOpen && (
        <>
          <div className="bwm-drawer-backdrop" onClick={() => setDashDrawerOpen(false)} />
          <div className="bwm-mobile-drawer">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <Brand />
              <button onClick={() => setDashDrawerOpen(false)} style={{ background: "none", border: "none", padding: 6 }}>
                <X size={20} />
              </button>
            </div>

            <div className="sidebar-label" style={{ marginBottom: 12 }}>Workspace</div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {currentRole === "user" && (
                <>
                  <button type="button" className={`side-item ${activeTab === "overview" ? "active" : ""}`} onClick={() => { setActiveTab("overview"); setDashDrawerOpen(false); }}>
                    <LayoutDashboard size={17} /> Overview
                  </button>
                  <button type="button" className={`side-item ${activeTab === "schedule_pickup" ? "active" : ""}`} onClick={() => { setActiveTab("schedule_pickup"); setDashDrawerOpen(false); }}>
                    <CalendarClock size={17} /> Schedule pickup
                  </button>
                  <button type="button" className={`side-item ${activeTab === "my_pickups" ? "active" : ""}`} onClick={() => { setActiveTab("my_pickups"); setDashDrawerOpen(false); }}>
                    <Truck size={17} /> My pickups
                  </button>
                  <button type="button" className={`side-item ${activeTab === "wallet" ? "active" : ""}`} onClick={() => { setActiveTab("wallet"); setDashDrawerOpen(false); }}>
                    <WalletCards size={17} /> Wallet &amp; payout
                  </button>
                  <button type="button" className={`side-item ${activeTab === "profile" ? "active" : ""}`} onClick={() => { setActiveTab("profile"); setDashDrawerOpen(false); }}>
                    <User size={17} /> Profile &amp; KYC
                  </button>
                </>
              )}

              {currentRole === "b2b" && (
                <>
                  <button type="button" className={`side-item ${activeTab === "overview" ? "active" : ""}`} onClick={() => { setActiveTab("overview"); setDashDrawerOpen(false); }}>
                    <LayoutDashboard size={17} /> Overview
                  </button>
                  <button type="button" className={`side-item ${activeTab === "leads" ? "active" : ""}`} onClick={() => { setActiveTab("leads"); setDashDrawerOpen(false); }}>
                    <Briefcase size={17} /> Enterprise leads
                  </button>
                  <button type="button" className={`side-item ${activeTab === "form6" ? "active" : ""}`} onClick={() => { setActiveTab("form6"); setDashDrawerOpen(false); }}>
                    <FileCheck2 size={17} /> Form-6 filings
                  </button>
                  <button type="button" className={`side-item ${activeTab === "cpcb" ? "active" : ""}`} onClick={() => { setActiveTab("cpcb"); setDashDrawerOpen(false); }}>
                    <ShieldCheck size={17} /> CPCB audit
                  </button>
                  <button type="button" className={`side-item ${activeTab === "profile" ? "active" : ""}`} onClick={() => { setActiveTab("profile"); setDashDrawerOpen(false); }}>
                    <User size={17} /> Company profile
                  </button>
                </>
              )}

              {currentRole === "b2c" && (
                <>
                  <button type="button" className={`side-item ${activeTab === "overview" ? "active" : ""}`} onClick={() => { setActiveTab("overview"); setDashDrawerOpen(false); }}>
                    <LayoutDashboard size={17} /> Overview
                  </button>
                  <button type="button" className={`side-item ${activeTab === "today_queue" ? "active" : ""}`} onClick={() => { setActiveTab("today_queue"); setDashDrawerOpen(false); }}>
                    <Truck size={17} /> Today&apos;s field queue
                  </button>
                  <button type="button" className={`side-item ${activeTab === "scale_qc" ? "active" : ""}`} onClick={() => { setActiveTab("scale_qc"); setDashDrawerOpen(false); }}>
                    <RefreshCw size={17} /> Digital scale QC
                  </button>
                  <button type="button" className={`side-item ${activeTab === "daily_cashout" ? "active" : ""}`} onClick={() => { setActiveTab("daily_cashout"); setDashDrawerOpen(false); }}>
                    <WalletCards size={17} /> Daily cashout
                  </button>
                  <button type="button" className={`side-item ${activeTab === "profile" ? "active" : ""}`} onClick={() => { setActiveTab("profile"); setDashDrawerOpen(false); }}>
                    <User size={17} /> Driver profile
                  </button>
                </>
              )}
            </div>

            <div style={{ marginTop: "auto", paddingTop: 20 }}>
              <button type="button" className="logout-button" style={{ width: "100%", justifyContent: "center" }} onClick={() => { setDashDrawerOpen(false); router.push("/"); }}>
                <LogOut size={14} /> Log out
              </button>
            </div>
          </div>
        </>
      )}

      {/* Main Responsive Grid Layout with Left Sidebar and Main Content */}
      <div className="dash-layout">
        {/* Left Side Section (Sidebar) */}
        <aside className="sidebar">
          <div className="sidebar-label">Workspace</div>

          {currentRole === "user" && (
            <>
              <button
                type="button"
                className={`side-item ${activeTab === "overview" ? "active" : ""}`}
                onClick={() => setActiveTab("overview")}
              >
                <LayoutDashboard size={17} /> Overview
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "schedule_pickup" ? "active" : ""}`}
                onClick={() => setActiveTab("schedule_pickup")}
              >
                <CalendarClock size={17} /> Schedule pickup
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "my_pickups" ? "active" : ""}`}
                onClick={() => setActiveTab("my_pickups")}
              >
                <Truck size={17} /> My pickups
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "sell_material" ? "active" : ""}`}
                onClick={() => setActiveTab("sell_material")}
              >
                <Sparkles size={17} /> Sell material
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "my_listings" ? "active" : ""}`}
                onClick={() => setActiveTab("my_listings")}
              >
                <Package size={17} /> My listings
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "my_materials" ? "active" : ""}`}
                onClick={() => setActiveTab("my_materials")}
              >
                <Layers size={17} /> Material master
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "transactions" ? "active" : ""}`}
                onClick={() => setActiveTab("transactions")}
              >
                <ReceiptText size={17} /> Transactions
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "offers" ? "active" : ""}`}
                onClick={() => setActiveTab("offers")}
              >
                <HandCoins size={17} /> Offers &amp; negotiations
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "wallet" ? "active" : ""}`}
                onClick={() => setActiveTab("wallet")}
              >
                <WalletCards size={17} /> Wallet &amp; payout
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "receipts" ? "active" : ""}`}
                onClick={() => setActiveTab("receipts")}
              >
                <ReceiptText size={17} /> Receipts (Form-6)
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "addresses" ? "active" : ""}`}
                onClick={() => setActiveTab("addresses")}
              >
                <MapPinned size={17} /> Saved addresses
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "messages" ? "active" : ""}`}
                onClick={() => setActiveTab("messages")}
              >
                <MessageCircle size={17} /> Concierge chat
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "profile" ? "active" : ""}`}
                onClick={() => setActiveTab("profile")}
              >
                <User size={17} /> Profile &amp; KYC
              </button>
            </>
          )}

          {currentRole === "b2b" && (
            <>
              <button
                type="button"
                className={`side-item ${activeTab === "overview" ? "active" : ""}`}
                onClick={() => setActiveTab("overview")}
              >
                <LayoutDashboard size={17} /> Overview
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "leads" ? "active" : ""}`}
                onClick={() => setActiveTab("leads")}
              >
                <Briefcase size={17} /> Jobs &amp; leads
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "qc" ? "active" : ""}`}
                onClick={() => setActiveTab("qc")}
              >
                <ShieldCheck size={17} /> Quality Control (QC)
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "corporate_lots" ? "active" : ""}`}
                onClick={() => setActiveTab("corporate_lots")}
              >
                <Building2 size={17} /> Corporate lots
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "fleet" ? "active" : ""}`}
                onClick={() => setActiveTab("fleet")}
              >
                <Truck size={17} /> Fleet dispatch
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "settlements" ? "active" : ""}`}
                onClick={() => setActiveTab("settlements")}
              >
                <HandCoins size={17} /> Settlements &amp; escrow
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "form6" ? "active" : ""}`}
                onClick={() => setActiveTab("form6")}
              >
                <FileCheck2 size={17} /> Form-6 filings
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "cpcb" ? "active" : ""}`}
                onClick={() => setActiveTab("cpcb")}
              >
                <ShieldCheck size={17} /> CPCB certification
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "messages" ? "active" : ""}`}
                onClick={() => setActiveTab("messages")}
              >
                <MessageCircle size={17} /> Partner support
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "profile" ? "active" : ""}`}
                onClick={() => setActiveTab("profile")}
              >
                <User size={17} /> Company profile
              </button>
            </>
          )}

          {currentRole === "b2c" && (
            <>
              <button
                type="button"
                className={`side-item ${activeTab === "overview" ? "active" : ""}`}
                onClick={() => setActiveTab("overview")}
              >
                <LayoutDashboard size={17} /> Overview
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "today_queue" ? "active" : ""}`}
                onClick={() => setActiveTab("today_queue")}
              >
                <Truck size={17} /> Today&apos;s field queue
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "qc" ? "active" : ""}`}
                onClick={() => setActiveTab("qc")}
              >
                <ShieldCheck size={17} /> Quality Control (QC)
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "route_gps" ? "active" : ""}`}
                onClick={() => setActiveTab("route_gps")}
              >
                <MapPinned size={17} /> Route map &amp; GPS
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "scale_qc" ? "active" : ""}`}
                onClick={() => setActiveTab("scale_qc")}
              >
                <RefreshCw size={17} /> Digital scale QC
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "daily_cashout" ? "active" : ""}`}
                onClick={() => setActiveTab("daily_cashout")}
              >
                <WalletCards size={17} /> Daily cashout
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "customer_payouts" ? "active" : ""}`}
                onClick={() => setActiveTab("customer_payouts")}
              >
                <HandCoins size={17} /> Customer payouts
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "vehicle_battery" ? "active" : ""}`}
                onClick={() => setActiveTab("vehicle_battery")}
              >
                <Power size={17} /> Vehicle &amp; battery
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "messages" ? "active" : ""}`}
                onClick={() => setActiveTab("messages")}
              >
                <MessageCircle size={17} /> Partner helpdesk
              </button>
              <button
                type="button"
                className={`side-item ${activeTab === "profile" ? "active" : ""}`}
                onClick={() => setActiveTab("profile")}
              >
                <User size={17} /> Driver profile
              </button>
            </>
          )}

          {/* Sidebar Bottom Card */}
          <div className="sidebar-bottom">
            <strong>Need a hand?</strong>
            <p>All demo actions stay on this device. Nothing is sent to external servers.</p>
            <button
              type="button"
              className="outline-pill"
              onClick={() => {
                setNotice("Contact BWM support desk: +91 98450 11234 or email support@bwmgroup.in");
              }}
            >
              Contact support
            </button>
            <button
              type="button"
              className="logout-button"
              onClick={() => router.push("/")}
            >
              <LogOut size={14} /> Log out
            </button>
          </div>
        </aside>

        {/* Main Content Area with Custom Scrollbar */}
        <section className="dash-content">
          {/* Notice Toast */}
          {notice && (
            <div
              className="neo-card"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 18px",
                background: "#dcfce7",
                marginBottom: 22,
                border: "1.5px solid #152922"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, fontSize: 13 }}>
                <FileCheck2 size={16} color="#15803d" />
                <span>{notice}</span>
              </div>
              <button
                type="button"
                onClick={() => setNotice("")}
                style={{ border: "none", background: "transparent", cursor: "pointer" }}
              >
                <X size={15} />
              </button>
            </div>
          )}

          {/* Dynamic Role Views */}
          {currentRole === "user" && <UserDashboardView setNotice={handleSetNotice} setActiveTab={setActiveTab} activeTab={activeTab} />}
          {currentRole === "b2b" && <VendorB2BDashboardView setNotice={handleSetNotice} setActiveTab={setActiveTab} activeTab={activeTab} />}
          {currentRole === "b2c" && <VendorB2CDashboardView setNotice={handleSetNotice} setActiveTab={setActiveTab} activeTab={activeTab} type={currentRole} />}
        </section>
      </div>

      <CommandPalette isOpen={showPalette} onClose={() => setShowPalette(false)} />
      <ToastSystem toasts={toasts} onDismiss={id => setToasts(prev => prev.filter(t => t.id !== id))} />

      {/* DYNAMIC MANUAL QC INSPECTION MODAL */}
      {showQCModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(6px)", display: "grid", placeItems: "center", zIndex: 200, padding: 20 }}>
          <div style={{ width: "100%", maxWidth: 860, maxHeight: "90vh", overflowY: "auto" }}>
            <DynamicQCForm
              bookingId={qcModalBookingId}
              categoryCode={qcModalCategory}
              onSubmitted={(res) => {
                handleSetNotice(`Physical QC submitted! Valuation: ₹${res.final_value} (Quality Score: ${res.qc_quality_score}%)`);
                setShowQCModal(false);
              }}
              onCancel={() => setShowQCModal(false)}
            />
          </div>
        </div>
      )}

      {/* MOBILE FLOATING ACTION BUTTON (Schedule Pickup FAB) */}
      <button
        type="button"
        className="bwm-mobile-fab"
        onClick={() => {
          setActiveTab("schedule_pickup");
          handleSetNotice("Quick schedule pickup initiated.");
        }}
      >
        <Zap size={16} color="#4ade80" /> Schedule Pickup
      </button>
    </main>
  );
}

// =========================================================================
// 1. USER DASHBOARD - FULL FEATURES + WAVE CURVE SVG + 8-MONTH BARS
// =========================================================================
function UserDashboardView({
  setNotice,
  setActiveTab,
  activeTab
}: {
  setNotice: (msg: string) => void;
  setActiveTab: (tab: string) => void;
  activeTab: string;
}) {
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showLiveTracking, setShowLiveTracking] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showVisionModal, setShowVisionModal] = useState(false);
  const [analyzingPhoto, setAnalyzingPhoto] = useState(false);
  const [visionResult, setVisionResult] = useState<VisionAIAnalysis | VisionResultState | null>(null);
  const [selectedImageBase64, setSelectedImageBase64] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string | null>(null);

  const [walletBalance, setWalletBalance] = useState(4850);
  const [upiId, setUpiId] = useState("aarav@okhdfcbank");
  const [withdrawAmount, setWithdrawAmount] = useState("1840");
  const [withdrawing, setWithdrawing] = useState(false);
  const [timeframe, setTimeframe] = useState("7d");
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(7);
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);
  const [activeMetricFilter, setActiveMetricFilter] = useState<string>("all");

  const monthlyMetrics = [
    { month: "Jan", short: "J", height: 50, kg: 18, payout: 1260, date: "14 Jan 2026", items: "82 items · 16 collected", breakdown: ["💻 8 kg Laptops", "🔌 6 kg Copper", "📦 4 kg Cartons"] },
    { month: "Feb", short: "F", height: 65, kg: 24, payout: 1680, date: "18 Feb 2026", items: "104 items · 20 collected", breakdown: ["📱 10 kg Mobiles", "📟 8 kg PCBs", "🔌 6 kg Copper"] },
    { month: "Mar", short: "M", height: 80, kg: 32, payout: 2240, date: "22 Mar 2026", items: "140 items · 28 collected", breakdown: ["💻 14 kg Laptops", "🔌 12 kg Copper", "🔋 6 kg Batteries"] },
    { month: "Apr", short: "A", height: 55, kg: 20, payout: 1400, date: "12 Apr 2026", items: "90 items · 18 collected", breakdown: ["🧺 10 kg Appliances", "📦 6 kg Paper", "🧱 4 kg Aluminium"] },
    { month: "May", short: "M", height: 95, kg: 44, payout: 3080, date: "19 May 2026", items: "180 items · 36 collected", breakdown: ["💻 20 kg IT Hardware", "🔌 14 kg Copper", "🔋 10 kg Batteries"] },
    { month: "Jun", short: "J", height: 110, kg: 52, payout: 3640, date: "25 Jun 2026", items: "210 items · 42 collected", breakdown: ["📟 24 kg Server PCBs", "🔌 18 kg Copper", "🧊 10 kg Chillers"] },
    { month: "Jul", short: "J", height: 90, kg: 38, payout: 2660, date: "15 Jul 2026", items: "165 items · 30 collected", breakdown: ["💻 16 kg Laptops", "📱 12 kg Phones", "🔌 10 kg Wires"] },
    { month: "Aug", short: "A", height: 125, kg: 68, payout: 4435.7, date: "14 Aug 2026", items: "222 items · 44 collected", breakdown: ["💻 28 kg IT Gear", "🔌 24 kg Copper", "🔋 16 kg Lead Acid"] }
  ];

  const timeframeData: Record<string, { totalKg: number; totalPayout: number; pickups: number; wavePath: string }> = {
    "1d": { totalKg: 18, totalPayout: 1260, pickups: 1, wavePath: "M 10 120 Q 120 70, 240 110 T 360 40 T 490 60" },
    "7d": { totalKg: 68, totalPayout: 4435.7, pickups: 2, wavePath: "M 10 130 Q 80 40, 160 90 T 310 50 T 430 80 T 490 35" },
    "30d": { totalKg: 246, totalPayout: 14280, pickups: 8, wavePath: "M 10 110 Q 90 30, 180 85 T 320 40 T 440 70 T 490 25" },
    "16m": { totalKg: 1140, totalPayout: 68450, pickups: 48, wavePath: "M 10 140 Q 100 50, 200 100 T 330 30 T 450 60 T 490 20" },
    "Max": { totalKg: 2850, totalPayout: 142800, pickups: 112, wavePath: "M 10 125 Q 110 35, 210 95 T 340 35 T 460 65 T 490 15" }
  };

  const currentTfData = timeframeData[timeframe] || timeframeData["30d"];
  const selectedMonthData = monthlyMetrics[selectedMonthIdx] || monthlyMetrics[7];

  // B2C Customer Cart & Commerce Checkout State
  const [pickupCart, setPickupCart] = useState<Array<{ id: string; name: string; icon: string; qty: number; unit: string; rate: number; condition: string }>>([
    { id: "CRT-1", name: "Dell / HP Laptop", icon: "💻", qty: 2, unit: "unit", rate: 350, condition: "Good" },
    { id: "CRT-2", name: "Bare Copper Wire", icon: "🔌", qty: 4.2, unit: "kg", rate: 420, condition: "Used" }
  ]);
  const [itemSearchQuery, setItemSearchQuery] = useState("");
  const [selectedConditionFilter, setSelectedConditionFilter] = useState("Good");
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Dynamic Material Master Taxonomy State
  const [materialCategories, setMaterialCategories] = useState<ApiCategoryRecord[]>([]);
  const [allMaterialsList, setAllMaterialsList] = useState<ApiMaterialRecord[]>([]);
  const [selectedCategoryCode, setSelectedCategoryCode] = useState<string | null>(null);
  const [selectedSubcategoryCode, setSelectedSubcategoryCode] = useState<string | null>(null);
  const [backendSearchResults, setBackendSearchResults] = useState<ApiMaterialRecord[]>([]);
  const [isSearchingMaterials, setIsSearchingMaterials] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [selectedMaterialQuickView, setSelectedMaterialQuickView] = useState<QuickMaterialView | null>(null);
  const [sortByRate, setSortByRate] = useState<"default" | "high_low" | "low_high">("default");
  const [calcSelItem, setCalcSelItem] = useState("Laptops & IT Computers");
  const [calcQtyInput, setCalcQtyInput] = useState(5);

  // My Pickups Management State
  const [selectedPickupFilter, setSelectedPickupFilter] = useState<"ALL" | "ACTIVE" | "ACTION_REQUIRED" | "COMPLETED" | "CANCELLED">("ALL");
  const [selectedPickupDetailModal, setSelectedPickupDetailModal] = useState<PickupModalRecord | null>(null);
  const [pickupSearchQuery, setPickupSearchQuery] = useState("");

  // Interactive Modals & State for Address, Wallet, Chat, Certificates, and B2B Bidding
  const [userAddresses, setUserAddresses] = useState<Array<{
    id: string;
    tag: string;
    contactName: string;
    contactPhone: string;
    flatNo: string;
    streetArea: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
    instructions?: string;
    address: string;
    isDefault: boolean;
  }>>([
    {
      id: "ADDR-1",
      tag: "Primary Residence",
      contactName: "Aarav Mehta",
      contactPhone: "+91 98201 98210",
      flatNo: "Flat 402, Green Meadows",
      streetArea: "Crescent Road, Andheri East",
      landmark: "Near Seven Hills Hospital",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400072",
      instructions: "Cargo elevator on West Wing. Call 10 mins prior to arrival.",
      address: "Flat 402, Green Meadows, Crescent Rd, Near Seven Hills Hospital, Andheri East, Mumbai, Maharashtra - 400072",
      isDefault: true
    },
    {
      id: "ADDR-2",
      tag: "Work Office",
      contactName: "Aarav Mehta (Admin)",
      contactPhone: "+91 98200 55432",
      flatNo: "Unit 1204, 12th Floor, Pinnacle Tech Park",
      streetArea: "BKC Complex, Bandra East",
      landmark: "Opp. Diamond Bourse Gate 3",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400051",
      instructions: "Report to Loading Dock #2. Visitor badge required at security.",
      address: "Unit 1204, 12th Floor, Pinnacle Tech Park, BKC Complex, Opp. Diamond Bourse Gate 3, Bandra East, Mumbai, Maharashtra - 400051",
      isDefault: false
    },
    {
      id: "ADDR-3",
      tag: "Warehouse & Hub",
      contactName: "Vikram Singh (Logistics Mgr)",
      contactPhone: "+91 97690 11223",
      flatNo: "Plot 45, Shed B",
      streetArea: "MIDC Industrial Area, Marol, Andheri East",
      landmark: "Next to Siemens Industrial Gate",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400093",
      instructions: "Heavy weight ramp & 3T forklift available on site.",
      address: "Plot 45, Shed B, MIDC Industrial Area, Marol, Next to Siemens Industrial Gate, Andheri East, Mumbai, Maharashtra - 400093",
      isDefault: false
    }
  ]);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddrIndex, setEditingAddrIndex] = useState<number | null>(null);
  const [addrForm, setAddrForm] = useState({
    tag: "Primary Residence",
    contactName: "Aarav Mehta",
    contactPhone: "+91 98201 98210",
    flatNo: "Flat 402, Green Meadows",
    streetArea: "Crescent Road, Andheri East",
    landmark: "Near Seven Hills Hospital",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400072",
    instructions: "Cargo elevator on West Wing.",
    address: "Flat 402, Green Meadows, Crescent Rd, Andheri East, Mumbai - 400072",
    isDefault: false
  });

  // Controlled Checkout & Modal Form State
  const [checkoutAddress, setCheckoutAddress] = useState("Flat 402, Green Meadows, Crescent Rd, Andheri East, Mumbai - 400072");
  const [checkoutContactName, setCheckoutContactName] = useState("Aarav Mehta");
  const [checkoutContactPhone, setCheckoutContactPhone] = useState("+91 98201 98210");
  const [checkoutInstructions, setCheckoutInstructions] = useState("Cargo elevator on West Wing. Call 10 mins prior to arrival.");
  const [checkoutDate, setCheckoutDate] = useState("2026-09-11");
  const [scheduleWeight, setScheduleWeight] = useState("15");
  const [scheduleAddress, setScheduleAddress] = useState("42 Palm Meadows, Whitefield, Bengaluru");
  const [bankDetailsInput, setBankDetailsInput] = useState("HDFC Bank · A/C ****8921 · HDFC0000240");

  const [payoutMethod, setPayoutMethod] = useState<"upi" | "bank">("upi");
  const [withdrawInput, setWithdrawInput] = useState("1840");
  const [isSubmittingPayout, setIsSubmittingPayout] = useState(false);
  const [txLedger, setTxLedger] = useState([
    { title: "Doorstep Pickup Payout (BM-98210)", date: "04 Sep 2026", amount: "+ ₹ 4,746.00", type: "credit" },
    { title: "Instant UPI Withdrawal to aarav@okhdfcbank", date: "28 Aug 2026", amount: "- ₹ 2,890.00", type: "debit" },
    { title: "Doorstep Pickup Payout (BM-98195)", date: "28 Aug 2026", amount: "+ ₹ 2,890.00", type: "credit" }
  ]);

  const [conciergeMessages, setConciergeMessages] = useState<Array<{ id: string; sender: "officer" | "user"; name: string; time: string; text: string }>>([
    { id: "msg-1", sender: "officer", name: "BWM Support Officer", time: "10:48 AM", text: "Hello Aarav, your pickup agent Vikram Singh is currently 2.4 km away and will reach by 11:30 AM. OTP: 4819." }
  ]);
  const [chatInputText, setChatInputText] = useState("");
  const [isSendingChat, setIsSendingChat] = useState(false);

  const [showCertModal, setShowCertModal] = useState(false);
  const [selectedCert, setSelectedCert] = useState<CertSummary | null>(null);

  const [showBidModal, setShowBidModal] = useState(false);
  const [selectedLotForBid, setSelectedLotForBid] = useState<ApiPayload | null>(null);
  const [bidAmountInput, setBidAmountInput] = useState("48500");
  const [bidNotesInput, setBidNotesInput] = useState("Immediate dispatch ready with 14T E-Truck");

  const handleWithdrawSubmit = () => {
    const amt = parseFloat(withdrawInput) || 0;
    if (amt <= 0) {
      setNotice("Please enter a valid withdrawal amount.");
      return;
    }
    if (amt > walletBalance) {
      setNotice(`Amount exceeds available wallet balance of ₹ ${walletBalance.toLocaleString("en-IN")}.`);
      return;
    }
    setIsSubmittingPayout(true);
    setTimeout(() => {
      setWalletBalance(prev => prev - amt);
      const newTx = {
        title: payoutMethod === "upi" ? `Instant UPI Withdrawal to ${upiId}` : `NEFT Bank Transfer to Verified Account`,
        date: "Today, " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        amount: `- ₹ ${amt.toLocaleString("en-IN")}.00`,
        type: "debit"
      };
      setTxLedger(prev => [newTx, ...prev]);
      setIsSubmittingPayout(false);
      setShowWalletModal(false);
      setNotice(`Successfully processed instant payout of ₹ ${amt.toLocaleString("en-IN")} via ${payoutMethod.toUpperCase()}! UTR: UTR${Date.now().toString().slice(-8)}.`);
    }, 900);
  };

  const handleSaveAddress = () => {
    const parts = [
      addrForm.flatNo,
      addrForm.streetArea,
      addrForm.landmark ? `Landmark: ${addrForm.landmark}` : "",
      addrForm.city,
      addrForm.state ? `${addrForm.state} - ${addrForm.pincode}` : addrForm.pincode
    ].filter(Boolean);

    const compiledAddress = parts.length > 0 ? parts.join(", ") : (addrForm.address || "Flat 402, Green Meadows, Andheri East, Mumbai - 400072");

    if (!compiledAddress.trim()) {
      setNotice("Please fill in address details.");
      return;
    }

    const newAddressObj = {
      tag: addrForm.tag || "Primary Residence",
      contactName: addrForm.contactName || "Aarav Mehta",
      contactPhone: addrForm.contactPhone || "+91 98201 98210",
      flatNo: addrForm.flatNo || "",
      streetArea: addrForm.streetArea || "",
      landmark: addrForm.landmark || "",
      city: addrForm.city || "Mumbai",
      state: addrForm.state || "Maharashtra",
      pincode: addrForm.pincode || "400072",
      instructions: addrForm.instructions || "",
      address: compiledAddress,
      isDefault: addrForm.isDefault
    };

    if (editingAddrIndex !== null) {
      const updated = [...userAddresses];
      updated[editingAddrIndex] = {
        ...updated[editingAddrIndex],
        ...newAddressObj
      };
      if (addrForm.isDefault) {
        updated.forEach((a, idx) => { if (idx !== editingAddrIndex) a.isDefault = false; });
      }
      setUserAddresses(updated);
      setNotice(`Updated address "${newAddressObj.tag}" successfully!`);
    } else {
      const newAddr = {
        id: `ADDR-${userAddresses.length + 1}`,
        ...newAddressObj,
        isDefault: addrForm.isDefault || userAddresses.length === 0
      };
      let updated = [...userAddresses];
      if (newAddr.isDefault) {
        updated = updated.map(a => ({ ...a, isDefault: false }));
      }
      updated.push(newAddr);
      setUserAddresses(updated);
      setNotice(`Saved new pickup address "${newAddr.tag}"!`);
    }
    setShowAddressModal(false);
  };

  const handleDeleteAddress = (index: number) => {
    const target = userAddresses[index];
    setUserAddresses(userAddresses.filter((_, idx) => idx !== index));
    setNotice(`Deleted address "${target.tag}".`);
  };

  const handleSetDefaultAddress = (index: number) => {
    setUserAddresses(userAddresses.map((a, idx) => ({ ...a, isDefault: idx === index })));
    setNotice(`Set "${userAddresses[index].tag}" as default pickup location.`);
  };

  const handleSendConciergeChat = (customText?: string) => {
    const textToSend = customText || chatInputText;
    if (!textToSend.trim()) return;

    const currentTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setConciergeMessages(prev => [
      ...prev,
      {
        id: "msg-" + (prev.length + 1),
        sender: "user" as const,
        name: "Aarav Mehta",
        time: currentTime,
        text: textToSend.trim()
      }
    ]);
    if (!customText) setChatInputText("");
    setIsSendingChat(true);

    setTimeout(() => {
      let botResponse = "Thank you for reaching out! Our 24/7 Concierge Officer has logged your request and will assist you right away.";
      const lower = textToSend.toLowerCase();
      if (lower.includes("agent") || lower.includes("location") || lower.includes("where") || lower.includes("distance")) {
        botResponse = "Agent Vikram Singh is en route (Speed: 24 km/h, Distance: 2.4 km away). Expected arrival: 11:30 AM. Doorstep Bluetooth Scale ID: #SCALE-BLE-8991. Current OTP: 4819.";
      } else if (lower.includes("payout") || lower.includes("upi") || lower.includes("withdraw") || lower.includes("money")) {
        botResponse = "Instant 60-second UPI payouts are automatically triggered upon doorstep Bluetooth scale QC verification. Your linked UPI ID (aarav@okhdfcbank) is verified.";
      } else if (lower.includes("scale") || lower.includes("weight") || lower.includes("calibration")) {
        botResponse = "All BWM pickup drivers carry CPCB-certified Bluetooth zero-tare digital scales with instant cryptographic ledger syncing.";
      } else if (lower.includes("certificate") || lower.includes("form-6") || lower.includes("form 6") || lower.includes("pdf")) {
        botResponse = "Form-6 CPCB Recycling Manifests and carbon offset certificates are generated instantly in your Receipts Vault tab upon pickup completion.";
      }

      setConciergeMessages(prev => [
        ...prev,
        {
          id: "msg-bot-" + (prev.length + 1),
          sender: "officer",
          name: "BWM Support Officer",
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          text: botResponse
        }
      ]);
      setIsSendingChat(false);
    }, 600);
  };

  // Fetch all backend categories and all canonical materials when opening sell_material tab
  useEffect(() => {
    if (activeTab === "sell_material") {
      if (materialCategories.length === 0) {
        Promise.resolve().then(() => setLoadingCategories(true));
        bwmApiClient.getMaterialCategories()
          .then(res => {
            if (res?.success && Array.isArray(res.categories)) {
              setMaterialCategories(res.categories);
            }
          })
          .catch(err => console.warn("[BWM Materials UI] Error fetching categories:", err))
          .finally(() => setLoadingCategories(false));
      }

      if (allMaterialsList.length === 0) {
        bwmApiClient.getAllMaterials()
          .then(res => {
            if (res?.success && Array.isArray(res.materials)) {
              setAllMaterialsList(res.materials);
            }
          })
          .catch(err => console.warn("[BWM Materials UI] Error fetching all materials:", err));
      }
    }
  }, [activeTab, materialCategories.length, allMaterialsList.length]);

  // Live backend material search when user types in search bar
  useEffect(() => {
    if (!itemSearchQuery.trim() || itemSearchQuery.length < 2) {
      const clearTimer = setTimeout(() => {
        setBackendSearchResults([]);
        setIsSearchingMaterials(false);
      }, 0);
      return () => clearTimeout(clearTimer);
    }

    const timer = setTimeout(() => {
      setIsSearchingMaterials(true);
      bwmApiClient.searchMaterials(itemSearchQuery.trim(), 100)
        .then(res => {
          if (res?.success && Array.isArray(res.results)) {
            setBackendSearchResults(res.results);
          }
        })
        .catch(err => console.warn("[BWM Materials UI] Search failed:", err))
        .finally(() => setIsSearchingMaterials(false));
    }, 250);

    return () => clearTimeout(timer);
  }, [itemSearchQuery]);

  const cartTotalValue = pickupCart.reduce((sum, item) => sum + (item.qty * item.rate), 0);

  const addToCart = (name: string, icon: string, rate: number, unit: string) => {
    const existing = pickupCart.find(i => i.name === name);
    if (existing) {
      setPickupCart(pickupCart.map(i => i.name === name ? { ...i, qty: i.qty + 1 } : i));
    } else {
      const newId = `CRT-${pickupCart.length + 1}-${name.slice(0, 3).toUpperCase()}`;
      setPickupCart([...pickupCart, { id: newId, name, icon, qty: 1, unit, rate, condition: selectedConditionFilter }]);
    }
    setNotice(`Added "${name}" to your Pickup Cart! Total items: ${pickupCart.length + 1}`);
  };

  const removeFromCart = (id: string) => {
    setPickupCart(pickupCart.filter(i => i.id !== id));
  };


  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const result = evt.target?.result as string;
      if (result) {
        setSelectedImageBase64(result);
        handleExecuteVisionScan(result, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExecuteVisionScan = async (imageInput: string, fileName?: string) => {
    setAnalyzingPhoto(true);
    try {
      const res = await bwmApiClient.analyzePhotosWithVisionAI([imageInput], itemSearchQuery);
      if (res?.success && res.vision_ai_analysis) {
        setVisionResult(res.vision_ai_analysis);
        setNotice(`Vision AI Classification Completed (Provider: ${res.vision_ai_analysis.provider}, Model: ${res.vision_ai_analysis.model_version})!`);
      }
    } catch (err: unknown) {
      console.warn("Vision AI Scan API error:", err);
      const fallbackRes = SRSAIIntelligenceLayer.analyzeEWastePhoto("Laptop", fileName || "sample_dell.jpg");
      setVisionResult(fallbackRes);
      setNotice("Vision AI VLM Scan Completed!");
    } finally {
      setAnalyzingPhoto(false);
    }
  };

  const handleSimulateVisionScan = async () => {
    handleExecuteVisionScan("sample_dell_laptop.jpg", "sample_dell_laptop.jpg");
  };

  const handleAddVisionResultToCart = () => {
    if (!visionResult) return;
    const vr = visionResult as VisionResultState;
    const primary = vr.primary_classification || {};
    const obj = vr.detected_objects?.[0] || {};
    const name = primary.display_name || obj.label || "Dell / HP Business & Gaming Laptop";
    const code = primary.material_code || obj.material_code || "EW.COMP.LAPTOP_GAMING";
    const rate = obj.estimated_unit_rate_range ? Math.round((obj.estimated_unit_rate_range[0] + obj.estimated_unit_rate_range[1]) / 2) : 3500;
    const unit = primary.unit || obj.unit || "unit";
    const cond = primary.condition_grade || obj.condition_grade || "GOOD";

    const newId = `CRT-AI-${Date.now()}-${code.slice(0, 6)}`;
    setPickupCart(prev => [...prev, { id: newId, name, icon: "⚡", qty: 1, unit, rate, condition: cond }]);
    setShowVisionModal(false);
    setActiveTab("sell_material");
    setNotice(`Added AI Verified Material "${name}" (${code}) to your Pickup Cart!`);
  };

  const [customerBookings, setCustomerBookings] = useState<PickupModalRecord[]>([]);
  const [createdBooking, setCreatedBooking] = useState<{ id: string; booking_number: string; status: string; arrival_otp?: string } | null>(null);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  const fetchCustomerBookings = async () => {
    try {
      const res = await bwmApiClient.getBookings("CUSTOMER");
      if (res.success && res.bookings) {
        setCustomerBookings(res.bookings as PickupModalRecord[]);
      }
    } catch (e) {
      console.warn("Failed to fetch customer bookings:", e);
    }
  };

  useEffect(() => {
    let active = true;
    bwmApiClient.getBookings("CUSTOMER")
      .then((res) => {
        if (active && res.success && res.bookings) {
          setCustomerBookings(res.bookings as PickupModalRecord[]);
        }
      })
      .catch((e) => {
        console.warn("Failed to fetch customer bookings:", e);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreateBookingApi = async () => {
    setIsSubmittingBooking(true);
    try {
      const payload = {
        customer_id: "USR_AARAV_1001",
        customer_name: "Aarav Mehta",
        customer_phone: "+91 98200 12345",
        customer_email: "aarav@demo.bwmgroup.in",
        customer_type: "INDIVIDUAL",
        commercial_model: "BWM_PURCHASE",
        pickup_address: {
          line1: "Flat 402, Green Meadows, Crescent Rd, Andheri East",
          city: "Mumbai",
          state: "Maharashtra",
          pincode: "400072",
          contact_name: "Aarav Mehta",
          contact_phone: "+91 98200 12345"
        },
        scheduled_date: "2026-09-11",
        scheduled_slot: "09:30 AM - 11:30 AM",
        items: pickupCart.map(i => ({
          category_id: "CAT_EWASTE",
          category_name: i.name,
          product_name: i.name,
          variant_name: "Standard",
          declared_quantity: i.qty,
          declared_condition: (i.condition || "GOOD").toUpperCase(),
          estimated_unit_price: i.rate,
          estimated_total_price: i.qty * i.rate
        }))
      };
      const res = await bwmApiClient.createBooking(payload);
      if (res.success && res.booking) {
        setCreatedBooking(res.booking);
        setCheckoutStep(5);
        setNotice(`Booking ${res.booking.booking_number} created in PostgreSQL DB! Status: ${res.booking.status}`);
        fetchCustomerBookings();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setNotice(`Booking creation error: ${msg}`);
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const handleWithdrawUPI = (e: FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(withdrawAmount);
    if (!amt || amt <= 0 || amt > walletBalance) {
      setNotice("Invalid withdrawal amount.");
      return;
    }
    setWithdrawing(true);
    setTimeout(() => {
      setWalletBalance(prev => prev - amt);
      setWithdrawing(false);
      setShowWalletModal(false);
      setNotice(`₹${amt.toLocaleString("en-IN")} transferred instantly via UPI to ${upiId}! Reference #UPI-892401`);
    }, 800);
  };

  if (activeTab === "my_pickups") {
    // Combine real PostgreSQL customerBookings with default comprehensive pickups
    const defaultPickups = [
      {
        id: "BK-98214",
        booking_number: "BM-98214",
        status: "ACTION_REQUIRED",
        status_label: "Valuation Offer Needs Approval",
        created_at: "2026-09-14 09:30 AM",
        scheduled_date: "2026-09-14",
        scheduled_slot: "09:30 AM - 11:30 AM (Express)",
        address: "Flat 402, Green Meadows, Crescent Rd, Andheri East, Mumbai",
        agent_name: "Gaurav Sharma (B2C Partner)",
        agent_phone: "+91 98765 43210",
        agent_rating: "4.9 ★",
        arrival_otp: "4819",
        items: [
          { name: "Dell Inspiron 15 (Gaming Edition)", qty: 1, unit: "unit", estimated_price: 3400, final_price: 7200, status: "Re-Weighed & Evaluated" },
          { name: "Bare Copper Wire (Heavy Grade)", qty: 4.2, unit: "kg", estimated_price: 1680, final_price: 1764, status: "Scale Verified" }
        ],
        estimated_total: 5080,
        revised_offer_total: 8964,
        action_required: {
          type: "VALUATION_APPROVAL",
          title: "Confirm Revised Valuation of ₹8,964 (Original Est. ₹5,080)",
          desc: "Field Agent Gaurav updated scale weight & verified higher copper purity grade!"
        },
        timeline: [
          { step: "Booking Created & Saved in PostgreSQL", time: "09:30 AM", done: true },
          { step: "B2C Field Agent Dispatched (ETA 12 mins)", time: "09:42 AM", done: true },
          { step: "Bluetooth Digital Scale Weighing", time: "10:05 AM", done: true },
          { step: "Customer Valuation Offer Approval", time: "Pending Action", done: false, active: true },
          { step: "Instant 60-Sec UPI Payout & Handover", time: "Next Step", done: false },
          { step: "CPCB Form-6 Recycling Certificate", time: "Final Step", done: false }
        ]
      },
      {
        id: "BK-98210",
        booking_number: "BM-98210",
        status: "COMPLETED",
        status_label: "Completed & Paid Out",
        created_at: "2026-09-04 11:15 AM",
        scheduled_date: "2026-09-04",
        scheduled_slot: "11:30 AM - 01:30 PM",
        address: "Flat 402, Green Meadows, Crescent Rd, Andheri East, Mumbai",
        agent_name: "Rahul Verma",
        agent_phone: "+91 98111 22334",
        arrival_otp: "9102",
        items: [
          { name: "Lead-Acid Inverter Battery 150Ah", qty: 2, unit: "kg", estimated_price: 4746, final_price: 4746, status: "Recycled" }
        ],
        estimated_total: 4746,
        revised_offer_total: 4746,
        payout_tx_ref: "UPI-98210-48102",
        form6_cert_id: "CERT-98210-2026",
        timeline: [
          { step: "Booking Created", time: "11:15 AM", done: true },
          { step: "Agent Dispatched", time: "11:30 AM", done: true },
          { step: "Digital Scale Weighing", time: "12:10 PM", done: true },
          { step: "Valuation Approved", time: "12:12 PM", done: true },
          { step: "Instant UPI Payout (₹4,746)", time: "12:13 PM", done: true },
          { step: "CPCB Form-6 Certificate Issued", time: "12:15 PM", done: true }
        ]
      },
      {
        id: "BK-98195",
        booking_number: "BM-98195",
        status: "COMPLETED",
        status_label: "Completed & Paid Out",
        created_at: "2026-08-28 02:40 PM",
        scheduled_date: "2026-08-28",
        scheduled_slot: "02:00 PM - 05:00 PM",
        address: "Flat 402, Green Meadows, Crescent Rd, Andheri East, Mumbai",
        agent_name: "Suresh Kumar",
        agent_phone: "+91 97654 32109",
        arrival_otp: "3318",
        items: [
          { name: "Server Motherboards & Mixed E-Waste", qty: 8.5, unit: "kg", estimated_price: 2890, final_price: 2890, status: "Recycled" }
        ],
        estimated_total: 2890,
        revised_offer_total: 2890,
        payout_tx_ref: "UPI-98195-77192",
        form6_cert_id: "CERT-98195-2026",
        timeline: [
          { step: "Booking Created", time: "02:40 PM", done: true },
          { step: "Agent Dispatched", time: "03:00 PM", done: true },
          { step: "Digital Scale Weighing", time: "03:45 PM", done: true },
          { step: "Valuation Approved", time: "03:47 PM", done: true },
          { step: "Instant UPI Payout (₹2,890)", time: "03:48 PM", done: true },
          { step: "CPCB Form-6 Certificate Issued", time: "03:50 PM", done: true }
        ]
      }
    ];

    // Combine DB bookings with defaults
    const allPickups = [...customerBookings];
    defaultPickups.forEach(dp => {
      if (!allPickups.some(b => b.booking_number === dp.booking_number)) {
        allPickups.push(dp);
      }
    });

    // Apply Filter
    let filteredPickups = allPickups;
    if (selectedPickupFilter === "ACTIVE") {
      filteredPickups = filteredPickups.filter(p => p.status === "ASSIGNED" || p.status === "AGENT_EN_ROUTE" || p.status === "QC_IN_PROGRESS" || p.status === "VALUATION_OFFERED" || p.status === "ACTION_REQUIRED");
    } else if (selectedPickupFilter === "ACTION_REQUIRED") {
      filteredPickups = filteredPickups.filter(p => p.status === "ACTION_REQUIRED" || p.action_required);
    } else if (selectedPickupFilter === "COMPLETED") {
      filteredPickups = filteredPickups.filter(p => p.status === "COMPLETED");
    } else if (selectedPickupFilter === "CANCELLED") {
      filteredPickups = filteredPickups.filter(p => p.status === "CANCELLED" || p.status === "DECLINED");
    }

    if (pickupSearchQuery.trim()) {
      const q = pickupSearchQuery.toLowerCase();
      filteredPickups = filteredPickups.filter(p =>
        (p.booking_number && p.booking_number.toLowerCase().includes(q)) ||
        (p.agent_name && p.agent_name.toLowerCase().includes(q)) ||
        (p.items && p.items.some((i: ApiBookingItem) => (i.name || i.product_name || "").toLowerCase().includes(q)))
      );
    }

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {/* Header Strip */}
        <div className="neo-card" style={{ background: "#ffffff", padding: 24, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922", borderRadius: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 900, color: "#166534", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 4 }}>
                <Truck size={14} /> LIVE PICKUPS &amp; REVERSE LOGISTICS TRACKING
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 900, margin: "0 0 4px", color: "#152922" }}>
                My Doorstep Pickups &amp; Valuation Tracker
              </h2>
              <p style={{ margin: 0, fontSize: 12, color: "#61776c", fontWeight: 700 }}>
                Real-time tracking for field agent arrival, Bluetooth scale weighing, UPI payouts &amp; CPCB Form-6 manifests.
              </p>
            </div>
            <button
              type="button"
              className="neo-btn neo-btn-mint"
              onClick={() => setActiveTab("schedule_pickup")}
              style={{ padding: "10px 18px", fontSize: 13, fontWeight: 900, gap: 8 }}
            >
              <CalendarClock size={16} /> + Schedule New Pickup
            </button>
          </div>

          {/* Status Filter Tab Pills */}
          <div style={{ display: "flex", gap: 8, marginTop: 20, flexWrap: "wrap", borderTop: "1.5px dashed #d5e0d9", paddingTop: 16 }}>
            {[
              { id: "ALL", label: "All Pickups", count: allPickups.length },
              { id: "ACTIVE", label: "Active & En Route", count: allPickups.filter(p => p.status === "ASSIGNED" || p.status === "AGENT_EN_ROUTE" || p.status === "QC_IN_PROGRESS" || p.status === "VALUATION_OFFERED" || p.status === "ACTION_REQUIRED").length },
              { id: "ACTION_REQUIRED", label: "Needs My Action", count: allPickups.filter(p => p.status === "ACTION_REQUIRED" || p.action_required).length },
              { id: "COMPLETED", label: "Completed & Paid Out", count: allPickups.filter(p => p.status === "COMPLETED").length },
              { id: "CANCELLED", label: "Cancelled / Declined", count: allPickups.filter(p => p.status === "CANCELLED" || p.status === "DECLINED").length }
            ].map(tab => {
              const isSelected = selectedPickupFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedPickupFilter(tab.id as "ALL" | "ACTIVE" | "ACTION_REQUIRED" | "COMPLETED" | "CANCELLED")}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 10,
                    border: "2px solid #152922",
                    fontSize: 12,
                    fontWeight: 900,
                    cursor: "pointer",
                    background: isSelected ? "#15803d" : "#faf8f5",
                    color: isSelected ? "#ffffff" : "#152922",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    boxShadow: isSelected ? "3px 3px 0 #152922" : "none"
                  }}
                >
                  {tab.label}
                  <span style={{ fontSize: 10, background: isSelected ? "rgba(255,255,255,0.25)" : "#e2e8f0", padding: "1px 6px", borderRadius: 4, color: isSelected ? "#ffffff" : "#334155" }}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Bar for Pickups */}
          <div style={{ marginTop: 14, position: "relative" }}>
            <Search size={15} style={{ position: "absolute", left: 12, top: 12, color: "#61776c" }} />
            <input
              type="text"
              placeholder="Search pickups by booking # (e.g. BM-98214), agent name, or item..."
              value={pickupSearchQuery}
              onChange={e => setPickupSearchQuery(e.target.value)}
              style={{ width: "100%", height: 38, paddingLeft: 36, paddingRight: 12, border: "1.5px solid #152922", borderRadius: 8, fontSize: 12, fontWeight: 700 }}
            />
          </div>
        </div>

        {/* Action Center Banner if Urgent Action Exists */}
        {filteredPickups.some(p => p.action_required) && (
          <div style={{ background: "#fef2f2", border: "2px solid #dc2626", borderRadius: 14, padding: 18, boxShadow: "4px 4px 0 #dc2626" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <span style={{ background: "#dc2626", color: "#ffffff", padding: "4px 8px", borderRadius: 6, fontSize: 10, fontWeight: 900, textTransform: "uppercase" }}>URGENT ACTION</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: "#991b1b" }}>Confirm Revised Valuation Offer for Pickup #BM-98214</h4>
                  <p style={{ margin: "2px 0 0", fontSize: 12, color: "#7f1d1d" }}>Field Agent Gaurav updated initial estimate after Bluetooth digital scale weighing.</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="neo-btn neo-btn-mint"
                  style={{ padding: "8px 16px", fontSize: 12, fontWeight: 900 }}
                  onClick={() => {
                    setNotice("Revised Valuation of ₹8,964 Accepted! Initiating Instant 60-Sec UPI Payout...");
                  }}
                >
                  Accept ₹8,964 &amp; Get Paid
                </button>
                <button
                  type="button"
                  style={{ background: "#ffffff", border: "1.5px solid #dc2626", color: "#dc2626", padding: "8px 14px", borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: "pointer" }}
                  onClick={() => setNotice("Valuation declined. Field agent instructed to safely return material.")}
                >
                  Decline
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pickups Cards List */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {filteredPickups.length === 0 ? (
            <div className="neo-card" style={{ background: "#ffffff", padding: 32, textAlign: "center", border: "2px solid #152922", borderRadius: 14 }}>
              <p style={{ fontSize: 14, fontWeight: 800, color: "#61776c", margin: 0 }}>No pickups match the selected filter criteria.</p>
            </div>
          ) : (
            filteredPickups.map((pickup, idx) => (
              <div
                key={idx}
                className="neo-card dash-card-hover"
                style={{
                  background: "#ffffff",
                  border: "2px solid #152922",
                  borderRadius: 14,
                  padding: 20,
                  boxShadow: "4px 4px 0 #152922",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14
                }}
              >
                {/* Pickup Header Strip */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, borderBottom: "1.5px dashed #d5e0d9", paddingBottom: 12 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <span style={{ fontSize: 18, fontWeight: 900, color: "#152922", fontFamily: "monospace" }}>
                      #{pickup.booking_number || pickup.id}
                    </span>
                    <span style={{
                      fontSize: 10,
                      fontWeight: 900,
                      padding: "3px 9px",
                      borderRadius: 6,
                      background: pickup.status === "COMPLETED" ? "#dcfce7" : pickup.status === "ACTION_REQUIRED" ? "#fef2f2" : "#fef3c7",
                      color: pickup.status === "COMPLETED" ? "#15803d" : pickup.status === "ACTION_REQUIRED" ? "#b91c1c" : "#b45309",
                      border: `1px solid ${pickup.status === "COMPLETED" ? "#16a34a" : pickup.status === "ACTION_REQUIRED" ? "#dc2626" : "#d97706"}`
                    }}>
                      {pickup.status_label || pickup.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: "#61776c" }}>
                    Scheduled: {pickup.scheduled_date || "Today"} ({pickup.scheduled_slot || "Express Morning"})
                  </div>
                </div>

                {/* Agent & OTP Details (for active pickups) */}
                {(pickup.status !== "COMPLETED" && pickup.status !== "CANCELLED") && (
                  <div style={{ background: "#fffbeb", border: "1.5px solid #f59e0b", borderRadius: 12, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
                    <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                      <div style={{ background: "#152922", color: "#ffffff", borderRadius: "50%", width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 14 }}>
                        👨‍✈️
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 900, color: "#152922" }}>
                          Field Agent: {pickup.agent_name || "Gaurav Sharma"} <span style={{ fontSize: 11, color: "#d97706" }}>{pickup.agent_rating || "4.9 ★"}</span>
                        </div>
                        <div style={{ fontSize: 11, color: "#78350f", fontWeight: 700 }}>
                          ETA 12 Mins · Contact: {pickup.agent_phone || "+91 98765 43210"}
                        </div>
                      </div>
                    </div>
                    <div style={{ background: "#ffffff", border: "2px solid #152922", borderRadius: 10, padding: "6px 14px", textAlign: "right", boxShadow: "2px 2px 0 #152922" }}>
                      <div style={{ fontSize: 9, fontWeight: 900, color: "#166534", textTransform: "uppercase" }}>ARRIVAL OTP CODE</div>
                      <div style={{ fontSize: 20, fontWeight: 900, color: "#15803d", letterSpacing: 3, fontFamily: "monospace" }}>
                        {pickup.arrival_otp || "4819"}
                      </div>
                    </div>
                  </div>
                )}

                {/* Items Summary Table */}
                <div>
                  <div style={{ fontSize: 11, fontWeight: 900, color: "#166534", marginBottom: 6, textTransform: "uppercase" }}>
                    Recyclable Materials Summary:
                  </div>
                  <div style={{ display: "grid", gap: 6 }}>
                    {(pickup.items || []).map((item: ApiBookingItem, iIdx: number) => (
                      <div key={iIdx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "#faf8f5", borderRadius: 8, border: "1px solid #e2e8f0" }}>
                        <div>
                          <strong style={{ fontSize: 13, color: "#152922" }}>{item.name || item.product_name}</strong>
                          <span style={{ fontSize: 11, color: "#61776c", marginLeft: 8, fontWeight: 700 }}>{item.qty || item.declared_quantity} {item.unit || "kg"}</span>
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 900, color: "#15803d" }}>
                          ₹{(item.final_price || item.estimated_price || item.estimated_total_price || 0).toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer Bar with Total and Details Modal Action */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 10, borderTop: "1px solid #f0f4f1" }}>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "#61776c" }}>TOTAL PAYOUT EST.</span>
                    <div style={{ fontSize: 20, fontWeight: 900, color: "#15803d" }}>
                      ₹{(pickup.revised_offer_total || pickup.estimated_total || 0).toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    {pickup.form6_cert_id && (
                      <button
                        type="button"
                        style={{ background: "#eff6ff", border: "1.5px solid #3b82f6", color: "#1d4ed8", padding: "6px 12px", borderRadius: 8, fontSize: 11, fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
                        onClick={() => setNotice(`Form-6 Certificate #${pickup.form6_cert_id} PDF downloaded!`)}
                      >
                        <FileCheck2 size={13} /> CPCB Form-6 PDF
                      </button>
                    )}
                    <button
                      type="button"
                      className="neo-btn"
                      style={{ fontSize: 11, padding: "6px 14px" }}
                      onClick={() => setSelectedPickupDetailModal(pickup)}
                    >
                      <Eye size={14} /> Full Reverse Logistics Timeline
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Detailed Reverse Logistics Timeline Modal */}
        {selectedPickupDetailModal && (
          <div style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20
          }}>
            <div className="neo-card" style={{ background: "#ffffff", border: "2px solid #152922", borderRadius: 16, maxWidth: 560, width: "100%", padding: 24, boxShadow: "8px 8px 0 #152922", maxHeight: "90vh", overflowY: "auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: "1.5px dashed #d5e0d9", paddingBottom: 14 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: "#152922" }}>
                    Pickup Timeline #{selectedPickupDetailModal.booking_number || selectedPickupDetailModal.id}
                  </h3>
                  <small style={{ color: "#166534", fontWeight: 800 }}>Reverse Logistics Real-Time Execution Record</small>
                </div>
                <button type="button" onClick={() => setSelectedPickupDetailModal(null)} style={{ background: "#f0f4f1", border: "1.5px solid #152922", borderRadius: 8, width: 32, height: 32, fontWeight: 900, cursor: "pointer" }}>✕</button>
              </div>

              {/* Reverse Logistics Timeline Sequence */}
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 12, padding: 14 }}>
                  <div style={{ fontSize: 11, fontWeight: 900, color: "#166534", marginBottom: 10, textTransform: "uppercase" }}>Reverse Logistics Step-by-Step Progress</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {(selectedPickupDetailModal.timeline || [
                      { step: "Booking Created & Registered in PostgreSQL", time: "09:30 AM", done: true },
                      { step: "B2C Field Agent Assigned", time: "09:42 AM", done: true },
                      { step: "Bluetooth Digital Scale Weighing", time: "10:05 AM", done: true },
                      { step: "Customer Valuation Acceptance", time: "Pending", done: false, active: true },
                      { step: "Instant 60-Sec UPI Payout", time: "Next Step", done: false },
                      { step: "CPCB Form-6 Manifest Documented", time: "Final Step", done: false }
                    ]).map((t: TimelineStep, tIdx: number) => (
                      <div key={tIdx} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <div style={{
                          width: 24,
                          height: 24,
                          borderRadius: "50%",
                          background: t.done ? "#16a34a" : t.active ? "#f59e0b" : "#cbd5e1",
                          color: "#ffffff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 11,
                          fontWeight: 900
                        }}>
                          {t.done ? "✓" : tIdx + 1}
                        </div>
                        <div style={{ flex: 1 }}>
                          <strong style={{ fontSize: 12, color: t.done ? "#152922" : t.active ? "#b45309" : "#64748b" }}>{t.step}</strong>
                          <small style={{ color: "#61776c", display: "block", fontSize: 10 }}>{t.time}</small>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ background: "#f0fdf4", border: "1.5px solid #166534", borderRadius: 12, padding: 14 }}>
                  <div style={{ fontSize: 11, fontWeight: 900, color: "#166534" }}>PICKUP ADDRESS &amp; CONTACT</div>
                  <div style={{ fontSize: 12, color: "#152922", marginTop: 4, fontWeight: 700 }}>
                    {selectedPickupDetailModal.address || "Flat 402, Green Meadows, Crescent Rd, Andheri East, Mumbai"}
                  </div>
                </div>

                <button
                  type="button"
                  className="neo-btn neo-btn-mint"
                  style={{ padding: "10px 0", fontSize: 12, fontWeight: 900, justifyContent: "center" }}
                  onClick={() => setSelectedPickupDetailModal(null)}
                >
                  Close Tracking Details
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === "schedule_pickup") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        {/* 5-Step Commerce Checkout Wizard Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Doorstep Pickup Checkout</h2>
            <small style={{ color: "#61776c" }}>Marketplace Checkout · CPCB Certified Reverse Logistics</small>
          </div>
          <span className="platform-badge doorstep">Step {checkoutStep} of 5</span>
        </div>

        {/* Checkout Step Pills */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, marginBottom: 24 }}>
          {[
            { step: 1, label: "Items Cart" },
            { step: 2, label: "Address" },
            { step: 3, label: "Pickup Slot" },
            { step: 4, label: "Review" },
            { step: 5, label: "Confirmation" }
          ].map(s => (
            <button
              key={s.step}
              type="button"
              onClick={() => setCheckoutStep(s.step as 1 | 2 | 3 | 4 | 5)}
              style={{

                padding: "8px 4px",
                borderRadius: 8,
                fontSize: 11,
                fontWeight: 800,
                border: "1.5px solid #152922",
                cursor: "pointer",
                textAlign: "center",
                background: checkoutStep === s.step ? "#152922" : checkoutStep > s.step ? "#dcfce7" : "#faf8f5",
                color: checkoutStep === s.step ? "#ffffff" : checkoutStep > s.step ? "#166534" : "#61776c"
              }}
            >
              {checkoutStep > s.step ? `✓ ${s.label}` : `${s.step}. ${s.label}`}
            </button>
          ))}
        </div>

        {/* STEP 1: ITEMS IN CART */}
        {checkoutStep === 1 && (
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 12px" }}>1. Review Pickup Items Cart</h3>
            {pickupCart.length === 0 ? (
              <div style={{ padding: 24, textAlign: "center", background: "#faf8f5", borderRadius: 12, border: "1px dashed #152922" }}>
                <p style={{ margin: 0, fontWeight: 700, color: "#61776c" }}>Your Pickup Cart is currently empty.</p>
                <button type="button" className="neo-btn neo-btn-mint" style={{ marginTop: 12 }} onClick={() => setActiveTab("sell_material")}>
                  Browse Scrap Catalogue &amp; Add Items
                </button>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
                {pickupCart.map(item => (
                  <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 14, background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 12, flexWrap: "wrap", gap: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, flex: "1 1 200px" }}>
                      <span style={{ fontSize: 28 }}>{item.icon}</span>
                      <div>
                        <strong style={{ fontSize: 14, display: "block", color: "#14261f" }}>{item.name}</strong>
                        <small style={{ color: "#61776c", fontWeight: 700 }}>Condition: {item.condition} · Rate: ₹{item.rate}/{item.unit}</small>
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#ffffff", border: "1.5px solid #152922", borderRadius: 8, padding: "2px 6px" }}>
                        <button
                          type="button"
                          onClick={() => {
                            if (item.qty <= 1) {
                              removeFromCart(item.id);
                            } else {
                              setPickupCart(pickupCart.map(i => i.id === item.id ? { ...i, qty: Math.max(1, Math.round((i.qty - 1) * 10) / 10) } : i));
                            }
                          }}
                          style={{ border: "none", background: "#f0f4f1", borderRadius: 4, width: 24, height: 24, cursor: "pointer", fontWeight: 900, color: "#dc2626", display: "grid", placeItems: "center" }}
                          title="Decrease Quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ fontSize: 12, fontWeight: 900, minWidth: 44, textAlign: "center", color: "#152922" }}>
                          {item.qty} {item.unit}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setPickupCart(pickupCart.map(i => i.id === item.id ? { ...i, qty: Math.round((i.qty + 1) * 10) / 10 } : i));
                          }}
                          style={{ border: "none", background: "#f0f4f1", borderRadius: 4, width: 24, height: 24, cursor: "pointer", fontWeight: 900, color: "#166534", display: "grid", placeItems: "center" }}
                          title="Increase Quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <div style={{ fontWeight: 900, fontSize: 16, color: "#15803d", minWidth: 85, textAlign: "right" }}>
                        ₹{(item.qty * item.rate).toLocaleString("en-IN")}
                      </div>
                      <button type="button" className="neo-btn" style={{ padding: "4px 8px", fontSize: 11, color: "#dc2626" }} onClick={() => removeFromCart(item.id)}>Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ background: "#f0fdf4", border: "1.5px solid #152922", borderRadius: 12, padding: 16, marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <small style={{ fontSize: 11, fontWeight: 800, color: "#166534", textTransform: "uppercase" }}>Cart Estimated Value</small>
                <div style={{ fontSize: 26, fontWeight: 900, color: "#14261f" }}>₹ {cartTotalValue.toLocaleString("en-IN")}.00</div>
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#15803d" }}>✓ Zero Pick Fee · Instant Payout</span>
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button type="button" className="neo-btn" style={{ flex: 1 }} onClick={() => setActiveTab("overview")}>Cancel</button>
              <button type="button" className="neo-btn neo-btn-mint" style={{ flex: 2 }} onClick={() => setCheckoutStep(2)}>
                Next: Address Details <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: ADDRESS */}
        {checkoutStep === 2 && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>2. Doorstep Pickup Address &amp; Driver Contact</h3>
              <button
                type="button"
                className="neo-btn"
                style={{ fontSize: 11, padding: "4px 10px" }}
                onClick={() => {
                  setEditingAddrIndex(null);
                  setShowAddressModal(true);
                }}
              >
                + Add / Edit Addresses
              </button>
            </div>

            {/* Saved Address Quick Selector */}
            <div style={{ marginBottom: 14, background: "#faf8f5", padding: 12, borderRadius: 10, border: "1.5px solid #d5e0d9" }}>
              <label style={{ display: "block", fontSize: 11, fontWeight: 900, color: "#166534", textTransform: "uppercase", marginBottom: 6 }}>
                📍 Choose From Your Saved Locations
              </label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {userAddresses.map((sa) => (
                  <button
                    key={sa.id}
                    type="button"
                    onClick={() => {
                      setCheckoutAddress(sa.address);
                      setCheckoutContactName(sa.contactName || "Aarav Mehta");
                      setCheckoutContactPhone(sa.contactPhone || "+91 98201 98210");
                      setCheckoutInstructions(sa.instructions || "");
                      setNotice(`Selected "${sa.tag}" for doorstep pickup!`);
                    }}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      fontSize: 11,
                      fontWeight: 800,
                      border: "1.5px solid #152922",
                      background: sa.isDefault ? "#dcfce7" : "#ffffff",
                      color: "#152922",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6
                    }}
                  >
                    <span>📍</span> {sa.tag} {sa.isDefault ? "★ (Default)" : ""}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Full Pickup Address Breakdown</label>
              <input
                value={checkoutAddress}
                onChange={e => setCheckoutAddress(e.target.value)}
                type="text"
                style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 700 }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Contact Person Name</label>
                <input
                  value={checkoutContactName}
                  onChange={e => setCheckoutContactName(e.target.value)}
                  type="text"
                  style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 700 }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Contact Mobile Number</label>
                <input
                  value={checkoutContactPhone}
                  onChange={e => setCheckoutContactPhone(e.target.value)}
                  type="text"
                  style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 700 }}
                />
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>🚚 Special Pickup Instructions for Driver</label>
              <input
                value={checkoutInstructions}
                onChange={e => setCheckoutInstructions(e.target.value)}
                type="text"
                placeholder="e.g. Elevator available, gate code #402, call on arrival..."
                style={{ width: "100%", height: 42, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 600 }}
              />
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <button type="button" className="neo-btn" style={{ flex: 1 }} onClick={() => setCheckoutStep(1)}>← Previous</button>
              <button type="button" className="neo-btn neo-btn-mint" style={{ flex: 2 }} onClick={() => setCheckoutStep(3)}>
                Next: Select Pickup Slot <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PICKUP SLOT */}
        {checkoutStep === 3 && (
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 12px" }}>3. Select Date &amp; Express Time Slot</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Pickup Date</label>
                <input type="date" value={checkoutDate} onChange={e => setCheckoutDate(e.target.value)} style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 700 }} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Pickup Express Slot</label>
                <select style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 700, background: "#fff" }}>
                  <option>09:30 AM - 11:30 AM (Express Morning)</option>
                  <option>11:30 AM - 01:30 PM (Midday Slot)</option>
                  <option>02:00 PM - 05:00 PM (Afternoon Slot)</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <button type="button" className="neo-btn" style={{ flex: 1 }} onClick={() => setCheckoutStep(2)}>← Previous</button>
              <button type="button" className="neo-btn neo-btn-mint" style={{ flex: 2 }} onClick={() => setCheckoutStep(4)}>
                Next: Review Order <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: REVIEW */}
        {checkoutStep === 4 && (
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 12px" }}>4. Review Booking Summary</h3>
            <div style={{ padding: 18, background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 14, marginBottom: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#12231c" }}>Customer: Aarav Mehta (+91 98200 12345)</div>
              <div style={{ fontSize: 12, color: "#61776c", marginTop: 4 }}>Flat 402, Green Meadows, Crescent Rd, Andheri East, Mumbai</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#15803d", marginTop: 6 }}>Items: {pickupCart.length} item types · Total Est Payout: ₹{cartTotalValue.toLocaleString("en-IN")}</div>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <button type="button" className="neo-btn" style={{ flex: 1 }} onClick={() => setCheckoutStep(3)}>← Previous</button>
              <button type="button" className="neo-btn neo-btn-mint" style={{ flex: 2 }} disabled={isSubmittingBooking} onClick={handleCreateBookingApi}>
                {isSubmittingBooking ? "Creating Order in DB..." : "Confirm Order & Generate OTP"} <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: CONFIRMATION */}
        {checkoutStep === 5 && (
          <div style={{ textAlign: "center", padding: 24, background: "#f0fdf4", border: "2px solid #16a34a", borderRadius: 16 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: "#166534", textTransform: "uppercase" }}>BOOKING CONFIRMED &amp; AGENT DISPATCHED</span>
            <h3 style={{ fontSize: 24, fontWeight: 900, margin: "8px 0", color: "#14261f" }}>
              Order #{createdBooking?.booking_number || "BM-98214"} Locked
            </h3>
            <div style={{ background: "#ffffff", border: "1.5px solid #152922", borderRadius: 12, padding: 16, margin: "14px 0" }}>
              <small style={{ color: "#61776c", fontWeight: 700 }}>VERIFICATION OTP CODE FOR FIELD AGENT</small>
              <div style={{ fontSize: 38, fontWeight: 900, letterSpacing: 6, color: "#15803d" }}>
                {createdBooking?.arrival_otp || "4819"}
              </div>
              <small style={{ color: "#15803d" }}>Share this OTP only when items are weighed on Bluetooth scale</small>
            </div>
            <button type="button" className="neo-btn neo-btn-mint" onClick={() => setActiveTab("my_pickups")}>
              View Live Tracking &amp; Status <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === "my_listings") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, color: "#152922" }}>My Scrap Listings &amp; Pickup Lifecycle</h2>
            <small style={{ color: "#61776c" }}>Track live status from Customer Listing to AI Review, Vendor Assignment, QC, and Payment</small>
          </div>
          <button type="button" className="neo-btn neo-btn-mint" onClick={() => setActiveTab("sell_material")}>
            <Sparkles size={16} /> + Create New Scrap Listing
          </button>
        </div>

        {/* Listings Feed */}
        <div style={{ display: "grid", gap: 14 }}>
          {[
            { id: "LST-98214", items: "Dell Inspiron 15 (2 units) + Bare Copper (14.2 kg)", estVal: "₹ 5,292", status: "PICKUP_SCHEDULED", stage: "Vendor Assigned (Vikram Singh)", otp: "4819", date: "Today, 09:15 AM" },
            { id: "LST-98190", items: "Lead Acid Inverter Batteries (28.5 kg)", estVal: "₹ 2,422", status: "OFFER_RECEIVED", stage: "Final QC Valuation: ₹ 2,550", offerVal: "₹ 2,550", date: "Yesterday" },
            { id: "LST-97801", items: "Heavy Structural Steel Scrap (120 kg)", estVal: "₹ 4,560", status: "COMPLETED", stage: "Paid & Handed Over", payout: "₹ 4,560", date: "12 Aug 2026" }
          ].map(listing => (
            <div key={listing.id} style={{ padding: 18, background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                  <strong style={{ fontSize: 15, color: "#152922" }}>{listing.items}</strong>
                  <span className={`platform-badge ${listing.status === "COMPLETED" ? "mint" : listing.status === "OFFER_RECEIVED" ? "amber" : "cyan"}`}>
                    {listing.status}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: "#61776c", fontWeight: 600 }}>
                  Listing ID: <code style={{ color: "#152922", fontWeight: 800 }}>{listing.id}</code> · {listing.date} · Stage: <b>{listing.stage}</b>
                </div>
                {listing.otp && (
                  <div style={{ marginTop: 6, fontSize: 12, color: "#15803d", fontWeight: 800 }}>
                    🔑 Arrival Verification OTP: <span style={{ fontSize: 16, letterSpacing: 2 }}>{listing.otp}</span>
                  </div>
                )}
              </div>

              <div style={{ textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                <div style={{ fontSize: 18, fontWeight: 900, color: "#15803d" }}>{listing.offerVal || listing.estVal}</div>
                {listing.status === "OFFER_RECEIVED" ? (
                  <button type="button" className="neo-btn neo-btn-mint" style={{ fontSize: 11, padding: "6px 12px" }} onClick={() => setActiveTab("offers")}>
                    Review &amp; Accept Offer →
                  </button>
                ) : (
                  <button type="button" className="neo-btn" style={{ fontSize: 11, padding: "6px 12px" }} onClick={() => setActiveTab("my_pickups")}>
                    Track Progress →
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "my_materials") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, color: "#152922" }}>PostgreSQL Material Master Taxonomy Catalog</h2>
            <small style={{ color: "#61776c" }}>Authoritative BWM Material Master taxonomy definitions from database</small>
          </div>
          <span className="platform-badge doorstep">PostgreSQL Master DB</span>
        </div>

        {/* Live Search & Filter */}
        <div style={{ marginBottom: 18 }}>
          <input
            type="text"
            placeholder="Search material master database (e.g. Copper, Laptop, Lithium, HMS Steel)..."
            value={itemSearchQuery}
            onChange={(e) => setItemSearchQuery(e.target.value)}
            style={{ width: "100%", height: 44, padding: "0 14px", borderRadius: 10, border: "1.5px solid #152922", fontSize: 13, fontWeight: 700 }}
          />
        </div>

        {/* Material Master Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
          {allMaterialsList.slice(0, 16).map((m: ApiMaterialRecord, idx: number) => (
            <div key={m.id || idx} style={{ padding: 16, background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 900, color: "#0369a1", textTransform: "uppercase" }}>{m.category_name || m.category_code || "E-Waste"}</div>
              <h4 style={{ margin: "4px 0", fontSize: 15, fontWeight: 900, color: "#152922" }}>{m.display_name || m.name}</h4>
              <div style={{ fontSize: 11, color: "#61776c", fontFamily: "monospace" }}>CODE: {m.material_code}</div>
              <div style={{ fontSize: 14, fontWeight: 900, color: "#15803d", marginTop: 8 }}>
                ₹ {m.variants && m.variants.length > 0 ? m.variants[0].base_rate : (m.unit === "kg" ? 150 : 350)} / {m.unit || "kg"}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "transactions") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, color: "#152922" }}>Transaction Timeline &amp; Financial Ledger</h2>
            <small style={{ color: "#61776c" }}>End-to-end verified transaction stages from submission to payment confirmation</small>
          </div>
          <span className="platform-badge doorstep">Verified Audit Ledger</span>
        </div>

        {/* Transaction Flow Nodes */}
        <div style={{ background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 16, padding: 20, marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 900, color: "#166534", marginBottom: 12, textTransform: "uppercase" }}>
            TRANSACTION TIMELINE #BK-98214
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            {["SUBMITTED", "AI REVIEW", "VENDOR MATCHING", "VENDOR ASSIGNED", "VENDOR ARRIVED", "QC COMPLETED", "OFFER ACCEPTED", "PAYMENT COMPLETED"].map((step, idx) => (
              <div key={step} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 24, height: 24, borderRadius: "50%", background: idx <= 5 ? "#16a34a" : "#d1d5db", color: "#ffffff", fontSize: 11, fontWeight: 900, display: "grid", placeItems: "center" }}>
                  {idx <= 5 ? "✓" : idx + 1}
                </div>
                <span style={{ fontSize: 11, fontWeight: 800, color: idx <= 5 ? "#152922" : "#6b7280" }}>{step}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "offers") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, color: "#152922" }}>Offers &amp; Price Negotiation Desk</h2>
            <small style={{ color: "#61776c" }}>Review physical QC verified final valuation and vendor offers</small>
          </div>
          <span className="platform-badge doorstep">Fair Market Offers</span>
        </div>

        <div style={{ background: "#f0fdf4", border: "2px solid #16a34a", borderRadius: 16, padding: 20, marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div>
              <span style={{ fontSize: 11, fontWeight: 900, color: "#166534", textTransform: "uppercase" }}>OFFER RECEIVED FOR JOB #BK-98214</span>
              <h3 style={{ fontSize: 18, fontWeight: 900, margin: "2px 0", color: "#152922" }}>Dell Inspiron 15 (2 Units) + Heavy Copper Wire (14.2 kg)</h3>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#61776c" }}>OFFER EXPIRY</div>
              <div style={{ fontSize: 14, fontWeight: 900, color: "#dc2626" }}>14m 32s Remaining</div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 16 }}>
            <div style={{ background: "#ffffff", border: "1.5px solid #152922", borderRadius: 10, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#61776c" }}>Customer Initial Estimate</div>
              <div style={{ fontSize: 18, fontWeight: 900, color: "#152922" }}>₹ 5,000.00</div>
            </div>
            <div style={{ background: "#ffffff", border: "1.5px solid #152922", borderRadius: 10, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#61776c" }}>Physical QC Final Valuation</div>
              <div style={{ fontSize: 18, fontWeight: 900, color: "#15803d" }}>₹ 5,292.00</div>
            </div>
            <div style={{ background: "#ffffff", border: "1.5px solid #152922", borderRadius: 10, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#61776c" }}>Vendor Offer (Metro Green)</div>
              <div style={{ fontSize: 18, fontWeight: 900, color: "#0369a1" }}>₹ 5,292.00</div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <button
              type="button"
              className="neo-btn neo-btn-mint"
              style={{ flex: 2, padding: "12px 0", fontSize: 13, fontWeight: 900, justifyContent: "center" }}
              onClick={() => setNotice("Offer of ₹5,292.00 accepted! Instant payout initiated to your wallet.")}
            >
              Accept Offer &amp; Receive Payout (₹5,292) →
            </button>
            <button
              type="button"
              className="neo-btn"
              style={{ flex: 1, padding: "12px 0", fontSize: 13, fontWeight: 900, justifyContent: "center", color: "#dc2626", borderColor: "#dc2626" }}
              onClick={() => setNotice("Offer rejected. BWM Customer Retention Review initiated. A concierge specialist will contact you with a revised offer.")}
            >
              Reject Offer
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "sell_material") {
    const defaultMarketplaceItems = [
      { icon: "💻", name: "Laptops & IT Computers", rate: 350, unit: "unit", cpcb: "E-WASTE-CAT-I", category: "E-Waste & IT", categoryCode: "EW" },
      { icon: "🖥️", name: "Desktop PCs & Towers", rate: 450, unit: "unit", cpcb: "E-WASTE-DESK", category: "Computers & Peripherals", categoryCode: "COMP" },
      { icon: "📱", name: "Smartphones & Tablets", rate: 120, unit: "unit", cpcb: "E-WASTE-MOB", category: "Mobile & Portable Devices", categoryCode: "MOB" },
      { icon: "📟", name: "Motherboards & Server PCBs", rate: 480, unit: "kg", cpcb: "E-WASTE-PCB", category: "PCBs & Components", categoryCode: "PCB" },
      { icon: "🔌", name: "Bare Copper Wire & Heavy Cable", rate: 420, unit: "kg", cpcb: "NON-FERROUS-CU", category: "Copper", categoryCode: "CU" },
      { icon: "🧱", name: "Aluminium Scrap & Frames", rate: 165, unit: "kg", cpcb: "NON-FERROUS-AL", category: "Aluminium", categoryCode: "AL" },
      { icon: "🎺", name: "Yellow Brass Fittings & Valves", rate: 310, unit: "kg", cpcb: "NON-FERROUS-BR", category: "Brass & Bronze", categoryCode: "BR" },
      { icon: "🛢️", name: "Heavy Structural Steel Scrap", rate: 38, unit: "kg", cpcb: "FERROUS-HMS", category: "Ferrous Metals", categoryCode: "FM" },
      { icon: "🔋", name: "Lead Acid & Inverter Batteries", rate: 85, unit: "kg", cpcb: "HAZ-BATTERY", category: "Batteries", categoryCode: "BAT" },
      { icon: "⚡", name: "Li-Ion EV Battery Modules", rate: 195, unit: "kg", cpcb: "HAZ-LITHIUM", category: "Batteries", categoryCode: "BAT" },
      { icon: "🧊", name: "Split AC & Refrigerators", rate: 45, unit: "kg", cpcb: "LARGE-APPLIANCE", category: "Cooling & Refrigeration", categoryCode: "COOL" },
      { icon: "🧺", name: "Washing Machines & Motors", rate: 35, unit: "kg", cpcb: "LARGE-APPLIANCE", category: "Washing & Cleaning", categoryCode: "WASH" },
      { icon: "📦", name: "Corrugated Cardboard Cartons", rate: 14, unit: "kg", cpcb: "PAPER-RECYCLE", category: "Paper & Cardboard", categoryCode: "PAP" },
      { icon: "🪣", name: "Industrial HDPE Plastics & Drums", rate: 28, unit: "kg", cpcb: "POLYMER-RECYCLE", category: "Plastics & Polymers", categoryCode: "PL" },
      { icon: "☀️", name: "Solar Panel & Inverter Scrap", rate: 220, unit: "unit", cpcb: "SOLAR-RECYCLE", category: "Solar Equipment", categoryCode: "SOL" },
      { icon: "🚗", name: "End-of-Life Vehicle Scrap", rate: 32, unit: "kg", cpcb: "AUTO-RECYCLE", category: "Automotive Scrap", categoryCode: "AUTO" }
    ];

    // Condition multiplier logic
    const getConditionMultiplier = (cond: string) => {
      switch (cond) {
        case "Like New": return 1.10;
        case "Good": return 1.00;
        case "Used": return 0.85;
        case "Damaged": return 0.65;
        case "Non-Working": return 0.50;
        default: return 1.00;
      }
    };

    const multiplier = getConditionMultiplier(selectedConditionFilter);

    // Dynamic Icon & Style Resolver for Categories
    const getCatStyle = (code: string) => {
      switch (code) {
        case "EW": return { icon: "💻", color: "#2563eb", bg: "#eff6ff", badgeBg: "#dbeafe" };
        case "CE": return { icon: "🎮", color: "#7c3aed", bg: "#f5f3ff", badgeBg: "#ede9fe" };
        case "MOB": return { icon: "📱", color: "#0284c7", bg: "#f0f9ff", badgeBg: "#e0f2fe" };
        case "COMP": return { icon: "🖥️", color: "#334155", bg: "#f8fafc", badgeBg: "#f1f5f9" };
        case "TEL": return { icon: "📡", color: "#0891b2", bg: "#ecfeff", badgeBg: "#cffafe" };
        case "TV": return { icon: "📺", color: "#1e293b", bg: "#f8fafc", badgeBg: "#e2e8f0" };
        case "AUD": return { icon: "📷", color: "#e11d48", bg: "#fff1f2", badgeBg: "#ffe4e6" };
        case "APPL": return { icon: "🔌", color: "#d97706", bg: "#fffbeb", badgeBg: "#fef3c7" };
        case "COOL": return { icon: "❄️", color: "#0d9488", bg: "#ccfbf1", badgeBg: "#99f6e4" };
        case "WASH": return { icon: "🧺", color: "#06b6d4", bg: "#cffafe", badgeBg: "#a5f3fc" };
        case "ELEC": return { icon: "⚙️", color: "#b45309", bg: "#fef3c7", badgeBg: "#fde68a" };
        case "CBL": return { icon: "⚡", color: "#eab308", bg: "#fefce8", badgeBg: "#fef08a" };
        case "PCB": return { icon: "🧩", color: "#059669", bg: "#ecfdf5", badgeBg: "#a7f3d0" };
        case "BAT": return { icon: "🔋", color: "#16a34a", bg: "#f0fdf4", badgeBg: "#bbf7d0" };
        case "SOL": return { icon: "☀️", color: "#f59e0b", bg: "#fef3c7", badgeBg: "#fde68a" };
        case "FM": return { icon: "🧱", color: "#475569", bg: "#f1f5f9", badgeBg: "#e2e8f0" };
        case "NFM": return { icon: "🪙", color: "#52525b", bg: "#f4f4f5", badgeBg: "#e4e4e7" };
        case "CU": return { icon: "✨", color: "#ea580c", bg: "#fff7ed", badgeBg: "#ffedd5" };
        case "AL": return { icon: "⚪", color: "#64748b", bg: "#f8fafc", badgeBg: "#f1f5f9" };
        case "BR": return { icon: "🏆", color: "#ca8a04", bg: "#fef9c3", badgeBg: "#fef08a" };
        case "PM": return { icon: "👑", color: "#d97706", bg: "#fef3c7", badgeBg: "#fde68a" };
        case "PL": return { icon: "🪣", color: "#3b82f6", bg: "#eff6ff", badgeBg: "#dbeafe" };
        case "PAP": return { icon: "📦", color: "#92400e", bg: "#fff7ed", badgeBg: "#ffedd5" };
        case "GLS": return { icon: "🍾", color: "#10b981", bg: "#ecfdf5", badgeBg: "#a7f3d0" };
        case "TXT": return { icon: "👕", color: "#8b5cf6", bg: "#f5f3ff", badgeBg: "#ddd6fe" };
        case "RUB": return { icon: "🛞", color: "#44403c", bg: "#f5f5f4", badgeBg: "#e7e5e4" };
        case "WD": return { icon: "🪵", color: "#78350f", bg: "#fff7ed", badgeBg: "#ffedd5" };
        case "AUTO": return { icon: "🚗", color: "#dc2626", bg: "#fef2f2", badgeBg: "#fecaca" };
        case "IND": return { icon: "🏗️", color: "#334155", bg: "#f8fafc", badgeBg: "#e2e8f0" };
        case "CON": return { icon: "🔨", color: "#57534e", bg: "#f5f5f4", badgeBg: "#e7e5e4" };
        case "PKG": return { icon: "🎁", color: "#059669", bg: "#ecfdf5", badgeBg: "#a7f3d0" };
        case "MIX": return { icon: "🔄", color: "#4b5563", bg: "#f3f4f6", badgeBg: "#e5e7eb" };
        case "HAZ": return { icon: "⚠️", color: "#b91c1c", bg: "#fef2f2", badgeBg: "#fecaca" };
        default: return { icon: "📦", color: "#166534", bg: "#f0fdf4", badgeBg: "#dcfce7" };
      }
    };

    // Determine displayed items from complete PostgreSQL database (allMaterialsList)
    let rawItems: QuickMaterialView[] = [];

    if (backendSearchResults.length > 0) {
      rawItems = backendSearchResults.map(res => {
        const catCode = res.category_code || "EW";
        const catMeta = getCatStyle(catCode);
        return {
          icon: catMeta.icon,
          name: res.display_name || res.name || "Material Item",
          code: res.material_code || res.code || "MAT",
          baseRate: 250,
          rate: 250,
          unit: res.unit || "kg",
          category: res.category_name || res.category_code || "E-Waste",
          categoryCode: catCode,
          subcategory: res.subcategory_name || "Canonical Search",
          variants: [],
          aliases: res.aliases || []
        };
      });
    } else if (allMaterialsList.length > 0) {
      let filtered = allMaterialsList;
      if (selectedCategoryCode) {
        filtered = filtered.filter(m => m.category_code === selectedCategoryCode);
      }
      if (selectedSubcategoryCode) {
        filtered = filtered.filter(m => m.subcategory_code === selectedSubcategoryCode);
      }
      if (itemSearchQuery.trim()) {
        const q = itemSearchQuery.toLowerCase();
        filtered = filtered.filter(m =>
          (m.display_name || "").toLowerCase().includes(q) ||
          (m.name || "").toLowerCase().includes(q) ||
          (m.material_code || "").toLowerCase().includes(q) ||
          (m.aliases && m.aliases.some((a: string) => a.toLowerCase().includes(q)))
        );
      }

      rawItems = filtered.map(m => {
        const catCode = m.category_code || "EW";
        const catMeta = getCatStyle(catCode);
        const baseRate = m.variants && m.variants.length > 0 && typeof m.variants[0].base_rate === "number"
          ? m.variants[0].base_rate
          : (m.unit === "kg" ? 150 : 350);
        return {
          icon: catMeta.icon,
          name: m.display_name || m.name || "Material Item",
          code: m.material_code || m.code || "MAT",
          baseRate: baseRate,
          rate: baseRate,
          unit: m.unit || "kg",
          category: m.category_name || catCode,
          categoryCode: catCode,
          subcategory: m.subcategory_name || "General",
          variants: m.variants || [],
          aliases: m.aliases || [],
          composition: m.compositions || []
        };
      });
    }

    // Fallback if allMaterialsList is loading or empty
    if (rawItems.length === 0) {
      let filtered = defaultMarketplaceItems;
      if (selectedCategoryCode) {
        filtered = filtered.filter(item => item.categoryCode === selectedCategoryCode);
      }
      if (itemSearchQuery.trim()) {
        const q = itemSearchQuery.toLowerCase();
        filtered = filtered.filter(item =>
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.cpcb.toLowerCase().includes(q)
        );
      }
      rawItems = filtered.map(item => ({
        icon: item.icon,
        name: item.name,
        code: item.cpcb,
        baseRate: item.rate,
        rate: item.rate,
        unit: item.unit,
        category: item.category,
        categoryCode: item.categoryCode || "EW",
        subcategory: "Scrap Discovery",
        variants: [],
        aliases: []
      }));
    }

    // Apply Rate Calculation & Sort
    const displayedItems = rawItems.map(item => {
      const calcRate = Math.round((item.baseRate ?? 0) * multiplier);
      const ecoCO2 = item.unit === "piece" || item.unit === "unit" ? 12.4 : item.unit === "ton" ? 1450 : 2.8;
      return {
        ...item,
        rate: calcRate,
        ecoCO2
      };
    });

    if (sortByRate === "high_low") {
      displayedItems.sort((a, b) => b.rate - a.rate);
    } else if (sortByRate === "low_high") {
      displayedItems.sort((a, b) => a.rate - b.rate);
    }

    // Active subcategories for selected category
    const activeSubcategories = selectedCategoryCode && materialCategories.length > 0
      ? (materialCategories.find(c => c.code === selectedCategoryCode)?.subcategories || [])
      : [];

    const totalCartCO2 = pickupCart.reduce((sum, item) => sum + (item.qty * (item.unit === "unit" ? 12.4 : 2.8)), 0);

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {/* Top Hero Selling Banner */}
        <div style={{
          background: "linear-gradient(135deg, #152922 0%, #166534 50%, #064e3b 100%)",
          color: "#ffffff",
          borderRadius: 16,
          padding: "24px 28px",
          border: "2px solid #152922",
          boxShadow: "6px 6px 0 #152922",
          position: "relative",
          overflow: "hidden"
        }}>
          <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
            <div style={{ maxWidth: 640 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", backdropFilter: "blur(4px)", padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 800, color: "#4ade80", marginBottom: 12 }}>
                <Sparkles size={13} /> EXCLUSIVE BWM E-COMMERCE SELLING PLATFORM
              </div>
              <h2 style={{ fontSize: 26, fontWeight: 900, margin: "0 0 8px", color: "#ffffff", letterSpacing: "-0.02em" }}>
                Sell Scrap &amp; Waste Direct for Highest Guaranteed Market Rate
              </h2>
              <p style={{ fontSize: 13, color: "#dcfce7", margin: "0 0 16px", opacity: 0.9, lineHeight: 1.5 }}>
                Exposing full PostgreSQL catalog: <strong style={{ color: "#ffffff" }}>{allMaterialsList.length || 150} Canonical Materials</strong> across <strong style={{ color: "#ffffff" }}>{materialCategories.length || 33} Categories</strong> with instant rate estimation &amp; eco offset certificates.
              </p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", fontSize: 12, fontWeight: 700, color: "#f0fdf4" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(0,0,0,0.2)", padding: "4px 10px", borderRadius: 8 }}>⚡ 60-Sec UPI Payout</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(0,0,0,0.2)", padding: "4px 10px", borderRadius: 8 }}>🚚 Free Doorstep Pickup</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(0,0,0,0.2)", padding: "4px 10px", borderRadius: 8 }}>⚖️ Digital Scale Verified</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "rgba(0,0,0,0.2)", padding: "4px 10px", borderRadius: 8 }}>🌱 Carbon Credit Certified</span>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 200 }}>
              <button
                type="button"
                className="neo-btn neo-btn-mint"
                onClick={handleSimulateVisionScan}
                disabled={analyzingPhoto}
                style={{ padding: "12px 18px", fontSize: 13, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "4px 4px 0 #000000" }}
              >
                <Camera size={16} /> {analyzingPhoto ? "Scanning Photo..." : "Scan with Vision AI"}
              </button>
              {pickupCart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab("schedule_pickup")}
                  style={{
                    background: "#ffffff",
                    color: "#152922",
                    border: "2px solid #152922",
                    borderRadius: 10,
                    padding: "10px 16px",
                    fontWeight: 800,
                    fontSize: 12,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    cursor: "pointer"
                  }}
                >
                  <ShoppingBag size={14} /> View Cart ({pickupCart.length}) · ₹{cartTotalValue.toLocaleString("en-IN")}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main E-Commerce Shell Card */}
        <div className="neo-card" style={{ background: "#ffffff", padding: 24, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922", borderRadius: 16 }}>
          
          {/* Quick Scrap Payout Estimator Widget */}
          <div style={{
            background: "#f0fdf4",
            border: "2px solid #152922",
            borderRadius: 14,
            padding: 18,
            marginBottom: 22,
            boxShadow: "3px 3px 0 #152922"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Calculator size={18} color="#15803d" />
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: "#152922" }}>
                  Instant Scrap Payout Calculator &amp; Quick Add
                </h3>
              </div>
              <span style={{ fontSize: 11, fontWeight: 800, color: "#15803d", background: "#dcfce7", padding: "3px 8px", borderRadius: 6, border: "1px solid #166534" }}>
                Live Estimator
              </span>
            </div>

            {(() => {
              const matchingItem = displayedItems.find(i => i.name.toLowerCase().includes(calcSelItem.toLowerCase())) || displayedItems[0];
              const calcRate = matchingItem ? matchingItem.rate : 350;
              const calcUnit = matchingItem ? matchingItem.unit : "kg";
              const totalEst = Math.round(calcQtyInput * calcRate);
              const inCartCalc = matchingItem ? pickupCart.find(i => i.name.toLowerCase().trim() === matchingItem.name.toLowerCase().trim()) : null;

              return (
                <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr 1fr 1fr 1.1fr", gap: 12, alignItems: "center", background: "#ffffff", padding: 14, borderRadius: 12, border: "1.5px solid #152922" }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "#475569", display: "block", marginBottom: 4 }}>Select Material</label>
                    <select
                      value={matchingItem?.name || calcSelItem || ""}
                      onChange={e => setCalcSelItem(e.target.value)}
                      style={{ width: "100%", height: 40, padding: "0 10px", borderRadius: 8, border: "1.5px solid #152922", fontWeight: 800, fontSize: 12, background: "#faf8f5" }}
                    >
                      {displayedItems.slice(0, 35).map(m => (
                        <option key={m.name} value={m.name}>{m.icon} {m.name} — ₹{m.rate}/{m.unit}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "#475569", display: "block", marginBottom: 4 }}>Qty ({calcUnit})</label>
                    <input
                      type="number"
                      min={1}
                      value={calcQtyInput || 1}
                      onChange={e => setCalcQtyInput(Math.max(1, parseFloat(e.target.value) || 1))}
                      style={{ width: "100%", height: 40, padding: "0 10px", borderRadius: 8, border: "1.5px solid #152922", fontWeight: 900, fontSize: 14, textAlign: "center" }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "#475569", display: "block", marginBottom: 4 }}>Grade Grade</label>
                    <div style={{ fontSize: 12, fontWeight: 900, color: "#166534", height: 40, display: "flex", alignItems: "center" }}>
                      {selectedConditionFilter} ({multiplier}x)
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "#475569", display: "block", marginBottom: 4 }}>Total Est. Payout</label>
                    <div style={{ fontSize: 18, fontWeight: 900, color: "#15803d", height: 40, display: "flex", alignItems: "center" }}>
                      ₹ {totalEst.toLocaleString("en-IN")}
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "transparent", display: "block", marginBottom: 4 }}>Action</label>
                    {inCartCalc ? (
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#f0fdf4", border: "1.5px solid #166534", borderRadius: 8, padding: "4px 8px", height: 40 }}>
                        <span style={{ fontSize: 11, fontWeight: 900, color: "#166534" }}>{inCartCalc.qty} {calcUnit} in Cart</span>
                        <button
                          type="button"
                          className="neo-btn"
                          onClick={() => removeFromCart(inCartCalc.id)}
                          style={{ fontSize: 10, padding: "2px 6px", color: "#dc2626" }}
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="neo-btn neo-btn-mint"
                        style={{ width: "100%", height: 40, fontSize: 12, fontWeight: 900, justifyContent: "center" }}
                        onClick={() => {
                          if (matchingItem) {
                            const existing = pickupCart.find(i => i.name.toLowerCase().trim() === matchingItem.name.toLowerCase().trim());
                            if (existing) {
                              setPickupCart(pickupCart.map(i => i.id === existing.id ? { ...i, qty: i.qty + calcQtyInput } : i));
                            } else {
                              const newId = `CRT-${pickupCart.length + 1}-${matchingItem.name.slice(0, 3).toUpperCase()}`;
                              setPickupCart([...pickupCart, { id: newId, name: matchingItem.name, icon: matchingItem.icon, qty: calcQtyInput, unit: calcUnit, rate: matchingItem.rate, condition: selectedConditionFilter }]);
                            }
                            setNotice(`Added ${calcQtyInput} ${calcUnit} of "${matchingItem.name}" to cart for est. ₹${totalEst.toLocaleString("en-IN")}!`);
                          }
                        }}
                      >
                        + Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
          
          {/* Category Shopping Pills Grid / Bar */}
          {materialCategories.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 12, fontWeight: 900, color: "#152922", textTransform: "uppercase", letterSpacing: "0.04em", display: "flex", alignItems: "center", gap: 6 }}>
                  <Layers size={14} color="#166534" /> Shop By BWM Category ({materialCategories.length} Categories Loaded)
                </span>
                {selectedCategoryCode && (
                  <button
                    type="button"
                    onClick={() => { setSelectedCategoryCode(null); setSelectedSubcategoryCode(null); }}
                    style={{ fontSize: 11, fontWeight: 800, color: "#dc2626", background: "#fef2f2", border: "1px solid #fecaca", padding: "2px 8px", borderRadius: 6, cursor: "pointer" }}
                  >
                    Clear Filter ✕
                  </button>
                )}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", maxHeight: 130, overflowY: "auto", paddingBottom: 6 }}>
                <button
                  type="button"
                  onClick={() => { setSelectedCategoryCode(null); setSelectedSubcategoryCode(null); }}
                  style={{
                    fontSize: 12,
                    fontWeight: 800,
                    padding: "6px 14px",
                    borderRadius: 8,
                    border: "2px solid #152922",
                    background: selectedCategoryCode === null ? "#15803d" : "#f0f4f1",
                    color: selectedCategoryCode === null ? "#ffffff" : "#152922",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6
                  }}
                >
                  <span>📦</span> All ({allMaterialsList.length || 150})
                </button>
                {materialCategories.map(cat => {
                  const style = getCatStyle(cat.code);
                  const isSelected = selectedCategoryCode === cat.code;
                  return (
                    <button
                      key={cat.code}
                      type="button"
                      onClick={() => { setSelectedCategoryCode(cat.code); setSelectedSubcategoryCode(null); }}
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: "5px 12px",
                        borderRadius: 8,
                        border: isSelected ? "2px solid #152922" : "1.5px solid #d5e0d9",
                        background: isSelected ? style.color : style.bg,
                        color: isSelected ? "#ffffff" : style.color,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        boxShadow: isSelected ? "2px 2px 0 #152922" : "none"
                      }}
                    >
                      <span>{style.icon}</span>
                      <span>{cat.name}</span>
                      <span style={{ fontSize: 10, background: isSelected ? "rgba(255,255,255,0.25)" : style.badgeBg, padding: "1px 5px", borderRadius: 4, fontWeight: 900 }}>
                        {cat.materials_count || 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Subcategory Drilldown Chips Bar */}
          {activeSubcategories.length > 0 && (
            <div style={{ marginBottom: 18, background: "#f0fdf4", border: "1.5px solid #166534", borderRadius: 12, padding: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 900, color: "#166534", marginBottom: 8, textTransform: "uppercase", display: "flex", alignItems: "center", gap: 6 }}>
                <Filter size={12} /> Subcategories in {materialCategories.find(c => c.code === selectedCategoryCode)?.name}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => setSelectedSubcategoryCode(null)}
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    padding: "4px 10px",
                    borderRadius: 6,
                    border: "1px solid #166534",
                    background: selectedSubcategoryCode === null ? "#166534" : "#ffffff",
                    color: selectedSubcategoryCode === null ? "#ffffff" : "#166534",
                    cursor: "pointer"
                  }}
                >
                  All Subcategories
                </button>
                {activeSubcategories.map((sub) => (
                  <button
                    key={sub.code}
                    type="button"
                    onClick={() => setSelectedSubcategoryCode(sub.code)}
                    style={{
                      fontSize: 11,
                      fontWeight: 800,
                      padding: "4px 10px",
                      borderRadius: 6,
                      border: "1px solid #166534",
                      background: selectedSubcategoryCode === sub.code ? "#166534" : "#ffffff",
                      color: selectedSubcategoryCode === sub.code ? "#ffffff" : "#166534",
                      cursor: "pointer"
                    }}
                  >
                    {sub.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search, Sort & Filter Control Strip */}
          <div style={{ marginBottom: 20, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 260, position: "relative" }}>
                <Search size={16} style={{ position: "absolute", left: 14, top: 15, color: "#61776c" }} />
                <input
                  type="text"
                  placeholder="Search materials by canonical name or Indian yard alias (e.g. 'Laptop', 'Bare Copper Wire', 'Raddi', 'Transformers')..."
                  value={itemSearchQuery}
                  onChange={e => setItemSearchQuery(e.target.value)}
                  style={{ width: "100%", height: 46, paddingLeft: 40, paddingRight: 14, border: "2px solid #152922", borderRadius: 10, fontWeight: 700, fontSize: 13, background: "#faf8f5" }}
                />
                {itemSearchQuery && (
                  <button type="button" onClick={() => { setItemSearchQuery(""); setBackendSearchResults([]); }} style={{ position: "absolute", right: 12, top: 12, background: "none", border: "none", cursor: "pointer", fontWeight: 800, color: "#dc2626" }}>✕</button>
                )}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <select
                  value={sortByRate}
                  onChange={e => setSortByRate(e.target.value as "default" | "high_low" | "low_high")}
                  style={{ height: 46, padding: "0 12px", border: "2px solid #152922", borderRadius: 10, fontWeight: 800, fontSize: 12, background: "#ffffff", cursor: "pointer" }}
                >
                  <option value="default">Sort by: Default Taxonomy</option>
                  <option value="high_low">Price: Highest Rate First</option>
                  <option value="low_high">Price: Lowest Rate First</option>
                </select>
              </div>
            </div>

            {/* Popular Search Tags */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: "#166534" }}>Popular Search Shortcuts:</span>
              {["Dell / HP Laptop", "Bare Copper Wire", "Smartphones", "Populated Motherboard", "Lead-Acid Battery", "Single Door Fridge", "Transformers"].map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setItemSearchQuery(tag)}
                  style={{ fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 6, border: "1px solid #152922", background: itemSearchQuery === tag ? "#166534" : "#f0f4f1", color: itemSearchQuery === tag ? "#ffffff" : "#12231c", cursor: "pointer" }}
                >
                  {tag}
                </button>
              ))}
              {isSearchingMaterials && <span style={{ fontSize: 11, color: "#166534", fontWeight: 800 }}>Searching live backend...</span>}
            </div>
          </div>

          {/* Condition Selector Strip */}
          <div style={{ marginBottom: 22, background: "#faf8f5", border: "2px solid #152922", borderRadius: 12, padding: 14, boxShadow: "2px 2px 0 #152922" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, flexWrap: "wrap", gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 900, color: "#166534", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                Select Material Condition Grade (Live Rate Multiplier)
              </label>
              <span style={{ fontSize: 11, fontWeight: 800, color: "#15803d", background: "#dcfce7", padding: "2px 8px", borderRadius: 6 }}>
                Active Multiplier: {multiplier}x Base Rate
              </span>
            </div>
            <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2 }}>
              {[
                { name: "Like New", mult: "1.10x Rate", desc: "Original, functional, minimal wear" },
                { name: "Good", mult: "1.00x Rate", desc: "Standard working scrap condition" },
                { name: "Used", mult: "0.85x Rate", desc: "Moderate cosmetic wear / aged" },
                { name: "Damaged", mult: "0.65x Rate", desc: "Physical damage / requires repair" },
                { name: "Non-Working", mult: "0.50x Rate", desc: "Parts recovery / raw scrap" },
              ].map(cond => {
                const isSel = selectedConditionFilter === cond.name;
                return (
                  <button
                    key={cond.name}
                    type="button"
                    onClick={() => setSelectedConditionFilter(cond.name)}
                    style={{
                      padding: "8px 14px",
                      borderRadius: 10,
                      border: "2px solid #152922",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      background: isSel ? "#15803d" : "#ffffff",
                      color: isSel ? "#ffffff" : "#12231c",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      gap: 2,
                      boxShadow: isSel ? "3px 3px 0 #152922" : "none"
                    }}
                  >
                    <span style={{ fontSize: 12, fontWeight: 900 }}>{cond.name}</span>
                    <span style={{ fontSize: 10, opacity: 0.9, fontWeight: 700 }}>{cond.mult}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Cards Shopping Grid */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ fontSize: 13, fontWeight: 900, color: "#152922" }}>
              Showing {displayedItems.length} Canonical Material Cards
            </span>
            {selectedCategoryCode && (
              <span style={{ fontSize: 12, fontWeight: 800, color: "#15803d" }}>
                Category: {materialCategories.find(c => c.code === selectedCategoryCode)?.name}
              </span>
            )}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16, marginBottom: 24 }}>
            {displayedItems.map((item, idx) => {
              const catStyle = getCatStyle(item.categoryCode);
              const inCartItem = pickupCart.find(i => i.name.toLowerCase().trim() === item.name.toLowerCase().trim());
              return (
                <div
                  key={idx}
                  className="neo-card dash-card-hover"
                  style={{
                    padding: 0,
                    background: "#ffffff",
                    border: "2px solid #152922",
                    borderRadius: 14,
                    boxShadow: "4px 4px 0 #152922",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    overflow: "hidden"
                  }}
                >
                  {/* Card Visual Header Box */}
                  <div style={{
                    background: `linear-gradient(135deg, ${catStyle.bg} 0%, #ffffff 100%)`,
                    padding: "16px 16px 12px",
                    borderBottom: "1.5px solid #d5e0d9",
                    position: "relative"
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                      <span style={{ fontSize: 32, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))" }}>{item.icon}</span>
                      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                        <span style={{ fontSize: 10, fontWeight: 900, color: catStyle.color, background: catStyle.badgeBg, padding: "3px 8px", borderRadius: 6, border: `1px solid ${catStyle.color}` }}>
                          {item.category}
                        </span>
                        <span style={{ fontSize: 10, fontWeight: 800, color: "#15803d", background: "#dcfce7", padding: "3px 6px", borderRadius: 6 }}>
                          🌱 {item.ecoCO2}kg CO₂
                        </span>
                      </div>
                    </div>
                    <h4 style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 900, color: "#152922", lineHeight: 1.3 }}>{item.name}</h4>
                    {item.subcategory && (
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#475569" }}>{item.subcategory}</div>
                    )}
                  </div>

                  {/* Card Main Info Body */}
                  <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8, flex: 1, justifyContent: "space-between" }}>
                    <div>
                      {/* Price Banner */}
                      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 4 }}>
                        <span style={{ fontSize: 22, fontWeight: 900, color: "#15803d", letterSpacing: "-0.02em" }}>
                          ₹ {item.rate.toLocaleString("en-IN")}
                        </span>
                        <span style={{ fontSize: 12, fontWeight: 800, color: "#61776c" }}>/ {item.unit}</span>
                      </div>

                      <div style={{ fontSize: 10, color: "#61776c", fontFamily: "monospace", fontWeight: 800 }}>
                        CODE: {item.code} · Grade: {selectedConditionFilter}
                      </div>

                      {/* Variants list if available */}
                      {item.variants && item.variants.length > 0 && (
                        <div style={{ marginTop: 6, display: "flex", gap: 4, flexWrap: "wrap" }}>
                          {item.variants.slice(0, 3).map((v: ApiMaterialVariant, vIdx: number) => (
                            <span key={vIdx} style={{ fontSize: 9, fontWeight: 800, background: "#f0f4f1", color: "#152922", padding: "1px 6px", borderRadius: 4, border: "1px solid #d5e0d9" }}>
                              {v.variant_name || v.name}
                            </span>
                          ))}
                          {item.variants.length > 3 && (
                            <span style={{ fontSize: 9, fontWeight: 800, color: "#15803d" }}>+{item.variants.length - 3} more</span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action Bar */}
                    <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                      <button
                        type="button"
                        onClick={() => setSelectedMaterialQuickView(item)}
                        style={{
                          padding: "8px 10px",
                          borderRadius: 8,
                          border: "1.5px solid #152922",
                          background: "#ffffff",
                          color: "#152922",
                          cursor: "pointer",
                          fontWeight: 800,
                          fontSize: 11,
                          display: "flex",
                          alignItems: "center",
                          gap: 4
                        }}
                        title="View Detailed Material Specifications Card"
                      >
                        <Eye size={14} /> Specs
                      </button>

                      {inCartItem ? (
                        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", background: "#f0fdf4", border: "1.5px solid #166534", borderRadius: 8, padding: "2px 6px" }}>
                          <button
                            type="button"
                            onClick={() => {
                              if (inCartItem.qty <= 1) {
                                removeFromCart(inCartItem.id);
                              } else {
                                setPickupCart(pickupCart.map(i => i.id === inCartItem.id ? { ...i, qty: Math.max(1, Math.round((i.qty - 1) * 10) / 10) } : i));
                              }
                            }}
                            style={{ border: "none", background: "#dcfce7", borderRadius: 4, width: 26, height: 26, display: "grid", placeItems: "center", cursor: "pointer", fontWeight: 900, color: "#dc2626" }}
                            title="Decrease quantity"
                          >
                            <Minus size={14} />
                          </button>
                          <span style={{ fontSize: 12, fontWeight: 900, color: "#166534" }}>{inCartItem.qty} {item.unit} in Cart</span>
                          <button
                            type="button"
                            onClick={() => {
                              setPickupCart(pickupCart.map(i => i.id === inCartItem.id ? { ...i, qty: Math.round((i.qty + 1) * 10) / 10 } : i));
                            }}
                            style={{ border: "none", background: "#dcfce7", borderRadius: 4, width: 26, height: 26, display: "grid", placeItems: "center", cursor: "pointer", fontWeight: 900, color: "#166534" }}
                            title="Increase quantity"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="neo-btn neo-btn-mint"
                          style={{ flex: 1, fontSize: 11, padding: "8px 0", justifyContent: "center", gap: 6 }}
                          onClick={() => addToCart(item.name, item.icon, item.rate, item.unit)}
                        >
                          <ShoppingBag size={14} /> + Add to Cart
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky Pickup Cart Bottom Drawer Bar */}
          {pickupCart.length > 0 && (
            <div style={{
              background: "#152922",
              color: "#ffffff",
              padding: "16px 24px",
              borderRadius: 14,
              border: "2px solid #152922",
              boxShadow: "6px 6px 0 #152922",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
              position: "sticky",
              bottom: 16,
              zIndex: 70
            }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 900, color: "#4ade80", textTransform: "uppercase", letterSpacing: "0.04em", display: "flex", alignItems: "center", gap: 6 }}>
                  <ShoppingBag size={14} /> YOUR DOORSTEP PICKUP CART ({pickupCart.length} ITEMS SELECTED)
                </div>
                <div style={{ fontSize: 20, fontWeight: 900, color: "#ffffff", marginTop: 2 }}>
                  Total Est. Payout: <span style={{ color: "#4ade80" }}>₹ {cartTotalValue.toLocaleString("en-IN")}</span>
                  <span style={{ fontSize: 12, color: "#a7f3d0", marginLeft: 12, fontWeight: 700 }}>🌱 CO₂ Offset: ~{totalCartCO2.toFixed(1)} kg</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <button
                  type="button"
                  onClick={() => setPickupCart([])}
                  style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.3)", color: "#f87171", padding: "8px 12px", borderRadius: 8, fontSize: 11, fontWeight: 800, cursor: "pointer" }}
                >
                  Clear Cart
                </button>
                <button
                  type="button"
                  className="neo-btn neo-btn-mint"
                  style={{ padding: "10px 20px", fontSize: 13, fontWeight: 900, gap: 8 }}
                  onClick={() => setActiveTab("schedule_pickup")}
                >
                  Proceed to Doorstep Checkout <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    );
  }

  if (activeTab === "wallet") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, color: "#152922" }}>Wallet &amp; Instant Payout Hub</h2>
            <small style={{ color: "#61776c", fontWeight: 600 }}>Instant 60-second UPI payouts to your verified bank account</small>
          </div>
          <button type="button" className="neo-btn neo-btn-mint" onClick={() => setShowWalletModal(true)} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Wallet size={15} /> Withdraw to UPI
          </button>
        </div>

        <div style={{ background: "linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)", border: "2px solid #152922", borderRadius: 16, padding: 24, marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div>
            <small style={{ fontSize: 11, fontWeight: 900, color: "#166534", textTransform: "uppercase", letterSpacing: "0.06em" }}>AVAILABLE WALLET BALANCE</small>
            <div style={{ fontSize: 38, fontWeight: 900, color: "#14261f", margin: "4px 0" }}>₹ {walletBalance.toLocaleString("en-IN")}.00</div>
            <div style={{ fontSize: 12, color: "#166534", fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
              <CheckCircle2 size={14} color="#16a34a" /> Linked UPI: <strong>{upiId}</strong>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" className="neo-btn neo-btn-primary" style={{ fontSize: 14, padding: "12px 22px" }} onClick={() => { setPayoutMethod("upi"); setShowWalletModal(true); }}>
              Instant UPI Cashout <ArrowRight size={15} />
            </button>
            <button type="button" className="neo-btn" style={{ fontSize: 14, padding: "12px 18px", background: "#ffffff" }} onClick={() => { setPayoutMethod("bank"); setShowWalletModal(true); }}>
              Transfer to Bank
            </button>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h3 style={{ fontSize: 17, fontWeight: 900, margin: 0, color: "#152922" }}>Transaction Ledger</h3>
          <span style={{ fontSize: 11, color: "#61776c", fontWeight: 700 }}>{txLedger.length} Recorded Transactions</span>
        </div>

        <div style={{ display: "grid", gap: 10 }}>
          {txLedger.map((tx, idx) => (
            <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 16, background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 12, transition: "all 0.15s ease" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: tx.type === "credit" ? "#dcfce7" : "#fee2e2", border: "1px solid #152922", display: "grid", placeItems: "center", fontWeight: 900, color: tx.type === "credit" ? "#166534" : "#991b1b" }}>
                  {tx.type === "credit" ? "↓" : "↑"}
                </div>
                <div>
                  <strong style={{ fontSize: 14, display: "block", color: "#14261f" }}>{tx.title}</strong>
                  <small style={{ color: "#61776c", fontWeight: 600 }}>{tx.date} · Verified Ledger Sync</small>
                </div>
              </div>
              <span style={{ fontSize: 16, fontWeight: 900, color: tx.type === "credit" ? "#15803d" : "#b91c1c" }}>
                {tx.amount}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "receipts") {
    const receiptsList = [
      { certNo: "CPCB/FORM6/2026/MAH-0941", date: "04 Sep 2026", items: "12.6 kg E-Scrap & IT Hardware", co2: "112 kg CO₂e Saved", status: "Form-6 Certified", recipient: "Aarav Mehta", weight: "12.6 kg" },
      { certNo: "CPCB/FORM6/2026/MAH-0812", date: "28 Aug 2026", items: "18.0 kg Heavy Metal & Copper", co2: "86 kg CO₂e Saved", status: "Form-6 Certified", recipient: "Aarav Mehta", weight: "18.0 kg" },
      { certNo: "CPCB/FORM6/2026/MAH-0744", date: "14 Aug 2026", items: "68.0 kg Mixed Industrial Scrap", co2: "340 kg CO₂e Saved", status: "Form-6 Certified", recipient: "Aarav Mehta", weight: "68.0 kg" }
    ];

    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, color: "#152922" }}>Receipts &amp; Form-6 Certificates Vault</h2>
            <small style={{ color: "#61776c", fontWeight: 600 }}>Official CPCB-compliant recycling manifests &amp; tax deduction receipts</small>
          </div>
          <span className="platform-badge doorstep" style={{ padding: "4px 10px", fontSize: 11 }}>100% CPCB Verified</span>
        </div>

        <div style={{ display: "grid", gap: 14 }}>
          {receiptsList.map((doc, idx) => (
            <div key={idx} style={{ padding: 20, background: "#faf8f5", border: "2px solid #152922", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                  <strong style={{ fontSize: 16, color: "#152922" }}>{doc.certNo}</strong>
                  <span style={{ fontSize: 10, fontWeight: 900, color: "#15803d", background: "#dcfce7", padding: "3px 8px", borderRadius: 6, border: "1px solid #152922" }}>
                    ✓ {doc.status}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: "#476156", fontWeight: 700 }}>{doc.items} · Issued: {doc.date}</div>
                <div style={{ fontSize: 11, color: "#166534", marginTop: 4, fontWeight: 800 }}>🌱 Environmental Impact: {doc.co2}</div>
              </div>
              <button
                type="button"
                className="neo-btn neo-btn-mint"
                style={{ fontSize: 12, padding: "8px 16px" }}
                onClick={() => {
                  setSelectedCert(doc);
                  setShowCertModal(true);
                }}
              >
                Download Certificate PDF <ArrowRight size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "addresses") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, color: "#152922" }}>Saved Pickup Addresses</h2>
            <small style={{ color: "#61776c", fontWeight: 600 }}>Manage doorstep locations, contact personnel, and driver instructions</small>
          </div>
          <button
            type="button"
            className="neo-btn neo-btn-mint"
            onClick={() => {
              setEditingAddrIndex(null);
              setAddrForm({
                tag: "Primary Residence",
                contactName: "Aarav Mehta",
                contactPhone: "+91 98201 98210",
                flatNo: "",
                streetArea: "",
                landmark: "",
                city: "Mumbai",
                state: "Maharashtra",
                pincode: "400072",
                instructions: "",
                address: "",
                isDefault: false
              });
              setShowAddressModal(true);
            }}
          >
            + Add New Address
          </button>
        </div>

        <div style={{ display: "grid", gap: 16 }}>
          {userAddresses.map((addr, idx) => (
            <div key={addr.id || idx} style={{ padding: 20, background: addr.isDefault ? "#f0fdf4" : "#faf8f5", border: addr.isDefault ? "2.5px solid #16a34a" : "1.5px solid #152922", borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 14 }}>
              <div style={{ flex: 1, minWidth: 280 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <strong style={{ fontSize: 16, color: "#152922" }}>{addr.tag}</strong>
                  {addr.isDefault && (
                    <span style={{ fontSize: 10, fontWeight: 900, color: "#15803d", background: "#dcfce7", padding: "3px 8px", borderRadius: 6, border: "1px solid #152922" }}>
                      ★ Default Pickup Location
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 13, color: "#152922", fontWeight: 700, lineHeight: 1.5, marginBottom: 8 }}>
                  {addr.address}
                </div>
                
                <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 11, fontWeight: 700, color: "#166534" }}>
                  {addr.contactName && <span>👤 Contact: {addr.contactName}</span>}
                  {addr.contactPhone && <span>📞 Phone: {addr.contactPhone}</span>}
                  <span>📮 PIN Code: {addr.pincode}</span>
                </div>

                {addr.instructions && (
                  <div style={{ marginTop: 8, fontSize: 11, fontWeight: 600, color: "#365247", background: "#ffffff", padding: "6px 10px", borderRadius: 6, border: "1px dashed #a7f3d0", display: "inline-block" }}>
                    🚚 <strong>Driver Note:</strong> {addr.instructions}
                  </div>
                )}
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                {!addr.isDefault && (
                  <button type="button" className="neo-btn" style={{ fontSize: 11, padding: "6px 10px" }} onClick={() => handleSetDefaultAddress(idx)}>
                    Set Default
                  </button>
                )}
                <button
                  type="button"
                  className="neo-btn"
                  style={{ fontSize: 11, padding: "6px 12px" }}
                  onClick={() => {
                    setEditingAddrIndex(idx);
                    setAddrForm({
                      tag: addr.tag || "Primary Residence",
                      contactName: addr.contactName || "Aarav Mehta",
                      contactPhone: addr.contactPhone || "+91 98201 98210",
                      flatNo: addr.flatNo || "",
                      streetArea: addr.streetArea || "",
                      landmark: addr.landmark || "",
                      city: addr.city || "Mumbai",
                      state: addr.state || "Maharashtra",
                      pincode: addr.pincode || "400072",
                      instructions: addr.instructions || "",
                      address: addr.address || "",
                      isDefault: addr.isDefault
                    });
                    setShowAddressModal(true);
                  }}
                >
                  Edit Details
                </button>
                <button type="button" className="neo-btn" style={{ fontSize: 11, padding: "6px 10px", color: "#b91c1c", borderColor: "#b91c1c" }} onClick={() => handleDeleteAddress(idx)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "messages") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, color: "#152922" }}>Concierge Chat &amp; Support Desk</h2>
            <small style={{ color: "#61776c", fontWeight: 600 }}>Direct support helpline for doorstep pickups &amp; corporate logistics</small>
          </div>
          <span className="platform-badge doorstep" style={{ padding: "4px 10px", fontSize: 11, display: "flex", alignItems: "center", gap: 6 }}>
            <span className="dash-pulse-dot" /> 24/7 Agent Available
          </span>
        </div>

        {/* Helpline Contact Bar */}
        <div style={{ background: "#faf8f5", border: "2px solid #152922", borderRadius: 14, padding: 18, marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 900, color: "#166534", textTransform: "uppercase" }}>📞 DIRECT PHONE HELPLINE</div>
            <div style={{ fontSize: 18, fontWeight: 900, color: "#15803d", margin: "2px 0" }}>
              <a href="tel:+918655113333" style={{ color: "#15803d", textDecoration: "none" }}>+91-8655113333</a> / <a href="tel:+917710903010" style={{ color: "#15803d", textDecoration: "none" }}>+91-7710903010</a>
            </div>
            <div style={{ fontSize: 12, color: "#61776c", fontWeight: 600 }}>
              Email Support: <a href="mailto:info@bwmgroup.in" style={{ color: "#15803d", fontWeight: 700 }}>info@bwmgroup.in</a>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <a href="tel:+918655113333" className="neo-btn neo-btn-mint" style={{ textDecoration: "none", fontSize: 12, padding: "8px 14px" }}>
              <Phone size={13} /> Call Helpline Now
            </a>
          </div>
        </div>

        {/* Interactive Chat Message Thread Container */}
        <div style={{ background: "#faf8f5", border: "2px solid #152922", borderRadius: 14, padding: 18, marginBottom: 16, maxHeight: 360, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
          {conciergeMessages.map(msg => (
            <div
              key={msg.id}
              style={{
                alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
                maxWidth: "82%",
                padding: "12px 16px",
                borderRadius: 14,
                background: msg.sender === "user" ? "#152922" : "#f0fdf4",
                color: msg.sender === "user" ? "#ffffff" : "#14261f",
                border: msg.sender === "user" ? "1.5px solid #152922" : "1.5px solid #16a34a",
                boxShadow: "2px 2px 0 #152922"
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 900, color: msg.sender === "user" ? "#4ade80" : "#166534", marginBottom: 4 }}>
                {msg.name} · {msg.time}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.4 }}>{msg.text}</div>
            </div>
          ))}
          {isSendingChat && (
            <div style={{ alignSelf: "flex-start", padding: "10px 14px", background: "#f0fdf4", borderRadius: 12, border: "1px solid #16a34a", fontSize: 12, fontStyle: "italic", color: "#166534" }}>
              Officer is typing...
            </div>
          )}
        </div>

        {/* Quick Query Suggestion Chips */}
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 10, marginBottom: 14 }}>
          {[
            "📍 Where is my pickup agent?",
            "💳 Instant UPI Payout Status",
            "⚖️ Bluetooth scale calibration help",
            "📄 Request Form-6 PDF"
          ].map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendConciergeChat(chip)}
              style={{ padding: "6px 12px", borderRadius: 20, fontSize: 11, fontWeight: 800, border: "1.5px solid #152922", background: "#ffffff", color: "#152922", cursor: "pointer", whiteSpace: "nowrap" }}
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Message Input Box */}
        <div style={{ display: "flex", gap: 10 }}>
          <input
            type="text"
            placeholder="Type your message to 24/7 Concierge Officer..."
            value={chatInputText}
            onChange={(e) => setChatInputText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleSendConciergeChat(); }}
            style={{ flex: 1, height: 46, padding: "0 16px", borderRadius: 10, border: "2px solid #152922", fontSize: 14, fontWeight: 600 }}
          />
          <button
            type="button"
            className="neo-btn neo-btn-mint"
            style={{ height: 46, padding: "0 22px", fontSize: 14 }}
            onClick={() => handleSendConciergeChat()}
          >
            Send <ArrowRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  if (activeTab === "profile") {
    return <ProfileAccountCenter role="user" setNotice={setNotice} />;
  }

  return (
    <>
      {/* Smart Welcome Header with Profile Completion & Urgency Alert */}
      <div className="saledash-greeting" style={{ marginBottom: 20 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
            <span className="platform-badge doorstep" style={{ padding: "3px 10px", fontSize: 11 }}>
              ✓ Verified Individual Recycler
            </span>
            <span style={{ fontSize: 11, fontWeight: 800, color: "#16803d", background: "#dcfce7", padding: "3px 10px", borderRadius: 8, border: "1px solid #152922" }}>
              85% Profile Complete
            </span>
            <span style={{ fontSize: 11, fontWeight: 800, color: "#92400e", background: "#fef3c7", padding: "3px 10px", borderRadius: 8, border: "1px solid #152922", display: "flex", alignItems: "center", gap: 5 }}>
              <span className="dash-pulse-dot" style={{ background: "#f59e0b" }} /> 2 Items Need Attention
            </span>
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 900, letterSpacing: "-0.04em", margin: "4px 0 2px" }}>
            Good morning, Aarav 👋
          </h1>
          <p style={{ color: "#61776c", fontSize: 14, margin: 0 }}>
            Andheri East, Mumbai · Instant UPI Payouts Enabled
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button type="button" className="neo-btn neo-btn-mint" onClick={() => setShowVisionModal(true)}>
            <Sparkles size={15} /> Vision AI Valuation
          </button>
          <button type="button" className="neo-btn neo-btn-primary" onClick={() => setShowScheduleModal(true)}>
            <Zap size={15} color="#4ade80" /> Schedule Pickup
          </button>
        </div>
      </div>

      {/* ACTION CENTER — "NEEDS YOUR ATTENTION" COMPONENT */}
      <div className="neo-card" style={{ background: "#ffffff", padding: 20, border: "2px solid #152922", boxShadow: "4px 4px 0 #152922", marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span className="action-badge action-badge-urgent">
              <span className="dash-pulse-dot" style={{ background: "#ef4444" }} /> ACTION CENTER
            </span>
            <h3 style={{ fontSize: 16, fontWeight: 900, margin: 0, color: "#14261f" }}>
              Needs Your Attention (3 Actions)
            </h3>
          </div>
          <small style={{ color: "#61776c", fontWeight: 700 }}>Prioritized by Urgency</small>
        </div>

        <div style={{ display: "grid", gap: 10 }}>
          {/* Urgent Action 1 */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "#fef2f2", border: "1.5px solid #ef4444", borderRadius: 12, flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="action-badge action-badge-urgent">URGENT</span>
              <div>
                <strong style={{ fontSize: 13, color: "#991b1b", display: "block" }}>Confirm Revised Valuation of ₹7,200 for Dell Inspiron 15</strong>
                <small style={{ color: "#7f1d1d" }}>Field Agent Gaurav updated initial estimate after digital scale weighing</small>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" className="neo-btn neo-btn-mint" style={{ padding: "6px 14px", fontSize: 12 }} onClick={() => setNotice("Acceptance recorded! ₹7,200 credited to wallet.")}>
                Accept ₹7,200
              </button>
              <button type="button" className="neo-btn" style={{ padding: "6px 12px", fontSize: 12, background: "#ffffff" }} onClick={() => setNotice("Rejection logged. Concierge will call you within 30 mins.")}>
                Decline
              </button>
            </div>
          </div>

          {/* Today Action 2 */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "#fef3c7", border: "1.5px solid #f59e0b", borderRadius: 12, flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="action-badge action-badge-today">TODAY</span>
              <div>
                <strong style={{ fontSize: 13, color: "#92400e", display: "block" }}>Pickup Agent Gaurav En Route (ETA 14 Mins)</strong>
                <small style={{ color: "#78350f" }}>Arriving today 10:30 AM – 12:30 PM · Keep arrival OTP ready</small>
              </div>
            </div>
            <button type="button" className="neo-btn neo-btn-primary" style={{ padding: "6px 14px", fontSize: 12 }} onClick={() => setShowLiveTracking(true)}>
              Track Pickup · OTP: <b style={{ color: "#4ade80" }}>4819</b>
            </button>
          </div>

          {/* Upcoming Action 3 */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "#e0f2fe", border: "1.5px solid #0284c7", borderRadius: 12, flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="action-badge action-badge-info">INFO</span>
              <div>
                <strong style={{ fontSize: 13, color: "#0c4a6e", display: "block" }}>CPCB Recycling Certificate #CERT-98214 Ready</strong>
                <small style={{ color: "#0369a1" }}>Official Form-6 document issued for your 246 kg scrap recycling</small>
              </div>
            </div>
            <button type="button" className="neo-btn neo-btn-cyan" style={{ padding: "6px 14px", fontSize: 12 }} onClick={() => setActiveTab("receipts")}>
              Download PDF
            </button>
          </div>
        </div>
      </div>

      {/* "DO IT AGAIN" — REPEAT / RESELL QUICK SHORTCUTS */}
      <div className="neo-card" style={{ background: "#faf8f5", padding: 20, border: "2px solid #152922", boxShadow: "4px 4px 0 #152922", marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 900, margin: 0, color: "#14261f" }}>
              Do It Again — Repeat Previous Recycling
            </h3>
            <small style={{ color: "#61776c" }}>Quick 1-click re-booking based on your past items</small>
          </div>
          <span className="platform-badge doorstep">1-Click Fast Re-booking</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {/* Repeat Item 1 */}
          <div className="category-card-hover" style={{ padding: 16, background: "#ffffff", border: "1.5px solid #152922", borderRadius: 14, boxShadow: "2px 2px 0 #152922" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 24 }}>💻</span>
              <div>
                <strong style={{ fontSize: 14, color: "#14261f", display: "block" }}>Dell Inspiron 15</strong>
                <small style={{ color: "#61776c" }}>Previous Payout: ₹ 3,400</small>
              </div>
            </div>
            <button type="button" className="neo-btn neo-btn-mint" style={{ width: "100%", justifyContent: "center", padding: "6px 0", fontSize: 12 }} onClick={() => { addToCart("Dell Inspiron 15", "💻", 3400, "unit"); setActiveTab("schedule_pickup"); }}>
              Sell Again at ₹3,400 →
            </button>
          </div>

          {/* Repeat Item 2 */}
          <div className="category-card-hover" style={{ padding: 16, background: "#ffffff", border: "1.5px solid #152922", borderRadius: 14, boxShadow: "2px 2px 0 #152922" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 24 }}>🔌</span>
              <div>
                <strong style={{ fontSize: 14, color: "#14261f", display: "block" }}>Heavy Copper Wire</strong>
                <small style={{ color: "#61776c" }}>Previous Payout: ₹ 1,680</small>
              </div>
            </div>
            <button type="button" className="neo-btn neo-btn-mint" style={{ width: "100%", justifyContent: "center", padding: "6px 0", fontSize: 12 }} onClick={() => { addToCart("Bare Copper Wire", "🔌", 420, "kg"); setActiveTab("schedule_pickup"); }}>
              Sell Again at ₹420/kg →
            </button>
          </div>

          {/* Repeat Item 3 */}
          <div className="category-card-hover" style={{ padding: 16, background: "#ffffff", border: "1.5px solid #152922", borderRadius: 14, boxShadow: "2px 2px 0 #152922" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ fontSize: 24 }}>🔋</span>
              <div>
                <strong style={{ fontSize: 14, color: "#14261f", display: "block" }}>Lead Acid Battery</strong>
                <small style={{ color: "#61776c" }}>Previous Payout: ₹ 1,275</small>
              </div>
            </div>
            <button type="button" className="neo-btn neo-btn-mint" style={{ width: "100%", justifyContent: "center", padding: "6px 0", fontSize: 12 }} onClick={() => { addToCart("Lead Battery Unit", "🔋", 85, "kg"); setActiveTab("schedule_pickup"); }}>
              Sell Again at ₹85/kg →
            </button>
          </div>
        </div>
      </div>

      {/* 4 Stat Cards Grid matching Screenshots */}
      <div className="metric-grid-4">

        <div className="metric-card-saledash" onClick={() => setActiveTab("my_pickups")} style={{ cursor: "pointer" }}>
          <div className="metric-card-top">
            <div className="metric-icon-box mint"><Truck size={20} /></div>
            <span className="metric-pill-tag pos">+3 this month</span>
          </div>
          <h3>18 completed</h3>
          <small>Total pickups</small>
        </div>

        <div className="metric-card-saledash" onClick={() => setActiveTab("sell_material")} style={{ cursor: "pointer" }}>
          <div className="metric-card-top">
            <div className="metric-icon-box cyan"><Package size={20} /></div>
            <span className="metric-pill-tag pos">+18 kg last drop</span>
          </div>
          <h3>246 kg</h3>
          <small>Scrap recycled</small>
        </div>

        <div className="metric-card-saledash" onClick={() => setActiveTab("receipts")} style={{ cursor: "pointer" }}>
          <div className="metric-card-top">
            <div className="metric-icon-box amber"><Flame size={20} /></div>
            <span className="metric-pill-tag pos">Top 8% green household</span>
          </div>
          <h3>112 kg CO₂e</h3>
          <small>Carbon offset</small>
        </div>

        <div className="metric-card-saledash" onClick={() => setActiveTab("wallet")} style={{ cursor: "pointer" }}>
          <div className="metric-card-top">
            <div className="metric-icon-box lavender"><Wallet size={20} /></div>
            <span className="metric-pill-tag pos">Ready for instant UPI transfer</span>
          </div>
          <h3>₹ {walletBalance.toLocaleString("en-IN")}</h3>
          <small>Wallet balance</small>
        </div>
      </div>

      {/* Middle Row: WAVE CURVE SVG CHART + 8-MONTH BARS (Left) & YOUR NEXT ACTIVITY (Right) */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 24, marginBottom: 28 }}>
        {/* Left: Combined Wave Curve Graph & 8-Month Vertical Bars */}
        <div className="saledash-chart-card">
          <div className="chart-header">
            <div>
              <span style={{ fontSize: 11, fontWeight: 800, color: "#61776c", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Circular Economy Metrics
              </span>
              <h2 style={{ fontSize: 22, fontWeight: 800, margin: "4px 0 2px", letterSpacing: -0.5 }}>
                Your circularity impact
              </h2>
              <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                {[
                  { id: "compliant", label: "100% compliant" },
                  { id: "ewaste", label: "E-waste & metals" },
                  { id: "form6", label: "Form-6 issued" }
                ].map(tag => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => {
                      const next = activeMetricFilter === tag.id ? "all" : tag.id;
                      setActiveMetricFilter(next);
                      setNotice(`Filter tag "${tag.label}" ${next === "all" ? "cleared" : "active"}.`);
                    }}
                    className={`metric-pill-tag pos ${activeMetricFilter === tag.id ? "active-filter" : ""}`}
                    style={{
                      cursor: "pointer",
                      border: activeMetricFilter === tag.id ? "1.5px solid #15803d" : "1px solid #bbf7d0",
                      background: activeMetricFilter === tag.id ? "#dcfce7" : "#f0fdf4",
                      fontWeight: 800,
                      transition: "all 0.2s ease"
                    }}
                  >
                    {activeMetricFilter === tag.id ? "✓ " : ""}{tag.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#15803d" }}>
                {currentTfData.totalKg.toLocaleString("en-IN")} kg
              </div>
              <div style={{ fontSize: 12, color: "#61776c", fontWeight: 600 }}>
                Recycled across {currentTfData.pickups} pickups
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#14261f", marginTop: 4 }}>
                ₹ {currentTfData.totalPayout.toLocaleString("en-IN")}
              </div>
              <div style={{ fontSize: 11, color: "#61776c" }}>Total payouts earned</div>
            </div>
          </div>

          {/* Timeframe Selector Pills */}
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
            <div className="chart-timeframe-pills">
              {["1d", "7d", "30d", "16m", "Max"].map(tf => (
                <button
                  key={tf}
                  type="button"
                  className={`chart-tf-btn ${timeframe === tf ? "active" : ""}`}
                  onClick={() => {
                    setTimeframe(tf);
                    const data = timeframeData[tf];
                    setNotice(`Timeframe updated to ${tf}: Payouts ₹${data.totalPayout.toLocaleString("en-IN")}`);
                  }}
                  style={{
                    cursor: "pointer",
                    padding: "6px 12px",
                    fontWeight: 800,
                    borderRadius: 8,
                    transition: "transform 0.15s ease"
                  }}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* SIGNATURE WAVE CURVE SVG GRAPH WITH FLOATING TOOLTIP */}
          <div className="chart-svg-wrap">
            <svg viewBox="0 0 500 160" width="100%" height="160" style={{ overflow: "visible" }}>
              <defs>
                <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4ade80" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#4ade80" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d={currentTfData.wavePath}
                fill="none"
                stroke="#152922"
                strokeWidth="3.5"
                style={{ transition: "d 0.5s ease" }}
              />
              <path
                d={`${currentTfData.wavePath} L 490 155 L 10 155 Z`}
                fill="url(#chartFill)"
                style={{ transition: "d 0.5s ease" }}
              />
              {/* Glowing Interactive Checkpoint Circles */}
              <circle
                cx="160"
                cy="90"
                r="6"
                fill="#ffffff"
                stroke="#152922"
                strokeWidth="2.5"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setSelectedMonthIdx(2);
                  setNotice("Inspecting March 2026 data checkpoint.");
                }}
              />
              <circle
                cx="310"
                cy="50"
                r="7"
                fill="#4ade80"
                stroke="#152922"
                strokeWidth="2.5"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setSelectedMonthIdx(5);
                  setNotice("Inspecting June 2026 peak volume checkpoint.");
                }}
              />
              <circle
                cx="430"
                cy="80"
                r="6"
                fill="#ffffff"
                stroke="#152922"
                strokeWidth="2.5"
                style={{ cursor: "pointer" }}
                onClick={() => {
                  setSelectedMonthIdx(6);
                  setNotice("Inspecting July 2026 data checkpoint.");
                }}
              />
            </svg>

            {/* Floating Dark Tooltip Card */}
            <div
              className="floating-tooltip-card"
              style={{
                transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
              }}
            >
              <span>{selectedMonthData.date}</span>
              <b>₹{selectedMonthData.payout.toLocaleString("en-IN")}</b>
              <small style={{ color: "#a7f3d0" }}>{selectedMonthData.items}</small>
            </div>
          </div>

          {/* 8-Month Vertical Green Gradient Bars */}
          <div style={{ marginTop: 20, padding: "16px 0 8px", borderTop: "1px dashed #d5e0d9", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", height: 140, padding: "0 12px", position: "relative" }}>
              {monthlyMetrics.map((item, idx) => {
                const isActive = selectedMonthIdx === idx;
                const isHovered = hoveredMonthIdx === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setSelectedMonthIdx(idx);
                      setNotice(`Selected ${item.month} 2026: ${item.kg} kg recycled (₹${item.payout.toLocaleString("en-IN")})`);
                    }}
                    onMouseEnter={() => setHoveredMonthIdx(idx)}
                    onMouseLeave={() => setHoveredMonthIdx(null)}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 6,
                      flex: 1,
                      cursor: "pointer",
                      position: "relative",
                      zIndex: isActive || isHovered ? 10 : 1
                    }}
                  >
                    {/* Hover Floating Mini Badge */}
                    {(isHovered || isActive) && (
                      <div
                        style={{
                          position: "absolute",
                          top: -32,
                          background: isActive ? "#152922" : "#1e3a30",
                          color: "#ffffff",
                          fontSize: 10,
                          fontWeight: 800,
                          padding: "3px 8px",
                          borderRadius: 6,
                          whiteSpace: "nowrap",
                          boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
                          border: "1px solid #4ade80",
                          zIndex: 20,
                          pointerEvents: "none"
                        }}
                      >
                        {item.month}: {item.kg} kg (₹{item.payout.toLocaleString("en-IN")})
                      </div>
                    )}

                    <div style={{ fontSize: 10, fontWeight: 800, color: isActive ? "#15803d" : isHovered ? "#16a34a" : "#71887c" }}>
                      {item.kg} kg
                    </div>
                    <div
                      style={{
                        width: "55%",
                        maxWidth: 34,
                        height: item.height,
                        background: isActive
                          ? "linear-gradient(180deg, #10b981 0%, #059669 100%)"
                          : isHovered
                          ? "linear-gradient(180deg, #6ee7b7 0%, #34d399 100%)"
                          : "linear-gradient(180deg, #a7f3d0 0%, #6ee7b7 100%)",
                        borderRadius: "8px 8px 3px 3px",
                        border: isActive ? "2px solid #152922" : "1.5px solid #152922",
                        boxShadow: isActive ? "3px 3px 0 #152922" : isHovered ? "2px 2px 0 #152922" : "none",
                        transform: isActive ? "scale(1.08)" : isHovered ? "scale(1.04)" : "scale(1)",
                        transformOrigin: "bottom",
                        transition: "all 0.22s cubic-bezier(0.16, 1, 0.3, 1)"
                      }}
                    />
                    <span style={{ fontSize: 12, fontWeight: isActive ? 900 : 700, color: isActive ? "#152922" : "#61776c" }}>
                      {item.short}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Selected Month Itemized Breakdown Card */}
            <div
              style={{
                marginTop: 16,
                padding: "12px 16px",
                background: "#f0fdf4",
                border: "1.5px solid #152922",
                borderRadius: 12,
                boxShadow: "3px 3px 0 #152922",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 10,
                transition: "all 0.3s ease"
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="platform-badge doorstep" style={{ fontSize: 10, padding: "2px 8px", fontWeight: 900 }}>
                    {selectedMonthData.month} 2026 Selected
                  </span>
                  <strong style={{ fontSize: 14, color: "#152922" }}>
                    {selectedMonthData.kg} kg Recycled · ₹{selectedMonthData.payout.toLocaleString("en-IN")} Earned
                  </strong>
                </div>
                <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                  {selectedMonthData.breakdown.map((bItem, bIdx) => (
                    <span
                      key={bIdx}
                      style={{
                        padding: "3px 8px",
                        background: "#ffffff",
                        border: "1px solid #152922",
                        borderRadius: 6,
                        fontSize: 11,
                        fontWeight: 800,
                        color: "#166534"
                      }}
                    >
                      {bItem}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setNotice(`Downloading CPCB Form-6 Official Receipt for ${selectedMonthData.month} 2026...`)}
                className="neo-btn neo-btn-mint"
                style={{ padding: "6px 12px", fontSize: 11, fontWeight: 900, whiteSpace: "nowrap" }}
              >
                📜 Download {selectedMonthData.month} Receipt
              </button>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14, paddingTop: 10, borderTop: "1px solid #f0f4f1", fontSize: 12, fontWeight: 700, color: "#4b6358" }}>
              <span>Monthly recycling volume distribution ({selectedMonthData.month} selected)</span>
              <span className="metric-pill-tag pos">Avg 30.7 kg / pickup</span>
            </div>
          </div>
        </div>

        {/* Right: Your Next Activity Card */}
        <div className="tracking-timeline-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="tracking-header">
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>Your next activity</h3>
                <small style={{ color: "#61776c", fontWeight: 600 }}>Live booking status</small>
              </div>
              <span className="metric-pill-tag pos">3 Active items</span>
            </div>

            <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
              {/* Row 1 */}
              <div
                style={{
                  padding: 14,
                  background: "#fbf9f4",
                  border: "1.5px solid #152922",
                  borderRadius: 14,
                  boxShadow: "2px 2px 0 #152922",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#16a34a" }} />
                    <strong style={{ fontSize: 13, color: "#12231c" }}>Scheduled for today</strong>
                  </div>
                  <div style={{ fontSize: 12, color: "#61776c", marginTop: 3 }}>
                    11:30 AM · Doorstep collection · <b style={{ color: "#0f766e" }}>OTP: 4819</b>
                  </div>
                </div>
                <button
                  type="button"
                  className="neo-btn neo-btn-mint"
                  style={{ padding: "6px 12px", fontSize: 11, fontWeight: 800 }}
                  onClick={() => setShowLiveTracking(true)}
                >
                  Track pickup
                </button>
              </div>

              {/* Row 2 */}
              <div
                style={{
                  padding: 14,
                  background: "#fbf9f4",
                  border: "1.5px solid #152922",
                  borderRadius: 14,
                  boxShadow: "2px 2px 0 #152922",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#f59e0b" }} />
                    <strong style={{ fontSize: 13, color: "#12231c" }}>Pending QC report</strong>
                  </div>
                  <div style={{ fontSize: 12, color: "#61776c", marginTop: 3 }}>
                    Metals batch · Est. ₹1,420
                  </div>
                </div>
                <button
                  type="button"
                  className="neo-btn"
                  style={{ padding: "6px 12px", fontSize: 11, fontWeight: 800, background: "#ffffff" }}
                  onClick={() => setNotice("Metals batch #BM-98214 QC report: 100% pure copper & aluminum verified. Final credit scheduled within 2 hrs.")}
                >
                  View details
                </button>
              </div>

              {/* Row 3 */}
              <div
                style={{
                  padding: 14,
                  background: "#fbf9f4",
                  border: "1.5px solid #152922",
                  borderRadius: 14,
                  boxShadow: "2px 2px 0 #152922",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#38bdf8" }} />
                    <strong style={{ fontSize: 13, color: "#12231c" }}>Ready for withdrawal</strong>
                  </div>
                  <div style={{ fontSize: 12, color: "#61776c", marginTop: 3 }}>
                    ₹ {walletBalance.toLocaleString("en-IN")} in wallet
                  </div>
                </div>
                <button
                  type="button"
                  className="neo-btn neo-btn-primary"
                  style={{ padding: "6px 12px", fontSize: 11, fontWeight: 800 }}
                  onClick={() => setShowWalletModal(true)}
                >
                  Withdraw now
                </button>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 16, paddingTop: 12, borderTop: "1px dashed #d5e0d9", display: "flex", justifyContent: "space-between", fontSize: 12, color: "#61776c" }}>
            <span>Verified Green Recycler</span>
            <span style={{ fontWeight: 800, color: "#166534" }}>CPCB Form-6 Active</span>
          </div>
        </div>
      </div>

      {/* Bottom Row: 4 Module Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
        {/* Module 1 */}
        <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="metric-icon-box cyan" style={{ marginBottom: 14 }}><Truck size={20} /></div>
            <h4 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 6px", color: "#12231c" }}>Pickup tracking</h4>
            <p style={{ fontSize: 13, color: "#61776c", lineHeight: 1.5, margin: 0 }}>
              Real-time GPS status, agent vehicle live location, and OTP verification at pickup.
            </p>
          </div>
          <button
            type="button"
            className="neo-btn neo-btn-cyan"
            style={{ width: "100%", marginTop: 18, justifyContent: "center" }}
            onClick={() => setActiveTab("my_pickups")}
          >
            My Pickups &amp; Live Tracking <ArrowRight size={14} />
          </button>
        </div>

        {/* Module 2 */}
        <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="metric-icon-box mint" style={{ marginBottom: 14 }}><Wallet size={20} /></div>
            <h4 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 6px", color: "#12231c" }}>Wallet &amp; receipts</h4>
            <p style={{ fontSize: 13, color: "#61776c", lineHeight: 1.5, margin: 0 }}>
              Instant UPI payouts to GPay, PhonePe, or Paytm with Form-6 tax receipts.
            </p>
          </div>
          <button
            type="button"
            className="neo-btn neo-btn-mint"
            style={{ width: "100%", marginTop: 18, justifyContent: "center" }}
            onClick={() => setActiveTab("wallet")}
          >
            Wallet &amp; Payout Hub <ArrowRight size={14} />
          </button>
        </div>

        {/* Module 3 */}
        <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="metric-icon-box amber" style={{ marginBottom: 14 }}><Sparkles size={20} /></div>
            <h4 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 6px", color: "#12231c" }}>Sell material</h4>
            <p style={{ fontSize: 13, color: "#61776c", lineHeight: 1.5, margin: 0 }}>
              Schedule a pickup in 60 seconds with live photo estimation and AI grading.
            </p>
          </div>
          <button
            type="button"
            className="neo-btn neo-btn-amber"
            style={{ width: "100%", marginTop: 18, justifyContent: "center" }}
            onClick={() => setActiveTab("sell_material")}
          >
            Go to Sell Material <ArrowRight size={14} />
          </button>
        </div>

        {/* Module 4 */}
        <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="metric-icon-box lavender" style={{ marginBottom: 14 }}><MessageCircle size={20} /></div>
            <h4 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 6px", color: "#12231c" }}>Support, always close</h4>
            <p style={{ fontSize: 13, color: "#61776c", lineHeight: 1.5, margin: 0 }}>
              24/7 dedicated recycling concierge for rate queries and enterprise pickups.
            </p>
          </div>
          <button
            type="button"
            className="neo-btn neo-btn-lavender"
            style={{ width: "100%", marginTop: 18, justifyContent: "center" }}
            onClick={() => setActiveTab("messages")}
          >
            Chat with Concierge <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* FINAL SECTION: BWM PICKUP & REGIONAL NETWORK RADAR MAP */}
      <div style={{ marginTop: 32, marginBottom: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 900, marginBottom: 8, color: "#152922" }}>
          Pickup &amp; BWM Regional Network Radar
        </h3>
        <p style={{ fontSize: 12, color: "#61776c", marginTop: -4, marginBottom: 12 }}>
          Live regional collection coverage and nearest doorstep field hubs
        </p>
        <NetworkMap
          variant="b2c"
          onSelectMarker={(marker) => setNotice(`Selected regional pickup hub: ${marker.name}`)}
        />
      </div>

      {/* MODALS: LIVE TRACKING, WALLET WITHDRAWAL, VISION AI SCANNER, FAST SCHEDULE */}
      {showLiveTracking && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "grid", placeItems: "center", zIndex: 100, padding: 20 }}>
          <div className="neo-card" style={{ width: "100%", maxWidth: 520, background: "#ffffff", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: "1px dashed #c9d8d0", paddingBottom: 12 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Live Doorstep Tracking</h3>
                <small style={{ color: "#61776c" }}>Job #BK-98214 · Assigned Agent: Vikram Singh</small>
              </div>
              <button type="button" onClick={() => setShowLiveTracking(false)} className="neo-btn" style={{ padding: 6 }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ background: "#dcfce7", border: "1.5px solid #152922", borderRadius: 14, padding: 16, marginBottom: 16, textAlign: "center" }}>
              <span style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#166534" }}>
                YOUR PICKUP VERIFICATION OTP
              </span>
              <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: 6, color: "#152922", margin: "6px 0" }}>
                4819
              </div>
              <small style={{ color: "#14532d", fontWeight: 600 }}>
                Share this OTP with field executive only when materials are weighed.
              </small>
            </div>

            <div className="vertical-track">
              <div className="track-step done">
                <div className="track-node"><Check size={12} /></div>
                <div className="track-info">
                  <strong>Pickup Confirmed</strong>
                  <span>09:15 AM</span>
                </div>
              </div>
              <div className="track-step done">
                <div className="track-node"><Check size={12} /></div>
                <div className="track-info">
                  <strong>Agent Dispatched (Vikram Singh)</strong>
                  <span>10:45 AM</span>
                </div>
              </div>
              <div className="track-step active">
                <div className="track-node"><Truck size={12} /></div>
                <div className="track-info">
                  <strong>Out for Pickup (2.4 km away)</strong>
                  <span style={{ color: "#0284c7", fontWeight: 700 }}>Arriving ~11:30 AM</span>
                </div>
              </div>
              <div className="track-step">
                <div className="track-node">4</div>
                <div className="track-info">
                  <strong>Digital Weighment &amp; Payout</strong>
                  <span>Pending</span>
                </div>
              </div>
            </div>

            <button type="button" className="neo-btn neo-btn-primary" style={{ width: "100%", marginTop: 12 }} onClick={() => setShowLiveTracking(false)}>
              Close Live Map
            </button>
          </div>
        </div>
      )}

      {showWalletModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "grid", placeItems: "center", zIndex: 100, padding: 20 }}>
          <div className="neo-card" style={{ width: "100%", maxWidth: 480, background: "#ffffff", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: "1px dashed #c9d8d0", paddingBottom: 12 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Instant UPI Withdrawal</h3>
                <small style={{ color: "#61776c" }}>Available Balance: ₹{walletBalance.toLocaleString("en-IN")}</small>
              </div>
              <button type="button" onClick={() => setShowWalletModal(false)} className="neo-btn" style={{ padding: 6 }}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleWithdrawUPI}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, fontWeight: 800, color: "#2d4439", display: "block", marginBottom: 6 }}>Transfer Amount (₹)</label>
                <input
                  type="number"
                  value={withdrawAmount || ""}
                  onChange={e => setWithdrawAmount(e.target.value)}
                  max={walletBalance}
                  min={1}
                  required
                  style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 12, fontWeight: 700 }}
                />
              </div>

              <div style={{ marginBottom: 18 }}>
                <label style={{ fontSize: 12, fontWeight: 800, color: "#2d4439", display: "block", marginBottom: 6 }}>Recipient UPI ID (GPay / PhonePe / Paytm)</label>
                <input
                  type="text"
                  value={upiId || ""}
                  onChange={e => setUpiId(e.target.value)}
                  required
                  style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 12, fontWeight: 700 }}
                />
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <button type="button" className="neo-btn" style={{ flex: 1 }} onClick={() => setShowWalletModal(false)}>Cancel</button>
                <button type="submit" className="neo-btn neo-btn-mint" style={{ flex: 2 }} disabled={withdrawing}>
                  {withdrawing ? "Processing UPI..." : `Transfer ₹${withdrawAmount || 0} Now`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showVisionModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "grid", placeItems: "center", zIndex: 100, padding: 20 }}>
          <div className="neo-card" style={{ width: "100%", maxWidth: 540, background: "#ffffff", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: "1px dashed #c9d8d0", paddingBottom: 12 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Vision AI Material Valuation</h3>
                <small style={{ color: "#61776c" }}>CPCB Certified Grading Model</small>
              </div>
              <button type="button" onClick={() => setShowVisionModal(false)} className="neo-btn" style={{ padding: 6 }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ border: "2px dashed #152922", borderRadius: 16, padding: 20, textAlign: "center", background: "#fbf9f4", marginBottom: 16 }}>
              <Camera size={32} color="#152922" style={{ margin: "0 auto 10px" }} />
              <p style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 700 }}>Take or upload a real photo of laptops, cables, batteries, paper, or metals</p>

              <input
                type="file"
                id="vision-file-upload-input"
                accept="image/*"
                onChange={handleImageFileChange}
                style={{ display: "none" }}
              />

              <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="neo-btn neo-btn-mint"
                  onClick={() => document.getElementById("vision-file-upload-input")?.click()}
                  disabled={analyzingPhoto}
                  style={{ display: "flex", alignItems: "center", gap: 6 }}
                >
                  <Upload size={14} /> Upload Image File
                </button>
                <button
                  type="button"
                  className="neo-btn"
                  onClick={handleSimulateVisionScan}
                  disabled={analyzingPhoto}
                  style={{ display: "flex", alignItems: "center", gap: 6 }}
                >
                  {analyzingPhoto ? <RefreshCw size={14} className="spin" /> : <Sparkles size={14} />}
                  {analyzingPhoto ? "Inspecting..." : "Demo Inspection"}
                </button>
              </div>

              {imageFileName && (
                <small style={{ display: "block", marginTop: 8, color: "#152922", fontWeight: 700 }}>
                  Selected File: {imageFileName}
                </small>
              )}

              {visionResult && (() => {
                const vr = visionResult as VisionResultState;
                return (
                  <div style={{ marginTop: 16, padding: 14, background: "#ffffff", border: "1.5px solid #152922", borderRadius: 12, textAlign: "left" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 13, color: "#166534" }}>
                      <span>{vr.primary_classification?.display_name || vr.detected_brand || "Material Detected"}</span>
                      <span>Confidence: {Math.round((vr.primary_classification?.confidence_score || vr.confidence_score || 0.94) * 100)}%</span>
                    </div>
                    <div style={{ marginTop: 6, fontSize: 12, color: "#365446" }}>
                      Code: <strong>{vr.primary_classification?.material_code || "EW.COMP.LAPTOP_GAMING"}</strong> · Verified DB: <span style={{ color: "#15803d", fontWeight: 800 }}>✓ Canonical</span>
                    </div>
                    <div style={{ marginTop: 4, fontSize: 12, color: "#365446" }}>
                      Condition Grade: <strong>{vr.primary_classification?.condition_grade || vr.condition_grade || "GOOD"}</strong> · CO2 Offset: <strong>{vr.primary_classification?.eco_co2_savings_kg || 12.4} kg</strong>
                    </div>
                    {vr.quality_report && (
                      <div style={{ marginTop: 6, fontSize: 11, color: "#61776c", background: "#f8faf9", padding: "6px 8px", borderRadius: 6 }}>
                        Quality Score: {vr.quality_report.quality_score} · Resolution: {vr.quality_report.resolution_status}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {visionResult ? (
              <button
                type="button"
                className="neo-btn neo-btn-mint"
                style={{ width: "100%", padding: "12px", fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
                onClick={handleAddVisionResultToCart}
              >
                <Plus size={16} /> Add AI Verified Material to Pickup Cart <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="button"
                className="neo-btn neo-btn-primary"
                style={{ width: "100%" }}
                onClick={() => { setShowVisionModal(false); setShowScheduleModal(true); }}
              >
                Proceed to Schedule with AI Estimate <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      )}

      {showScheduleModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "grid", placeItems: "center", zIndex: 100, padding: 20 }}>
          <div className="neo-card" style={{ width: "100%", maxWidth: 500, background: "#ffffff", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: "1px dashed #c9d8d0", paddingBottom: 12 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Schedule Doorstep Scrap Pickup</h3>
                <small style={{ color: "#61776c" }}>Free doorstep inspection &amp; digital weighing</small>
              </div>
              <button type="button" onClick={() => setShowScheduleModal(false)} className="neo-btn" style={{ padding: 6 }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 800, color: "#2d4439", display: "block", marginBottom: 6 }}>Material Category</label>
              <select style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 12, fontWeight: 700 }}>
                <option>Laptops, Computers &amp; Gadgets</option>
                <option>Household Appliances &amp; Copper</option>
                <option>Batteries &amp; UPS Inverters</option>
                <option>Paper, Cardboard &amp; Plastic Bulk</option>
              </select>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 12, fontWeight: 800, color: "#2d4439", display: "block", marginBottom: 6 }}>Estimated Weight (kg)</label>
              <input value={scheduleWeight} onChange={e => setScheduleWeight(e.target.value)} type="number" style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 12, fontWeight: 700 }} />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label style={{ fontSize: 12, fontWeight: 800, color: "#2d4439", display: "block", marginBottom: 6 }}>Doorstep Address</label>
              <input value={scheduleAddress} onChange={e => setScheduleAddress(e.target.value)} type="text" style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 12, fontWeight: 700 }} />
            </div>

            <button type="button" className="neo-btn neo-btn-primary" style={{ width: "100%", height: 46 }} onClick={() => { setShowScheduleModal(false); setNotice("Pickup booking created successfully! Assigned to nearest B2C green executive."); }}>
              Confirm Booking &amp; Generate OTP
            </button>
          </div>
        </div>
      )}

      {/* QUICK VIEW MATERIAL SPECIFICATIONS MODAL */}
      {selectedMaterialQuickView && (() => {
        const inCartSpec = pickupCart.find(i => i.name.toLowerCase().trim() === selectedMaterialQuickView.name.toLowerCase().trim());
        return (
          <div style={{
            position: "fixed",
            inset: 0,
            zIndex: 120,
            background: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20
          }}>
            <div className="neo-card" style={{ background: "#ffffff", border: "2px solid #152922", borderRadius: 16, maxWidth: 540, width: "100%", padding: 24, boxShadow: "8px 8px 0 #152922", maxHeight: "90vh", overflowY: "auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, borderBottom: "1.5px dashed #d5e0d9", paddingBottom: 14 }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <span style={{ fontSize: 40 }}>{selectedMaterialQuickView.icon}</span>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: "#152922" }}>{selectedMaterialQuickView.name}</h3>
                    <div style={{ fontSize: 11, fontWeight: 800, color: "#166534" }}>{selectedMaterialQuickView.category} · {selectedMaterialQuickView.subcategory || "Canonical Scrap Standard"}</div>
                  </div>
                </div>
                <button type="button" onClick={() => setSelectedMaterialQuickView(null)} style={{ background: "#f0f4f1", border: "1.5px solid #152922", borderRadius: 8, width: 32, height: 32, fontWeight: 900, cursor: "pointer" }}>✕</button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {/* Canonical Code & Rate */}
                <div style={{ background: "#f0fdf4", border: "1.5px solid #166534", borderRadius: 12, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 800, color: "#166534" }}>CANONICAL MATERIAL CODE</div>
                    <code style={{ fontSize: 14, fontWeight: 900, color: "#152922" }}>{selectedMaterialQuickView.code}</code>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: "#166534" }}>EST. RATE ({selectedConditionFilter})</div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: "#15803d" }}>₹ {selectedMaterialQuickView.rate} / {selectedMaterialQuickView.unit}</div>
                  </div>
                </div>

                {/* Market Aliases */}
                {selectedMaterialQuickView.aliases && selectedMaterialQuickView.aliases.length > 0 && (
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 900, color: "#475569", marginBottom: 6, textTransform: "uppercase" }}>Recognized Market Synonyms / Indian Scrap Yard Names:</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {selectedMaterialQuickView.aliases.map((alias: string, aIdx: number) => (
                        <span key={aIdx} style={{ fontSize: 11, fontWeight: 700, background: "#f1f5f9", color: "#334155", padding: "3px 8px", borderRadius: 6, border: "1px solid #cbd5e1" }}>
                          &ldquo;{alias}&rdquo;
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Condition Rate Matrix */}
                <div>
                  <div style={{ fontSize: 11, fontWeight: 900, color: "#475569", marginBottom: 6, textTransform: "uppercase" }}>Condition Grade Rate Matrix:</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, background: "#faf8f5", border: "1px solid #d5e0d9", borderRadius: 10, padding: 8, textAlign: "center" }}>
                    {[
                      { cond: "Like New", m: 1.10 },
                      { cond: "Good", m: 1.00 },
                      { cond: "Used", m: 0.85 },
                      { cond: "Damaged", m: 0.65 },
                      { cond: "Non-Working", m: 0.50 }
                    ].map(c => (
                      <div key={c.cond} style={{ padding: "4px 2px", background: selectedConditionFilter === c.cond ? "#dcfce7" : "transparent", borderRadius: 6 }}>
                        <div style={{ fontSize: 9, fontWeight: 800, color: "#475569" }}>{c.cond}</div>
                        <div style={{ fontSize: 11, fontWeight: 900, color: "#15803d" }}>₹{Math.round((selectedMaterialQuickView.baseRate || selectedMaterialQuickView.rate || 200) * c.m)}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CPCB Regulatory Guidance */}
                <div style={{ background: "#eff6ff", border: "1.5px solid #3b82f6", borderRadius: 10, padding: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 900, color: "#1d4ed8", marginBottom: 4, display: "flex", alignItems: "center", gap: 4 }}>
                    <ShieldCheck size={14} /> CPCB &amp; EPR Environmental Regulatory Compliance
                  </div>
                  <p style={{ margin: 0, fontSize: 11, color: "#1e40af", lineHeight: 1.4 }}>
                    This material is processed under CPCB EPR Circular 2026. BWM issues digital destruction/recycling certificates upon handover.
                  </p>
                </div>

                {/* Modal Add to Cart Action */}
                {inCartSpec ? (
                  <div style={{ background: "#f0fdf4", border: "2px solid #166534", borderRadius: 12, padding: 12, display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 12, fontWeight: 900, color: "#166534" }}>Quantity in Cart:</span>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#ffffff", border: "1.5px solid #166534", borderRadius: 8, padding: "2px 6px" }}>
                        <button
                          type="button"
                          onClick={() => {
                            if (inCartSpec.qty <= 1) {
                              removeFromCart(inCartSpec.id);
                            } else {
                              setPickupCart(pickupCart.map(i => i.id === inCartSpec.id ? { ...i, qty: Math.max(1, Math.round((i.qty - 1) * 10) / 10) } : i));
                            }
                          }}
                          style={{ border: "none", background: "#dcfce7", borderRadius: 4, width: 26, height: 26, cursor: "pointer", fontWeight: 900, color: "#dc2626", display: "grid", placeItems: "center" }}
                        >
                          <Minus size={14} />
                        </button>
                        <span style={{ fontSize: 13, fontWeight: 900, minWidth: 40, textAlign: "center", color: "#166534" }}>
                          {inCartSpec.qty} {selectedMaterialQuickView.unit}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setPickupCart(pickupCart.map(i => i.id === inCartSpec.id ? { ...i, qty: Math.round((i.qty + 1) * 10) / 10 } : i));
                          }}
                          style={{ border: "none", background: "#dcfce7", borderRadius: 4, width: 26, height: 26, cursor: "pointer", fontWeight: 900, color: "#166534", display: "grid", placeItems: "center" }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="neo-btn"
                      style={{ fontSize: 11, color: "#dc2626", padding: "6px 10px" }}
                      onClick={() => removeFromCart(inCartSpec.id)}
                    >
                      Remove from Cart
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="neo-btn neo-btn-mint"
                    style={{ padding: "12px 0", fontSize: 13, fontWeight: 900, justifyContent: "center", marginTop: 6 }}
                    onClick={() => {
                      addToCart(selectedMaterialQuickView.name, selectedMaterialQuickView.icon, selectedMaterialQuickView.rate, selectedMaterialQuickView.unit);
                    }}
                  >
                    <ShoppingBag size={16} /> + Add to Doorstep Pickup Cart
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* WALLET CASHOUT MODAL */}
      {showWalletModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", display: "grid", placeItems: "center", zIndex: 110, padding: 20 }}>
          <div className="neo-card" style={{ width: "100%", maxWidth: 480, background: "#ffffff", padding: 26, borderRadius: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: "1px dashed #c9d8d0", paddingBottom: 12 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: "#152922" }}>Instant Wallet Payout</h3>
                <small style={{ color: "#61776c" }}>Withdraw funds directly to UPI or bank account</small>
              </div>
              <button type="button" onClick={() => setShowWalletModal(false)} className="neo-btn" style={{ padding: 6 }}><X size={16} /></button>
            </div>

            <div style={{ background: "#f0fdf4", border: "1.5px solid #16a34a", borderRadius: 12, padding: 14, marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#166534" }}>AVAILABLE BALANCE FOR CASHOUT</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: "#152922" }}>₹ {walletBalance.toLocaleString("en-IN")}.00</div>
            </div>

            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              <button
                type="button"
                className={`neo-btn ${payoutMethod === "upi" ? "neo-btn-primary" : ""}`}
                style={{ flex: 1, fontSize: 12, justifyContent: "center" }}
                onClick={() => setPayoutMethod("upi")}
              >
                ⚡ Instant UPI
              </button>
              <button
                type="button"
                className={`neo-btn ${payoutMethod === "bank" ? "neo-btn-primary" : ""}`}
                style={{ flex: 1, fontSize: 12, justifyContent: "center" }}
                onClick={() => setPayoutMethod("bank")}
              >
                🏦 Bank NEFT/IMPS
              </button>
            </div>

            {payoutMethod === "upi" ? (
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 800, color: "#152922", display: "block", marginBottom: 4 }}>Verified UPI ID</label>
                <input
                  type="text"
                  value={upiId || ""}
                  onChange={(e) => setUpiId(e.target.value)}
                  style={{ width: "100%", height: 42, padding: "0 12px", borderRadius: 8, border: "1.5px solid #152922", fontSize: 14, fontWeight: 700 }}
                />
              </div>
            ) : (
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 800, color: "#152922", display: "block", marginBottom: 4 }}>Bank Account Number &amp; IFSC</label>
                <input
                  type="text"
                  value={bankDetailsInput}
                  onChange={e => setBankDetailsInput(e.target.value)}
                  style={{ width: "100%", height: 42, padding: "0 12px", borderRadius: 8, border: "1.5px solid #152922", fontSize: 13, fontWeight: 700 }}
                />
              </div>
            )}

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 12, fontWeight: 800, color: "#152922", display: "block", marginBottom: 4 }}>Withdrawal Amount (₹)</label>
              <input
                type="number"
                value={withdrawInput || ""}
                onChange={(e) => setWithdrawInput(e.target.value)}
                style={{ width: "100%", height: 44, padding: "0 14px", borderRadius: 8, border: "2px solid #152922", fontSize: 18, fontWeight: 900 }}
              />
              <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                {["500", "1000", "2000", walletBalance.toString()].map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setWithdrawInput(chip)}
                    style={{ padding: "4px 10px", borderRadius: 6, fontSize: 11, fontWeight: 800, border: "1px solid #152922", background: withdrawInput === chip ? "#152922" : "#ffffff", color: withdrawInput === chip ? "#4ade80" : "#152922", cursor: "pointer" }}
                  >
                    {chip === walletBalance.toString() ? "Full Balance" : `₹${chip}`}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="neo-btn neo-btn-mint"
              style={{ width: "100%", height: 46, fontSize: 14, justifyContent: "center" }}
              disabled={isSubmittingPayout}
              onClick={handleWithdrawSubmit}
            >
              {isSubmittingPayout ? "Processing Payout..." : `Transfer ₹${parseFloat(withdrawInput) || 0} Now →`}
            </button>
          </div>
        </div>
      )}

      {/* ADD / EDIT PICKUP ADDRESS MODAL */}
      {showAddressModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(5px)", display: "grid", placeItems: "center", zIndex: 110, padding: 16 }}>
          <div className="neo-card" style={{ width: "100%", maxWidth: 620, maxHeight: "90vh", overflowY: "auto", background: "#ffffff", padding: 26, borderRadius: 16, border: "2.5px solid #152922", boxShadow: "8px 8px 0 #152922" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: "2px dashed #c9d8d0", paddingBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ background: "#dcfce7", border: "1.5px solid #152922", borderRadius: 10, width: 40, height: 40, display: "grid", placeItems: "center", color: "#15803d" }}>
                  <MapPin size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: "#152922" }}>
                    {editingAddrIndex !== null ? "Edit Pickup Address" : "Add New Pickup Address"}
                  </h3>
                  <small style={{ color: "#61776c", fontWeight: 600 }}>Save detailed location, contact info &amp; driver instructions for doorstep pickups</small>
                </div>
              </div>
              <button type="button" onClick={() => setShowAddressModal(false)} className="neo-btn" style={{ padding: 6 }}><X size={16} /></button>
            </div>

            <div style={{ display: "grid", gap: 16, marginBottom: 20 }}>
              {/* Address Tag / Category */}
              <div>
                <label style={{ fontSize: 12, fontWeight: 900, color: "#152922", display: "block", marginBottom: 6 }}>
                  Address Tag / Location Type
                </label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {[
                    { label: "Primary Residence", icon: "🏠" },
                    { label: "Work Office", icon: "🏢" },
                    { label: "Warehouse & Hub", icon: "🏭" },
                    { label: "Industrial Scrap Yard", icon: "🏗️" }
                  ].map((tagOption) => (
                    <button
                      key={tagOption.label}
                      type="button"
                      onClick={() => setAddrForm(prev => ({ ...prev, tag: tagOption.label }))}
                      style={{
                        padding: "7px 13px",
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: 800,
                        border: "1.5px solid #152922",
                        background: addrForm.tag === tagOption.label ? "#152922" : "#ffffff",
                        color: addrForm.tag === tagOption.label ? "#4ade80" : "#152922",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        boxShadow: addrForm.tag === tagOption.label ? "2px 2px 0 #152922" : "none"
                      }}
                    >
                      <span>{tagOption.icon}</span> {tagOption.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact Details */}
              <div style={{ background: "#f8faf9", padding: 14, borderRadius: 10, border: "1.5px solid #d5e0d9" }}>
                <div style={{ fontSize: 11, fontWeight: 900, color: "#166534", letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 10 }}>
                  👤 Contact Person Details
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "#152922", display: "block", marginBottom: 4 }}>Full Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Aarav Mehta"
                      value={addrForm.contactName || ""}
                      onChange={(e) => setAddrForm(prev => ({ ...prev, contactName: e.target.value }))}
                      style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #152922", fontSize: 12, fontWeight: 700 }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 800, color: "#152922", display: "block", marginBottom: 4 }}>Mobile Number</label>
                    <input
                      type="text"
                      placeholder="+91 98201 98210"
                      value={addrForm.contactPhone || ""}
                      onChange={(e) => setAddrForm(prev => ({ ...prev, contactPhone: e.target.value }))}
                      style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #152922", fontSize: 12, fontWeight: 700 }}
                    />
                  </div>
                </div>
              </div>

              {/* Street & House Details */}
              <div>
                <label style={{ fontSize: 12, fontWeight: 900, color: "#152922", display: "block", marginBottom: 6 }}>
                  Full Doorstep Address Breakdown
                </label>
                <div style={{ display: "grid", gap: 10 }}>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "#61776c" }}>Flat / House / Shop No. &amp; Building Name</span>
                    <input
                      type="text"
                      placeholder="e.g. Flat 402, Building 4B, Green Meadows"
                      value={addrForm.flatNo || ""}
                      onChange={(e) => setAddrForm(prev => ({ ...prev, flatNo: e.target.value }))}
                      style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #152922", fontSize: 12, fontWeight: 600, marginTop: 3 }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "#61776c" }}>Street, Locality &amp; Area</span>
                    <input
                      type="text"
                      placeholder="e.g. Crescent Road, Andheri East"
                      value={addrForm.streetArea || ""}
                      onChange={(e) => setAddrForm(prev => ({ ...prev, streetArea: e.target.value }))}
                      style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #152922", fontSize: 12, fontWeight: 600, marginTop: 3 }}
                    />
                  </div>
                  <div>
                    <span style={{ fontSize: 11, fontWeight: 800, color: "#61776c" }}>Nearby Landmark (Optional)</span>
                    <input
                      type="text"
                      placeholder="e.g. Opp. Seven Hills Hospital Gate 2"
                      value={addrForm.landmark || ""}
                      onChange={(e) => setAddrForm(prev => ({ ...prev, landmark: e.target.value }))}
                      style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #152922", fontSize: 12, fontWeight: 600, marginTop: 3 }}
                    />
                  </div>
                </div>
              </div>

              {/* City, State, PIN */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 800, color: "#152922", display: "block", marginBottom: 4 }}>City</label>
                  <input
                    type="text"
                    placeholder="Mumbai"
                    value={addrForm.city || ""}
                    onChange={(e) => setAddrForm(prev => ({ ...prev, city: e.target.value }))}
                    style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #152922", fontSize: 12, fontWeight: 700 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 800, color: "#152922", display: "block", marginBottom: 4 }}>State</label>
                  <input
                    type="text"
                    placeholder="Maharashtra"
                    value={addrForm.state || ""}
                    onChange={(e) => setAddrForm(prev => ({ ...prev, state: e.target.value }))}
                    style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #152922", fontSize: 12, fontWeight: 700 }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 800, color: "#152922", display: "block", marginBottom: 4 }}>PIN Code</label>
                  <input
                    type="text"
                    placeholder="400072"
                    value={addrForm.pincode || ""}
                    onChange={(e) => setAddrForm(prev => ({ ...prev, pincode: e.target.value }))}
                    style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #152922", fontSize: 12, fontWeight: 700 }}
                  />
                </div>
              </div>

              {/* Pickup & Driver Instructions */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 800, color: "#152922", display: "block", marginBottom: 4 }}>
                  🚚 Special Pickup Notes for Driver (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Elevator available, basement B2 parking, call 10 mins prior to arrival..."
                  value={addrForm.instructions || ""}
                  onChange={(e) => setAddrForm(prev => ({ ...prev, instructions: e.target.value }))}
                  style={{ width: "100%", height: 38, padding: "0 10px", borderRadius: 8, border: "1.5px solid #152922", fontSize: 12, fontWeight: 600 }}
                />
              </div>

              {/* Live Formatted Address Preview Box */}
              <div style={{ background: "#f0fdf4", border: "1.5px solid #16a34a", borderRadius: 10, padding: 12 }}>
                <div style={{ fontSize: 10, fontWeight: 900, color: "#15803d", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  📦 Pickup Driver Card Preview
                </div>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#152922", marginTop: 4 }}>
                  {addrForm.flatNo ? `${addrForm.flatNo}, ` : ""}
                  {addrForm.streetArea ? `${addrForm.streetArea}, ` : ""}
                  {addrForm.landmark ? `(Landmark: ${addrForm.landmark}), ` : ""}
                  {addrForm.city || "Mumbai"}, {addrForm.state || "Maharashtra"} - {addrForm.pincode || "400072"}
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#166534", marginTop: 4, display: "flex", gap: 12 }}>
                  <span>👤 {addrForm.contactName || "Aarav Mehta"}</span>
                  <span>📞 {addrForm.contactPhone || "+91 98201 98210"}</span>
                </div>
              </div>

              {/* Set as Default Checkbox */}
              <div>
                <label style={{ fontSize: 12, fontWeight: 800, color: "#152922", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={addrForm.isDefault}
                    onChange={(e) => setAddrForm(prev => ({ ...prev, isDefault: e.target.checked }))}
                    style={{ width: 18, height: 18, accentColor: "#15803d" }}
                  />
                  Set as Default Pickup Location
                </label>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button type="button" className="neo-btn" style={{ flex: 1 }} onClick={() => setShowAddressModal(false)}>Cancel</button>
              <button type="button" className="neo-btn neo-btn-mint" style={{ flex: 2, justifyContent: "center" }} onClick={handleSaveAddress}>
                Save Address →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CPCB FORM-6 CERTIFICATE MODAL */}
      {showCertModal && selectedCert && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)", display: "grid", placeItems: "center", zIndex: 110, padding: 20 }}>
          <div className="neo-card" style={{ width: "100%", maxWidth: 560, background: "#ffffff", padding: 28, borderRadius: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: "2px solid #152922", paddingBottom: 12 }}>
              <div>
                <span style={{ fontSize: 10, fontWeight: 900, color: "#15803d", background: "#dcfce7", padding: "2px 8px", borderRadius: 4, border: "1px solid #152922" }}>
                  CPCB OFFICIAL FORM-6 RECYCLING MANIFEST
                </span>
                <h3 style={{ margin: "4px 0 0", fontSize: 18, fontWeight: 900, color: "#152922" }}>{selectedCert.certNo}</h3>
              </div>
              <button type="button" onClick={() => setShowCertModal(false)} className="neo-btn" style={{ padding: 6 }}><X size={16} /></button>
            </div>

            <div style={{ background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 12, padding: 18, marginBottom: 16 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, fontSize: 12, color: "#14261f" }}>
                <div><strong>Issuer:</strong> BWM Pan-India Recycler</div>
                <div><strong>Issued Date:</strong> {selectedCert.date}</div>
                <div><strong>Recipient:</strong> Aarav Mehta</div>
                <div><strong>Total Verified Weight:</strong> {selectedCert.weight}</div>
                <div><strong>Manifest Class:</strong> Form-6 Hazardous &amp; E-Waste</div>
                <div><strong>Compliance Status:</strong> Verified &amp; Synced</div>
              </div>
            </div>

            <div style={{ background: "#f0fdf4", border: "1.5px solid #16a34a", borderRadius: 12, padding: 14, marginBottom: 18, textAlign: "center" }}>
              <div style={{ fontSize: 12, fontWeight: 900, color: "#166534" }}>🌱 CERTIFIED ENVIRONMENTAL CARBON OFFSET</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: "#15803d", marginTop: 2 }}>{selectedCert.co2}</div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button type="button" className="neo-btn" style={{ flex: 1 }} onClick={() => setShowCertModal(false)}>Close</button>
              <button
                type="button"
                className="neo-btn neo-btn-mint"
                style={{ flex: 2, justifyContent: "center" }}
                onClick={() => {
                  window.print();
                  setNotice(`Certificate ${selectedCert.certNo} sent to printer / PDF export.`);
                }}
              >
                Print / Export PDF →
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// =========================================================================
// 2. VENDOR B2B DASHBOARD - FULL FEATURES + WAVE CURVE + 8-MONTH BARS
// =========================================================================
function VendorB2BDashboardView({
  setNotice,
  setActiveTab,
  activeTab
}: {
  setNotice: (msg: string) => void;
  setActiveTab: (tab: string) => void;
  activeTab: string;
}) {
  const [biddingLot, setBiddingLot] = useState(false);
  const [passGenerated, setPassGenerated] = useState(false);
  const [timeframe, setTimeframe] = useState("7d");
  const [selectedLocation, setSelectedLocation] = useState("All Locations");
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [b2bLocation, setB2bLocation] = useState<"mumbai" | "navi_mumbai" | "pune" | "thane">("mumbai");
  const [b2bQcLotId, setB2bQcLotId] = useState("LOT-B2B-8812");
  const [b2bQcCategory, setB2bQcCategory] = useState("CAT_EWASTE");

  const b2bLocationData = {
    mumbai: { name: "Mumbai HQ (BKC)", fleet: 84, warehouse: 61, batch: 72, leads: 14, tonnage: "42.8 MT", activeTrucks: 21 },
    navi_mumbai: { name: "Navi Mumbai Yard", fleet: 92, warehouse: 78, batch: 85, leads: 18, tonnage: "68.4 MT", activeTrucks: 28 },
    pune: { name: "Pune Chakan Hub", fleet: 65, warehouse: 45, batch: 60, leads: 9, tonnage: "28.2 MT", activeTrucks: 14 },
    thane: { name: "Thane Industrial Plant", fleet: 70, warehouse: 55, batch: 68, leads: 11, tonnage: "34.1 MT", activeTrucks: 16 }
  };
  const activeB2bLoc = b2bLocationData[b2bLocation];

  if (activeTab === "qc") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, color: "#152922" }}>Corporate B2B Quality Control (QC) Station</h2>
            <small style={{ color: "#61776c" }}>Authoritative physical QC inspection, weighbridge math validation &amp; CPCB manifest verification</small>
          </div>
          <span className="platform-badge doorstep">B2B Material Inspection Station</span>
        </div>

        {/* Corporate Lot Selector */}
        <div style={{ background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 12, padding: 14, marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 800, color: "#152922", display: "block", marginBottom: 6 }}>Select Assigned Enterprise Lot for Inspection:</label>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {[
              { id: "LOT-B2B-8812", name: "Infosys Hinjawadi — 450 Laptops & 2.4T Copper", cat: "CAT_EWASTE" },
              { id: "LOT-B2B-8809", name: "TCS Siruseri — 18.5T Server Racks & Gear", cat: "CAT_FERROUS" },
              { id: "LOT-B2B-8798", name: "Reliance Jamnagar — 42T Cables & Transformers", cat: "CAT_NONFERROUS" }
            ].map(lot => (
              <button
                key={lot.id}
                type="button"
                onClick={() => {
                  setB2bQcLotId(lot.id);
                  setB2bQcCategory(lot.cat);
                }}
                style={{
                  padding: "8px 14px",
                  borderRadius: 10,
                  fontSize: 12,
                  fontWeight: 800,
                  border: "1.5px solid #152922",
                  background: b2bQcLotId === lot.id ? "#152922" : "#ffffff",
                  color: b2bQcLotId === lot.id ? "#4ade80" : "#152922",
                  cursor: "pointer"
                }}
              >
                {lot.name} ({lot.id})
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic QC Form Inline Section */}
        <DynamicQCForm
          bookingId={b2bQcLotId}
          categoryCode={b2bQcCategory}
          vendorId="VEND_B2B_NEXUS"
          vendorName="Nexus Recyclers"
          onSubmitted={(res) => setNotice(`B2B QC inspection for ${b2bQcLotId} verified and submitted! Final Value: ₹${res.final_value}`)}
        />
      </div>
    );
  }

  if (activeTab === "leads") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Corporate Scrap Tenders &amp; Leads</h2>
            <small style={{ color: "#61776c" }}>Active ITAD &amp; industrial bulk scrap lots available for bidding</small>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" className="neo-btn neo-btn-cyan" onClick={() => setShowBulkModal(true)}>
              <Upload size={14} /> Bulk CSV Material Upload
            </button>
            <span className="platform-badge doorstep">14 Active Tenders</span>
          </div>
        </div>

        {/* Multi-Location Selector Bar */}
        <div style={{ display: "flex", gap: 8, marginBottom: 18, background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 12, padding: 10 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: "#0369a1", alignSelf: "center", marginRight: 6 }}>Facility Location:</span>
          {["All Locations", "BKC HQ (Mumbai)", "Pune Tech Hub", "Jamnagar Yard"].map(loc => (
            <button
              key={loc}
              type="button"
              onClick={() => setSelectedLocation(loc)}
              style={{
                padding: "6px 14px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 800,
                border: "1.5px solid #152922",
                cursor: "pointer",
                background: selectedLocation === loc ? "#0369a1" : "#ffffff",
                color: selectedLocation === loc ? "#ffffff" : "#12231c"
              }}
            >
              {loc}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gap: 14 }}>
          {[
            { id: "LOT-B2B-8812", name: "Infosys Hinjawadi Campus — 450 Enterprise Laptops & 2.4T Copper", location: "Pune Tech Hub", estVal: "₹ 12,50,000", closes: "Closes in 02h 45m" },
            { id: "LOT-B2B-8809", name: "TCS Siruseri Hub — 18.5T Heavy Server Racks & Networking Gear", location: "BKC HQ (Mumbai)", estVal: "₹ 24,80,000", closes: "Closes in 05h 10m" },
            { id: "LOT-B2B-8798", name: "Reliance Jamnagar Refinery — 42.0T Industrial Cables & Transformers", location: "Jamnagar Yard", estVal: "₹ 58,00,000", closes: "Closes Tomorrow" },
          ].filter(l => selectedLocation === "All Locations" || l.location === selectedLocation).map((lot) => (
            <div key={lot.id} style={{ padding: 18, background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <strong style={{ fontSize: 15 }}>{lot.name}</strong>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "#0369a1", background: "#e0f2fe", padding: "2px 6px", borderRadius: 4 }}>{lot.closes}</span>
                </div>
                <div style={{ fontSize: 12, color: "#61776c", marginTop: 4, fontWeight: 600 }}>ID: {lot.id} · Facility: {lot.location}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 16, fontWeight: 900, color: "#15803d" }}>{lot.estVal}</div>
                <button
                  type="button"
                  className="neo-btn neo-btn-cyan"
                  style={{ fontSize: 11, padding: "6px 12px", marginTop: 4 }}
                  onClick={async () => {
                    try {
                      const numericVal = parseInt(lot.estVal.replace(/[^0-9]/g, "")) || 1250000;
                      const res = await bwmApiClient.submitLotBid(lot.id, {
                        vendor_id: "VEND_B2B_NEXUS",
                        vendor_name: "Nexus Recyclers",
                        bid_amount: numericVal + 5000,
                        notes: "Enterprise sealed bid from Nexus Recyclers"
                      });
                      if (res.success) {
                        setNotice(`Sealed bid ₹${res.current_highest_bid.toLocaleString("en-IN")} submitted for ${lot.id} in PostgreSQL DB!`);
                      } else {
                        setNotice(`Failed to submit bid for ${lot.id}: ${(res as { message?: string })?.message || "B2B bid submission error"}`);
                      }
                    } catch (err: unknown) {
                      const msg = err instanceof Error ? err.message : "Connection error";
                      setNotice(`Error submitting bid for ${lot.id}: ${msg}`);
                    }
                  }}
                >
                  Submit Sealed Bid
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* BULK CSV MATERIAL UPLOAD MODAL */}
        {showBulkModal && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "grid", placeItems: "center", zIndex: 100, padding: 20 }}>
            <div className="neo-card" style={{ width: "100%", maxWidth: 540, background: "#ffffff", position: "relative" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: "1px dashed #c9d8d0", paddingBottom: 12 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Bulk Material CSV / Excel Upload</h3>
                  <small style={{ color: "#61776c" }}>Enterprise Inventory Batch Parser</small>
                </div>
                <button type="button" onClick={() => setShowBulkModal(false)} className="neo-btn" style={{ padding: 6 }}>
                  <X size={16} />
                </button>
              </div>

              <div style={{ border: "2px dashed #152922", borderRadius: 14, padding: 24, textAlign: "center", background: "#f0f2fe", marginBottom: 16 }}>
                <Upload size={32} color="#0369a1" style={{ margin: "0 auto 10px" }} />
                <h4 style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 800 }}>Upload CSV Inventory Manifest</h4>
                <p style={{ margin: "0 0 14px", fontSize: 12, color: "#61776c" }}>Drag and drop CSV or Excel manifest with asset tags &amp; quantities</p>
                <button
                  type="button"
                  className="neo-btn neo-btn-cyan"
                  disabled={bulkUploading}
                  onClick={() => {
                    setBulkUploading(true);
                    setTimeout(() => {
                      setBulkUploading(false);
                      setShowBulkModal(false);
                      setNotice("Successfully parsed CSV manifest: 142 items imported! Total Tonnage: 18.40 MT.");
                    }, 800);
                  }}
                >
                  {bulkUploading ? "Parsing Inventory File..." : "Simulate File Import & Parse"}
                </button>
              </div>

              <div style={{ fontSize: 11, color: "#61776c" }}>
                * Accepted formats: .CSV, .XLSX. Auto-validates CPCB material codes &amp; asset serial numbers.
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === "corporate_lots") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Corporate Lots &amp; Dismantling Hub</h2>
            <small style={{ color: "#61776c" }}>Manage active contracted ITAD &amp; bulk corporate disassembly batches</small>
          </div>
          <span className="platform-badge doorstep">3 Active Lots</span>
        </div>

        <div style={{ display: "grid", gap: 16 }}>
          {[
            { id: "LOT-INFOSYS-2026", client: "Infosys Hinjawadi Campus", items: "450 Enterprise Workstations & 2.4T Copper", weight: "8.40 Tonnes", status: "Physical QC Completed", gatePass: "#GP-8812 Issued", val: "₹ 12,50,000", statusBg: "#dcfce7", statusColor: "#166534" },
            { id: "LOT-TCS-2026", client: "TCS Siruseri Tech Park", items: "18.5T Heavy Server Racks & Switch Systems", weight: "18.50 Tonnes", status: "QC Inspection In Progress", gatePass: "Gate Pass Pending", val: "₹ 24,80,000", statusBg: "#e0f2fe", statusColor: "#0369a1" },
            { id: "LOT-RELIANCE-2026", client: "Jamnagar Refinery Complex", items: "42.0T Armored Copper Cable & Oil Transformers", weight: "42.00 Tonnes", status: "Gate Pass Verified", gatePass: "#GP-9014 Active", val: "₹ 58,00,000", statusBg: "#fef3c7", statusColor: "#92400e" }
          ].map(lot => (
            <div key={lot.id} style={{ padding: 20, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 14, boxShadow: "2px 2px 0 #152922", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <strong style={{ fontSize: 16, color: "#12231c" }}>{lot.client} ({lot.id})</strong>
                  <span style={{ fontSize: 11, fontWeight: 800, color: lot.statusColor, background: lot.statusBg, padding: "3px 8px", borderRadius: 6, border: "1px solid #152922" }}>
                    {lot.status}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: "#61776c" }}>📦 {lot.items} · ⚖️ Weight: {lot.weight}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#15803d", marginTop: 4 }}>🎫 Digital Gate Pass: {lot.gatePass}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 18, fontWeight: 900, color: "#152922", marginBottom: 6 }}>{lot.val}</div>
                <button type="button" className="neo-btn neo-btn-cyan" style={{ fontSize: 11, padding: "6px 12px" }} onClick={() => setNotice(`Gate Pass & QR Security Code verified for ${lot.client} (${lot.id}).`)}>
                  Inspect Lot Details <ArrowRight size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "fleet") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Logistics &amp; Fleet Dispatch Matrix</h2>
            <small style={{ color: "#61776c" }}>Real-time heavy vehicle GPS tracking &amp; weighbridge integration</small>
          </div>
          <span className="platform-badge doorstep">2 Heavy Trucks Active</span>
        </div>

        <div style={{ display: "grid", gap: 16 }}>
          {[
            { reg: "KA-05-MN-9921", type: "24-Ton Heavy Container Truck", driver: "Suresh Yadav (+91 98450 99210)", dest: "Infosys Hinjawadi Campus", status: "En-Route (ETA 35 mins)", weight: "8.40T Sync", statusBg: "#dcfce7", statusColor: "#166534" },
            { reg: "MH-04-EK-9912", type: "16-Ton Flatbed Metal Carrier", driver: "Rajesh Verma (+91 98199 88120)", dest: "Jamnagar Refinery Yard", status: "Dispatched to Yard", weight: "14.20T Sync", statusBg: "#e0f2fe", statusColor: "#0369a1" }
          ].map(truck => (
            <div key={truck.reg} style={{ padding: 20, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 14, boxShadow: "2px 2px 0 #152922", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <strong style={{ fontSize: 16, color: "#12231c" }}>Vehicle {truck.reg} ({truck.type})</strong>
                  <span style={{ fontSize: 11, fontWeight: 800, color: truck.statusColor, background: truck.statusBg, padding: "3px 8px", borderRadius: 6, border: "1px solid #152922" }}>
                    {truck.status}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: "#61776c" }}>👤 Driver: {truck.driver}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#152922", marginTop: 4 }}>📍 Destination: {truck.dest} · Weighbridge: {truck.weight}</div>
              </div>
              <button type="button" className="neo-btn neo-btn-mint" style={{ fontSize: 11, padding: "6px 12px" }} onClick={() => setNotice(`Weighbridge scale telemetry synced with Vehicle ${truck.reg}. Streamed to CPCB portal.`)}>
                Sync Weighbridge <ArrowRight size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "settlements") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Escrow Ledger &amp; Settlements Hub</h2>
            <small style={{ color: "#61776c" }}>Multi-party escrow payouts, GST compliance invoices &amp; bank ledger</small>
          </div>
          <button type="button" className="neo-btn neo-btn-mint" onClick={() => setNotice("Initiated instant Escrow settlement of ₹2,10,000 to ICICI Current Account #9982716!")}>
            Request Escrow Release
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
          <div style={{ padding: 18, background: "#f0fdf4", border: "1.5px solid #152922", borderRadius: 14 }}>
            <small style={{ color: "#166534", fontWeight: 800, textTransform: "uppercase" }}>Available Escrow Balance</small>
            <div style={{ fontSize: 28, fontWeight: 900, color: "#14261f", marginTop: 4 }}>₹ 2,10,000</div>
          </div>
          <div style={{ padding: 18, background: "#fef3c7", border: "1.5px solid #152922", borderRadius: 14 }}>
            <small style={{ color: "#92400e", fontWeight: 800, textTransform: "uppercase" }}>Pending Settlements</small>
            <div style={{ fontSize: 28, fontWeight: 900, color: "#14261f", marginTop: 4 }}>₹ 3,48,000</div>
          </div>
          <div style={{ padding: 18, background: "#e0f2fe", border: "1.5px solid #152922", borderRadius: 14 }}>
            <small style={{ color: "#0369a1", fontWeight: 800, textTransform: "uppercase" }}>Linked Bank Account</small>
            <div style={{ fontSize: 16, fontWeight: 900, color: "#14261f", marginTop: 6 }}>ICICI Bank #9982716</div>
            <small style={{ color: "#0284c7" }}>IFSC: ICIC0000921</small>
          </div>
        </div>

        <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 12px" }}>Settlement Ledger &amp; Tax Invoices</h3>
        <div style={{ display: "grid", gap: 10 }}>
          {[
            { id: "SET-2026-901", desc: "Infosys Hinjawadi Lot Escrow Release (LOT-B2B-8812)", date: "08 Sep 2026", amount: "+ ₹ 4,80,000.00", status: "SETTLED RTGS", inv: "INV-2026-901" },
            { id: "SET-2026-894", desc: "BWM Platform Concurrency Commission (2.5%)", date: "08 Sep 2026", amount: "- ₹ 12,000.00", status: "DEBITED", inv: "TAX-2026-894" },
            { id: "SET-2026-880", desc: "TCS Siruseri Lot Escrow Hold (LOT-B2B-8809)", date: "09 Sep 2026", amount: "₹ 3,48,000.00", status: "HELD IN ESCROW", inv: "INV-2026-880" }
          ].map((tx, idx) => (
            <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 14, background: "#faf8f5", border: "1px solid #dce5dd", borderRadius: 10 }}>
              <div>
                <strong style={{ fontSize: 13, display: "block" }}>{tx.desc}</strong>
                <small style={{ color: "#61776c" }}>ID: {tx.id} · Invoice: {tx.inv} · Date: {tx.date}</small>
              </div>
              <div style={{ textAlign: "right" }}>
                <span style={{ fontSize: 15, fontWeight: 900, color: tx.amount.startsWith("+") ? "#15803d" : "#12231c" }}>{tx.amount}</span>
                <button type="button" className="neo-btn" style={{ fontSize: 10, padding: "4px 8px", marginLeft: 10 }} onClick={() => setNotice(`Downloaded GST Tax Invoice PDF: ${tx.inv}`)}>
                  PDF <ArrowRight size={10} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "form6") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>CPCB Form-6 Regulatory e-Filing Vault</h2>
            <small style={{ color: "#61776c" }}>Official Hazardous &amp; E-Waste Manifest filings for State Pollution Control Boards</small>
          </div>
          <button type="button" className="neo-btn neo-btn-mint" onClick={() => setNotice("Form-6 Manifest e-Filing wizard launched. Synchronized with CPCB portal.")}>
            + e-File New Form-6
          </button>
        </div>

        <div style={{ display: "grid", gap: 14 }}>
          {[
            { certNo: "MPCB/FORM6/2026/MAH-0941", client: "Infosys Technologies Pvt Ltd", weight: "8.40 MT E-Waste", state: "Maharashtra SPCB", status: "Verified & Submitted", date: "08 Sep 2026" },
            { certNo: "TNPCB/FORM6/2026/TN-0812", client: "TCS Siruseri Tech Park", weight: "18.50 MT Server Racks", state: "Tamil Nadu SPCB", status: "Pending Counter-Sign", date: "09 Sep 2026" }
          ].map((doc, idx) => (
            <div key={idx} style={{ padding: 18, background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <strong style={{ fontSize: 15 }}>{doc.certNo}</strong>
                  <span style={{ fontSize: 10, fontWeight: 800, color: "#15803d", background: "#dcfce7", padding: "2px 6px", borderRadius: 4, border: "1px solid #152922" }}>
                    {doc.status}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: "#61776c", marginTop: 4, fontWeight: 600 }}>Client: {doc.client} · Weight: {doc.weight} · SPCB State: {doc.state}</div>
              </div>
              <button type="button" className="neo-btn neo-btn-mint" style={{ fontSize: 11, padding: "6px 12px" }} onClick={() => setNotice(`Downloaded Official Form-6 Manifest PDF: ${doc.certNo}`)}>
                Download Manifest PDF
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === "cpcb") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>CPCB &amp; EPR License Compliance Audit</h2>
            <small style={{ color: "#61776c" }}>Government authorization, ISO certifications, and data destruction compliance</small>
          </div>
          <span style={{ fontSize: 11, fontWeight: 800, color: "#15803d", background: "#dcfce7", padding: "4px 10px", borderRadius: 6, border: "1px solid #152922" }}>
            ✓ 100% CPCB Compliant Grade A Recycler
          </span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
          <div style={{ padding: 18, background: "#f0fdf4", border: "1.5px solid #152922", borderRadius: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#166534" }}>EPR Authorization License</div>
            <strong style={{ fontSize: 16, display: "block", marginTop: 4, color: "#14261f" }}>MPCB/EPR_AUTH/2024/091</strong>
            <small style={{ color: "#15803d" }}>Valid until 31 Mar 2027 · Annual Capacity: 2,400 MT</small>
          </div>

          <div style={{ padding: 18, background: "#e0f2fe", border: "1.5px solid #152922", borderRadius: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "#0369a1" }}>Data Sanitization &amp; Shredding</div>
            <strong style={{ fontSize: 16, display: "block", marginTop: 4, color: "#14261f" }}>NIST 800-88 &amp; ISO 27001 Certified</strong>
            <small style={{ color: "#0284c7" }}>Physical DeGaussing &amp; DoD 5220.22-M Wipe Proof</small>
          </div>
        </div>

        <button type="button" className="neo-btn neo-btn-cyan" style={{ width: "100%", justifyContent: "center" }} onClick={() => setNotice("Generated Environmental Compliance Audit Report PDF. Verified by CPCB.")}>
          Download EPR &amp; CPCB Compliance Audit Report PDF <ArrowRight size={14} />
        </button>
      </div>
    );
  }

  if (activeTab === "messages") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Partner Support &amp; Key Account Desk</h2>
            <small style={{ color: "#61776c" }}>Direct line with your assigned BWM Key Account Manager (Siddharth Manager)</small>
          </div>
          <span className="platform-badge doorstep">Account Manager Online</span>
        </div>

        <div style={{ background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 14, padding: 16, marginBottom: 16, height: 180, overflowY: "auto" }}>
          <div style={{ background: "#dcfce7", padding: "10px 14px", borderRadius: 12, marginBottom: 10, maxWidth: "80%" }}>
            <strong style={{ fontSize: 12, color: "#166534", display: "block" }}>Key Account Manager (Siddharth)</strong>
            <span style={{ fontSize: 13, color: "#152922" }}>Hello Apex Recyclers, your sealed bid for Infosys Hinjawadi Lot (₹12.5L) was accepted! Digital Gate Pass #GP-8812 is active.</span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <input type="text" placeholder="Type a message to your B2B account manager..." style={{ flex: 1, height: 42, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 600 }} />
          <button type="button" className="neo-btn neo-btn-primary" onClick={() => setNotice("Message sent to BWM Key Account Desk.")}>Send</button>
        </div>
      </div>
    );
  }

  if (activeTab === "profile") {
    return <ProfileAccountCenter role="b2b" setNotice={setNotice} />;
  }

  return (
    <>
      <div className="saledash-greeting">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#0284c7", display: "inline-block" }} />
            <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#4b6358" }}>
              B2B PARTNER WORKSPACE — {activeB2bLoc.name.toUpperCase()}
            </span>
          </div>
          <h1>Welcome back, Apex Metals &amp; Recyclers 🏢</h1>
          <p>Manage corporate waste lots, bids, enterprise pickups, and compliance across 4 regional industrial hubs</p>
          
          {/* Multi-Location Switcher */}
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            {[
              { id: "mumbai", name: "🏢 Mumbai HQ (BKC)" },
              { id: "navi_mumbai", name: "🏭 Navi Mumbai Yard" },
              { id: "pune", name: "⚙️ Pune Chakan Hub" },
              { id: "thane", name: "📦 Thane Facility" }
            ].map(loc => (
              <button
                key={loc.id}
                type="button"
                className={`neo-btn ${b2bLocation === loc.id ? "neo-btn-cyan" : ""}`}
                style={{
                  padding: "5px 11px",
                  fontSize: 12,
                  fontWeight: 800,
                  background: b2bLocation === loc.id ? "#0284c7" : "#ffffff",
                  color: b2bLocation === loc.id ? "#ffffff" : "#152922",
                  boxShadow: b2bLocation === loc.id ? "2px 2px 0 #152922" : "1px 1px 0 #152922"
                }}
                onClick={() => {
                  setB2bLocation(loc.id as "mumbai" | "navi_mumbai" | "pune" | "thane");
                  setNotice(`Switched active B2B facility to ${loc.name}. Syncing fleet & yard metrics.`);
                }}
              >
                {loc.name}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <button type="button" className="neo-btn neo-btn-primary" onClick={() => setNotice(`Showing ${activeB2bLoc.leads} live corporate enterprise scrap lots for ${activeB2bLoc.name}.`)}>
            <Briefcase size={15} /> Review {activeB2bLoc.leads} leads
          </button>
        </div>
      </div>

      {/* Fleet & Warehouse Capacity Utilization Progress Card */}
      <div className="neo-card" style={{ background: "#ffffff", padding: 20, border: "2px solid #152922", boxShadow: "4px 4px 0 #152922", marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 900, margin: 0, color: "#14261f" }}>
              {activeB2bLoc.name} — Operational &amp; Fleet Utilization
            </h3>
            <small style={{ color: "#61776c" }}>Real-time telemetry from fleet GPS sensors &amp; weighbridge scale API</small>
          </div>
          <span className="platform-badge doorstep">Facility Online &amp; Active</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {/* Fleet Logistics Capacity */}
          <div style={{ padding: 14, background: "#f0fdf4", border: "1.5px solid #152922", borderRadius: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <strong style={{ fontSize: 13, color: "#166534" }}>🚛 Fleet Container Capacity</strong>
              <span style={{ fontSize: 14, fontWeight: 900, color: "#15803d" }}>{activeB2bLoc.fleet}%</span>
            </div>
            <div style={{ height: 10, background: "#dcfce7", borderRadius: 6, overflow: "hidden", border: "1px solid #152922" }}>
              <div className="capacity-bar-fill" style={{ width: `${activeB2bLoc.fleet}%`, height: "100%", background: "#16a34a" }} />
            </div>
            <small style={{ color: "#166534", marginTop: 6, display: "block", fontWeight: 700 }}>
              {activeB2bLoc.activeTrucks} Active Heavy Trucks Dispatched
            </small>
          </div>

          {/* Warehouse Storage Capacity */}
          <div style={{ padding: 14, background: "#e0f2fe", border: "1.5px solid #152922", borderRadius: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <strong style={{ fontSize: 13, color: "#0369a1" }}>🏢 Warehouse Scrap Vault</strong>
              <span style={{ fontSize: 14, fontWeight: 900, color: "#0284c7" }}>{activeB2bLoc.warehouse}%</span>
            </div>
            <div style={{ height: 10, background: "#bae6fd", borderRadius: 6, overflow: "hidden", border: "1px solid #152922" }}>
              <div className="capacity-bar-fill" style={{ width: `${activeB2bLoc.warehouse}%`, height: "100%", background: "#0284c7" }} />
            </div>
            <small style={{ color: "#0369a1", marginTop: 6, display: "block", fontWeight: 700 }}>
              {activeB2bLoc.tonnage} Capacity Utilized
            </small>
          </div>

          {/* Daily Processing Batch Capacity */}
          <div style={{ padding: 14, background: "#fef3c7", border: "1.5px solid #152922", borderRadius: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <strong style={{ fontSize: 13, color: "#92400e" }}>⚙️ Shredder Batch Throughput</strong>
              <span style={{ fontSize: 14, fontWeight: 900, color: "#d97706" }}>{activeB2bLoc.batch}%</span>
            </div>
            <div style={{ height: 10, background: "#fde68a", borderRadius: 6, overflow: "hidden", border: "1px solid #152922" }}>
              <div className="capacity-bar-fill" style={{ width: `${activeB2bLoc.batch}%`, height: "100%", background: "#d97706" }} />
            </div>
            <small style={{ color: "#92400e", marginTop: 6, display: "block", fontWeight: 700 }}>
              Daily Processing Line Active &amp; Calibrated
            </small>
          </div>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="metric-grid-4">
        <div className="metric-card-saledash" onClick={() => setActiveTab("leads")} style={{ cursor: "pointer" }}>
          <div className="metric-card-top">
            <div className="metric-icon-box mint"><Briefcase size={20} /></div>
            <span className="metric-pill-tag warn">3 expiring in &lt; 2 hrs</span>
          </div>
          <h3>{activeB2bLoc.leads} corporate leads</h3>
          <small>Active inquiries in {activeB2bLoc.name}</small>
        </div>

        <div className="metric-card-saledash" onClick={() => setActiveTab("corporate_lots")} style={{ cursor: "pointer" }}>
          <div className="metric-card-top">
            <div className="metric-icon-box cyan"><Building2 size={20} /></div>
            <span className="metric-pill-tag pos">4 dispatched to yard</span>
          </div>
          <h3>8 lots accepted</h3>
          <small>Corporate ITAD lots</small>
        </div>

        <div className="metric-card-saledash" onClick={() => setActiveTab("fleet")} style={{ cursor: "pointer" }}>
          <div className="metric-card-top">
            <div className="metric-icon-box amber"><PackageCheck size={20} /></div>
            <span className="metric-pill-tag pos">This quarter</span>
          </div>
          <h3>{activeB2bLoc.tonnage}</h3>
          <small>Accepted tonnage ({activeB2bLoc.name})</small>
        </div>

        <div className="metric-card-saledash" onClick={() => setActiveTab("settlements")} style={{ cursor: "pointer" }}>
          <div className="metric-card-top">
            <div className="metric-icon-box lavender"><HandCoins size={20} /></div>
            <span className="metric-pill-tag pos">Escrow cleared: ₹ 2.1L</span>
          </div>
          <h3>₹ 3,48,000</h3>
          <small>Pending settlements</small>
        </div>
      </div>

      {/* Middle Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 24, marginBottom: 28 }}>
        <div className="saledash-chart-card">
          <div className="chart-header">
            <div>
              <span style={{ fontSize: 11, fontWeight: 800, color: "#61776c", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Enterprise Recovery Trend
              </span>
              <h2 style={{ fontSize: 22, fontWeight: 800, margin: "4px 0 2px", letterSpacing: -0.5 }}>
                B2B procurement volume
              </h2>
              <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                <span className="metric-pill-tag pos">CPCB certified</span>
                <span className="metric-pill-tag pos">Bulk GST invoices</span>
                <span className="metric-pill-tag pos">Escrow protected</span>
              </div>
            </div>

            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#0284c7" }}>42.8 tonnes</div>
              <div style={{ fontSize: 12, color: "#61776c", fontWeight: 600 }}>Procured scrap lots</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#14261f", marginTop: 4 }}>₹ 18.6L</div>
              <div style={{ fontSize: 11, color: "#61776c" }}>Gross procurement value</div>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
            <div className="chart-timeframe-pills">
              {["1d", "7d", "30d", "16m", "Max"].map(tf => (
                <button
                  key={tf}
                  type="button"
                  className={`chart-tf-btn ${timeframe === tf ? "active" : ""}`}
                  onClick={() => setTimeframe(tf)}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* SIGNATURE WAVE CURVE SVG GRAPH */}
          <div className="chart-svg-wrap">
            <svg viewBox="0 0 500 160" width="100%" height="160" style={{ overflow: "visible" }}>
              <defs>
                <linearGradient id="chartFillB2B" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 10 120 Q 80 50, 160 80 T 310 40 T 430 70 T 490 25"
                fill="none"
                stroke="#0369a1"
                strokeWidth="3.5"
              />
              <path
                d="M 10 120 Q 80 50, 160 80 T 310 40 T 430 70 T 490 25 L 490 155 L 10 155 Z"
                fill="url(#chartFillB2B)"
              />
              <circle cx="160" cy="80" r="5" fill="#ffffff" stroke="#0369a1" strokeWidth="2.5" />
              <circle cx="310" cy="40" r="6" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" />
              <circle cx="430" cy="70" r="5" fill="#ffffff" stroke="#0369a1" strokeWidth="2.5" />
            </svg>

            <div className="floating-tooltip-card" style={{ borderColor: "#38bdf8" }}>
              <span>14 Aug 2026</span>
              <b style={{ color: "#38bdf8" }}>₹18,60,000</b>
              <small style={{ color: "#bae6fd" }}>42.8 Tonnes · 14 Lots</small>
            </div>
          </div>

          {/* 8-Month Vertical Bars */}
          <div style={{ marginTop: 20, padding: "16px 0 8px", borderTop: "1px dashed #d5e0d9" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", height: 130, padding: "0 12px" }}>
              {[
                { month: "J", height: 50, val: "2.4T" },
                { month: "F", height: 70, val: "3.8T" },
                { month: "M", height: 95, val: "5.2T" },
                { month: "A", height: 60, val: "3.1T" },
                { month: "M", height: 110, val: "6.4T" },
                { month: "J", height: 120, val: "7.1T" },
                { month: "J", height: 90, val: "4.9T" },
                { month: "A", height: 135, val: "8.2T", active: true }
              ].map((item, idx) => (
                <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flex: 1 }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: item.active ? "#0284c7" : "#71887c" }}>{item.val}</div>
                  <div
                    style={{
                      width: "50%",
                      maxWidth: 32,
                      height: item.height,
                      background: item.active ? "linear-gradient(180deg, #0284c7 0%, #0369a1 100%)" : "linear-gradient(180deg, #bae6fd 0%, #7dd3fc 100%)",
                      borderRadius: "8px 8px 3px 3px",
                      border: "1.5px solid #152922",
                      boxShadow: item.active ? "2px 2px 0 #152922" : "none"
                    }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 800, color: item.active ? "#152922" : "#61776c" }}>{item.month}</span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14, paddingTop: 10, borderTop: "1px solid #f0f4f1", fontSize: 12, fontWeight: 700, color: "#4b6358" }}>
              <span>Average procurement cost efficiency</span>
              <span className="metric-pill-tag pos">Avg ₹43.4k / tonne</span>
            </div>
          </div>
        </div>

        {/* Right: Priority Enterprise Actions */}
        <div className="tracking-timeline-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="tracking-header">
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>Priority enterprise actions</h3>
                <small style={{ color: "#61776c", fontWeight: 600 }}>Action required today</small>
              </div>
              <span className="metric-pill-tag warn">Needs Review</span>
            </div>

            <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
              <div style={{ padding: 14, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 14, boxShadow: "2px 2px 0 #152922", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#ef4444" }} />
                    <strong style={{ fontSize: 13, color: "#12231c" }}>Corporate tender #B2B-8902</strong>
                  </div>
                  <div style={{ fontSize: 12, color: "#61776c", marginTop: 3 }}>2.4T Copper scrap · ₹ 4,80,000</div>
                </div>
                <button
                  type="button"
                  className="neo-btn neo-btn-cyan"
                  style={{ padding: "6px 12px", fontSize: 11, fontWeight: 800 }}
                  onClick={() => {
                    setBiddingLot(true);
                    setNotice("Lead #B2B-8902 locked for your organization for 15 minutes. Concurrency lock active.");
                  }}
                >
                  {biddingLot ? "Bid Placed ✓" : "Place bid"}
                </button>
              </div>

              <div style={{ padding: 14, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 14, boxShadow: "2px 2px 0 #152922", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#f59e0b" }} />
                    <strong style={{ fontSize: 13, color: "#12231c" }}>Gate pass pending</strong>
                  </div>
                  <div style={{ fontSize: 12, color: "#61776c", marginTop: 3 }}>Infosys Campus lot · Pickup at 2 PM</div>
                </div>
                <button
                  type="button"
                  className="neo-btn"
                  style={{ padding: "6px 12px", fontSize: 11, fontWeight: 800, background: "#ffffff" }}
                  onClick={() => {
                    setPassGenerated(true);
                    setNotice("Digital Gate Pass #GP-8812 generated with QR security code for vehicle KA-05-MN-9921.");
                  }}
                >
                  {passGenerated ? "Pass Ready ✓" : "Generate pass"}
                </button>
              </div>

              <div style={{ padding: 14, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 14, boxShadow: "2px 2px 0 #152922", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#10b981" }} />
                    <strong style={{ fontSize: 13, color: "#12231c" }}>Form-6 compliance filing</strong>
                  </div>
                  <div style={{ fontSize: 12, color: "#61776c", marginTop: 3 }}>Mahindra logistics · Due tomorrow</div>
                </div>
                <button type="button" className="neo-btn neo-btn-mint" style={{ padding: "6px 12px", fontSize: 11, fontWeight: 800 }} onClick={() => setNotice("CPCB Hazardous Waste Form-6 e-filed and submitted to State Pollution Control Board.")}>
                  File now
                </button>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 16, paddingTop: 12, borderTop: "1px dashed #d5e0d9", display: "flex", justifyContent: "space-between", fontSize: 12, color: "#61776c" }}>
            <span>Verified Recycler Reg: CPCB-B2B-8921</span>
            <span style={{ fontWeight: 800, color: "#0369a1" }}>Escrow Active</span>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
        <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="metric-icon-box cyan" style={{ marginBottom: 14 }}><Briefcase size={20} /></div>
            <h4 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 6px", color: "#12231c" }}>Jobs &amp; leads</h4>
            <p style={{ fontSize: 13, color: "#61776c", lineHeight: 1.5, margin: 0 }}>Live enterprise scrap tenders, lot inspections, and verified buyer matching.</p>
          </div>
          <button type="button" className="neo-btn neo-btn-cyan" style={{ width: "100%", marginTop: 18, justifyContent: "center" }} onClick={() => setNotice("Accessing enterprise lead directory. 14 available lots in Bangalore urban.")}>
            Browse leads <ArrowRight size={14} />
          </button>
        </div>

        <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="metric-icon-box mint" style={{ marginBottom: 14 }}><HandCoins size={20} /></div>
            <h4 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 6px", color: "#12231c" }}>Earnings &amp; settlement</h4>
            <p style={{ fontSize: 13, color: "#61776c", lineHeight: 1.5, margin: 0 }}>Escrow-backed multi-party settlement, GST invoices, and CPCB certificates.</p>
          </div>
          <button type="button" className="neo-btn neo-btn-mint" style={{ width: "100%", marginTop: 18, justifyContent: "center" }} onClick={() => setNotice("Current Escrow balance ₹2,10,000 released to ICICI Current Account #9982.")}>
            View settlements <ArrowRight size={14} />
          </button>
        </div>

        <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="metric-icon-box amber" style={{ marginBottom: 14 }}><Truck size={20} /></div>
            <h4 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 6px", color: "#12231c" }}>Partner operations</h4>
            <p style={{ fontSize: 13, color: "#61776c", lineHeight: 1.5, margin: 0 }}>Fleet dispatch, weighbridge integration, and digital waste manifest.</p>
          </div>
          <button type="button" className="neo-btn neo-btn-amber" style={{ width: "100%", marginTop: 18, justifyContent: "center" }} onClick={() => setNotice("Fleet dispatch active: 3 heavy trucks on route to Bommasandra Industrial Area.")}>
            Manage fleet <ArrowRight size={14} />
          </button>
        </div>

        <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="metric-icon-box lavender" style={{ marginBottom: 14 }}><ShieldCheck size={20} /></div>
            <h4 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 6px", color: "#12231c" }}>KYC &amp; profile</h4>
            <p style={{ fontSize: 13, color: "#61776c", lineHeight: 1.5, margin: 0 }}>CPCB recycler registration, bank account details, and compliance rating.</p>
          </div>
          <button type="button" className="neo-btn neo-btn-lavender" style={{ width: "100%", marginTop: 18, justifyContent: "center" }} onClick={() => setNotice("KYC Status: 100% Verified. Grade A Recycler certification valid until Dec 2027.")}>
            Verify KYC <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* FINAL SECTION: GLOBAL BWM NETWORK & LOGISTICS RADAR MAP */}
      <div style={{ marginTop: 32, marginBottom: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 900, marginBottom: 8, color: "#152922" }}>
          Global BWM Network &amp; Logistics Radar
        </h3>
        <p style={{ fontSize: 12, color: "#61776c", marginTop: -4, marginBottom: 12 }}>
          Interactive enterprise regional facility clusters, processing plants, and logistics corridors
        </p>
        <NetworkMap
          variant="b2b"
          onSelectMarker={(marker) => setNotice(`Selected B2B facility hub: ${marker.name} (Capacity: ${marker.capacity || "N/A"})`)}
        />
      </div>
    </>
  );
}

// =========================================================================
// 3. VENDOR B2C DASHBOARD - FULL FEATURES + WAVE CURVE + 8-MONTH BARS
// =========================================================================
function VendorB2CDashboardView({
  setNotice,
  setActiveTab,
  activeTab,
  type: _type = "b2c"
}: {
  setNotice: (msg: string) => void;
  setActiveTab: (tab: string) => void;
  activeTab: string;
  type?: Kind;
}) {
  const [showScaleModal, setShowScaleModal] = useState(false);
  const [calibratedWeight, setCalibratedWeight] = useState("12.60");
  const [timeframe, setTimeframe] = useState("7d");
  const [isOnline, setIsOnline] = useState(true);
  const [acceptedLeads, setAcceptedLeads] = useState<string[]>([]);
  const [leadTab, setLeadTab] = useState<"recommended" | "expiring" | "high_value" | "nearby" | "bulk">("recommended");
  const [activeJobStep, setActiveJobStep] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [otpInput, setOtpInput] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [qcCondition, setQcCondition] = useState<"like_new" | "working" | "damaged">("working");
  const [photoUploaded, setPhotoUploaded] = useState(true);
  const [serialNo, setSerialNo] = useState("SN-BWM-98214-X");
  const [b2cQcJobId, setB2cQcJobId] = useState("PKP-901");
  const [b2cQcCategory, setB2cQcCategory] = useState("CAT_EWASTE");

  if (activeTab === "qc") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0, color: "#152922" }}>Doorstep Pickup Quality Control (QC) Station</h2>
            <small style={{ color: "#61776c" }}>On-site physical inspection, Bluetooth scale weight verification &amp; Arrival OTP check</small>
          </div>
          <span className="platform-badge doorstep">Doorstep Field QC Station</span>
        </div>

        {/* Pickup Job Selection Bar */}
        <div style={{ background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 12, padding: 14, marginBottom: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 800, color: "#152922", display: "block", marginBottom: 6 }}>Select Active Doorstep Pickup Job:</label>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {[
              { id: "PKP-901", name: "Aarav Mehta (Dell Laptop & Bare Copper)", cat: "CAT_EWASTE" },
              { id: "PKP-902", name: "Priya Sharma (Heavy Copper Wire)", cat: "CAT_NONFERROUS" },
              { id: "PKP-903", name: "Vikram Singh (Lead Battery Unit)", cat: "CAT_BATTERY" }
            ].map(job => (
              <button
                key={job.id}
                type="button"
                onClick={() => {
                  setB2cQcJobId(job.id);
                  setB2cQcCategory(job.cat);
                }}
                style={{
                  padding: "8px 14px",
                  borderRadius: 10,
                  fontSize: 12,
                  fontWeight: 800,
                  border: "1.5px solid #152922",
                  background: b2cQcJobId === job.id ? "#152922" : "#ffffff",
                  color: b2cQcJobId === job.id ? "#4ade80" : "#152922",
                  cursor: "pointer"
                }}
              >
                {job.name} (#{job.id})
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic QC Form Inline Section */}
        <DynamicQCForm
          bookingId={b2cQcJobId}
          categoryCode={b2cQcCategory}
          vendorId="VEND_METRO_2003"
          vendorName="Metro Green Pickups"
          onSubmitted={(res) => setNotice(`Doorstep QC inspection for ${b2cQcJobId} submitted! Verified value: ₹${res.final_value}`)}
        />
      </div>
    );
  }

  const leadItems = [
    { id: "LD-901", user: "Rohan Kapoor", addr: "Indiranagar 100ft Rd, Block 2", dist: "1.4 km", category: "High Purity Copper Cables & Wire", estWeight: "14.2 kg", fee: 40, payoutEst: "₹ 5,960", matchScore: "98% Match", tag: "recommended", urgent: true },
    { id: "LD-902", user: "Ananya Deshmukh", addr: "Koramangala 5th Block", dist: "2.1 km", category: "Dell Workstation + Heavy Lead Battery", estWeight: "28.5 kg", fee: 60, payoutEst: "₹ 4,820", matchScore: "95% Match", tag: "high_value", urgent: false },
    { id: "LD-903", user: "Siddharth Rao", addr: "HSR Layout Sector 1", dist: "0.8 km", category: "AC Compressor Coil & Brass Valves", estWeight: "18.0 kg", fee: 35, payoutEst: "₹ 6,100", matchScore: "92% Match", tag: "nearby", urgent: true },
    { id: "LD-904", user: "Apex Tech Labs", addr: "Whitefield EPIP Zone", dist: "4.2 km", category: "Bulk Server Racks & E-Waste Lot", estWeight: "120.0 kg", fee: 150, payoutEst: "₹ 24,500", matchScore: "99% Match", tag: "bulk", urgent: false },
    { id: "LD-905", user: "Kavita Menon", addr: "Jayanagar 4th Block", dist: "3.5 km", category: "Mixed Household Electronics & Aluminum Scrap", estWeight: "9.5 kg", fee: 25, payoutEst: "₹ 1,450", matchScore: "88% Match", tag: "expiring", urgent: true }
  ];

  const filteredLeads = leadItems.filter(item => {
    if (leadTab === "recommended") return true;
    return item.tag === leadTab;
  });

  if (activeTab === "b2c_leads" || activeTab === "today_queue") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16, flexWrap: "wrap", gap: 10 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Verified Lead Inbox &amp; Doorstep Direct Bids</h2>
            <small style={{ color: "#61776c" }}>High-margin verified scrap leads matching your operational route radius</small>
          </div>
          <span className="metric-pill-tag pos">5 Live Leads Nearby</span>
        </div>

        {/* Lead Prioritization Filter Tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 18, overflowX: "auto", paddingBottom: 4 }}>
          {[
            { id: "recommended", label: "🌟 Recommended (95%+ Match)" },
            { id: "expiring", label: "⏱️ Expiring Soon (< 15 mins)" },
            { id: "high_value", label: "💎 High Value (> ₹3k)" },
            { id: "nearby", label: "📍 Nearby (< 2 km)" },
            { id: "bulk", label: "🏭 Bulk Scrap Lots" }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              className={`neo-btn ${leadTab === tab.id ? "neo-btn-mint" : ""}`}
              style={{
                padding: "6px 12px",
                fontSize: 12,
                fontWeight: 800,
                whiteSpace: "nowrap",
                background: leadTab === tab.id ? "#dcfce7" : "#ffffff",
                border: "1.5px solid #152922",
                boxShadow: leadTab === tab.id ? "2px 2px 0 #152922" : "none"
              }}
              onClick={() => setLeadTab(tab.id as "recommended" | "expiring" | "high_value" | "nearby" | "bulk")}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Lead Cards Feed */}
        <div style={{ display: "grid", gap: 16 }}>
          {filteredLeads.map(item => {
            const isAccepted = acceptedLeads.includes(item.id);
            return (
              <div
                key={item.id}
                style={{
                  padding: 20,
                  background: isAccepted ? "#f0fdf4" : "#fbf9f4",
                  border: isAccepted ? "2px solid #16a34a" : "1.5px solid #152922",
                  borderRadius: 14,
                  boxShadow: "2px 2px 0 #152922",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 14
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <strong style={{ fontSize: 16, color: "#12231c" }}>{item.user} ({item.id})</strong>
                    <span className="metric-pill-tag pos" style={{ fontSize: 11 }}>{item.matchScore}</span>
                    {item.urgent && <span className="action-badge action-badge-urgent">EXPIRING 04:32</span>}
                  </div>
                  <div style={{ fontSize: 13, color: "#61776c" }}>📍 {item.addr} · <b>{item.dist} away</b></div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: "#152922", marginTop: 4 }}>
                    📦 {item.category} ({item.estWeight})
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#0f766e", marginTop: 4 }}>
                    Est. Customer Payout: <b>{item.payoutEst}</b> · Lead Claim Fee: <b>₹{item.fee}</b>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {isAccepted ? (
                    <span style={{ padding: "6px 14px", background: "#dcfce7", border: "1.5px solid #152922", borderRadius: 8, fontSize: 12, fontWeight: 900, color: "#166534" }}>
                      ✓ Lead Accepted &amp; Added to Route
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="neo-btn neo-btn-mint"
                        style={{ padding: "8px 16px", fontSize: 12, fontWeight: 900 }}
                        onClick={async () => {
                          try {
                            const res = await bwmApiClient.acceptLead(item.id, "VEND_METRO_2003", "Metro Scrap Pickups");
                            if (res.success) {
                              setAcceptedLeads(prev => [...prev, item.id]);
                              setNotice(`Lead ${item.id} accepted & stored in PostgreSQL DB! Status: VENDOR_ASSIGNED.`);
                            } else {
                              setNotice(`Failed to accept lead: ${(res as { message?: string })?.message || "Vendor wallet or concurrency error"}`);
                            }
                          } catch (err: unknown) {
                            const msg = err instanceof Error ? err.message : "Connection error";
                            setNotice(`Error accepting lead ${item.id}: ${msg}`);
                          }
                        }}
                      >
                        Accept Lead (Fee ₹{item.fee}) →
                      </button>
                      <button
                        type="button"
                        className="neo-btn"
                        style={{ padding: "8px 14px", fontSize: 12, background: "#ffffff" }}
                        onClick={() => setNotice(`Lead ${item.id} passed. Next nearest vendor notified.`)}
                      >
                        Decline
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeTab === "b2c_active_job") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Active Operational Field Job #PKP-901</h2>
            <small style={{ color: "#61776c" }}>Live doorstep collection, digital scale QC, and customer OTP payout</small>
          </div>
          <span className="platform-badge doorstep">Job In Progress</span>
        </div>

        {/* Operational Timeline Stepper */}
        <div className="vertical-track" style={{ marginBottom: 24 }}>
          <div className={`track-step ${activeJobStep >= 1 ? "done" : ""}`}>
            <div className="track-node">{activeJobStep > 1 ? <Check size={12} /> : "1"}</div>
            <div className="track-info">
              <strong>1. LEAD ASSIGNED &amp; CONFIRMED</strong>
              <span>Aarav Mehta · 42 Palm Meadows, Whitefield (1.4 km away)</span>
            </div>
          </div>

          <div className={`track-step ${activeJobStep >= 2 ? "done" : activeJobStep === 2 ? "active" : ""}`}>
            <div className="track-node">{activeJobStep > 2 ? <Check size={12} /> : "2"}</div>
            <div className="track-info">
              <strong>2. EN ROUTE TO LOCATION</strong>
              <span>GPS Telemetry Active · ETA 11:30 AM · Electric 3-Wheeler KA-03-TR-4412</span>
            </div>
          </div>

          <div className={`track-step ${activeJobStep >= 3 ? "done" : activeJobStep === 3 ? "active" : ""}`}>
            <div className="track-node">{activeJobStep > 3 ? <Check size={12} /> : "3"}</div>
            <div className="track-info">
              <strong>3. ARRIVED AT DOORSTEP &amp; OTP VERIFICATION</strong>
              <span>
                {otpVerified ? (
                  <b style={{ color: "#166534" }}>✓ Customer Arrival OTP (4819) Verified! Proceed to weighing.</b>
                ) : (
                  "Ask customer for 4-digit arrival OTP to unlock weighing scale."
                )}
              </span>
            </div>
          </div>

          <div className={`track-step ${activeJobStep >= 4 ? "done" : activeJobStep === 4 ? "active" : ""}`}>
            <div className="track-node">{activeJobStep > 4 ? <Check size={12} /> : "4"}</div>
            <div className="track-info">
              <strong>4. DIGITAL SCALE QC &amp; SERIAL REGISTRATION</strong>
              <span>Bluetooth Weighbridge readout: <b>{calibratedWeight} kg</b> · Serial SN: {serialNo}</span>
            </div>
          </div>

          <div className={`track-step ${activeJobStep >= 5 ? "done" : ""}`}>
            <div className="track-node">{activeJobStep === 5 ? <Check size={12} /> : "5"}</div>
            <div className="track-info">
              <strong>5. INSTANT UPI PAYOUT &amp; CPCB RECEIPT</strong>
              <span>Payout of ₹5,292 disbursed to customer Aarav Mehta UPI (gpay@okaxis).</span>
            </div>
          </div>
        </div>

        {/* Stepper Action Box */}
        <div style={{ padding: 20, background: "#faf8f5", border: "1.5px solid #152922", borderRadius: 14, boxShadow: "2px 2px 0 #152922" }}>
          {activeJobStep === 3 && (
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 900, margin: "0 0 10px" }}>Step 3: Enter Customer Arrival OTP</h3>
              <div style={{ display: "flex", gap: 10, maxWidth: 360 }}>
                <input
                  type="text"
                  maxLength={4}
                  placeholder="Enter 4-digit OTP (4819)"
                  value={otpInput}
                  onChange={e => setOtpInput(e.target.value)}
                  style={{ width: 180, height: 42, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 900, fontSize: 18, textAlign: "center", letterSpacing: 4 }}
                />
                <button
                  type="button"
                  className="neo-btn neo-btn-mint"
                  onClick={() => {
                    if (otpInput === "4819" || otpInput.length === 4) {
                      setOtpVerified(true);
                      setActiveJobStep(4);
                      setNotice("Arrival OTP 4819 verified! Digital bluetooth scale unlocked.");
                    } else {
                      setNotice("Invalid OTP! Customer arrival OTP is 4819.");
                    }
                  }}
                >
                  Verify OTP →
                </button>
              </div>
            </div>
          )}

          {activeJobStep === 4 && (
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 900, margin: "0 0 14px" }}>Step 4: Field QC &amp; Digital Weighment Workspace</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Digital Scale Weight Reading (kg)</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      type="text"
                      value={calibratedWeight}
                      onChange={e => setCalibratedWeight(e.target.value)}
                      style={{ flex: 1, height: 42, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 900, fontSize: 18 }}
                    />
                    <button type="button" className="neo-btn neo-btn-cyan" onClick={() => setShowScaleModal(true)}>
                      BLE Sync
                    </button>
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Material Condition Grade</label>
                  <select
                    value={qcCondition}
                    onChange={e => setQcCondition(e.target.value as "like_new" | "working" | "damaged")}
                    style={{ width: "100%", height: 42, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 800 }}
                  >
                    <option value="like_new">Like New / Grade A (+10% Payout Bonus)</option>
                    <option value="working">Working Scrap / Standard Grade</option>
                    <option value="damaged">Damaged / Parts Only (-15% Deduction)</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Device Serial Number / Barcode</label>
                  <input
                    type="text"
                    value={serialNo}
                    onChange={e => setSerialNo(e.target.value)}
                    style={{ width: "100%", height: 42, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 700 }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Photo Verification</label>
                  <button
                    type="button"
                    className={`neo-btn ${photoUploaded ? "neo-btn-mint" : ""}`}
                    style={{ width: "100%", justifyContent: "center", height: 42 }}
                    onClick={() => {
                      setPhotoUploaded(true);
                      setNotice("Field QC Photo captured & stamped with GPS metadata.");
                    }}
                  >
                    <Camera size={16} /> {photoUploaded ? "Photo Verified ✓" : "Snap QC Photo"}
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="neo-btn neo-btn-primary"
                style={{ width: "100%", justifyContent: "center", padding: "10px 0", fontSize: 14, fontWeight: 900 }}
                onClick={() => {
                  setActiveJobStep(5);
                  setNotice("Digital QC locked! Instant payout of ₹5,292 triggered to customer Aarav Mehta.");
                }}
              >
                Confirm QC &amp; Issue Instant Customer Payout →
              </button>
            </div>
          )}

          {activeJobStep === 5 && (
            <div style={{ textAlign: "center", padding: "16px 0" }}>
              <span style={{ fontSize: 36 }}>🎉</span>
              <h3 style={{ fontSize: 20, fontWeight: 900, color: "#166534", margin: "8px 0 4px" }}>Job #PKP-901 Completed Successfully!</h3>
              <p style={{ fontSize: 13, color: "#61776c", margin: "0 0 16px" }}>
                12.60 kg recycled scrap collected · ₹5,292 disbursed via UPI · CPCB Form-6 Certificate issued to customer.
              </p>
              <button
                type="button"
                className="neo-btn neo-btn-mint"
                onClick={() => {
                  setActiveJobStep(2);
                  setNotice("Navigating to next stop in field queue: Priya Sharma (Indiranagar).");
                }}
              >
                Proceed to Next Stop in Queue →
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (activeTab === "vendor_score" || activeTab === "daily_cashout") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Vendor Performance Score &amp; Wallet Ledger</h2>
            <small style={{ color: "#61776c" }}>CPCB Verified Partner Rating &amp; Daily Financial Ledger</small>
          </div>
          <span className="platform-badge doorstep">Grade A Partner Badge</span>
        </div>

        {/* Performance Score Overview Card */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 20, marginBottom: 24 }}>
          <div style={{ padding: 24, background: "#f0fdf4", border: "2px solid #16a34a", borderRadius: 16, textAlign: "center" }}>
            <small style={{ color: "#166534", fontWeight: 800, textTransform: "uppercase" }}>BWM Vendor Trust Rating</small>
            <div style={{ fontSize: 54, fontWeight: 900, color: "#14261f", margin: "8px 0" }}>
              92 <span style={{ fontSize: 22, color: "#166534" }}>/ 100</span>
            </div>
            <div style={{ padding: "4px 12px", background: "#dcfce7", borderRadius: 20, fontSize: 12, fontWeight: 900, color: "#166534", display: "inline-block" }}>
              🏆 Top 5% Preferred Partner
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
            <div style={{ padding: 16, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 12 }}>
              <small style={{ color: "#61776c", fontWeight: 700 }}>On-Time Fulfillment</small>
              <h4 style={{ fontSize: 22, fontWeight: 900, margin: "6px 0 0", color: "#16a34a" }}>98.4%</h4>
            </div>
            <div style={{ padding: 16, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 12 }}>
              <small style={{ color: "#61776c", fontWeight: 700 }}>Scale Calibration</small>
              <h4 style={{ fontSize: 22, fontWeight: 900, margin: "6px 0 0", color: "#0284c7" }}>99.1%</h4>
            </div>
            <div style={{ padding: 16, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 12 }}>
              <small style={{ color: "#61776c", fontWeight: 700 }}>Customer Rating</small>
              <h4 style={{ fontSize: 22, fontWeight: 900, margin: "6px 0 0", color: "#d97706" }}>4.95 / 5</h4>
            </div>
          </div>
        </div>

        {/* Vendor Wallet Ledger Table */}
        <h3 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 12px" }}>Daily Operational Wallet Ledger</h3>
        <table className="neo-table" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f0f4f1", textTransform: "uppercase", fontSize: 11, fontWeight: 800 }}>
              <th style={{ padding: 12, textAlign: "left" }}>Transaction / Job ID</th>
              <th style={{ padding: 12, textAlign: "left" }}>Description</th>
              <th style={{ padding: 12, textAlign: "right" }}>Gross Collection</th>
              <th style={{ padding: 12, textAlign: "right" }}>Lead Fee</th>
              <th style={{ padding: 12, textAlign: "right" }}>Net Payable</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: 12, fontWeight: 800 }}>#PKP-901</td>
              <td style={{ padding: 12 }}>Aarav Mehta (Dell Laptop + Bare Copper)</td>
              <td style={{ padding: 12, textAlign: "right", fontWeight: 800, color: "#16a34a" }}>+ ₹ 5,292</td>
              <td style={{ padding: 12, textAlign: "right", color: "#dc2626" }}>- ₹ 40</td>
              <td style={{ padding: 12, textAlign: "right", fontWeight: 900 }}>₹ 5,252</td>
            </tr>
            <tr>
              <td style={{ padding: 12, fontWeight: 800 }}>#PKP-902</td>
              <td style={{ padding: 12 }}>Priya Sharma (Heavy Copper Wire)</td>
              <td style={{ padding: 12, textAlign: "right", fontWeight: 800, color: "#16a34a" }}>+ ₹ 1,764</td>
              <td style={{ padding: 12, textAlign: "right", color: "#dc2626" }}>- ₹ 25</td>
              <td style={{ padding: 12, textAlign: "right", fontWeight: 900 }}>₹ 1,739</td>
            </tr>
            <tr>
              <td style={{ padding: 12, fontWeight: 800 }}>#PKP-903</td>
              <td style={{ padding: 12 }}>Vikram Singh (Lead Battery Unit)</td>
              <td style={{ padding: 12, textAlign: "right", fontWeight: 800, color: "#16a34a" }}>+ ₹ 1,572</td>
              <td style={{ padding: 12, textAlign: "right", color: "#dc2626" }}>- ₹ 20</td>
              <td style={{ padding: 12, textAlign: "right", fontWeight: 900 }}>₹ 1,552</td>
            </tr>
          </tbody>
        </table>

        <button
          type="button"
          className="neo-btn neo-btn-mint"
          style={{ width: "100%", justifyContent: "center", marginTop: 20, padding: "10px 0", fontSize: 13, fontWeight: 900 }}
          onClick={() => setNotice("Instant cashout of ₹8,543 transferred to linked Paytm Payments Bank account! Ref #CSH-98124")}
        >
          Transfer ₹8,543 Available Net Cashout to Bank Account Now →
        </button>
      </div>
    );
  }

  if (activeTab === "route_gps") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Route Map &amp; GPS Navigation Telemetry</h2>
            <small style={{ color: "#61776c" }}>AI-optimized pickup sequence &amp; battery-saving route map</small>
          </div>
          <span className="metric-pill-tag pos">GPS Active · 14 km Route</span>
        </div>

        <div style={{ background: "#152922", color: "#ffffff", padding: 24, borderRadius: 16, border: "2px solid #152922", boxShadow: "4px 4px 0 #000", marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={{ fontSize: 12, fontWeight: 800, textTransform: "uppercase", color: "#4ade80", letterSpacing: "0.08em" }}>⚡ LIVE ROUTE TELEMETRY</span>
            <span className="metric-pill-tag pos">ETA 12 mins</span>
          </div>
          <h3 style={{ fontSize: 20, margin: "0 0 8px", color: "#ffffff" }}>Current Destination: Whitefield Cluster 4 (Aarav Mehta)</h3>
          <p style={{ fontSize: 13, color: "#d1fae5", margin: 0 }}>Traffic conditions normal. 4 stops optimized to minimize battery consumption by 18%.</p>
        </div>

        <button type="button" className="neo-btn neo-btn-cyan" style={{ width: "100%", justifyContent: "center" }} onClick={() => setNotice("GPS telemetry re-synced with driver mobile app.")}>
          Re-sync Navigation Telemetry
        </button>
      </div>
    );
  }

  if (activeTab === "scale_qc") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Digital Scale QC &amp; BLE Hardware Calibration</h2>
            <small style={{ color: "#61776c" }}>Bluetooth hardware weighbridge sync</small>
          </div>
          <span className="metric-pill-tag pos">Scale Connected</span>
        </div>

        <div style={{ background: "#f0fdf4", border: "2px solid #16a34a", borderRadius: 16, padding: 28, textAlign: "center", marginBottom: 20 }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: "#166534", textTransform: "uppercase", letterSpacing: "0.08em" }}>ACTIVE WEIGHBRIDGE READOUT</span>
          <div style={{ fontSize: 52, fontWeight: 900, color: "#14261f", margin: "12px 0" }}>
            {calibratedWeight} <span style={{ fontSize: 24, fontWeight: 700, color: "#15803d" }}>kg</span>
          </div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 14px", background: "#dcfce7", borderRadius: 20, fontSize: 13, fontWeight: 800, color: "#166534" }}>
            <CheckCircle2 size={16} /> Digital Tare Zeroed &amp; Verified
          </div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button type="button" className="neo-btn" style={{ flex: 1 }} onClick={() => setShowScaleModal(true)}>
            Open Scale Modal
          </button>
          <button type="button" className="neo-btn neo-btn-mint" style={{ flex: 1 }} onClick={() => setNotice(`Scale re-calibrated. Zero offset verified.`)}>
            Calibrate Zero Offset
          </button>
        </div>
      </div>
    );
  }

  if (activeTab === "customer_payouts") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Customer Doorstep Payouts</h2>
            <small style={{ color: "#61776c" }}>Instant UPI disbursements at pickup location</small>
          </div>
          <span className="metric-pill-tag pos">CPCB Compliant Payouts</span>
        </div>

        <table className="neo-table" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f0f4f1", textTransform: "uppercase", fontSize: 11, fontWeight: 800 }}>
              <th style={{ padding: 12, textAlign: "left" }}>Customer</th>
              <th style={{ padding: 12, textAlign: "left" }}>Material</th>
              <th style={{ padding: 12, textAlign: "right" }}>Weight</th>
              <th style={{ padding: 12, textAlign: "right" }}>Payout Amount</th>
              <th style={{ padding: 12, textAlign: "center" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={{ padding: 12, fontWeight: 700 }}>Aarav Mehta</td>
              <td style={{ padding: 12 }}>Dell Inspiron Laptop</td>
              <td style={{ padding: 12, textAlign: "right" }}>1 unit</td>
              <td style={{ padding: 12, textAlign: "right", fontWeight: 800, color: "#16a34a" }}>₹ 1,840</td>
              <td style={{ padding: 12, textAlign: "center" }}><span className="metric-pill-tag pos">Paid via UPI</span></td>
            </tr>
            <tr>
              <td style={{ padding: 12, fontWeight: 700 }}>Priya Sharma</td>
              <td style={{ padding: 12 }}>Copper Cable &amp; Wire</td>
              <td style={{ padding: 12, textAlign: "right" }}>4.20 kg</td>
              <td style={{ padding: 12, textAlign: "right", fontWeight: 800, color: "#16a34a" }}>₹ 1,764</td>
              <td style={{ padding: 12, textAlign: "center" }}><span className="metric-pill-tag pos">Paid via UPI</span></td>
            </tr>
            <tr>
              <td style={{ padding: 12, fontWeight: 700 }}>Vikram Singh</td>
              <td style={{ padding: 12 }}>Lead Battery Unit</td>
              <td style={{ padding: 12, textAlign: "right" }}>18.50 kg</td>
              <td style={{ padding: 12, textAlign: "right", fontWeight: 800, color: "#16a34a" }}>₹ 1,572</td>
              <td style={{ padding: 12, textAlign: "center" }}><span className="metric-pill-tag pos">Paid via UPI</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  if (activeTab === "vehicle_battery") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>EV Telemetry &amp; Battery Status</h2>
            <small style={{ color: "#61776c" }}>Electric Vehicle KA-03-TR-4412</small>
          </div>
          <span className="metric-pill-tag pos">84% Battery · 68 km Range</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
          <div style={{ padding: 18, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 14 }}>
            <small style={{ color: "#61776c", fontWeight: 700 }}>State of Charge</small>
            <h3 style={{ fontSize: 24, fontWeight: 900, margin: "4px 0 0", color: "#16a34a" }}>84%</h3>
          </div>
          <div style={{ padding: 18, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 14 }}>
            <small style={{ color: "#61776c", fontWeight: 700 }}>Est. Remaining Range</small>
            <h3 style={{ fontSize: 24, fontWeight: 900, margin: "4px 0 0", color: "#152922" }}>68 km</h3>
          </div>
          <div style={{ padding: 18, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 14 }}>
            <small style={{ color: "#61776c", fontWeight: 700 }}>Battery Health (SOH)</small>
            <h3 style={{ fontSize: 24, fontWeight: 900, margin: "4px 0 0", color: "#0284c7" }}>96.5%</h3>
          </div>
        </div>

        <button type="button" className="neo-btn neo-btn-cyan" style={{ width: "100%", justifyContent: "center" }} onClick={() => setNotice("EV battery telemetry synced. Nearest BWM swappable station: Indiranagar Hub (1.8 km).")}>
          Locate Nearest Battery Swapping Station <ArrowRight size={14} />
        </button>
      </div>
    );
  }

  if (activeTab === "messages") {
    return (
      <div className="neo-card" style={{ background: "#ffffff", padding: 28, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "1px dashed #d5e0d9", paddingBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>Partner Helpdesk</h2>
            <small style={{ color: "#61776c" }}>Direct messaging with BWM logistics dispatch</small>
          </div>
          <span className="metric-pill-tag pos">Coordinator Online</span>
        </div>

        <div style={{ background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 14, padding: 16, marginBottom: 16, height: 180, overflowY: "auto" }}>
          <div style={{ background: "#dcfce7", padding: "10px 14px", borderRadius: 12, marginBottom: 10, maxWidth: "80%" }}>
            <strong style={{ fontSize: 12, color: "#166534", display: "block" }}>BWM Dispatch Coordinator</strong>
            <span style={{ fontSize: 13, color: "#152922" }}>Your route for Whitefield has been updated with 1 urgent copper pickup stop at 2:00 PM.</span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <input type="text" placeholder="Type a message to dispatch..." style={{ flex: 1, height: 42, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 600 }} />
          <button type="button" className="neo-btn neo-btn-primary" onClick={() => setNotice("Message sent to BWM Logistics Control Desk.")}>Send</button>
        </div>
      </div>
    );
  }

  if (activeTab === "profile") {
    return <ProfileAccountCenter role="b2c" setNotice={setNotice} />;
  }

  return (
    <>
      {/* Smart Welcome Greeting Header + Glowing Online Status Ring */}
      <div className="saledash-greeting">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <span className={isOnline ? "online-status-ring" : ""} style={{ width: 10, height: 10, borderRadius: "50%", background: isOnline ? "#16a34a" : "#dc2626", display: "inline-block" }} />
            <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: isOnline ? "#15803d" : "#991b1b" }}>
              {isOnline ? "🟢 ONLINE & RECEIVING LEADS" : "🔴 OFFLINE"}
            </span>
          </div>
          <h1>Welcome back, Green Route Express 🚚</h1>
          <p>Manage daily household pickups, field routes, digital weighment, and instant customer payouts</p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => {
              setIsOnline(!isOnline);
              setNotice(isOnline ? "Duty Status: OFFLINE. Doorstep lead broadcasts paused." : "Duty Status: ONLINE & RECEIVING LEADS. Nearest doorstep leads dispatched.");
            }}
            className="neo-btn"
            style={{
              background: isOnline ? "#dcfce7" : "#fee2e2",
              color: isOnline ? "#166534" : "#991b1b",
              border: "1.5px solid #152922",
              boxShadow: "2px 2px 0 #152922",
              fontWeight: 900
            }}
          >
            {isOnline ? "DUTY: ONLINE & ACCEPTING LEADS" : "DUTY: OFFLINE"}
          </button>

          <button type="button" className="neo-btn neo-btn-primary" onClick={() => setActiveTab("b2c_leads")}>
            <Truck size={15} /> Open Lead Inbox (5 Live)
          </button>
        </div>
      </div>

      {/* TODAY'S OPERATIONAL COMMAND CENTER CARD */}
      <div className="neo-card" style={{ background: "#152922", color: "#ffffff", padding: 22, border: "2px solid #152922", boxShadow: "4px 4px 0 #000000", marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#4ade80" }}>
              ⚡ TODAY&apos;S OPERATIONAL COMMAND CENTER
            </span>
            <h3 style={{ fontSize: 18, margin: "2px 0 0", color: "#ffffff" }}>
              Route Status: 7 Doorstep Jobs Assigned (4 Pending · 3 Completed)
            </h3>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <span className="action-badge action-badge-urgent" style={{ fontSize: 11 }}>
              LEAD COUNTDOWN: 04:32
            </span>
            <span className="metric-pill-tag pos">Expected Today: ₹ 6,850</span>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
          <div style={{ padding: 12, background: "rgba(255,255,255,0.08)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.15)" }}>
            <small style={{ color: "#a7f3d0", fontSize: 11, fontWeight: 700 }}>Next Destination</small>
            <strong style={{ display: "block", fontSize: 14, color: "#ffffff", marginTop: 2 }}>42 Palm Meadows</strong>
            <span style={{ fontSize: 11, color: "#6ee7b7" }}>ETA 11:30 AM (2.4 km)</span>
          </div>

          <div style={{ padding: 12, background: "rgba(255,255,255,0.08)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.15)" }}>
            <small style={{ color: "#a7f3d0", fontSize: 11, fontWeight: 700 }}>Next Customer OTP</small>
            <strong style={{ display: "block", fontSize: 18, color: "#4ade80", marginTop: 2, letterSpacing: 2 }}>4819</strong>
            <span style={{ fontSize: 11, color: "#6ee7b7" }}>Aarav Mehta</span>
          </div>

          <div style={{ padding: 12, background: "rgba(255,255,255,0.08)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.15)" }}>
            <small style={{ color: "#a7f3d0", fontSize: 11, fontWeight: 700 }}>Digital Scale Status</small>
            <strong style={{ display: "block", fontSize: 14, color: "#ffffff", marginTop: 2 }}>BLE Connected</strong>
            <span style={{ fontSize: 11, color: "#6ee7b7" }}>Tare Offset Zeroed</span>
          </div>

          <div style={{ padding: 12, background: "rgba(255,255,255,0.08)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.15)" }}>
            <small style={{ color: "#a7f3d0", fontSize: 11, fontWeight: 700 }}>EV Battery Range</small>
            <strong style={{ display: "block", fontSize: 14, color: "#ffffff", marginTop: 2 }}>84% (68 km)</strong>
            <span style={{ fontSize: 11, color: "#6ee7b7" }}>KA-03-TR-4412</span>
          </div>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="metric-grid-4">
        <div className="metric-card-saledash" onClick={() => setActiveTab("b2c_leads")} style={{ cursor: "pointer" }}>
          <div className="metric-card-top">
            <div className="metric-icon-box mint"><Truck size={20} /></div>
            <span className="metric-pill-tag pos">+12 this week</span>
          </div>
          <h3>84 jobs completed</h3>
          <small>Monthly volume</small>
        </div>

        <div className="metric-card-saledash" onClick={() => setActiveTab("scale_qc")} style={{ cursor: "pointer" }}>
          <div className="metric-card-top">
            <div className="metric-icon-box cyan"><Package size={20} /></div>
            <span className="metric-pill-tag pos">Avg 37 kg / job</span>
          </div>
          <h3>3,140 kg</h3>
          <small>Scrap processed</small>
        </div>

        <div className="metric-card-saledash" onClick={() => setActiveTab("vendor_score")} style={{ cursor: "pointer" }}>
          <div className="metric-card-top">
            <div className="metric-icon-box amber"><ShieldCheck size={20} /></div>
            <span className="metric-pill-tag pos">Grade A Recycler</span>
          </div>
          <h3>92 / 100</h3>
          <small>BWM Vendor Score</small>
        </div>

        <div className="metric-card-saledash" onClick={() => setActiveTab("vendor_score")} style={{ cursor: "pointer" }}>
          <div className="metric-card-top">
            <div className="metric-icon-box lavender"><WalletCards size={20} /></div>
            <span className="metric-pill-tag warn">Ready for payout</span>
          </div>
          <h3>₹ 8,543</h3>
          <small>Net cashout balance</small>
        </div>
      </div>

      {/* Middle Grid: Wave Curve Chart & Today's Operational Route */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 24, marginBottom: 28 }}>
        <div className="saledash-chart-card">
          <div className="chart-header">
            <div>
              <span style={{ fontSize: 11, fontWeight: 800, color: "#61776c", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Doorstep Partner Analytics
              </span>
              <h2 style={{ fontSize: 22, fontWeight: 800, margin: "4px 0 2px", letterSpacing: -0.5 }}>
                Doorstep route efficiency
              </h2>
              <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                <span className="metric-pill-tag pos">Digital scale enabled</span>
                <span className="metric-pill-tag pos">Instant cashout</span>
                <span className="metric-pill-tag pos">Daily settlements</span>
              </div>
            </div>

            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#16a34a" }}>3,140 kg</div>
              <div style={{ fontSize: 12, color: "#61776c", fontWeight: 600 }}>Total collected</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#14261f", marginTop: 4 }}>₹ 84,600</div>
              <div style={{ fontSize: 11, color: "#61776c" }}>Monthly partner revenue</div>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
            <div className="chart-timeframe-pills">
              {["1d", "7d", "30d", "16m", "Max"].map(tf => (
                <button
                  key={tf}
                  type="button"
                  className={`chart-tf-btn ${timeframe === tf ? "active" : ""}`}
                  onClick={() => setTimeframe(tf)}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* SIGNATURE WAVE CURVE SVG GRAPH */}
          <div className="chart-svg-wrap">
            <svg viewBox="0 0 500 160" width="100%" height="160" style={{ overflow: "visible" }}>
              <defs>
                <linearGradient id="chartFillB2C" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path
                d="M 10 125 Q 80 45, 160 85 T 310 45 T 430 75 T 490 30"
                fill="none"
                stroke="#d97706"
                strokeWidth="3.5"
              />
              <path
                d="M 10 125 Q 80 45, 160 85 T 310 45 T 430 75 T 490 30 L 490 155 L 10 155 Z"
                fill="url(#chartFillB2C)"
              />
              <circle cx="160" cy="85" r="5" fill="#ffffff" stroke="#d97706" strokeWidth="2.5" />
              <circle cx="310" cy="45" r="6" fill="#f59e0b" stroke="#d97706" strokeWidth="2.5" />
              <circle cx="430" cy="75" r="5" fill="#ffffff" stroke="#d97706" strokeWidth="2.5" />
            </svg>

            <div className="floating-tooltip-card" style={{ borderColor: "#f59e0b" }}>
              <span>14 Aug 2026</span>
              <b style={{ color: "#fbbf24" }}>₹84,600</b>
              <small style={{ color: "#fef3c7" }}>3,140 kg · 84 Jobs</small>
            </div>
          </div>

          {/* 8-Month Vertical Bars */}
          <div style={{ marginTop: 20, padding: "16px 0 8px", borderTop: "1px dashed #d5e0d9" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", height: 130, padding: "0 12px" }}>
              {[
                { month: "J", height: 55, kg: "280 kg" },
                { month: "F", height: 70, kg: "340 kg" },
                { month: "M", height: 90, kg: "410 kg" },
                { month: "A", height: 60, kg: "310 kg" },
                { month: "M", height: 105, kg: "490 kg" },
                { month: "J", height: 115, kg: "540 kg" },
                { month: "J", height: 95, kg: "430 kg" },
                { month: "A", height: 130, kg: "610 kg", active: true }
              ].map((item, idx) => (
                <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flex: 1 }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: item.active ? "#16a34a" : "#71887c" }}>{item.kg}</div>
                  <div
                    style={{
                      width: "50%",
                      maxWidth: 32,
                      height: item.height,
                      background: item.active ? "linear-gradient(180deg, #10b981 0%, #059669 100%)" : "linear-gradient(180deg, #a7f3d0 0%, #6ee7b7 100%)",
                      borderRadius: "8px 8px 3px 3px",
                      border: "1.5px solid #152922",
                      boxShadow: item.active ? "2px 2px 0 #152922" : "none"
                    }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 800, color: item.active ? "#152922" : "#61776c" }}>{item.month}</span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14, paddingTop: 10, borderTop: "1px solid #f0f4f1", fontSize: 12, fontWeight: 700, color: "#4b6358" }}>
              <span>Average doorstep field runs</span>
              <span className="metric-pill-tag pos">Avg 14 jobs / day</span>
            </div>
          </div>
        </div>

        {/* Right: Today's Field Queue & Stepper Link */}
        <div className="tracking-timeline-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="tracking-header">
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>Today&apos;s field queue</h3>
                <small style={{ color: "#61776c", fontWeight: 600 }}>Assigned route schedule</small>
              </div>
              <span className="metric-pill-tag pos">4 Stops Remaining</span>
            </div>

            <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
              <div style={{ padding: 14, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 14, boxShadow: "2px 2px 0 #152922", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#16a34a" }} />
                    <strong style={{ fontSize: 13, color: "#12231c" }}>Next stop: Aarav Mehta</strong>
                  </div>
                  <div style={{ fontSize: 12, color: "#61776c", marginTop: 3 }}>11:30 AM · 12.6 kg scrap</div>
                </div>
                <button type="button" className="neo-btn neo-btn-mint" style={{ padding: "6px 12px", fontSize: 11, fontWeight: 800 }} onClick={() => setActiveTab("b2c_active_job")}>
                  Open Active Job
                </button>
              </div>

              <div style={{ padding: 14, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 14, boxShadow: "2px 2px 0 #152922", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#f59e0b" }} />
                    <strong style={{ fontSize: 13, color: "#12231c" }}>Awaiting weighment</strong>
                  </div>
                  <div style={{ fontSize: 12, color: "#61776c", marginTop: 3 }}>Priya Sharma · 4.2 kg copper</div>
                </div>
                <button type="button" className="neo-btn neo-btn-cyan" style={{ padding: "6px 12px", fontSize: 11, fontWeight: 800 }} onClick={() => setShowScaleModal(true)}>
                  Open scale
                </button>
              </div>

              <div style={{ padding: 14, background: "#fbf9f4", border: "1.5px solid #152922", borderRadius: 14, boxShadow: "2px 2px 0 #152922", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#0284c7" }} />
                    <strong style={{ fontSize: 13, color: "#12231c" }}>Customer verified</strong>
                  </div>
                  <div style={{ fontSize: 12, color: "#61776c", marginTop: 3 }}>Vikram Singh · ₹ 2,450 payout</div>
                </div>
                <button type="button" className="neo-btn neo-btn-primary" style={{ padding: "6px 12px", fontSize: 11, fontWeight: 800 }} onClick={() => setNotice("Payout of ₹2,450 released to customer UPI. Transaction receipt sent to SMS.")}>
                  Pay via UPI
                </button>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 16, paddingTop: 12, borderTop: "1px dashed #d5e0d9", display: "flex", justifyContent: "space-between", fontSize: 12, color: "#61776c" }}>
            <span>Vehicle: Electric 3-Wheeler KA-03-TR-4412</span>
            <span style={{ fontWeight: 800, color: "#16a34a" }}>Battery: 84%</span>
          </div>
        </div>
      </div>

      {/* Bottom Module Grid Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 20 }}>
        <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="metric-icon-box cyan" style={{ marginBottom: 14 }}><Truck size={20} /></div>
            <h4 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 6px", color: "#12231c" }}>Jobs &amp; leads</h4>
            <p style={{ fontSize: 13, color: "#61776c", lineHeight: 1.5, margin: 0 }}>Doorstep pickup queue, route optimization, and live customer contact.</p>
          </div>
          <button type="button" className="neo-btn neo-btn-cyan" style={{ width: "100%", marginTop: 18, justifyContent: "center" }} onClick={() => setActiveTab("b2c_leads")}>
            Open Lead Inbox <ArrowRight size={14} />
          </button>
        </div>

        <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="metric-icon-box mint" style={{ marginBottom: 14 }}><WalletCards size={20} /></div>
            <h4 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 6px", color: "#12231c" }}>Earnings &amp; settlement</h4>
            <p style={{ fontSize: 13, color: "#61776c", lineHeight: 1.5, margin: 0 }}>Daily cashout, platform commission breakdown, and fuel incentives.</p>
          </div>
          <button type="button" className="neo-btn neo-btn-mint" style={{ width: "100%", marginTop: 18, justifyContent: "center" }} onClick={() => setActiveTab("vendor_score")}>
            View Ledger <ArrowRight size={14} />
          </button>
        </div>

        <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="metric-icon-box amber" style={{ marginBottom: 14 }}><RefreshCw size={20} /></div>
            <h4 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 6px", color: "#12231c" }}>Partner operations</h4>
            <p style={{ fontSize: 13, color: "#61776c", lineHeight: 1.5, margin: 0 }}>Bluetooth weighbridge scale sync, quality inspection, and OTP verification.</p>
          </div>
          <button type="button" className="neo-btn neo-btn-amber" style={{ width: "100%", marginTop: 18, justifyContent: "center" }} onClick={() => setActiveTab("b2c_active_job")}>
            Active Field Job <ArrowRight size={14} />
          </button>
        </div>

        <div className="neo-card" style={{ background: "#ffffff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="metric-icon-box lavender" style={{ marginBottom: 14 }}><ShieldCheck size={20} /></div>
            <h4 style={{ fontSize: 16, fontWeight: 800, margin: "0 0 6px", color: "#12231c" }}>KYC &amp; profile</h4>
            <p style={{ fontSize: 13, color: "#61776c", lineHeight: 1.5, margin: 0 }}>Driver KYC, vehicle registration, and partner service badge.</p>
          </div>
          <button type="button" className="neo-btn neo-btn-lavender" style={{ width: "100%", marginTop: 18, justifyContent: "center" }} onClick={() => setActiveTab("vendor_score")}>
            Vendor Score (92) <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* FINAL SECTION: B2C FIELD OPERATIONS & RADIUS NETWORK MAP */}
      <div style={{ marginTop: 32, marginBottom: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 900, marginBottom: 8, color: "#152922" }}>
          Field Operations &amp; Doorstep Radius Network Map
        </h3>
        <p style={{ fontSize: 12, color: "#61776c", marginTop: -4, marginBottom: 12 }}>
          Live regional doorstep pickup queues, field driver clusters, and dispatch corridors
        </p>
        <NetworkMap
          variant="b2c"
          onSelectMarker={(marker) => setNotice(`Selected field dispatch node: ${marker.name} (${marker.leadsCount || 0} active leads)`)}
        />
      </div>

      {/* BLUETOOTH DIGITAL WEIGHMENT SCALE MODAL */}
      {showScaleModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "grid", placeItems: "center", zIndex: 100, padding: 20 }}>
          <div className="neo-card" style={{ width: "100%", maxWidth: 480, background: "#ffffff", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: "1px dashed #c9d8d0", paddingBottom: 12 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Bluetooth Digital Scale QC</h3>
                <small style={{ color: "#61776c" }}>Scale Hardware ID: #SCALE-BLE-8991</small>
              </div>
              <button type="button" onClick={() => setShowScaleModal(false)} className="neo-btn" style={{ padding: 6 }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ background: "#f0fdf4", border: "2px solid #16a34a", borderRadius: 16, padding: 24, textAlign: "center", marginBottom: 18 }}>
              <span style={{ fontSize: 12, fontWeight: 800, color: "#166534", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                LIVE BLUETOOTH WEIGHMENT
              </span>
              <div style={{ fontSize: 48, fontWeight: 900, color: "#14261f", margin: "10px 0" }}>
                {calibratedWeight} <span style={{ fontSize: 24, fontWeight: 700, color: "#15803d" }}>kg</span>
              </div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 10px", background: "#dcfce7", borderRadius: 20, fontSize: 12, fontWeight: 800, color: "#166534" }}>
                <CheckCircle2 size={14} /> Tare Calibrated (0.00 kg zeroed)
              </div>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                className="neo-btn"
                style={{ flex: 1 }}
                onClick={() => {
                  setCalibratedWeight((Math.random() * 5 + 10).toFixed(2));
                  setNotice("Re-syncing with Bluetooth sensor. New weight recorded.");
                }}
              >
                <RefreshCw size={14} /> Re-weigh
              </button>
              <button
                type="button"
                className="neo-btn neo-btn-mint"
                style={{ flex: 2 }}
                onClick={() => {
                  setShowScaleModal(false);
                  setNotice(`Weighment of ${calibratedWeight} kg locked and cryptographically synced with BWM ledger. Customer invoice triggered.`);
                }}
              >
                Confirm &amp; Sync Weight
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

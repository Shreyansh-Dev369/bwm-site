"use client";

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  CircleUserRound,
  CreditCard,
  Eye,
  EyeOff,
  KeyRound,
  Laptop,
  LockKeyhole,
  Mail,
  MapPin,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
  Upload,
  UserRound,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Brand } from "./bwm-brand";
import { motion, AnimatePresence } from "./bwm-motion";
import { ToastSystem, type ToastMessage } from "./toast-system";

type MainRole = "user" | "vendor";
type VendorType = "b2b" | "b2c";
type Flow = "login" | "join";

export function PortalExperience({ initialRole = "user" }: { initialRole?: MainRole }) {
  const router = useRouter();

  // Primary state matching original portal journey (User & B2C Vendor active)
  const [mainRole, setMainRole] = useState<MainRole>(initialRole);
  const [vendorType, setVendorType] = useState<VendorType>("b2c");
  const [flow, setFlow] = useState<Flow>("login");
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Authentication options state
  const [authMode, setAuthMode] = useState<"password" | "otp">("password");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [otpCode, setOtpCode] = useState("");
  const [resendTimer, setResendTimer] = useState(30);
  const [isTimerActive, setIsTimerActive] = useState(false);

  const startOtpTimer = () => {
    setResendTimer(30);
    setIsTimerActive(true);
  };

  useEffect(() => {
    if (!isTimerActive) return;
    const interval = setInterval(() => {
      setResendTimer(prev => {
        if (prev <= 1) {
          setIsTimerActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerActive]);


  // Attached files state simulation
  const [attachedDocs, setAttachedDocs] = useState<Record<string, boolean>>({});

  const toggleDoc = (docId: string) => {
    setAttachedDocs(prev => ({ ...prev, [docId]: !prev[docId] }));
  };

  // Form states - User
  const [userLoginId, setUserLoginId] = useState("USR_AARAV_1001");
  const [userPassword, setUserPassword] = useState("BwmUser@2026");

  const [userFullName, setUserFullName] = useState("Aarav Mehta");
  const [userMobile, setUserMobile] = useState("+91 98200 12345");
  const [userEmail, setUserEmail] = useState("aarav@bwm.local");
  const [userCreatePwd, setUserCreatePwd] = useState("BwmUser@2026");

  const [userAddress, setUserAddress] = useState("Flat 402, Green Meadows, Crescent Rd");
  const [userCity, setUserCity] = useState("Mumbai");
  const [userState, setUserState] = useState("Maharashtra");
  const [userPincode, setUserPincode] = useState("400072");
  const [userAddressType, setUserAddressType] = useState("Home / Residence");

  const [userMainlyRecycle, setUserMainlyRecycle] = useState("Laptops, computers & IT gear");
  const [userFrequency, setUserFrequency] = useState("Monthly scheduled");
  const [userNotes, setUserNotes] = useState("");
  const [userAgreed, setUserAgreed] = useState(true);

  // Form states - B2B
  const [b2bLoginId, setB2bLoginId] = useState("VEND_APEX_2001");
  const [b2bPassword, setB2bPassword] = useState("BwmB2B@2026");

  const [b2bContactName, setB2bContactName] = useState("Rohan Sharma");
  const [b2bMobile, setB2bMobile] = useState("+91 98765 43210");
  const [b2bEmail, setB2bEmail] = useState("rohan@apexewaste.in");
  const [b2bCreatePwd, setB2bCreatePwd] = useState("BwmB2B@2026");

  const [b2bCompanyName, setB2bCompanyName] = useState("Apex E-Waste Recyclers Pvt Ltd");
  const [b2bBusinessType, setB2bBusinessType] = useState("E-waste recycler & smelter");
  const [b2bGSTIN, setB2bGSTIN] = useState("27AABCU9603R1ZM");
  const [b2bPAN, setB2bPAN] = useState("ABCDE1234F");
  const [b2bAddress, setB2bAddress] = useState("Plot 13, Dahisar Nori, Walivli Taluka");
  const [b2bCity, setB2bCity] = useState("Navi Mumbai");
  const [b2bPincode, setB2bPincode] = useState("400705");
  const [b2bMaterialCategories, setB2bMaterialCategories] = useState("Enterprise IT & Servers");
  const [b2bCapacity, setB2bCapacity] = useState("50 - 200 tons / month");

  const [b2bBankName, setB2bBankName] = useState("Apex E-Waste Recyclers Pvt Ltd");
  const [b2bAccNo, setB2bAccNo] = useState("50200041289190");
  const [b2bIFSC, setB2bIFSC] = useState("HDFC0001234");
  const [b2bPayoutCycle, setB2bPayoutCycle] = useState("Weekly bank transfer");
  const [b2bAgreed, setB2bAgreed] = useState(true);

  // Form states - B2C
  const [b2cLoginId, setB2cLoginId] = useState("VEND_METRO_2003");
  const [b2cPassword, setB2cPassword] = useState("BwmB2C@2026");

  const [b2cContactName, setB2cContactName] = useState("Rajesh Verma");
  const [b2cMobile, setB2cMobile] = useState("+91 98199 44321");
  const [b2cEmail, setB2cEmail] = useState("metro@bwm.local");
  const [b2cCreatePwd, setB2cCreatePwd] = useState("BwmB2C@2026");

  const [b2cShopName, setB2cShopName] = useState("Metro Scrap Pickups");
  const [b2cBusinessType, setB2cBusinessType] = useState("Doorstep collection fleet");
  const [b2cGSTIN, setB2cGSTIN] = useState("Optional, if registered");
  const [b2cPAN, setB2cPAN] = useState("ABCDE1234F");
  const [b2cAddress, setB2cAddress] = useState("Shop 4, Sakinaka Junction");
  const [b2cCity, setB2cCity] = useState("Mumbai");
  const [b2cPincode, setB2cPincode] = useState("400072");
  const [b2cMaterialCategories, setB2cMaterialCategories] = useState("Household electronics & gadgets");
  const [b2cCapacity, setB2cCapacity] = useState("5 - 15 tons / month");

  const [b2cBankName, setB2cBankName] = useState("Metro Scrap Pickups");
  const [b2cAccNo, setB2cAccNo] = useState("918273645019");
  const [b2cIFSC, setB2cIFSC] = useState("HDFC0001234");
  const [b2cPayoutCycle, setB2cPayoutCycle] = useState("Daily instant payout");
  const [b2cAgreed, setB2cAgreed] = useState(true);

  // Quick 1-click demo select (B2C & Customer only during active B2C phase)
  const handleSelectDemoAccount = (targetRole: "user" | "b2b" | "b2c") => {
    if (targetRole === "user") {
      setMainRole("user");
      setFlow("login");
      router.push("/dashboard/user");
    } else {
      setMainRole("vendor");
      setVendorType("b2c");
      setFlow("login");
      router.push("/dashboard/vendor/b2c");
    }
  };

  // Login Submit
  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mainRole === "user") router.push("/dashboard/user");
    else router.push("/dashboard/vendor/b2c");
  };

  // Join Submit
  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mainRole === "user") router.push("/dashboard/user");
    else router.push("/dashboard/vendor/b2c");
  };

  return (
    <main className="min-h-screen bg-[#faf8f5] py-6 px-3 sm:px-6 w-full overflow-x-hidden">
      {/* 1. TOP HEADER */}
      <header className="flex items-center justify-between max-w-5xl mx-auto w-full mb-4 px-1">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#5c6c68] hover:text-[#14261f] transition">
          <ArrowLeft size={15} /> <span>Back<span className="hidden sm:inline"> to BWM</span></span>
        </Link>
        <Link href="/">
          <Brand compact />
        </Link>
        <span className="text-xs font-semibold text-[#83918d] hidden sm:inline">Demo environment · instant authentication</span>
      </header>

      <div className="max-w-5xl mx-auto w-full">
        {/* 2. INTRO SECTION */}
        <div className="text-center my-6 max-w-2xl mx-auto">
          <div className="eyebrow" style={{ justifyContent: "center", marginBottom: 10 }}>
            <span className="eyebrow-dot"></span> ACCOUNT ACCESS & ONBOARDING
          </div>
          <h1 style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: "clamp(22px, 5.5vw, 36px)", fontWeight: 900, color: "#14261f", letterSpacing: "-0.03em", margin: "0 auto 8px", lineHeight: 1.25 }}>
            A clear path for every<br className="sm:hidden" /> BWM partner.
          </h1>
          <p style={{ color: "#5b7068", fontSize: 14, margin: "0 auto", lineHeight: 1.55 }}>
            Log in with a demo account, or explore the full application journey exactly as it will work on the website.
          </p>
        </div>

        {/* 3. 1-CLICK DEMO CREDENTIALS STRIP ("Try the complete experience") */}
        <section style={{ marginBottom: 24, background: "linear-gradient(180deg, #f7faf7 0%, #edf5f0 100%)", border: "1px solid #d4e4d8", borderRadius: 20, padding: "clamp(14px, 3vw, 20px)" }}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3.5">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="shrink-0" style={{ display: "grid", placeItems: "center", width: 32, height: 32, borderRadius: 10, background: "#dcfce7", color: "#166534" }}>
                <LockKeyhole size={16} />
              </div>
              <div>
                <b style={{ fontSize: 14, color: "#14261f", letterSpacing: "-0.01em" }}>Instant Evaluator Access<span className="hidden sm:inline"> · Demo Credentials</span></b>
                <small style={{ display: "block", color: "#546b62", fontSize: 12 }}>Preloaded test accounts with live database persistence (Customer &amp; Verified B2C Partner).</small>
              </div>
            </div>
            <span className="shrink-0" style={{ fontSize: 11, fontWeight: 800, color: "#15803d", background: "#ffffff", border: "1px solid #bbf7d0", padding: "4px 10px", borderRadius: 999 }}>
              1-CLICK AUTO SIGN-IN
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* User */}
            <button
              type="button"
              className="group text-left transition-all"
              onClick={() => handleSelectDemoAccount("user")}
              style={{
                position: "relative",
                background: "#ffffff",
                border: "1.5px solid #dbeae0",
                borderRadius: 16,
                padding: "14px 16px",
                boxShadow: "0 2px 10px rgba(21, 41, 34, 0.04)",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                <span style={{ background: "#dcfce7", color: "#166534", fontWeight: 800, fontSize: 10, padding: "3px 8px", borderRadius: 999, letterSpacing: "0.04em" }}>
                  CUSTOMER ACCOUNT
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: "#15803d", fontWeight: 700 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", display: "inline-block" }}></span>
                  Active Session
                </span>
              </div>
              <div>
                <strong style={{ display: "block", fontSize: 16, color: "#14261f", fontWeight: 800 }}>Aarav Mehta</strong>
                <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
                  <code style={{ fontSize: 11, fontFamily: "var(--font-mono), monospace", background: "#f4f8f5", padding: "2px 6px", borderRadius: 4, color: "#2b4b3f" }}>USR_AARAV_1001</code>
                  <code style={{ fontSize: 11, fontFamily: "var(--font-mono), monospace", background: "#f4f8f5", padding: "2px 6px", borderRadius: 4, color: "#667d73" }}>BwmUser@2026</code>
                </div>
              </div>
              <div style={{ marginTop: 4, display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", borderTop: "1px solid #edf3ef", paddingTop: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: "#15803d", display: "inline-flex", alignItems: "center", gap: 4 }}>
                  Launch Customer Dashboard <ChevronRight size={14} />
                </span>
              </div>
            </button>

            {/* B2C Vendor */}
            <button
              type="button"
              className="group text-left transition-all"
              onClick={() => handleSelectDemoAccount("b2c")}
              style={{
                position: "relative",
                background: "#ffffff",
                border: "1.5px solid #f2e3c7",
                borderRadius: 16,
                padding: "16px 18px",
                boxShadow: "0 2px 10px rgba(21, 41, 34, 0.04)",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
                <span style={{ background: "linear-gradient(135deg, #fef3c7, #fde68a)", color: "#78350f", fontWeight: 800, fontSize: 10, padding: "3px 8px", borderRadius: 999, letterSpacing: "0.04em" }}>
                  B2C FLEET VENDOR
                </span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11, color: "#b45309", fontWeight: 700 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#f59e0b", display: "inline-block" }}></span>
                  On-Duty Dispatch
                </span>
              </div>
              <div>
                <strong style={{ display: "block", fontSize: 16, color: "#14261f", fontWeight: 800 }}>Metro Scrap Pickups</strong>
                <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
                  <code style={{ fontSize: 11, fontFamily: "var(--font-mono), monospace", background: "#fdf8ee", padding: "2px 6px", borderRadius: 4, color: "#6b4b1a" }}>VEND_METRO_2003</code>
                  <code style={{ fontSize: 11, fontFamily: "var(--font-mono), monospace", background: "#fdf8ee", padding: "2px 6px", borderRadius: 4, color: "#7c684e" }}>BwmB2C@2026</code>
                </div>
              </div>
              <div style={{ marginTop: 4, display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", borderTop: "1px solid #fbf3e6", paddingTop: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: "#b45309", display: "inline-flex", alignItems: "center", gap: 4 }}>
                  Launch Partner Ops Command <ChevronRight size={14} />
                </span>
              </div>
            </button>
          </div>
        </section>

        {/* 4. BIG 2-CARD ROLE CHOICE: "I'm a user" vs "I'm a B2C vendor" */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <button
            type="button"
            className={`role-choice text-left transition-all p-4 sm:p-6 ${mainRole === "user" ? "active" : ""}`}
            onClick={() => {
              setMainRole("user");
              setStep(1);
            }}
            style={{
              position: "relative",
              overflow: "hidden",
              borderRadius: 20,
              background: mainRole === "user" ? "linear-gradient(145deg, #ffffff 0%, #f4faf6 100%)" : "#ffffff",
              border: mainRole === "user" ? "2px solid #166534" : "1.5px solid #e2ddd2",
              boxShadow: mainRole === "user" ? "0 14px 30px rgba(22, 101, 52, 0.12)" : "0 2px 10px rgba(21, 41, 34, 0.04)",
              cursor: "pointer",
            }}
          >
            {/* Subtle photographic vignette on the right */}
            <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "38%", opacity: 0.12, pointerEvents: "none" }}>
              <Image
                src="/images/bwm_ai_scan.jpg"
                alt="Doorstep material verification"
                fill
                sizes="300px"
                className="object-cover"
              />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, #ffffff 0%, transparent 100%)" }}></div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", position: "relative", zIndex: 1 }}>
              <div style={{ display: "grid", placeItems: "center", width: 48, height: 48, borderRadius: 14, background: mainRole === "user" ? "#166534" : "#e8f5ec", color: mainRole === "user" ? "#ffffff" : "#166534", transition: "all 0.2s" }}>
                <UserRound size={24} />
              </div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: mainRole === "user" ? "#166534" : "#8ca097", fontSize: 12, fontWeight: 800 }}>
                {mainRole === "user" ? "Selected Path" : "Select"}
                <ArrowRight size={16} />
              </span>
            </div>

            <div style={{ marginTop: 22, position: "relative", zIndex: 1 }}>
              <span style={{ fontSize: 10, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.06em", color: "#166534" }}>
                Residential &amp; Commercial
              </span>
              <h2 style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: 26, fontWeight: 800, color: "#14261f", letterSpacing: "-0.03em", margin: "6px 0 8px" }}>
                I’m a customer
              </h2>
              <p style={{ color: "#54665f", fontSize: 13, lineHeight: 1.55, maxWidth: 380, margin: 0 }}>
                Photograph or select electronics, schedule a free doorstep pickup, track arrival live, and receive instant digital payment.
              </p>
            </div>

            {/* Visual object tags for instant recognition */}
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 18, position: "relative", zIndex: 1 }}>
              <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "4px 9px", borderRadius: 8, fontWeight: 800, color: "#166534", display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Laptop size={12} /> Laptops &amp; PCs
              </span>
              <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "4px 9px", borderRadius: 8, fontWeight: 800, color: "#166534", display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Smartphone size={12} /> Mobiles
              </span>
              <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "4px 9px", borderRadius: 8, fontWeight: 800, color: "#166534", display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Scale size={12} /> Calibrated Scale
              </span>
              <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "4px 9px", borderRadius: 8, fontWeight: 800, color: "#166534", display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Zap size={12} /> Instant UPI
              </span>
            </div>
          </button>

          <button
            type="button"
            className={`role-choice text-left transition-all p-4 sm:p-6 ${mainRole === "vendor" ? "active" : ""}`}
            onClick={() => {
              setMainRole("vendor");
              setVendorType("b2c");
              setStep(1);
            }}
            style={{
              position: "relative",
              overflow: "hidden",
              borderRadius: 20,
              background: mainRole === "vendor" ? "linear-gradient(145deg, #ffffff 0%, #fffbf2 100%)" : "#ffffff",
              border: mainRole === "vendor" ? "2px solid #b45309" : "1.5px solid #e2ddd2",
              boxShadow: mainRole === "vendor" ? "0 14px 30px rgba(180, 83, 9, 0.12)" : "0 2px 10px rgba(21, 41, 34, 0.04)",
              cursor: "pointer",
            }}
          >
            {/* Subtle photographic vignette on the right */}
            <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: "38%", opacity: 0.12, pointerEvents: "none" }}>
              <Image
                src="/images/bwm_qc_inspection.jpg"
                alt="Partner quality inspection"
                fill
                sizes="300px"
                className="object-cover"
              />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, #ffffff 0%, transparent 100%)" }}></div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", position: "relative", zIndex: 1 }}>
              <div style={{ display: "grid", placeItems: "center", width: 48, height: 48, borderRadius: 14, background: mainRole === "vendor" ? "#b45309" : "#fef3c7", color: mainRole === "vendor" ? "#ffffff" : "#b45309", transition: "all 0.2s" }}>
                <Truck size={24} />
              </div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: mainRole === "vendor" ? "#b45309" : "#8ca097", fontSize: 12, fontWeight: 800 }}>
                {mainRole === "vendor" ? "Selected Path" : "Select"}
                <ArrowRight size={16} />
              </span>
            </div>

            <div style={{ marginTop: 22, position: "relative", zIndex: 1 }}>
              <span style={{ fontSize: 10, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.06em", color: "#b45309" }}>
                Field Operations Fleet
              </span>
              <h2 style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: 26, fontWeight: 800, color: "#14261f", letterSpacing: "-0.03em", margin: "6px 0 8px" }}>
                I’m a B2C vendor
              </h2>
              <p style={{ color: "#54665f", fontSize: 13, lineHeight: 1.55, maxWidth: 380, margin: 0 }}>
                Join R-Cube (R3) as an authorized doorstep collection partner, access high-value leads, verify materials with IoT scales, and get daily payouts.
              </p>
            </div>

            {/* Visual object tags for instant recognition */}
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 18, position: "relative", zIndex: 1 }}>
              <span style={{ fontSize: 11, background: "#fffbe8", border: "1px solid #fef3c7", padding: "4px 9px", borderRadius: 8, fontWeight: 800, color: "#92400e", display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Truck size={12} /> Doorstep Fleet
              </span>
              <span style={{ fontSize: 11, background: "#fffbe8", border: "1px solid #fef3c7", padding: "4px 9px", borderRadius: 8, fontWeight: 800, color: "#92400e", display: "inline-flex", alignItems: "center", gap: 4 }}>
                <MapPin size={12} /> Local Leads
              </span>
              <span style={{ fontSize: 11, background: "#fffbe8", border: "1px solid #fef3c7", padding: "4px 9px", borderRadius: 8, fontWeight: 800, color: "#92400e", display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Scale size={12} /> On-Site QC
              </span>
              <span style={{ fontSize: 11, background: "#fffbe8", border: "1px solid #fef3c7", padding: "4px 9px", borderRadius: 8, fontWeight: 800, color: "#92400e", display: "inline-flex", alignItems: "center", gap: 4 }}>
                <CreditCard size={12} /> Daily Payouts
              </span>
            </div>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* PANEL A: USER WORKFLOW (LOGIN OR 3-STEP SIGNUP) */}
        {/* ========================================================================= */}
        {mainRole === "user" && (
          <section className="access-panel form-panel" style={{ border: "1.5px solid #e4ddd2", borderRadius: 22, background: "#ffffff", padding: "clamp(16px, 4vw, 32px)", boxShadow: "0 10px 30px rgba(21, 41, 34, 0.05)" }}>
            <div className="panel-topline flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
              <div>
                <span className="account-heading text-xl sm:text-2xl font-bold" style={{ fontFamily: "var(--font-display), Georgia, serif", color: "#14261f" }}>
                  Personal recycling account
                </span>
                <p style={{ margin: "4px 0 0", fontSize: 13, color: "#5b7068" }}>Access pickup bookings, real-time tracking, scale receipts &amp; recycling wallet.</p>
              </div>
              <span className="platform-badge shrink-0" style={{ background: "#dcfce7", color: "#166534", fontWeight: 900, padding: "6px 12px", borderRadius: 999, fontSize: 11, letterSpacing: "0.04em" }}>CUSTOMER</span>
            </div>

            {/* Sub-Tabs: Log in | Create my account */}
            <div className="flow-tabs" style={{ display: "flex", gap: 24, borderBottom: "1px solid #e1e7e1", marginBottom: 28 }}>
              <button
                type="button"
                className={`flow-tab ${flow === "login" ? "active" : ""}`}
                onClick={() => setFlow("login")}
                style={{
                  padding: "8px 4px 12px",
                  border: "none",
                  background: "transparent",
                  fontWeight: 800,
                  fontSize: 15,
                  cursor: "pointer",
                  color: flow === "login" ? "#166534" : "#768681",
                  borderBottom: flow === "login" ? "2.5px solid #166534" : "none"
                }}
              >
                Log in
              </button>
              <button
                type="button"
                className={`flow-tab ${flow === "join" ? "active" : ""}`}
                onClick={() => {
                  setFlow("join");
                  setStep(1);
                }}
                style={{
                  padding: "8px 4px 12px",
                  border: "none",
                  background: "transparent",
                  fontWeight: 800,
                  fontSize: 15,
                  cursor: "pointer",
                  color: flow === "join" ? "#166534" : "#768681",
                  borderBottom: flow === "join" ? "2.5px solid #166534" : "none"
                }}
              >
                Create my account
              </button>
            </div>

            {/* A1: USER LOGIN */}
            {flow === "login" ? (
              <form className="login-layout" onSubmit={handleLoginSubmit}>
                {/* Instant Social Login Buttons */}
                <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => handleSelectDemoAccount("user")}
                    className="neo-btn flex items-center justify-center gap-2 transition-all hover:bg-neutral-50"
                    style={{ flex: "1 1 130px", minWidth: 120, background: "#ffffff", border: "1px solid #d5ded8", borderRadius: 12, padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#1f2937", cursor: "pointer" }}
                  >
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    <span>Google</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectDemoAccount("user")}
                    className="neo-btn flex items-center justify-center gap-2 transition-all hover:bg-emerald-100/60"
                    style={{ flex: "1 1 130px", minWidth: 120, background: "#e8f8ee", border: "1px solid #bbf7d0", borderRadius: 12, padding: "10px 14px", fontSize: 12, fontWeight: 700, color: "#166534", cursor: "pointer" }}
                  >
                    <svg className="h-4 w-4 shrink-0 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12.031 2C6.496 2 2 6.494 2 12.029c0 1.954.557 3.784 1.523 5.341L2 22l4.808-1.488A9.975 9.975 0 0012.031 22C17.566 22 22 17.506 22 12.029 22 6.494 17.566 2 12.031 2zm5.828 14.172c-.244.688-1.222 1.282-1.704 1.332-.482.05-.93.208-3.125-.668-2.195-.875-3.607-3.111-3.717-3.256-.11-.146-.893-1.186-.893-2.261 0-1.076.563-1.606.763-1.825.2-.219.439-.273.585-.273.146 0 .292.002.418.008.134.006.313-.051.489.371.18.432.614 1.498.668 1.607.054.11.09.239.018.384-.072.146-.109.237-.218.364-.11.127-.23.284-.328.382-.11.11-.225.229-.097.448.128.219.569.939 1.221 1.519.84.747 1.549.978 1.768 1.087.219.11.347.091.475-.055.128-.146.547-.638.693-.857.146-.219.292-.182.492-.11.2.073 1.272.599 1.491.708.219.11.365.164.419.255.054.091.054.529-.19 1.217z"/>
                    </svg>
                    <span>WhatsApp</span>
                  </button>
                </div>

                <div className="form-introduction flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div className="form-icon shrink-0">
                      <CircleUserRound size={24} />
                    </div>
                    <div>
                      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Welcome back</h2>
                      <p style={{ margin: "4px 0 0", fontSize: 13, color: "#61776c" }}>Use the selected user demo credentials or fast mobile OTP to enter.</p>
                    </div>
                  </div>

                  {/* Password / OTP Mode Selector */}
                  <div className="shrink-0" style={{ display: "inline-flex", background: "#e8efe9", padding: 3, borderRadius: 8, gap: 4 }}>
                    <button
                      type="button"
                      onClick={() => setAuthMode("password")}
                      style={{
                        padding: "4px 10px",
                        fontSize: 12,
                        fontWeight: 700,
                        borderRadius: 6,
                        border: "none",
                        cursor: "pointer",
                        background: authMode === "password" ? "#166534" : "transparent",
                        color: authMode === "password" ? "#ffffff" : "#374151"
                      }}
                    >
                      <KeyRound size={12} style={{ display: "inline", marginRight: 4 }} /> Password
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("otp");
                        if (!isTimerActive && resendTimer === 30) startOtpTimer();
                      }}
                      style={{
                        padding: "4px 10px",
                        fontSize: 12,
                        fontWeight: 700,
                        borderRadius: 6,
                        border: "none",
                        cursor: "pointer",
                        background: authMode === "otp" ? "#166534" : "transparent",
                        color: authMode === "otp" ? "#ffffff" : "#374151"
                      }}
                    >
                      <Smartphone size={12} style={{ display: "inline", marginRight: 4 }} /> Mobile OTP
                    </button>
                  </div>
                </div>

                <div className="form-grid" style={{ marginTop: 20 }}>
                  <div className="field">
                    <label htmlFor="userLoginId">{authMode === "password" ? "Login ID / Mobile / Email" : "Registered Mobile Number"}</label>
                    <input
                      id="userLoginId"
                      required
                      type="text"
                      value={userLoginId}
                      onChange={e => setUserLoginId(e.target.value)}
                      autoComplete="username"
                    />
                  </div>

                  {authMode === "password" ? (
                    <div className="field" style={{ position: "relative" }}>
                      <label htmlFor="userPassword">Password</label>
                      <div style={{ position: "relative" }}>
                        <input
                          id="userPassword"
                          required
                          type={showPassword ? "text" : "password"}
                          value={userPassword}
                          onChange={e => setUserPassword(e.target.value)}
                          autoComplete="current-password"
                          style={{ paddingRight: 40, width: "100%" }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          style={{
                            position: "absolute",
                            right: 10,
                            top: "50%",
                            transform: "translateY(-50%)",
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            color: "#6b7280"
                          }}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="field">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                        <label htmlFor="otpCode" style={{ margin: 0 }}>6-Digit One-Time Password</label>
                        <button
                          type="button"
                          onClick={startOtpTimer}
                          disabled={isTimerActive}
                          style={{
                            background: "none",
                            border: "none",
                            color: isTimerActive ? "#9ca3af" : "#166534",
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: isTimerActive ? "not-allowed" : "pointer"
                          }}
                        >
                          {isTimerActive ? `Resend OTP in ${resendTimer}s` : "Resend OTP"}
                        </button>
                      </div>
                      <input
                        id="otpCode"
                        type="text"
                        maxLength={6}
                        placeholder="849201 (Demo Auto-filled)"
                        value={otpCode || "849201"}
                        onChange={e => setOtpCode(e.target.value)}
                        style={{ letterSpacing: "0.25em", fontWeight: 700 }}
                      />
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14 }}>
                  <input
                    type="checkbox"
                    id="userRememberDevice"
                    checked={rememberDevice}
                    onChange={e => setRememberDevice(e.target.checked)}
                    style={{ cursor: "pointer" }}
                  />
                  <label htmlFor="userRememberDevice" style={{ fontSize: 13, color: "#4b5563", cursor: "pointer" }}>
                    Remember this trusted browser for 30 days
                  </label>
                </div>

                <div className="form-action flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5 mt-6">
                  <p className="demo-note" style={{ margin: 0, color: "#61776c", fontSize: 12 }}>
                    Selected demo: <b>USR_AARAV_1001</b>. Mode: <b>{authMode.toUpperCase()}</b>.
                  </p>
                  <button className="pill w-full sm:w-auto justify-center" type="submit">
                    Enter dashboard <ArrowRight size={15} />
                  </button>
                </div>
              </form>
            ) : (
              /* A2: USER 3-STEP ONBOARDING WIZARD */
              <form onSubmit={handleJoinSubmit}>
                {/* Step Indicator Bar */}
                <div className="form-steps" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 28, paddingBottom: 16, borderBottom: "1px solid #e1e7e1" }}>
                  <button
                    type="button"
                    className={`form-step ${step === 1 ? "active" : step > 1 ? "done" : ""}`}
                    onClick={() => setStep(1)}
                  >
                    <span>{step > 1 ? <Check size={12} /> : "1"}</span> Account
                  </button>
                  <button
                    type="button"
                    className={`form-step ${step === 2 ? "active" : step > 2 ? "done" : ""}`}
                    onClick={() => setStep(2)}
                  >
                    <span>{step > 2 ? <Check size={12} /> : "2"}</span> Pickup address
                  </button>
                  <button
                    type="button"
                    className={`form-step ${step === 3 ? "active" : ""}`}
                    onClick={() => setStep(3)}
                  >
                    <span>3</span> Preferences
                  </button>
                </div>

                {/* USER STEP 1: Account */}
                {step === 1 && (
                  <div className="join-section">
                    <div className="form-introduction">
                      <div className="form-icon">
                        <UserRound size={24} />
                      </div>
                      <div>
                        <h2>Let’s start with you.</h2>
                        <p>Use a personal email and mobile number you can access for pickup updates.</p>
                      </div>
                    </div>

                    <div className="form-grid">
                      <div className="field">
                        <label>Full name</label>
                        <input
                          placeholder="e.g. Aarav Mehta"
                          value={userFullName}
                          onChange={e => setUserFullName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="field">
                        <label>Mobile number</label>
                        <input
                          placeholder="+91 98200 12345"
                          value={userMobile}
                          onChange={e => setUserMobile(e.target.value)}
                          required
                        />
                      </div>
                      <div className="field">
                        <label>Email address</label>
                        <input
                          type="email"
                          placeholder="aarav@bwm.local"
                          value={userEmail}
                          onChange={e => setUserEmail(e.target.value)}
                          required
                        />
                      </div>
                      <div className="field">
                        <label>Create password</label>
                        <input
                          type="password"
                          placeholder="At least 8 characters"
                          value={userCreatePwd}
                          onChange={e => setUserCreatePwd(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-action flex justify-between items-center flex-wrap gap-3 mt-7">
                      <button type="button" className="text-button" onClick={() => setFlow("login")}>
                        Back
                      </button>
                      <span className="step-caption">Step 1 of 3 · Account</span>
                      <button
                        type="button"
                        className="pill"
                        onClick={() => setStep(2)}
                      >
                        Continue <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                )}

                {/* USER STEP 2: Pickup Address */}
                {step === 2 && (
                  <div className="join-section">
                    <div className="form-introduction">
                      <div className="form-icon">
                        <MapPin size={24} />
                      </div>
                      <div>
                        <h2>Where should we collect from?</h2>
                        <p>Your saved address lets BWM show pickup slots and the right service coverage.</p>
                      </div>
                    </div>

                    <div className="form-grid">
                      <div className="field full">
                        <label>Pickup address</label>
                        <input
                          placeholder="Flat / building / street / landmark"
                          value={userAddress}
                          onChange={e => setUserAddress(e.target.value)}
                          required
                        />
                      </div>
                      <div className="field">
                        <label>City</label>
                        <input
                          value={userCity}
                          onChange={e => setUserCity(e.target.value)}
                          required
                        />
                      </div>
                      <div className="field">
                        <label>State</label>
                        <select value={userState} onChange={e => setUserState(e.target.value)}>
                          <option value="Maharashtra">Maharashtra</option>
                          <option value="Delhi NCR">Delhi NCR</option>
                          <option value="Karnataka">Karnataka</option>
                          <option value="Gujarat">Gujarat</option>
                          <option value="Tamil Nadu">Tamil Nadu</option>
                        </select>
                      </div>
                      <div className="field">
                        <label>Pincode</label>
                        <input
                          value={userPincode}
                          onChange={e => setUserPincode(e.target.value)}
                          required
                        />
                      </div>
                      <div className="field">
                        <label>Address type</label>
                        <select value={userAddressType} onChange={e => setUserAddressType(e.target.value)}>
                          <option value="Home / Residence">Home / Residence</option>
                          <option value="Commercial Office">Commercial Office</option>
                          <option value="Warehouse / Factory">Warehouse / Factory</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-action flex justify-between items-center flex-wrap gap-3 mt-7">
                      <button type="button" className="text-button" onClick={() => setStep(1)}>
                        Back
                      </button>
                      <span className="step-caption">Step 2 of 3 · Pickup address</span>
                      <button
                        type="button"
                        className="pill"
                        onClick={() => setStep(3)}
                      >
                        Continue <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                )}

                {/* USER STEP 3: Preferences */}
                {step === 3 && (
                  <div className="join-section">
                    <div className="form-introduction">
                      <div className="form-icon">
                        <ShieldCheck size={24} />
                      </div>
                      <div>
                        <h2>Make your BWM account useful from day one.</h2>
                        <p>These preferences tailor materials, offers and pickup recommendations. You can change them anytime.</p>
                      </div>
                    </div>

                    <div className="form-grid">
                      <div className="field">
                        <label>I mainly recycle</label>
                        <select value={userMainlyRecycle} onChange={e => setUserMainlyRecycle(e.target.value)}>
                          <option value="Laptops, computers & IT gear">Laptops, computers & IT gear</option>
                          <option value="Smartphones & tablets">Smartphones & tablets</option>
                          <option value="Office electronics & printers">Office electronics & printers</option>
                          <option value="Mixed household e-waste">Mixed household e-waste</option>
                        </select>
                      </div>
                      <div className="field">
                        <label>Expected pickup frequency</label>
                        <select value={userFrequency} onChange={e => setUserFrequency(e.target.value)}>
                          <option value="One-time pickup">One-time pickup</option>
                          <option value="Monthly scheduled">Monthly scheduled</option>
                          <option value="Quarterly recurring">Quarterly recurring</option>
                        </select>
                      </div>
                      <div className="field full">
                        <label>Any collection notes? <em>Optional</em></label>
                        <input
                          placeholder="For example: lift available, office timings or number of items"
                          value={userNotes}
                          onChange={e => setUserNotes(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="consent">
                      <input
                        type="checkbox"
                        id="userConsent"
                        checked={userAgreed}
                        onChange={e => setUserAgreed(e.target.checked)}
                        required
                      />
                      <label htmlFor="userConsent" style={{ cursor: "pointer" }}>
                        I agree to receive pickup updates, receipts and BWM service communications.
                      </label>
                    </div>

                    <div className="form-action flex justify-between items-center flex-wrap gap-3 mt-7">
                      <button type="button" className="text-button" onClick={() => setStep(2)}>
                        Back
                      </button>
                      <span className="step-caption">Step 3 of 3 · Preferences</span>
                      <button type="submit" className="pill">
                        Create account <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </section>
        )}

        {/* ========================================================================= */}
        {/* PANEL B: VENDOR WORKFLOW (B2B OR B2C, LOGIN OR 3-STEP SIGNUP) */}
        {/* ========================================================================= */}
        {mainRole === "vendor" && (
          <section className="access-panel form-panel" style={{ border: "1.5px solid #f0e6d6", borderRadius: 22, background: "#ffffff", padding: "clamp(16px, 4vw, 32px)", boxShadow: "0 10px 30px rgba(180, 83, 9, 0.05)" }}>
            {/* Top Toggle Pills: [B2B enterprise partner] [B2C collection partner] */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
              <div className="type-tabs" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="type-tab active"
                  onClick={() => {
                    setVendorType("b2c");
                    setStep(1);
                  }}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 10,
                    fontWeight: 800,
                    fontSize: 13,
                    border: "1.5px solid #152922",
                    cursor: "pointer",
                    background: "#152922",
                    color: "#ffffff"
                  }}
                >
                  B2C Collection Partner
                </button>
              </div>

              <span className="platform-badge" style={{ background: vendorType === "b2b" ? "#dbeafe" : "#fef3c7", color: vendorType === "b2b" ? "#1e40af" : "#92400e", fontWeight: 900, padding: "6px 12px", borderRadius: 999, fontSize: 11, letterSpacing: "0.04em" }}>
                {vendorType === "b2b" ? "VENDOR B2B" : "VENDOR B2C"}
              </span>
            </div>

            {/* Sub-Tabs: Log in | Join as a vendor */}
            <div className="flow-tabs" style={{ display: "flex", gap: 24, borderBottom: "1px solid #e1e7e1", marginBottom: 28 }}>
              <button
                type="button"
                className={`flow-tab ${flow === "login" ? "active" : ""}`}
                onClick={() => setFlow("login")}
                style={{
                  padding: "8px 4px 12px",
                  border: "none",
                  background: "transparent",
                  fontWeight: 800,
                  fontSize: 15,
                  cursor: "pointer",
                  color: flow === "login" ? "#166534" : "#768681",
                  borderBottom: flow === "login" ? "2.5px solid #166534" : "none"
                }}
              >
                Log in
              </button>
              <button
                type="button"
                className={`flow-tab ${flow === "join" ? "active" : ""}`}
                onClick={() => {
                  setFlow("join");
                  setStep(1);
                }}
                style={{
                  padding: "8px 4px 12px",
                  border: "none",
                  background: "transparent",
                  fontWeight: 800,
                  fontSize: 15,
                  cursor: "pointer",
                  color: flow === "join" ? "#166534" : "#768681",
                  borderBottom: flow === "join" ? "2.5px solid #166534" : "none"
                }}
              >
                Join as a vendor
              </button>
            </div>

            {/* B1: VENDOR LOGIN */}
            {flow === "login" ? (
              <form className="login-layout" onSubmit={handleLoginSubmit}>
                <div className="form-introduction" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div className="form-icon">
                      {vendorType === "b2b" ? <Building2 size={24} /> : <Truck size={24} />}
                    </div>
                    <div>
                      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Welcome back, partner</h2>
                      <p style={{ margin: "4px 0 0", fontSize: 13, color: "#61776c" }}>
                        Use your {vendorType === "b2b" ? "B2B" : "B2C"} partner credentials or OTP authentication to enter.
                      </p>
                    </div>
                  </div>

                  {/* Password / OTP Mode Selector */}
                  <div style={{ display: "inline-flex", background: "#e8efe9", padding: 3, borderRadius: 8, gap: 4 }}>
                    <button
                      type="button"
                      onClick={() => setAuthMode("password")}
                      style={{
                        padding: "4px 10px",
                        fontSize: 12,
                        fontWeight: 700,
                        borderRadius: 6,
                        border: "none",
                        cursor: "pointer",
                        background: authMode === "password" ? "#166534" : "transparent",
                        color: authMode === "password" ? "#ffffff" : "#374151"
                      }}
                    >
                      <KeyRound size={12} style={{ display: "inline", marginRight: 4 }} /> Password
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("otp");
                        if (!isTimerActive && resendTimer === 30) startOtpTimer();
                      }}
                      style={{
                        padding: "4px 10px",
                        fontSize: 12,
                        fontWeight: 700,
                        borderRadius: 6,
                        border: "none",
                        cursor: "pointer",
                        background: authMode === "otp" ? "#166534" : "transparent",
                        color: authMode === "otp" ? "#ffffff" : "#374151"
                      }}
                    >
                      <Smartphone size={12} style={{ display: "inline", marginRight: 4 }} /> Partner OTP
                    </button>
                  </div>
                </div>

                <div className="form-grid" style={{ marginTop: 20 }}>
                  <div className="field">
                    <label htmlFor="vendorLoginId">{authMode === "password" ? "Vendor Partner ID" : "Registered Partner Phone / GSTIN"}</label>
                    <input
                      id="vendorLoginId"
                      required
                      type="text"
                      value={vendorType === "b2b" ? b2bLoginId : b2cLoginId}
                      onChange={e => {
                        if (vendorType === "b2b") setB2bLoginId(e.target.value);
                        else setB2cLoginId(e.target.value);
                      }}
                    />
                  </div>

                  {authMode === "password" ? (
                    <div className="field" style={{ position: "relative" }}>
                      <label htmlFor="vendorPassword">Password</label>
                      <div style={{ position: "relative" }}>
                        <input
                          id="vendorPassword"
                          required
                          type={showPassword ? "text" : "password"}
                          value={vendorType === "b2b" ? b2bPassword : b2cPassword}
                          onChange={e => {
                            if (vendorType === "b2b") setB2bPassword(e.target.value);
                            else setB2cPassword(e.target.value);
                          }}
                          style={{ paddingRight: 40, width: "100%" }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          style={{
                            position: "absolute",
                            right: 10,
                            top: "50%",
                            transform: "translateY(-50%)",
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            color: "#6b7280"
                          }}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="field">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                        <label htmlFor="vendorOtpCode" style={{ margin: 0 }}>Partner OTP Security Code</label>
                        <button
                          type="button"
                          onClick={startOtpTimer}
                          disabled={isTimerActive}
                          style={{
                            background: "none",
                            border: "none",
                            color: isTimerActive ? "#9ca3af" : "#166534",
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: isTimerActive ? "not-allowed" : "pointer"
                          }}
                        >
                          {isTimerActive ? `Resend OTP in ${resendTimer}s` : "Resend OTP"}
                        </button>
                      </div>
                      <input
                        id="vendorOtpCode"
                        type="text"
                        maxLength={6}
                        placeholder="930184 (Demo Auto-filled)"
                        value={otpCode || "930184"}
                        onChange={e => setOtpCode(e.target.value)}
                        style={{ letterSpacing: "0.25em", fontWeight: 700 }}
                      />
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14 }}>
                  <input
                    type="checkbox"
                    id="vendorRememberDevice"
                    checked={rememberDevice}
                    onChange={e => setRememberDevice(e.target.checked)}
                    style={{ cursor: "pointer" }}
                  />
                  <label htmlFor="vendorRememberDevice" style={{ fontSize: 13, color: "#4b5563", cursor: "pointer" }}>
                    Keep partner terminal session active on this device
                  </label>
                </div>

                <div className="form-action flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5 mt-6">
                  <p className="demo-note" style={{ margin: 0, color: "#61776c", fontSize: 12 }}>
                    Selected demo: <b>{vendorType === "b2b" ? "VEND_APEX_2001" : "VEND_METRO_2003"}</b>. Mode: <b>{authMode.toUpperCase()}</b>.
                  </p>
                  <button className="pill w-full sm:w-auto justify-center" type="submit">
                    Enter workspace <ArrowRight size={15} />
                  </button>
                </div>
              </form>
            ) : (
              /* B2: VENDOR 3-STEP ONBOARDING WIZARD */
              <form onSubmit={handleJoinSubmit}>
                {/* 3 Step Indicator Bar */}
                <div className="form-steps" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 28, paddingBottom: 16, borderBottom: "1px solid #e1e7e1" }}>
                  <button
                    type="button"
                    className={`form-step ${step === 1 ? "active" : step > 1 ? "done" : ""}`}
                    onClick={() => setStep(1)}
                  >
                    <span>{step > 1 ? <Check size={12} /> : "1"}</span> Contact
                  </button>
                  <button
                    type="button"
                    className={`form-step ${step === 2 ? "active" : step > 2 ? "done" : ""}`}
                    onClick={() => setStep(2)}
                  >
                    <span>{step > 2 ? <Check size={12} /> : "2"}</span> Business profile
                  </button>
                  <button
                    type="button"
                    className={`form-step ${step === 3 ? "active" : ""}`}
                    onClick={() => setStep(3)}
                  >
                    <span>3</span> Compliance & payout
                  </button>
                </div>

                {/* VENDOR STEP 1: Contact */}
                {step === 1 && (
                  <div className="join-section">
                    <div className="form-introduction">
                      <div className="form-icon">
                        <UserRound size={24} />
                      </div>
                      <div>
                        <h2>Contact details for BWM verification.</h2>
                        <p>We’ll use these details to contact your operations lead for collection orders.</p>
                      </div>
                    </div>

                    <div className="form-grid">
                      <div className="field">
                        <label>Full name</label>
                        <input
                          placeholder={vendorType === "b2b" ? "e.g. Rohan Sharma" : "e.g. Rajesh Verma"}
                          value={vendorType === "b2b" ? b2bContactName : b2cContactName}
                          onChange={e => {
                            if (vendorType === "b2b") setB2bContactName(e.target.value);
                            else setB2cContactName(e.target.value);
                          }}
                          required
                        />
                      </div>
                      <div className="field">
                        <label>Mobile number</label>
                        <input
                          placeholder="+91 98765 43210"
                          value={vendorType === "b2b" ? b2bMobile : b2cMobile}
                          onChange={e => {
                            if (vendorType === "b2b") setB2bMobile(e.target.value);
                            else setB2cMobile(e.target.value);
                          }}
                          required
                        />
                      </div>
                      <div className="field">
                        <label>Work email address</label>
                        <input
                          type="email"
                          placeholder="name@company.com"
                          value={vendorType === "b2b" ? b2bEmail : b2cEmail}
                          onChange={e => {
                            if (vendorType === "b2b") setB2bEmail(e.target.value);
                            else setB2cEmail(e.target.value);
                          }}
                          required
                        />
                      </div>
                      <div className="field">
                        <label>Create password</label>
                        <input
                          type="password"
                          placeholder="At least 8 characters"
                          value={vendorType === "b2b" ? b2bCreatePwd : b2cCreatePwd}
                          onChange={e => {
                            if (vendorType === "b2b") setB2bCreatePwd(e.target.value);
                            else setB2cCreatePwd(e.target.value);
                          }}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-action flex justify-between items-center flex-wrap gap-3 mt-7">
                      <button type="button" className="text-button" onClick={() => setFlow("login")}>
                        Back
                      </button>
                      <span className="step-caption">Step 1 of 3 · Contact</span>
                      <button
                        type="button"
                        className="pill"
                        onClick={() => setStep(2)}
                      >
                        Continue <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                )}

                {/* VENDOR STEP 2: Business Profile */}
                {step === 2 && (
                  <div className="join-section">
                    <div className="form-introduction">
                      <div className="form-icon">
                        <Building2 size={24} />
                      </div>
                      <div>
                        {vendorType === "b2b" ? (
                          <>
                            <h2>Tell us about the business.</h2>
                            <p>B2B partners are companies that buy, process, recycle or manage bulk materials.</p>
                          </>
                        ) : (
                          <>
                            <h2>Tell us about your collection operation.</h2>
                            <p>B2C partners operate local pickup and doorstep collection services.</p>
                          </>
                        )}
                      </div>
                    </div>

                    {vendorType === "b2b" ? (
                      <div className="form-grid">
                        <div className="field">
                          <label>Registered business name</label>
                          <input
                            value={b2bCompanyName}
                            onChange={e => setB2bCompanyName(e.target.value)}
                            required
                          />
                        </div>
                        <div className="field">
                          <label>Primary business type</label>
                          <select value={b2bBusinessType} onChange={e => setB2bBusinessType(e.target.value)}>
                            <option value="E-waste recycler & smelter">E-waste recycler & smelter</option>
                            <option value="Bulk aggregator">Bulk aggregator</option>
                            <option value="ITAD refurbisher & reseller">ITAD refurbisher & reseller</option>
                          </select>
                        </div>
                        <div className="field">
                          <label>GSTIN</label>
                          <input
                            value={b2bGSTIN}
                            onChange={e => setB2bGSTIN(e.target.value)}
                            required
                          />
                        </div>
                        <div className="field">
                          <label>PAN</label>
                          <input
                            value={b2bPAN}
                            onChange={e => setB2bPAN(e.target.value)}
                            required
                          />
                        </div>
                        <div className="field full">
                          <label>Business / shop address</label>
                          <input
                            placeholder="Unit / street / industrial area / landmark"
                            value={b2bAddress}
                            onChange={e => setB2bAddress(e.target.value)}
                            required
                          />
                        </div>
                        <div className="field">
                          <label>City</label>
                          <input
                            value={b2bCity}
                            onChange={e => setB2bCity(e.target.value)}
                            required
                          />
                        </div>
                        <div className="field">
                          <label>Pincode</label>
                          <input
                            value={b2bPincode}
                            onChange={e => setB2bPincode(e.target.value)}
                            required
                          />
                        </div>
                        <div className="field">
                          <label>Material categories</label>
                          <select value={b2bMaterialCategories} onChange={e => setB2bMaterialCategories(e.target.value)}>
                            <option value="Enterprise IT & Servers">Enterprise IT & Servers</option>
                            <option value="Industrial e-scrap">Industrial e-scrap</option>
                            <option value="Consumer electronics">Consumer electronics</option>
                          </select>
                        </div>
                        <div className="field">
                          <label>Monthly collection / processing capacity</label>
                          <select value={b2bCapacity} onChange={e => setB2bCapacity(e.target.value)}>
                            <option value="5 - 15 tons / month">5 - 15 tons / month</option>
                            <option value="15 - 50 tons / month">15 - 50 tons / month</option>
                            <option value="50 - 200 tons / month">50 - 200 tons / month</option>
                          </select>
                        </div>
                      </div>
                    ) : (
                      <div className="form-grid">
                        <div className="field">
                          <label>Business / shop name</label>
                          <input
                            placeholder="Metro Scrap Pickups"
                            value={b2cShopName}
                            onChange={e => setB2cShopName(e.target.value)}
                            required
                          />
                        </div>
                        <div className="field">
                          <label>Primary business type</label>
                          <select value={b2cBusinessType} onChange={e => setB2cBusinessType(e.target.value)}>
                            <option value="Doorstep collection fleet">Doorstep collection fleet</option>
                            <option value="Local scrap aggregator">Local scrap aggregator</option>
                          </select>
                        </div>
                        <div className="field">
                          <label>GSTIN <em>Optional</em></label>
                          <input
                            placeholder="Optional, if registered"
                            value={b2cGSTIN}
                            onChange={e => setB2cGSTIN(e.target.value)}
                          />
                        </div>
                        <div className="field">
                          <label>PAN</label>
                          <input
                            value={b2cPAN}
                            onChange={e => setB2cPAN(e.target.value)}
                            required
                          />
                        </div>
                        <div className="field full">
                          <label>Business / shop address</label>
                          <input
                            placeholder="Unit / street / industrial area / landmark"
                            value={b2cAddress}
                            onChange={e => setB2cAddress(e.target.value)}
                            required
                          />
                        </div>
                        <div className="field">
                          <label>City</label>
                          <input
                            value={b2cCity}
                            onChange={e => setB2cCity(e.target.value)}
                            required
                          />
                        </div>
                        <div className="field">
                          <label>Pincode</label>
                          <input
                            value={b2cPincode}
                            onChange={e => setB2cPincode(e.target.value)}
                            required
                          />
                        </div>
                        <div className="field">
                          <label>Material categories</label>
                          <select value={b2cMaterialCategories} onChange={e => setB2cMaterialCategories(e.target.value)}>
                            <option value="Household electronics & gadgets">Household electronics & gadgets</option>
                            <option value="Office IT scrap & appliances">Office IT scrap & appliances</option>
                          </select>
                        </div>
                        <div className="field">
                          <label>Monthly collection / processing capacity</label>
                          <select value={b2cCapacity} onChange={e => setB2cCapacity(e.target.value)}>
                            <option value="1 - 5 tons / month">1 - 5 tons / month</option>
                            <option value="5 - 15 tons / month">5 - 15 tons / month</option>
                            <option value="15 - 50 tons / month">15 - 50 tons / month</option>
                          </select>
                        </div>
                      </div>
                    )}

                    <div className="form-action flex justify-between items-center flex-wrap gap-3 mt-7">
                      <button type="button" className="text-button" onClick={() => setStep(1)}>
                        Back
                      </button>
                      <span className="step-caption">Step 2 of 3 · Business profile</span>
                      <button
                        type="button"
                        className="pill"
                        onClick={() => setStep(3)}
                      >
                        Continue <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                )}

                {/* VENDOR STEP 3: Compliance & Payout */}
                {step === 3 && (
                  <div className="join-section">
                    <div className="form-introduction">
                      <div className="form-icon">
                        <ShieldCheck size={24} />
                      </div>
                      <div>
                        <h2>Compliance, documents & payouts.</h2>
                        <p>In production, BWM verifies these details before activating a vendor account. This demo never uploads or sends documents.</p>
                      </div>
                    </div>

                    <div className="form-grid">
                      <div className="field">
                        <label>Bank account holder name</label>
                        <input
                          placeholder="Business / proprietor name"
                          value={vendorType === "b2b" ? b2bBankName : b2cBankName}
                          onChange={e => {
                            if (vendorType === "b2b") setB2bBankName(e.target.value);
                            else setB2cBankName(e.target.value);
                          }}
                          required
                        />
                      </div>
                      <div className="field">
                        <label>Bank account number</label>
                        <input
                          placeholder="Enter account number"
                          value={vendorType === "b2b" ? b2bAccNo : b2cAccNo}
                          onChange={e => {
                            if (vendorType === "b2b") setB2bAccNo(e.target.value);
                            else setB2cAccNo(e.target.value);
                          }}
                          required
                        />
                      </div>
                      <div className="field">
                        <label>IFSC code</label>
                        <input
                          value={vendorType === "b2b" ? b2bIFSC : b2cIFSC}
                          onChange={e => {
                            if (vendorType === "b2b") setB2bIFSC(e.target.value);
                            else setB2cIFSC(e.target.value);
                          }}
                          required
                        />
                      </div>
                      <div className="field">
                        <label>Preferred payout cycle</label>
                        <select
                          value={vendorType === "b2b" ? b2bPayoutCycle : b2cPayoutCycle}
                          onChange={e => {
                            if (vendorType === "b2b") setB2bPayoutCycle(e.target.value);
                            else setB2cPayoutCycle(e.target.value);
                          }}
                        >
                          <option value="Daily instant payout">Daily instant payout</option>
                          <option value="Weekly bank transfer">Weekly bank transfer</option>
                          <option value="Monthly bulk settlement">Monthly bulk settlement</option>
                        </select>
                      </div>
                    </div>

                    {/* Document Checklist Box (Exact from Images) */}
                    <div className="document-section" style={{ marginTop: 24, marginBottom: 24 }}>
                      <h3>Document checklist</h3>
                      <p>
                        {vendorType === "b2b"
                          ? "All documents below are required before a B2B account is activated."
                          : "The first three documents are required for B2C account approval."}
                      </p>

                      <div className="document-list">
                        {vendorType === "b2b" ? (
                          <>
                            {/* B2B Doc 1 */}
                            <div className="document-row">
                              <span className="document-number">1</span>
                              <span>
                                <b>GST registration certificate</b>
                                <small>Required for approval</small>
                              </span>
                              <button
                                type="button"
                                className="upload-control"
                                onClick={() => toggleDoc("b2b_doc1")}
                                style={{
                                  background: attachedDocs.b2b_doc1 ? "#dff1e5" : "linear-gradient(135deg, #f5faf5, #e5f4e7)",
                                  borderColor: attachedDocs.b2b_doc1 ? "#4ade80" : "#bfe0c5"
                                }}
                              >
                                {attachedDocs.b2b_doc1 ? <Check size={13} color="#15803d" /> : <Upload size={13} />}
                                {attachedDocs.b2b_doc1 ? "✓ Attached" : "Attach demo file"}
                              </button>
                            </div>

                            {/* B2B Doc 2 */}
                            <div className="document-row">
                              <span className="document-number">2</span>
                              <span>
                                <b>Pollution Control Board / EPR authorisation</b>
                                <small>Required for approval</small>
                              </span>
                              <button
                                type="button"
                                className="upload-control"
                                onClick={() => toggleDoc("b2b_doc2")}
                                style={{
                                  background: attachedDocs.b2b_doc2 ? "#dff1e5" : "linear-gradient(135deg, #f5faf5, #e5f4e7)",
                                  borderColor: attachedDocs.b2b_doc2 ? "#4ade80" : "#bfe0c5"
                                }}
                              >
                                {attachedDocs.b2b_doc2 ? <Check size={13} color="#15803d" /> : <Upload size={13} />}
                                {attachedDocs.b2b_doc2 ? "✓ Attached" : "Attach demo file"}
                              </button>
                            </div>

                            {/* B2B Doc 3 */}
                            <div className="document-row">
                              <span className="document-number">3</span>
                              <span>
                                <b>Factory / municipal trade licence</b>
                                <small>Required for approval</small>
                              </span>
                              <button
                                type="button"
                                className="upload-control"
                                onClick={() => toggleDoc("b2b_doc3")}
                                style={{
                                  background: attachedDocs.b2b_doc3 ? "#dff1e5" : "linear-gradient(135deg, #f5faf5, #e5f4e7)",
                                  borderColor: attachedDocs.b2b_doc3 ? "#4ade80" : "#bfe0c5"
                                }}
                              >
                                {attachedDocs.b2b_doc3 ? <Check size={13} color="#15803d" /> : <Upload size={13} />}
                                {attachedDocs.b2b_doc3 ? "✓ Attached" : "Attach demo file"}
                              </button>
                            </div>

                            {/* B2B Doc 4 */}
                            <div className="document-row">
                              <span className="document-number">4</span>
                              <span>
                                <b>Company PAN card</b>
                                <small>Required for approval</small>
                              </span>
                              <button
                                type="button"
                                className="upload-control"
                                onClick={() => toggleDoc("b2b_doc4")}
                                style={{
                                  background: attachedDocs.b2b_doc4 ? "#dff1e5" : "linear-gradient(135deg, #f5faf5, #e5f4e7)",
                                  borderColor: attachedDocs.b2b_doc4 ? "#4ade80" : "#bfe0c5"
                                }}
                              >
                                {attachedDocs.b2b_doc4 ? <Check size={13} color="#15803d" /> : <Upload size={13} />}
                                {attachedDocs.b2b_doc4 ? "✓ Attached" : "Attach demo file"}
                              </button>
                            </div>

                            {/* B2B Doc 5 */}
                            <div className="document-row">
                              <span className="document-number">5</span>
                              <span>
                                <b>Cancelled cheque / bank proof</b>
                                <small>Required for approval</small>
                              </span>
                              <button
                                type="button"
                                className="upload-control"
                                onClick={() => toggleDoc("b2b_doc5")}
                                style={{
                                  background: attachedDocs.b2b_doc5 ? "#dff1e5" : "linear-gradient(135deg, #f5faf5, #e5f4e7)",
                                  borderColor: attachedDocs.b2b_doc5 ? "#4ade80" : "#bfe0c5"
                                }}
                              >
                                {attachedDocs.b2b_doc5 ? <Check size={13} color="#15803d" /> : <Upload size={13} />}
                                {attachedDocs.b2b_doc5 ? "✓ Attached" : "Attach demo file"}
                              </button>
                            </div>
                          </>
                        ) : (
                          <>
                            {/* B2C Doc 1 */}
                            <div className="document-row">
                              <span className="document-number">1</span>
                              <span>
                                <b>Aadhaar or government photo ID</b>
                                <small>Required for approval</small>
                              </span>
                              <button
                                type="button"
                                className="upload-control"
                                onClick={() => toggleDoc("b2c_doc1")}
                                style={{
                                  background: attachedDocs.b2c_doc1 ? "#dff1e5" : "linear-gradient(135deg, #f5faf5, #e5f4e7)",
                                  borderColor: attachedDocs.b2c_doc1 ? "#4ade80" : "#bfe0c5"
                                }}
                              >
                                {attachedDocs.b2c_doc1 ? <Check size={13} color="#15803d" /> : <Upload size={13} />}
                                {attachedDocs.b2c_doc1 ? "✓ Attached" : "Attach demo file"}
                              </button>
                            </div>

                            {/* B2C Doc 2 */}
                            <div className="document-row">
                              <span className="document-number">2</span>
                              <span>
                                <b>PAN card</b>
                                <small>Required for approval</small>
                              </span>
                              <button
                                type="button"
                                className="upload-control"
                                onClick={() => toggleDoc("b2c_doc2")}
                                style={{
                                  background: attachedDocs.b2c_doc2 ? "#dff1e5" : "linear-gradient(135deg, #f5faf5, #e5f4e7)",
                                  borderColor: attachedDocs.b2c_doc2 ? "#4ade80" : "#bfe0c5"
                                }}
                              >
                                {attachedDocs.b2c_doc2 ? <Check size={13} color="#15803d" /> : <Upload size={13} />}
                                {attachedDocs.b2c_doc2 ? "✓ Attached" : "Attach demo file"}
                              </button>
                            </div>

                            {/* B2C Doc 3 */}
                            <div className="document-row">
                              <span className="document-number">3</span>
                              <span>
                                <b>Cancelled cheque / bank proof</b>
                                <small>Required for approval</small>
                              </span>
                              <button
                                type="button"
                                className="upload-control"
                                onClick={() => toggleDoc("b2c_doc3")}
                                style={{
                                  background: attachedDocs.b2c_doc3 ? "#dff1e5" : "linear-gradient(135deg, #f5faf5, #e5f4e7)",
                                  borderColor: attachedDocs.b2c_doc3 ? "#4ade80" : "#bfe0c5"
                                }}
                              >
                                {attachedDocs.b2c_doc3 ? <Check size={13} color="#15803d" /> : <Upload size={13} />}
                                {attachedDocs.b2c_doc3 ? "✓ Attached" : "Attach demo file"}
                              </button>
                            </div>

                            {/* B2C Doc 4 */}
                            <div className="document-row">
                              <span className="document-number">4</span>
                              <span>
                                <b>Trade licence / Shop Act (if available)</b>
                                <small>Helpful for faster review</small>
                              </span>
                              <button
                                type="button"
                                className="upload-control"
                                onClick={() => toggleDoc("b2c_doc4")}
                                style={{
                                  background: attachedDocs.b2c_doc4 ? "#dff1e5" : "linear-gradient(135deg, #f5faf5, #e5f4e7)",
                                  borderColor: attachedDocs.b2c_doc4 ? "#4ade80" : "#bfe0c5"
                                }}
                              >
                                {attachedDocs.b2c_doc4 ? <Check size={13} color="#15803d" /> : <Upload size={13} />}
                                {attachedDocs.b2c_doc4 ? "✓ Attached" : "Attach demo file"}
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="consent">
                      <input
                        type="checkbox"
                        id="vendorConsent"
                        checked={vendorType === "b2b" ? b2bAgreed : b2cAgreed}
                        onChange={e => {
                          if (vendorType === "b2b") setB2bAgreed(e.target.checked);
                          else setB2cAgreed(e.target.checked);
                        }}
                        required
                      />
                      <label htmlFor="vendorConsent" style={{ cursor: "pointer" }}>
                        I confirm that these business, bank and compliance details are accurate and agree to BWM’s verification process.
                      </label>
                    </div>

                    <div className="form-action flex justify-between items-center flex-wrap gap-3 mt-7">
                      <button type="button" className="text-button" onClick={() => setStep(2)}>
                        Back
                      </button>
                      <span className="step-caption">Step 3 of 3 · Compliance & payout</span>
                      <button type="submit" className="pill">
                        Submit application <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

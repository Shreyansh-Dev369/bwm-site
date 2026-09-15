"use client";

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  CircleUserRound,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  MapPin,
  ShieldCheck,
  Smartphone,
  Truck,
  Upload,
  UserRound
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Brand } from "./home-experience";
import { motion, AnimatePresence } from "./bwm-motion";
import { ToastSystem, type ToastMessage } from "./toast-system";

type MainRole = "user" | "vendor";
type VendorType = "b2b" | "b2c";
type Flow = "login" | "join";

export function PortalExperience() {
  const router = useRouter();

  // Primary state matching original portal journey
  const [mainRole, setMainRole] = useState<MainRole>("user");
  const [vendorType, setVendorType] = useState<VendorType>("b2b");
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

  // Quick 1-click demo select
  const handleSelectDemoAccount = (targetRole: "user" | "b2b" | "b2c") => {
    if (targetRole === "user") {
      setMainRole("user");
      setFlow("login");
      router.push("/dashboard/user");
    } else if (targetRole === "b2b") {
      setMainRole("vendor");
      setVendorType("b2b");
      setFlow("login");
      router.push("/dashboard/vendor/b2b");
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
    else if (vendorType === "b2b") router.push("/dashboard/vendor/b2b");
    else router.push("/dashboard/vendor/b2c");
  };

  // Join Submit
  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mainRole === "user") router.push("/dashboard/user");
    else if (vendorType === "b2b") router.push("/dashboard/vendor/b2b");
    else router.push("/dashboard/vendor/b2c");
  };

  return (
    <main className="access-page" style={{ minHeight: "100vh", background: "#faf8f5", padding: "26px 0 60px" }}>
      {/* 1. TOP HEADER */}
      <div className="container access-top" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link href="/" className="back-link">
          <ArrowLeft size={15} /> Back to BWM
        </Link>
        <Link href="/">
          <Brand />
        </Link>
        <span className="access-quiet">Demo environment · instant authentication</span>
      </div>

      <div className="access-wrap wide">
        {/* 2. INTRO SECTION */}
        <div className="access-intro" style={{ textAlign: "center", margin: "24px 0 32px" }}>
          <div className="eyebrow" style={{ justifyContent: "center", marginBottom: 12 }}>
            <span className="eyebrow-dot"></span> ACCOUNT ACCESS & ONBOARDING
          </div>
          <h1 style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: 36, fontWeight: 900, color: "#14261f", letterSpacing: "-0.04em", margin: "0 0 10px" }}>
            A clear path for every BWM partner.
          </h1>
          <p style={{ color: "#5b7068", fontSize: 15, maxWidth: 680, margin: "0 auto", lineHeight: 1.5 }}>
            Log in with a demo account, or explore the full application journey exactly as it will work on the website.
          </p>
        </div>

        {/* 3. 1-CLICK DEMO CREDENTIALS STRIP ("Try the complete experience") */}
        <section className="demo-credentials" style={{ marginBottom: 32 }}>
          <div className="credential-title">
            <LockKeyhole size={18} color="#15803d" />
            <span>
              <b>Try the complete experience</b>
              <small>These accounts are for this frontend demo only.</small>
            </span>
          </div>

          <div className="credential-grid">
            {/* User */}
            <button
              type="button"
              className="credential-card"
              onClick={() => handleSelectDemoAccount("user")}
            >
              <span className="credential-pill">USER</span>
              <strong>Aarav Mehta</strong>
              <code>ID: USR_AARAV_1001</code>
              <code>Password: BwmUser@2026</code>
              <span className="credential-open">
                Use this demo <ChevronRight size={14} />
              </span>
            </button>

            {/* B2B Vendor */}
            <button
              type="button"
              className="credential-card"
              onClick={() => handleSelectDemoAccount("b2b")}
            >
              <span className="credential-pill" style={{ background: "linear-gradient(135deg, #bfdbfe, #93c5fd)", color: "#1e3a8a" }}>
                B2B VENDOR
              </span>
              <strong>Apex E-Waste Recyclers</strong>
              <code>ID: VEND_APEX_2001</code>
              <code>Password: BwmB2B@2026</code>
              <span className="credential-open">
                Use this demo <ChevronRight size={14} />
              </span>
            </button>

            {/* B2C Vendor */}
            <button
              type="button"
              className="credential-card"
              onClick={() => handleSelectDemoAccount("b2c")}
            >
              <span className="credential-pill" style={{ background: "linear-gradient(135deg, #fde68a, #fcd34d)", color: "#78350f" }}>
                B2C VENDOR
              </span>
              <strong>Metro Scrap Pickups</strong>
              <code>ID: VEND_METRO_2003</code>
              <code>Password: BwmB2C@2026</code>
              <span className="credential-open">
                Use this demo <ChevronRight size={14} />
              </span>
            </button>
          </div>
        </section>

        {/* 4. BIG 2-CARD ROLE CHOICE: "I'm a user" vs "I'm a vendor" */}
        <div className="role-choices" style={{ marginBottom: 32 }}>
          <button
            type="button"
            className={`role-choice ${mainRole === "user" ? "active" : ""}`}
            onClick={() => {
              setMainRole("user");
              setStep(1);
            }}
          >
            <span className="role-icon">
              <UserRound size={26} />
            </span>
            <span className="choice-arrow">
              <ArrowRight size={20} />
            </span>
            <h2>I’m a user</h2>
            <p>Book a pickup, see live status, payments, receipts and impact.</p>

            {/* Visual object tags for instant recognition */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 14 }}>
              <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 800, color: "#166534" }}>💻 Laptops</span>
              <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 800, color: "#166534" }}>📱 Mobiles</span>
              <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 800, color: "#166534" }}>🚚 Doorstep Pickup</span>
              <span style={{ fontSize: 11, background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "3px 8px", borderRadius: 6, fontWeight: 800, color: "#166534" }}>💳 Instant Cash</span>
            </div>
          </button>

          <button
            type="button"
            className={`role-choice vendor ${mainRole === "vendor" ? "active" : ""}`}
            onClick={() => {
              setMainRole("vendor");
              setStep(1);
            }}
          >
            <span className="role-icon">
              <Building2 size={26} />
            </span>
            <span className="choice-arrow">
              <ArrowRight size={20} />
            </span>
            <h2>I’m a vendor</h2>
            <p>Apply as a B2B or B2C collection and recovery partner.</p>

            {/* Visual object tags for instant recognition */}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 14 }}>
              <span style={{ fontSize: 11, background: "#fffbe8", border: "1px solid #fef3c7", padding: "3px 8px", borderRadius: 6, fontWeight: 800, color: "#92400e" }}>🏢 Corporate ITAD</span>
              <span style={{ fontSize: 11, background: "#fffbe8", border: "1px solid #fef3c7", padding: "3px 8px", borderRadius: 6, fontWeight: 800, color: "#92400e" }}>🚚 Collection Fleet</span>
              <span style={{ fontSize: 11, background: "#fffbe8", border: "1px solid #fef3c7", padding: "3px 8px", borderRadius: 6, fontWeight: 800, color: "#92400e" }}>🏭 Refinery Smelter</span>
              <span style={{ fontSize: 11, background: "#fffbe8", border: "1px solid #fef3c7", padding: "3px 8px", borderRadius: 6, fontWeight: 800, color: "#92400e" }}>📜 Form-6 License</span>
            </div>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* PANEL A: USER WORKFLOW (LOGIN OR 3-STEP SIGNUP) */}
        {/* ========================================================================= */}
        {mainRole === "user" && (
          <section className="access-panel form-panel">
            <div className="panel-topline" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <span className="account-heading" style={{ fontFamily: "var(--font-display), Georgia, serif", fontSize: 26, fontWeight: 800, color: "#14261f" }}>
                Personal recycling account
              </span>
              <span className="platform-badge" style={{ background: "#dcfce7", color: "#166534", fontWeight: 900 }}>USER</span>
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
                    className="neo-btn"
                    style={{ flex: 1, minWidth: 160, background: "#ffffff", padding: "10px 14px", fontSize: 12, justifyContent: "center" }}
                  >
                    <span>🌐 Continue with Google</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectDemoAccount("user")}
                    className="neo-btn"
                    style={{ flex: 1, minWidth: 160, background: "#dcfce7", color: "#166534", padding: "10px 14px", fontSize: 12, justifyContent: "center" }}
                  >
                    <span>💬 Continue with WhatsApp</span>
                  </button>
                </div>

                <div className="form-introduction" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div className="form-icon">
                      <CircleUserRound size={24} />
                    </div>
                    <div>
                      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Welcome back</h2>
                      <p style={{ margin: "4px 0 0", fontSize: 13, color: "#61776c" }}>Use the selected user demo credentials or fast mobile OTP to enter.</p>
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

                <div className="form-action" style={{ marginTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <p className="demo-note" style={{ margin: 0, color: "#61776c", fontSize: 12 }}>
                    Selected demo: <b>USR_AARAV_1001</b>. Mode: <b>{authMode.toUpperCase()}</b>.
                  </p>
                  <button className="pill" type="submit">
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

                    <div className="form-action" style={{ marginTop: 28, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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

                    <div className="form-action" style={{ marginTop: 28, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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

                    <div className="form-action" style={{ marginTop: 28, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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
          <section className="access-panel form-panel">
            {/* Top Toggle Pills: [B2B enterprise partner] [B2C collection partner] */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div className="type-tabs" style={{ display: "flex", gap: 10 }}>
                <button
                  type="button"
                  className={`type-tab ${vendorType === "b2b" ? "active" : ""}`}
                  onClick={() => {
                    setVendorType("b2b");
                    setStep(1);
                  }}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 10,
                    fontWeight: 800,
                    fontSize: 13,
                    border: "1.5px solid #152922",
                    cursor: "pointer",
                    background: vendorType === "b2b" ? "#152922" : "#ffffff",
                    color: vendorType === "b2b" ? "#ffffff" : "#23463d"
                  }}
                >
                  B2B enterprise partner
                </button>
                <button
                  type="button"
                  className={`type-tab ${vendorType === "b2c" ? "active" : ""}`}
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
                    background: vendorType === "b2c" ? "#152922" : "#ffffff",
                    color: vendorType === "b2c" ? "#ffffff" : "#23463d"
                  }}
                >
                  B2C collection partner
                </button>
              </div>

              <span className="platform-badge" style={{ background: vendorType === "b2b" ? "#dbeafe" : "#fef3c7", color: vendorType === "b2b" ? "#1e40af" : "#92400e", fontWeight: 900 }}>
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
                <div className="form-introduction" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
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

                <div className="form-action" style={{ marginTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <p className="demo-note" style={{ margin: 0, color: "#61776c", fontSize: 12 }}>
                    Selected demo: <b>{vendorType === "b2b" ? "VEND_APEX_2001" : "VEND_METRO_2003"}</b>. Mode: <b>{authMode.toUpperCase()}</b>.
                  </p>
                  <button className="pill" type="submit">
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

                    <div className="form-action" style={{ marginTop: 28, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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

                    <div className="form-action" style={{ marginTop: 28, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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

                    <div className="form-action" style={{ marginTop: 28, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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

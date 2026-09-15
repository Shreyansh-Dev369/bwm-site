"use client";

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  Truck,
  Upload,
  User,
  X
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type ModalView =
  | "select_role"       // Step 1: User or Vendor
  | "user_auth"         // User -> Login or Create Account
  | "select_vendor"     // Vendor -> B2B or B2C
  | "vendor_b2b_auth"   // B2B -> Login or Create Account
  | "vendor_b2c_auth"   // B2C -> Login or Create Account
  | "otp_verification"  // Interactive 6-digit OTP verification
  | "forgot_password";  // Forgot password recovery flow

export function EnterBWMModal({
  isOpen,
  onClose,
  initialView = "select_role"
}: {
  isOpen: boolean;
  onClose: () => void;
  initialView?: ModalView;
}) {
  const router = useRouter();
  const [view, setView] = useState<ModalView>(initialView);
  const [authTab, setAuthTab] = useState<"login" | "create">("login");
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Demo accounts prefill
  const [userId, setUserId] = useState("USR_AARAV_1001");
  const [userPassword, setUserPassword] = useState("BwmUser@2026");
  const [b2bId, setB2bId] = useState("VEND_APEX_2001");
  const [b2bPassword, setB2bPassword] = useState("BwmB2B@2026");
  const [b2cId, setB2cId] = useState("VEND_METRO_2003");
  const [b2cPassword, setB2cPassword] = useState("BwmB2C@2026");

  // Step wizard form states
  const [userFullName, setUserFullName] = useState("Aarav Mehta");
  const [userMobile, setUserMobile] = useState("+91 98200 12345");
  const [userEmail, setUserEmail] = useState("aarav@bwm.local");
  const [userCreatePwd, setUserCreatePwd] = useState("BwmUser@2026");
  const [userAddress, setUserAddress] = useState("Flat 402, Green Meadows, Crescent Rd");
  const [userCity, setUserCity] = useState("Mumbai");
  const [userPincode, setUserPincode] = useState("400072");
  const [userState, setUserState] = useState("Maharashtra");
  const [userAddressType, setUserAddressType] = useState("Home / Residence");
  const [userMainlyRecycle, setUserMainlyRecycle] = useState("Laptops, computers & IT gear");
  const [userFrequency, setUserFrequency] = useState("Monthly scheduled");
  const [userAgreed, setUserAgreed] = useState(true);

  // B2B form states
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

  // B2C form states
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

  // Document attachment simulation state
  const [attachedDocs, setAttachedDocs] = useState<Record<string, boolean>>({
    gst_cert: true,
    cpcb_auth: true,
    factory_licence: true,
    company_pan: true,
    bank_proof: true,
    aadhaar_card: true,
    pan_card: true,
  });

  const toggleDoc = (docKey: string) => {
    setAttachedDocs((prev) => ({ ...prev, [docKey]: !prev[docKey] }));
  };

  if (!isOpen) return null;

  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClose();
    router.push("/dashboard/user");
  };

  const handleB2BSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClose();
    router.push("/dashboard/vendor/b2b");
  };

  const handleB2CSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClose();
    router.push("/dashboard/vendor/b2c");
  };

  const switchTab = (tab: "login" | "create") => {
    setAuthTab(tab);
    setStep(1);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(18, 35, 28, 0.75)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "max(12px, env(safe-area-inset-top, 12px)) max(12px, env(safe-area-inset-right, 12px)) max(16px, env(safe-area-inset-bottom, 16px)) max(12px, env(safe-area-inset-left, 12px))"
      }}
      onClick={onClose}
    >
      <div
        className="neo-card"
        style={{
          width: "min(600px, 100%)",
          background: "#ffffff",
          padding: "clamp(16px, 4vw, 30px)",
          position: "relative",
          maxHeight: "calc(92dvh - env(safe-area-inset-top, 0px))",
          overflowY: "auto",
          WebkitOverflowScrolling: "touch",
          border: "2px solid #152922",
          boxShadow: "0 12px 0 #152922"
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            width: 44,
            height: 44,
            borderRadius: 10,
            border: "1.5px solid #152922",
            background: "#f3f5f2",
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            touchAction: "manipulation"
          }}
          aria-label="Close"
        >
          <X size={20} />
        </button>


        {/* VIEW 1: SELECT MAIN ROLE (USER OR VENDOR) */}
        {view === "select_role" && (
          <div>
            <div style={{ marginBottom: 24, textAlign: "center" }}>
              <span className="platform-badge doorstep" style={{ display: "inline-block", marginBottom: 8 }}>
                BWM Access Gateway
              </span>
              <h2 style={{ fontSize: 26, fontWeight: 900, margin: "0 0 6px", letterSpacing: -0.5 }}>
                Enter BWM Platform
              </h2>
              <p style={{ color: "#61776c", fontSize: 13, margin: 0 }}>
                Please choose your account type to login or register
              </p>
            </div>

            <div style={{ display: "grid", gap: 16, marginBottom: 20 }}>
              {/* Option A: User */}
              <button
                type="button"
                onClick={() => {
                  setView("user_auth");
                  switchTab("login");
                }}
                className="neo-card"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: 20,
                  textAlign: "left",
                  background: "#f0fdf4",
                  border: "1.5px solid #152922",
                  cursor: "pointer"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div className="metric-icon-box mint" style={{ width: 48, height: 48 }}>
                    <User size={24} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>User / Customer</h3>
                    <p style={{ margin: "4px 0 0", fontSize: 12, color: "#4b6155" }}>
                      Doorstep recycling, live tracking, instant estimates & green certificates
                    </p>
                  </div>
                </div>
                <ChevronRight size={20} color="#15803d" />
              </button>

              {/* Option B: Vendor */}
              <button
                type="button"
                onClick={() => {
                  setView("select_vendor");
                }}
                className="neo-card"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: 20,
                  textAlign: "left",
                  background: "#eff6ff",
                  border: "1.5px solid #152922",
                  cursor: "pointer"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div className="metric-icon-box cyan" style={{ width: 48, height: 48 }}>
                    <Truck size={24} />
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Vendor</h3>
                      <span className="platform-badge" style={{ background: "#dbeafe", color: "#1e40af" }}>
                        B2B & B2C
                      </span>
                    </div>
                    <p style={{ margin: "4px 0 0", fontSize: 12, color: "#3b82f6" }}>
                      Field collection jobs, bulk e-waste bidding, wallet settlements & CPCB compliance
                    </p>
                  </div>
                </div>
                <ChevronRight size={20} color="#1d4ed8" />
              </button>

              {/* Option C: Admin & Staff Hub */}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  router.push("/admin");
                }}
                className="neo-card"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: 20,
                  textAlign: "left",
                  background: "#fef2f2",
                  border: "1.5px solid #152922",
                  cursor: "pointer"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div className="metric-icon-box" style={{ width: 48, height: 48, backgroundColor: "#fee2e2", color: "#991b1b" }}>
                    <Building2 size={24} />
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#991b1b" }}>Admin / Staff Hub</h3>
                      <span className="platform-badge" style={{ background: "#fecaca", color: "#991b1b" }}>
                        22 Roles
                      </span>
                    </div>
                    <p style={{ margin: "4px 0 0", fontSize: 12, color: "#991b1b" }}>
                      Operations, Finance, Retention, KYC OCR Audit, Fraud Anomaly Signals & Copilot
                    </p>
                  </div>
                </div>
                <ChevronRight size={20} color="#991b1b" />
              </button>
            </div>

            <div style={{ textAlign: "center", borderTop: "1px dashed #cbdad1", paddingTop: 14 }}>
              <small style={{ color: "#728a7e" }}>
                Authorized by Central Pollution Control Board (CPCB) & MPCB · Govt. of India
              </small>
            </div>
          </div>
        )}

        {/* VIEW 2: USER AUTH (LOGIN / CREATE ACCOUNT WITH 3 STEPS) */}
        {view === "user_auth" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <button
                type="button"
                onClick={() => setView("select_role")}
                className="neo-btn"
                style={{ padding: "6px 12px", fontSize: 11 }}
              >
                <ArrowLeft size={13} /> Back
              </button>
              <div>
                <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>User / Customer Portal</h3>
                <small style={{ color: "#61776c" }}>Aarav Mehta · Individual & Business Recycling</small>
              </div>
            </div>

            <div style={{ display: "flex", background: "#f1f5f2", padding: 4, borderRadius: 12, border: "1.5px solid #152922", marginBottom: 20 }}>
              <button
                type="button"
                onClick={() => switchTab("login")}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  border: "none",
                  borderRadius: 8,
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: "pointer",
                  background: authTab === "login" ? "#152922" : "transparent",
                  color: authTab === "login" ? "#ffffff" : "#495e54"
                }}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => switchTab("create")}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  border: "none",
                  borderRadius: 8,
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: "pointer",
                  background: authTab === "create" ? "#152922" : "transparent",
                  color: authTab === "create" ? "#ffffff" : "#495e54"
                }}
              >
                Create Account
              </button>
            </div>

            {authTab === "login" ? (
              <form onSubmit={handleUserSubmit}>
                <div
                  style={{
                    background: "#dcfce7",
                    border: "1.5px solid #15803d",
                    borderRadius: 12,
                    padding: "10px 14px",
                    marginBottom: 16,
                    fontSize: 12,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}
                >
                  <div>
                    <strong>Demo User:</strong> Aarav Mehta
                    <div style={{ color: "#166534" }}>ID: USR_AARAV_1001 · Pass: BwmUser@2026</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      router.push("/dashboard/user");
                    }}
                    className="neo-btn neo-btn-mint"
                    style={{ padding: "6px 10px", fontSize: 11 }}
                  >
                    1-Click In <ArrowRight size={12} />
                  </button>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
                    User ID or Mobile Number
                  </label>
                  <input
                    type="text"
                    value={userId}
                    onChange={e => setUserId(e.target.value)}
                    required
                    style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 700 }}
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <label style={{ fontSize: 12, fontWeight: 800 }}>Password</label>
                    <button
                      type="button"
                      onClick={() => setView("forgot_password")}
                      style={{ border: "none", background: "none", color: "#16a34a", fontSize: 11, fontWeight: 800, cursor: "pointer" }}
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <input
                    type="password"
                    value={userPassword}
                    onChange={e => setUserPassword(e.target.value)}
                    required
                    style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 700 }}
                  />
                </div>

                <button type="submit" className="neo-btn neo-btn-mint" style={{ width: "100%", height: 46, fontSize: 14 }}>
                  Login to User Dashboard <ArrowRight size={16} />
                </button>

                <div style={{ textAlign: "center", marginTop: 14 }}>
                  <button
                    type="button"
                    onClick={() => setView("otp_verification")}
                    style={{ border: "none", background: "none", color: "#0284c7", fontSize: 12, fontWeight: 800, cursor: "pointer" }}
                  >
                    Login via 6-Digit SMS OTP &rarr;
                  </button>
                </div>
              </form>
            ) : (
              /* USER 3-STEP CREATE WIZARD */
              <form onSubmit={handleUserSubmit}>
                {/* Step Indicator */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginBottom: 18, borderBottom: "1px solid #e2e8f0", paddingBottom: 12 }}>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    style={{ border: "none", background: "none", fontSize: 11, fontWeight: 800, cursor: "pointer", color: step === 1 ? "#152922" : step > 1 ? "#166534" : "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <span style={{ width: 20, height: 20, borderRadius: "50%", background: step === 1 ? "#152922" : step > 1 ? "#dcfce7" : "#e2e8f0", color: step === 1 ? "#fff" : step > 1 ? "#166534" : "#64748b", display: "grid", placeItems: "center", fontSize: 10 }}>
                      {step > 1 ? <Check size={11} /> : "1"}
                    </span>
                    Account
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    style={{ border: "none", background: "none", fontSize: 11, fontWeight: 800, cursor: "pointer", color: step === 2 ? "#152922" : step > 2 ? "#166534" : "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <span style={{ width: 20, height: 20, borderRadius: "50%", background: step === 2 ? "#152922" : step > 2 ? "#dcfce7" : "#e2e8f0", color: step === 2 ? "#fff" : step > 2 ? "#166534" : "#64748b", display: "grid", placeItems: "center", fontSize: 10 }}>
                      {step > 2 ? <Check size={11} /> : "2"}
                    </span>
                    Address
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    style={{ border: "none", background: "none", fontSize: 11, fontWeight: 800, cursor: "pointer", color: step === 3 ? "#152922" : "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}
                  >
                    <span style={{ width: 20, height: 20, borderRadius: "50%", background: step === 3 ? "#152922" : "#e2e8f0", color: step === 3 ? "#fff" : "#64748b", display: "grid", placeItems: "center", fontSize: 10 }}>
                      3
                    </span>
                    Preferences
                  </button>
                </div>

                {step === 1 && (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Full Name</label>
                        <input value={userFullName} onChange={e => setUserFullName(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Mobile Number</label>
                        <input value={userMobile} onChange={e => setUserMobile(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Email Address</label>
                        <input type="email" value={userEmail} onChange={e => setUserEmail(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Password</label>
                        <input type="password" value={userCreatePwd} onChange={e => setUserCreatePwd(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                    </div>
                    <button type="button" onClick={() => setStep(2)} className="neo-btn neo-btn-mint" style={{ width: "100%", height: 42, fontSize: 13 }}>
                      Continue to Step 2 <ArrowRight size={14} />
                    </button>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Pickup Address</label>
                      <input value={userAddress} onChange={e => setUserAddress(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>City</label>
                        <input value={userCity} onChange={e => setUserCity(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Pincode</label>
                        <input value={userPincode} onChange={e => setUserPincode(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>State</label>
                        <input value={userState} onChange={e => setUserState(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Address Type</label>
                        <select value={userAddressType} onChange={e => setUserAddressType(e.target.value)} style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8, background: "#fff" }}>
                          <option value="Home / Residence">Home / Residence</option>
                          <option value="Commercial Office">Commercial Office</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                      <button type="button" onClick={() => setStep(1)} className="neo-btn" style={{ flex: 1, height: 42, fontSize: 13, background: "#f1f5f2" }}>← Back</button>
                      <button type="button" onClick={() => setStep(3)} className="neo-btn neo-btn-mint" style={{ flex: 2, height: 42, fontSize: 13 }}>Continue to Step 3 <ArrowRight size={14} /></button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Mainly Recycle</label>
                        <select value={userMainlyRecycle} onChange={e => setUserMainlyRecycle(e.target.value)} style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8, background: "#fff" }}>
                          <option value="Laptops, computers & IT gear">Laptops, computers & IT gear</option>
                          <option value="Smartphones & tablets">Smartphones & tablets</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Frequency</label>
                        <select value={userFrequency} onChange={e => setUserFrequency(e.target.value)} style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8, background: "#fff" }}>
                          <option value="One-time pickup">One-time pickup</option>
                          <option value="Monthly scheduled">Monthly scheduled</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
                      <input type="checkbox" id="mUserAgreed" checked={userAgreed} onChange={e => setUserAgreed(e.target.checked)} style={{ accentColor: "#15803d" }} />
                      <label htmlFor="mUserAgreed" style={{ fontSize: 11, fontWeight: 700, cursor: "pointer" }}>I agree to doorstep collection terms & digital receipts.</label>
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                      <button type="button" onClick={() => setStep(2)} className="neo-btn" style={{ flex: 1, height: 44, fontSize: 13, background: "#f1f5f2" }}>← Back</button>
                      <button type="submit" className="neo-btn neo-btn-mint" style={{ flex: 2, height: 44, fontSize: 13 }}>Create Account & Open Dashboard <ArrowRight size={14} /></button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        )}

        {/* VIEW 3: SELECT VENDOR TYPE (B2B OR B2C) */}
        {view === "select_vendor" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <button
                type="button"
                onClick={() => setView("select_role")}
                className="neo-btn"
                style={{ padding: "6px 12px", fontSize: 11 }}
              >
                <ArrowLeft size={13} /> Back
              </button>
              <div>
                <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>Select Vendor Category</h3>
                <small style={{ color: "#61776c" }}>Choose your recycling partner classification</small>
              </div>
            </div>

            <div style={{ display: "grid", gap: 16, marginBottom: 20 }}>
              {/* Option B2B */}
              <button
                type="button"
                onClick={() => {
                  setView("vendor_b2b_auth");
                  switchTab("login");
                }}
                className="neo-card"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: 20,
                  textAlign: "left",
                  background: "#eff6ff",
                  border: "1.5px solid #152922",
                  cursor: "pointer"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div className="metric-icon-box cyan" style={{ width: 48, height: 48 }}>
                    <Building2 size={24} />
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Vendor B2B</h3>
                      <span className="platform-badge" style={{ background: "#bfdbfe", color: "#1d4ed8" }}>
                        Enterprise ITAD
                      </span>
                    </div>
                    <p style={{ margin: "4px 0 0", fontSize: 12, color: "#3b566e" }}>
                      Bulk material aggregators, smelters, e-scrap processors & escrow wallet operations
                    </p>
                  </div>
                </div>
                <ChevronRight size={20} color="#0369a1" />
              </button>

              {/* Option B2C */}
              <button
                type="button"
                onClick={() => {
                  setView("vendor_b2c_auth");
                  switchTab("login");
                }}
                className="neo-card"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: 20,
                  textAlign: "left",
                  background: "#fffbeb",
                  border: "1.5px solid #152922",
                  cursor: "pointer"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div className="metric-icon-box amber" style={{ width: 48, height: 48 }}>
                    <Truck size={24} />
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Vendor B2C</h3>
                      <span className="platform-badge" style={{ background: "#fde68a", color: "#92400e" }}>
                        Doorstep Fleet
                      </span>
                    </div>
                    <p style={{ margin: "4px 0 0", fontSize: 12, color: "#614722" }}>
                      Local doorstep collection routes, driver dispatch, OTP verification & on-site weighing
                    </p>
                  </div>
                </div>
                <ChevronRight size={20} color="#d97706" />
              </button>
            </div>
          </div>
        )}

        {/* VIEW 4: VENDOR B2B AUTH */}
        {view === "vendor_b2b_auth" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <button
                type="button"
                onClick={() => setView("select_vendor")}
                className="neo-btn"
                style={{ padding: "6px 12px", fontSize: 11 }}
              >
                <ArrowLeft size={13} /> Back
              </button>
              <div>
                <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>Vendor B2B Portal</h3>
                <small style={{ color: "#61776c" }}>Apex E-Waste Recyclers · Corporate ITAD & Bulk Escrow</small>
              </div>
            </div>

            <div style={{ display: "flex", background: "#f1f5f2", padding: 4, borderRadius: 12, border: "1.5px solid #152922", marginBottom: 20 }}>
              <button
                type="button"
                onClick={() => switchTab("login")}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  border: "none",
                  borderRadius: 8,
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: "pointer",
                  background: authTab === "login" ? "#152922" : "transparent",
                  color: authTab === "login" ? "#ffffff" : "#495e54"
                }}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => switchTab("create")}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  border: "none",
                  borderRadius: 8,
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: "pointer",
                  background: authTab === "create" ? "#152922" : "transparent",
                  color: authTab === "create" ? "#ffffff" : "#495e54"
                }}
              >
                Register B2B
              </button>
            </div>

            {authTab === "login" ? (
              <form onSubmit={handleB2BSubmit}>
                <div
                  style={{
                    background: "#e0f2fe",
                    border: "1.5px solid #0369a1",
                    borderRadius: 12,
                    padding: "10px 14px",
                    marginBottom: 16,
                    fontSize: 12,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}
                >
                  <div>
                    <strong>Demo B2B:</strong> Apex E-Waste Recyclers
                    <div style={{ color: "#0369a1" }}>ID: VEND_APEX_2001 · Pass: BwmB2B@2026</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      router.push("/dashboard/vendor/b2b");
                    }}
                    className="neo-btn neo-btn-cyan"
                    style={{ padding: "6px 10px", fontSize: 11 }}
                  >
                    1-Click In <ArrowRight size={12} />
                  </button>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
                    Enterprise Vendor ID
                  </label>
                  <input
                    type="text"
                    value={b2bId}
                    onChange={e => setB2bId(e.target.value)}
                    required
                    style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 700 }}
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
                    Password
                  </label>
                  <input
                    type="password"
                    value={b2bPassword}
                    onChange={e => setB2bPassword(e.target.value)}
                    required
                    style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 700 }}
                  />
                </div>

                <button type="submit" className="neo-btn neo-btn-cyan" style={{ width: "100%", height: 46, fontSize: 14 }}>
                  Login to B2B Dashboard <ArrowRight size={16} />
                </button>
              </form>
            ) : (
              /* B2B 3-STEP CREATE WIZARD */
              <form onSubmit={handleB2BSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginBottom: 18, borderBottom: "1px solid #e2e8f0", paddingBottom: 12 }}>
                  <button type="button" onClick={() => setStep(1)} style={{ border: "none", background: "none", fontSize: 11, fontWeight: 800, cursor: "pointer", color: step === 1 ? "#152922" : step > 1 ? "#166534" : "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 20, height: 20, borderRadius: "50%", background: step === 1 ? "#152922" : step > 1 ? "#dcfce7" : "#e2e8f0", color: step === 1 ? "#fff" : step > 1 ? "#166534" : "#64748b", display: "grid", placeItems: "center", fontSize: 10 }}>{step > 1 ? <Check size={11} /> : "1"}</span>
                    Contact
                  </button>
                  <button type="button" onClick={() => setStep(2)} style={{ border: "none", background: "none", fontSize: 11, fontWeight: 800, cursor: "pointer", color: step === 2 ? "#152922" : step > 2 ? "#166534" : "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 20, height: 20, borderRadius: "50%", background: step === 2 ? "#152922" : step > 2 ? "#dcfce7" : "#e2e8f0", color: step === 2 ? "#fff" : step > 2 ? "#166534" : "#64748b", display: "grid", placeItems: "center", fontSize: 10 }}>{step > 2 ? <Check size={11} /> : "2"}</span>
                    Business
                  </button>
                  <button type="button" onClick={() => setStep(3)} style={{ border: "none", background: "none", fontSize: 11, fontWeight: 800, cursor: "pointer", color: step === 3 ? "#152922" : "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 20, height: 20, borderRadius: "50%", background: step === 3 ? "#152922" : "#e2e8f0", color: step === 3 ? "#fff" : "#64748b", display: "grid", placeItems: "center", fontSize: 10 }}>3</span>
                    Payout
                  </button>
                </div>

                {step === 1 && (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Full Name (Lead)</label>
                        <input value={b2bContactName} onChange={e => setB2bContactName(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Mobile Number</label>
                        <input value={b2bMobile} onChange={e => setB2bMobile(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Work Email</label>
                        <input type="email" value={b2bEmail} onChange={e => setB2bEmail(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Password</label>
                        <input type="password" value={b2bCreatePwd} onChange={e => setB2bCreatePwd(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                    </div>
                    <button type="button" onClick={() => setStep(2)} className="neo-btn neo-btn-cyan" style={{ width: "100%", height: 42, fontSize: 13 }}>Next: Business Profile <ArrowRight size={14} /></button>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Registered Business Name</label>
                        <input value={b2bCompanyName} onChange={e => setB2bCompanyName(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Business Type</label>
                        <select value={b2bBusinessType} onChange={e => setB2bBusinessType(e.target.value)} style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8, background: "#fff", fontWeight: 700 }}>
                          <option value="E-waste recycler & smelter">E-waste recycler & smelter</option>
                          <option value="Bulk aggregator">Bulk aggregator</option>
                          <option value="ITAD refurbisher & reseller">ITAD refurbisher & reseller</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>GSTIN</label>
                        <input value={b2bGSTIN} onChange={e => setB2bGSTIN(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>PAN</label>
                        <input value={b2bPAN} onChange={e => setB2bPAN(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                    </div>
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Business / Shop Address</label>
                      <input value={b2bAddress} onChange={e => setB2bAddress(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>City</label>
                        <input value={b2bCity} onChange={e => setB2bCity(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Pincode</label>
                        <input value={b2bPincode} onChange={e => setB2bPincode(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Material Categories</label>
                        <select value={b2bMaterialCategories} onChange={e => setB2bMaterialCategories(e.target.value)} style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8, background: "#fff", fontWeight: 700 }}>
                          <option value="Enterprise IT & Servers">Enterprise IT & Servers</option>
                          <option value="Industrial e-scrap">Industrial e-scrap</option>
                          <option value="Consumer electronics">Consumer electronics</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Monthly Capacity</label>
                        <select value={b2bCapacity} onChange={e => setB2bCapacity(e.target.value)} style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8, background: "#fff", fontWeight: 700 }}>
                          <option value="5 - 15 tons / month">5 - 15 tons / month</option>
                          <option value="15 - 50 tons / month">15 - 50 tons / month</option>
                          <option value="50 - 200 tons / month">50 - 200 tons / month</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                      <button type="button" onClick={() => setStep(1)} className="neo-btn" style={{ flex: 1, height: 42, fontSize: 13, background: "#f1f5f2" }}>← Back</button>
                      <button type="button" onClick={() => setStep(3)} className="neo-btn neo-btn-cyan" style={{ flex: 2, height: 42, fontSize: 13 }}>Next: Compliance & Docs <ArrowRight size={14} /></button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Bank Account Holder</label>
                        <input value={b2bBankName} onChange={e => setB2bBankName(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Account Number</label>
                        <input value={b2bAccNo} onChange={e => setB2bAccNo(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>IFSC Code</label>
                        <input value={b2bIFSC} onChange={e => setB2bIFSC(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Preferred Payout Cycle</label>
                        <select value={b2bPayoutCycle} onChange={e => setB2bPayoutCycle(e.target.value)} style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8, background: "#fff", fontWeight: 700 }}>
                          <option value="Daily instant payout">Daily instant payout</option>
                          <option value="Weekly bank transfer">Weekly bank transfer</option>
                          <option value="Monthly bulk settlement">Monthly bulk settlement</option>
                        </select>
                      </div>
                    </div>

                    {/* B2B Document Checklist Box */}
                    <div style={{ background: "#f8faf9", border: "1.5px solid #152922", borderRadius: 10, padding: 12, marginBottom: 14 }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: "#152922", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span>B2B Regulatory Document Verification Checklist</span>
                        <span style={{ fontSize: 10, color: "#0369a1", background: "#e0f2fe", padding: "2px 6px", borderRadius: 4 }}>5 Regulatory Files</span>
                      </div>
                      <div style={{ display: "grid", gap: 6 }}>
                        {[
                          { key: "gst_cert", label: "GST Registration Certificate", tag: "Required" },
                          { key: "cpcb_auth", label: "PCB / EPR Authorisation", tag: "Required" },
                          { key: "factory_licence", label: "Factory / Municipal Licence", tag: "Required" },
                          { key: "company_pan", label: "Company PAN Card", tag: "Required" },
                          { key: "bank_proof", label: "Cancelled Cheque / Bank Proof", tag: "Required" },
                        ].map((doc) => (
                          <div key={doc.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", border: "1px solid #dce5dd", padding: "6px 10px", borderRadius: 6, fontSize: 11 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <span style={{ fontWeight: 700 }}>{doc.label}</span>
                              <span style={{ fontSize: 9, color: "#b91c1c", background: "#fef2f2", padding: "1px 4px", borderRadius: 3 }}>{doc.tag}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleDoc(doc.key)}
                              style={{
                                padding: "3px 8px",
                                fontSize: 10,
                                fontWeight: 800,
                                borderRadius: 4,
                                border: "1px solid #152922",
                                background: attachedDocs[doc.key] ? "#dcfce7" : "#fff",
                                color: attachedDocs[doc.key] ? "#15803d" : "#152922",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: 4
                              }}
                            >
                              {attachedDocs[doc.key] ? <><Check size={10} /> Attached</> : <><Upload size={10} /> Attach demo file</>}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
                      <input type="checkbox" id="mB2bAgreed" checked={b2bAgreed} onChange={e => setB2bAgreed(e.target.checked)} style={{ accentColor: "#0284c7" }} />
                      <label htmlFor="mB2bAgreed" style={{ fontSize: 11, fontWeight: 700, cursor: "pointer" }}>I confirm business, bank and compliance details are accurate for BWM verification.</label>
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                      <button type="button" onClick={() => setStep(2)} className="neo-btn" style={{ flex: 1, height: 44, fontSize: 13, background: "#f1f5f2" }}>← Back</button>
                      <button type="submit" className="neo-btn neo-btn-cyan" style={{ flex: 2, height: 44, fontSize: 13 }}>Submit B2B Application <ArrowRight size={14} /></button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        )}

        {/* VIEW 5: VENDOR B2C AUTH */}
        {view === "vendor_b2c_auth" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <button
                type="button"
                onClick={() => setView("select_vendor")}
                className="neo-btn"
                style={{ padding: "6px 12px", fontSize: 11 }}
              >
                <ArrowLeft size={13} /> Back
              </button>
              <div>
                <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>Vendor B2C Portal</h3>
                <small style={{ color: "#61776c" }}>Metro Scrap Pickups · Doorstep Fleet & Routes</small>
              </div>
            </div>

            <div style={{ display: "flex", background: "#f1f5f2", padding: 4, borderRadius: 12, border: "1.5px solid #152922", marginBottom: 20 }}>
              <button
                type="button"
                onClick={() => switchTab("login")}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  border: "none",
                  borderRadius: 8,
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: "pointer",
                  background: authTab === "login" ? "#152922" : "transparent",
                  color: authTab === "login" ? "#ffffff" : "#495e54"
                }}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => switchTab("create")}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  border: "none",
                  borderRadius: 8,
                  fontWeight: 800,
                  fontSize: 13,
                  cursor: "pointer",
                  background: authTab === "create" ? "#152922" : "transparent",
                  color: authTab === "create" ? "#ffffff" : "#495e54"
                }}
              >
                Register Fleet
              </button>
            </div>

            {authTab === "login" ? (
              <form onSubmit={handleB2CSubmit}>
                <div
                  style={{
                    background: "#fef3c7",
                    border: "1.5px solid #d97706",
                    borderRadius: 12,
                    padding: "10px 14px",
                    marginBottom: 16,
                    fontSize: 12,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}
                >
                  <div>
                    <strong>Demo B2C:</strong> Metro Scrap Pickups
                    <div style={{ color: "#92400e" }}>ID: VEND_METRO_2003 · Pass: BwmB2C@2026</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      router.push("/dashboard/vendor/b2c");
                    }}
                    className="neo-btn neo-btn-amber"
                    style={{ padding: "6px 10px", fontSize: 11 }}
                  >
                    1-Click In <ArrowRight size={12} />
                  </button>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
                    Fleet Partner ID
                  </label>
                  <input
                    type="text"
                    value={b2cId}
                    onChange={e => setB2cId(e.target.value)}
                    required
                    style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 700 }}
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>
                    Password
                  </label>
                  <input
                    type="password"
                    value={b2cPassword}
                    onChange={e => setB2cPassword(e.target.value)}
                    required
                    style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 700 }}
                  />
                </div>

                <button type="submit" className="neo-btn neo-btn-amber" style={{ width: "100%", height: 46, fontSize: 14 }}>
                  Login to B2C Dashboard <ArrowRight size={16} />
                </button>
              </form>
            ) : (
              /* B2C 3-STEP CREATE WIZARD */
              <form onSubmit={handleB2CSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginBottom: 18, borderBottom: "1px solid #e2e8f0", paddingBottom: 12 }}>
                  <button type="button" onClick={() => setStep(1)} style={{ border: "none", background: "none", fontSize: 11, fontWeight: 800, cursor: "pointer", color: step === 1 ? "#152922" : step > 1 ? "#166534" : "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 20, height: 20, borderRadius: "50%", background: step === 1 ? "#152922" : step > 1 ? "#dcfce7" : "#e2e8f0", color: step === 1 ? "#fff" : step > 1 ? "#166534" : "#64748b", display: "grid", placeItems: "center", fontSize: 10 }}>{step > 1 ? <Check size={11} /> : "1"}</span>
                    Operator
                  </button>
                  <button type="button" onClick={() => setStep(2)} style={{ border: "none", background: "none", fontSize: 11, fontWeight: 800, cursor: "pointer", color: step === 2 ? "#152922" : step > 2 ? "#166534" : "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 20, height: 20, borderRadius: "50%", background: step === 2 ? "#152922" : step > 2 ? "#dcfce7" : "#e2e8f0", color: step === 2 ? "#fff" : step > 2 ? "#166534" : "#64748b", display: "grid", placeItems: "center", fontSize: 10 }}>{step > 2 ? <Check size={11} /> : "2"}</span>
                    Fleet
                  </button>
                  <button type="button" onClick={() => setStep(3)} style={{ border: "none", background: "none", fontSize: 11, fontWeight: 800, cursor: "pointer", color: step === 3 ? "#152922" : "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 20, height: 20, borderRadius: "50%", background: step === 3 ? "#152922" : "#e2e8f0", color: step === 3 ? "#fff" : "#64748b", display: "grid", placeItems: "center", fontSize: 10 }}>3</span>
                    QC Scale
                  </button>
                </div>

                {step === 1 && (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Full Name (Operator)</label>
                        <input value={b2cContactName} onChange={e => setB2cContactName(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Mobile Number</label>
                        <input value={b2cMobile} onChange={e => setB2cMobile(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Email Address</label>
                        <input type="email" value={b2cEmail} onChange={e => setB2cEmail(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Password</label>
                        <input type="password" value={b2cCreatePwd} onChange={e => setB2cCreatePwd(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                    </div>
                    <button type="button" onClick={() => setStep(2)} className="neo-btn neo-btn-amber" style={{ width: "100%", height: 42, fontSize: 13 }}>Next: Business Profile <ArrowRight size={14} /></button>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Business / Shop Name</label>
                        <input value={b2cShopName} onChange={e => setB2cShopName(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Business Type</label>
                        <select value={b2cBusinessType} onChange={e => setB2cBusinessType(e.target.value)} style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8, background: "#fff", fontWeight: 700 }}>
                          <option value="Doorstep collection fleet">Doorstep collection fleet</option>
                          <option value="Local scrap aggregator">Local scrap aggregator</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>GSTIN (Optional)</label>
                        <input value={b2cGSTIN} onChange={e => setB2cGSTIN(e.target.value)} style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>PAN</label>
                        <input value={b2cPAN} onChange={e => setB2cPAN(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                    </div>
                    <div style={{ marginBottom: 10 }}>
                      <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Business / Shop Address</label>
                      <input value={b2cAddress} onChange={e => setB2cAddress(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>City</label>
                        <input value={b2cCity} onChange={e => setB2cCity(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Pincode</label>
                        <input value={b2cPincode} onChange={e => setB2cPincode(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Material Categories</label>
                        <select value={b2cMaterialCategories} onChange={e => setB2cMaterialCategories(e.target.value)} style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8, background: "#fff", fontWeight: 700 }}>
                          <option value="Household electronics & gadgets">Household electronics & gadgets</option>
                          <option value="Office IT scrap & appliances">Office IT scrap & appliances</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Monthly Capacity</label>
                        <select value={b2cCapacity} onChange={e => setB2cCapacity(e.target.value)} style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8, background: "#fff", fontWeight: 700 }}>
                          <option value="1 - 5 tons / month">1 - 5 tons / month</option>
                          <option value="5 - 15 tons / month">5 - 15 tons / month</option>
                          <option value="15 - 50 tons / month">15 - 50 tons / month</option>
                        </select>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                      <button type="button" onClick={() => setStep(1)} className="neo-btn" style={{ flex: 1, height: 42, fontSize: 13, background: "#f1f5f2" }}>← Back</button>
                      <button type="button" onClick={() => setStep(3)} className="neo-btn neo-btn-amber" style={{ flex: 2, height: 42, fontSize: 13 }}>Next: Compliance & Docs <ArrowRight size={14} /></button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 10 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Bank Account Holder</label>
                        <input value={b2cBankName} onChange={e => setB2cBankName(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Account Number</label>
                        <input value={b2cAccNo} onChange={e => setB2cAccNo(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>IFSC Code</label>
                        <input value={b2cIFSC} onChange={e => setB2cIFSC(e.target.value)} required style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8 }} />
                      </div>
                      <div>
                        <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4 }}>Preferred Payout Cycle</label>
                        <select value={b2cPayoutCycle} onChange={e => setB2cPayoutCycle(e.target.value)} style={{ width: "100%", height: 38, padding: "0 10px", border: "1.5px solid #152922", borderRadius: 8, background: "#fff", fontWeight: 700 }}>
                          <option value="Daily instant payout">Daily instant payout</option>
                          <option value="Weekly bank transfer">Weekly bank transfer</option>
                          <option value="Monthly bulk settlement">Monthly bulk settlement</option>
                        </select>
                      </div>
                    </div>

                    {/* B2C Document Checklist Box */}
                    <div style={{ background: "#fffdf5", border: "1.5px solid #152922", borderRadius: 10, padding: 12, marginBottom: 14 }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: "#152922", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span>B2C Operational Document Checklist</span>
                        <span style={{ fontSize: 10, color: "#92400e", background: "#fef3c7", padding: "2px 6px", borderRadius: 4 }}>4 Verification Files</span>
                      </div>
                      <div style={{ display: "grid", gap: 6 }}>
                        {[
                          { key: "aadhaar_card", label: "Aadhaar or Govt Photo ID", tag: "Required" },
                          { key: "pan_card", label: "PAN Card", tag: "Required" },
                          { key: "bank_proof", label: "Cancelled Cheque / Bank Proof", tag: "Required" },
                          { key: "trade_licence", label: "Trade Licence / Shop Act", tag: "Optional" },
                        ].map((doc) => (
                          <div key={doc.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff", border: "1px solid #e5e7eb", padding: "6px 10px", borderRadius: 6, fontSize: 11 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <span style={{ fontWeight: 700 }}>{doc.label}</span>
                              <span style={{ fontSize: 9, color: doc.tag === "Required" ? "#b91c1c" : "#4b5563", background: doc.tag === "Required" ? "#fef2f2" : "#f3f4f6", padding: "1px 4px", borderRadius: 3 }}>{doc.tag}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleDoc(doc.key)}
                              style={{
                                padding: "3px 8px",
                                fontSize: 10,
                                fontWeight: 800,
                                borderRadius: 4,
                                border: "1px solid #152922",
                                background: attachedDocs[doc.key] ? "#dcfce7" : "#fff",
                                color: attachedDocs[doc.key] ? "#15803d" : "#152922",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: 4
                              }}
                            >
                              {attachedDocs[doc.key] ? <><Check size={10} /> Attached</> : <><Upload size={10} /> Attach demo file</>}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
                      <input type="checkbox" id="mB2cAgreed" checked={b2cAgreed} onChange={e => setB2cAgreed(e.target.checked)} style={{ accentColor: "#d97706" }} />
                      <label htmlFor="mB2cAgreed" style={{ fontSize: 11, fontWeight: 700, cursor: "pointer" }}>I confirm business, bank and operational details are accurate for BWM verification.</label>
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                      <button type="button" onClick={() => setStep(2)} className="neo-btn" style={{ flex: 1, height: 44, fontSize: 13, background: "#f1f5f2" }}>← Back</button>
                      <button type="submit" className="neo-btn neo-btn-amber" style={{ flex: 2, height: 44, fontSize: 13 }}>Submit B2C Application <ArrowRight size={14} /></button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        )}

        {/* VIEW 6: 6-DIGIT SMS OTP VERIFICATION */}
        {view === "otp_verification" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <button type="button" onClick={() => setView("user_auth")} className="neo-btn" style={{ padding: "6px 12px", fontSize: 11 }}>
                <ArrowLeft size={13} /> Back
              </button>
              <div>
                <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>Enter 6-Digit SMS Code</h3>
                <small style={{ color: "#61776c" }}>OTP sent to registered mobile (+91 98200 12345)</small>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, justifyContent: "center", margin: "24px 0" }}>
              {["8", "9", "2", "4", "0", "1"].map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  defaultValue={digit}
                  style={{
                    width: 44,
                    height: 52,
                    textAlign: "center",
                    fontSize: 22,
                    fontWeight: 900,
                    border: "2px solid #152922",
                    borderRadius: 12,
                    background: "#ffffff",
                    boxShadow: "3px 3px 0 #152922"
                  }}
                />
              ))}
            </div>

            <button
              type="button"
              className="neo-btn neo-btn-mint"
              style={{ width: "100%", height: 46, fontSize: 14, justifyContent: "center" }}
              onClick={() => {
                onClose();
                router.push("/dashboard/user");
              }}
            >
              Verify OTP &amp; Login <ArrowRight size={16} />
            </button>

            <div style={{ textAlign: "center", marginTop: 14 }}>
              <small style={{ color: "#61776c" }}>
                Didn&apos;t receive code? <strong style={{ color: "#16a34a", cursor: "pointer" }}>Resend OTP (30s)</strong>
              </small>
            </div>
          </div>
        )}

        {/* VIEW 7: FORGOT PASSWORD RECOVERY */}
        {view === "forgot_password" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <button type="button" onClick={() => setView("user_auth")} className="neo-btn" style={{ padding: "6px 12px", fontSize: 11 }}>
                <ArrowLeft size={13} /> Back
              </button>
              <div>
                <h3 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>Reset Your Password</h3>
                <small style={{ color: "#61776c" }}>Account password recovery flow</small>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Registered Mobile or Email</label>
              <input
                type="text"
                defaultValue="+91 98200 12345"
                style={{ width: "100%", height: 44, padding: "0 12px", border: "1.5px solid #152922", borderRadius: 10, fontWeight: 700 }}
              />
            </div>

            <button
              type="button"
              className="neo-btn neo-btn-primary"
              style={{ width: "100%", height: 46, fontSize: 14, justifyContent: "center" }}
              onClick={() => setView("otp_verification")}
            >
              Send Reset Code via SMS <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import {
  User,
  Building2,
  Camera,
  Trash2,
  ShieldCheck,
  Smartphone,
  Mail,
  Wallet,
  MapPin,
  FileCheck2,
  Edit3,
  X,
  AlertTriangle,
  Plus,
  Save
} from "lucide-react";

export interface ProfileAccountCenterProps {
  role: "user" | "b2c" | "b2b";
  setNotice?: (msg: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export interface SavedAddress {
  id: string;
  nickname: string;
  type: "Home" | "Office" | "Warehouse" | "Store" | "Factory" | "Other";
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  landmark: string;
  contactPerson: string;
  phone: string;
  instructions: string;
  isDefault: boolean;
}

export function ProfileAccountCenter({ role, setNotice }: ProfileAccountCenterProps) {
  // Main Tab Navigation (Simplified into 4 core sections)
  const [activeTab, setActiveTab] = useState<"personal" | "addresses" | "documents" | "security">("personal");

  // Profile Avatar State
  const [avatarSrc, setAvatarSrc] = useState<string | null>(null);

  // Edit Profile Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeEditSection, setActiveEditSection] = useState<"basic" | "financial" | "tax">("basic");

  // Delete Account Confirmation Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Address Modal State
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);
  const [addressModalForm, setAddressModalForm] = useState({
    nickname: "",
    addressLine: "",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400072"
  });

  const openAddressModal = (addr?: SavedAddress | null) => {
    setEditingAddress(addr || null);
    setAddressModalForm({
      nickname: addr?.nickname || "",
      addressLine: addr?.addressLine || "",
      city: addr?.city || "Mumbai",
      state: addr?.state || "Maharashtra",
      pincode: addr?.pincode || "400072"
    });
    setShowAddressModal(true);
  };

  // Profile Form State
  const [name, setName] = useState(
    role === "user" ? "Aarav Mehta" : role === "b2c" ? "Green Route Express (Rajesh Kumar)" : "Nexus Recyclers Pvt Ltd"
  );
  const [phone, setPhone] = useState("+91 98200 12345");
  const [email, setEmail] = useState(
    role === "user" ? "aarav.mehta@bwm.local" : role === "b2c" ? "greenroute@bwm.local" : "compliance@nexusrecyclers.com"
  );
  const [city, setCity] = useState("Mumbai");
  const [state, setState] = useState("Maharashtra");
  const [pincode, setPincode] = useState("400072");

  // Business & Financial Details
  const [businessName, setBusinessName] = useState(role === "b2b" ? "Nexus Recyclers Pvt Ltd" : "Aarav Enterprises Ltd");
  const [gstin, setGstin] = useState("27AAACN9481E1Z4");
  const [pan, setPan] = useState("AAACN9481E");
  const [upiId, setUpiId] = useState(
    role === "user" ? "aarav@okhdfcbank" : role === "b2c" ? "greenroute@okicici" : "nexus.settle@kotak"
  );
  const [bankAccount, setBankAccount] = useState("918230048123");
  const [ifscCode, setIfscCode] = useState("HDFC0000240");

  // Draft Edit Form State (for Modal)
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    email: "",
    city: "",
    state: "",
    pincode: "",
    businessName: "",
    gstin: "",
    pan: "",
    upiId: "",
    bankAccount: "",
    ifscCode: ""
  });

  // Saved Addresses State
  const [addresses, setAddresses] = useState<SavedAddress[]>([
    {
      id: "ADDR-1",
      nickname: "Primary Residence",
      type: "Home",
      addressLine: "Flat 402, Green Meadows, Crescent Rd",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400072",
      landmark: "Near Crescent Park Gate 2",
      contactPerson: name,
      phone: phone,
      instructions: "Ring doorbell twice. Gate pass required at entrance.",
      isDefault: true
    },
    {
      id: "ADDR-2",
      nickname: "BKC Office / Hub",
      type: "Office",
      addressLine: "Unit 1204, Pinnacle Tech Park, BKC Complex",
      city: "Mumbai",
      state: "Maharashtra",
      pincode: "400051",
      landmark: "Opposite ICICI Tower",
      contactPerson: "Operations Officer",
      phone: "+91 98200 99887",
      instructions: "Use Service Elevator B for scrap pickup.",
      isDefault: false
    }
  ]);

  // Security Toggles
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  // Avatar Upload Handler
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setAvatarSrc(event.target?.result as string);
        setNotice?.("Profile photo updated successfully!");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setAvatarSrc(null);
    setNotice?.("Profile photo removed.");
  };

  // Open Edit Modal
  const openEditModal = (section: "basic" | "financial" | "tax" = "basic") => {
    setActiveEditSection(section);
    setEditForm({
      name: name || "",
      phone: phone || "",
      email: email || "",
      city: city || "",
      state: state || "",
      pincode: pincode || "",
      businessName: businessName || "",
      gstin: gstin || "",
      pan: pan || "",
      upiId: upiId || "",
      bankAccount: bankAccount || "",
      ifscCode: ifscCode || ""
    });
    setShowEditModal(true);
  };

  // Save Edit Form
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setName(editForm.name);
    setPhone(editForm.phone);
    setEmail(editForm.email);
    setCity(editForm.city);
    setState(editForm.state);
    setPincode(editForm.pincode);
    setBusinessName(editForm.businessName);
    setGstin(editForm.gstin);
    setPan(editForm.pan);
    setUpiId(editForm.upiId);
    setBankAccount(editForm.bankAccount);
    setIfscCode(editForm.ifscCode);

    setShowEditModal(false);
    setNotice?.("Profile details updated successfully!");
  };

  // Confirm Account Deletion
  const handleConfirmDeleteAccount = () => {
    setShowDeleteModal(false);
    setNotice?.("Account deletion request logged. You will be signed out shortly.");
  };

  // Delete Address
  const handleDeleteAddress = (id: string) => {
    setAddresses(prev => prev.filter(a => a.id !== id));
    setNotice?.("Saved address removed successfully.");
  };

  // Toggle Default Address
  const handleSetDefaultAddress = (id: string) => {
    setAddresses(prev => prev.map(a => ({ ...a, isDefault: a.id === id })));
    setNotice?.("Default address updated.");
  };

  return (
    <div className="neo-card" style={{ background: "#ffffff", padding: 24, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
      {/* 1. CLEAN & ELEGANT PROFILE HEADER CARD */}
      <div
        style={{
          background: "#faf8f5",
          border: "1.5px solid #152922",
          borderRadius: 16,
          padding: 20,
          marginBottom: 24,
          boxShadow: "3px 3px 0 #152922"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          {/* Avatar + Info */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <div style={{ textAlign: "center", position: "relative" }}>
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: "50%",
                  border: "2px solid #152922",
                  boxShadow: "2px 2px 0 #152922",
                  overflow: "hidden",
                  background: role === "user" ? "#4ade80" : role === "b2b" ? "#38bdf8" : "#f59e0b",
                  display: "grid",
                  placeItems: "center",
                  color: "#152922",
                  fontSize: 26,
                  fontWeight: 900
                }}
              >
                {avatarSrc ? (
                  <img src={avatarSrc} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase()
                )}
              </div>

              <div style={{ display: "flex", gap: 4, justifyContent: "center", marginTop: 6 }}>
                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 3,
                    padding: "3px 8px",
                    background: "#ffffff",
                    border: "1px solid #152922",
                    borderRadius: 6,
                    fontSize: 10,
                    fontWeight: 800,
                    color: "#152922",
                    cursor: "pointer"
                  }}
                >
                  <Camera size={11} /> Photo
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: "none" }} />
                </label>

                {avatarSrc && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      padding: "3px 6px",
                      background: "#fee2e2",
                      border: "1px solid #152922",
                      borderRadius: 6,
                      fontSize: 10,
                      fontWeight: 800,
                      color: "#991b1b",
                      cursor: "pointer"
                    }}
                  >
                    <Trash2 size={11} />
                  </button>
                )}
              </div>
            </div>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                <h2 style={{ fontSize: 20, fontWeight: 900, margin: 0, color: "#152922" }}>{name}</h2>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    color: "#15803d",
                    background: "#dcfce7",
                    padding: "2px 8px",
                    borderRadius: 12,
                    border: "1px solid #152922"
                  }}
                >
                  ✓ Verified Account
                </span>
              </div>
              <div style={{ fontSize: 13, color: "#61776c", display: "flex", gap: 12, flexWrap: "wrap" }}>
                <span>ID: #{role === "user" ? "USR-98201" : role === "b2c" ? "VEND-B2C-4091" : "VEND-B2B-1088"}</span>
                <span>•</span>
                <span>{email}</span>
                <span>•</span>
                <span>{phone}</span>
              </div>
              <div style={{ fontSize: 12, color: "#152922", fontWeight: 700, marginTop: 4 }}>
                Location: {city}, {state} ({pincode})
              </div>
            </div>
          </div>

          {/* Action Buttons: Edit Profile & Delete Account */}
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              className="neo-btn neo-btn-primary"
              onClick={() => openEditModal("basic")}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 16px", fontSize: 13 }}
            >
              <Edit3 size={15} /> Edit Profile
            </button>

            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                background: "#fee2e2",
                border: "2px solid #152922",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 800,
                color: "#991b1b",
                cursor: "pointer",
                boxShadow: "2px 2px 0 #152922"
              }}
            >
              <Trash2 size={15} /> Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* 2. SIMPLIFIED 4-TAB NAVIGATION */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, borderBottom: "2px solid #e2e8f0", paddingBottom: 8, overflowX: "auto" }}>
        {[
          { id: "personal", label: "Personal Details", icon: User },
          { id: "addresses", label: `Saved Addresses (${addresses.length})`, icon: MapPin },
          { id: "documents", label: "KYC & Documents", icon: FileCheck2 },
          { id: "security", label: "Security & Privacy", icon: ShieldCheck }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as "personal" | "addresses" | "documents" | "security")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 16px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 800,
                cursor: "pointer",
                border: isActive ? "2px solid #152922" : "1px solid #cbd5e1",
                background: isActive ? "#152922" : "#ffffff",
                color: isActive ? "#ffffff" : "#475569",
                boxShadow: isActive ? "2px 2px 0 #152922" : "none",
                whiteSpace: "nowrap"
              }}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 3. TAB CONTENTS */}
      {/* TAB 1: PERSONAL DETAILS */}
      {activeTab === "personal" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
          {/* Card A: Account & Contact */}
          <div style={{ background: "#ffffff", border: "1.5px solid #152922", borderRadius: 14, padding: 20, boxShadow: "3px 3px 0 #152922" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ fontSize: 15, fontWeight: 900, margin: 0, color: "#152922", display: "flex", alignItems: "center", gap: 8 }}>
                <User size={16} /> Contact &amp; Identity
              </h3>
              <button
                type="button"
                onClick={() => openEditModal("basic")}
                style={{ background: "none", border: "none", color: "#15803d", fontWeight: 800, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
              >
                <Edit3 size={12} /> Edit
              </button>
            </div>
            <div style={{ display: "grid", gap: 12, fontSize: 13 }}>
              <div>
                <small style={{ color: "#64748b", fontWeight: 700, display: "block", marginBottom: 2 }}>Full Name</small>
                <div style={{ fontWeight: 800, color: "#0f172a", wordBreak: "break-word" }}>{name}</div>
              </div>
              <div>
                <small style={{ color: "#64748b", fontWeight: 700, display: "block", marginBottom: 2 }}>Registered Mobile</small>
                <div style={{ fontWeight: 800, color: "#0f172a" }}>{phone}</div>
              </div>
              <div>
                <small style={{ color: "#64748b", fontWeight: 700, display: "block", marginBottom: 2 }}>Email Address</small>
                <div style={{ fontWeight: 800, color: "#0f172a", wordBreak: "break-all" }}>{email}</div>
              </div>
              <div>
                <small style={{ color: "#64748b", fontWeight: 700, display: "block", marginBottom: 2 }}>Primary Location</small>
                <div style={{ fontWeight: 800, color: "#0f172a" }}>{city}, {state} - {pincode}</div>
              </div>
            </div>
          </div>

          {/* Card B: Financial & Payout Details */}
          <div style={{ background: "#ffffff", border: "1.5px solid #152922", borderRadius: 14, padding: 20, boxShadow: "3px 3px 0 #152922" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h3 style={{ fontSize: 15, fontWeight: 900, margin: 0, color: "#152922", display: "flex", alignItems: "center", gap: 8 }}>
                <Wallet size={16} /> Bank &amp; Payout Credentials
              </h3>
              <button
                type="button"
                onClick={() => openEditModal("financial")}
                style={{ background: "none", border: "none", color: "#15803d", fontWeight: 800, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
              >
                <Edit3 size={12} /> Edit
              </button>
            </div>
            <div style={{ display: "grid", gap: 12, fontSize: 13 }}>
              <div>
                <small style={{ color: "#64748b", fontWeight: 700, display: "block", marginBottom: 2 }}>UPI ID (Instant Payout)</small>
                <div style={{ fontWeight: 800, color: "#0f172a", wordBreak: "break-all" }}>{upiId}</div>
              </div>
              <div>
                <small style={{ color: "#64748b", fontWeight: 700, display: "block", marginBottom: 2 }}>Bank Account Number</small>
                <div style={{ fontWeight: 800, color: "#0f172a" }}>•••• •••• {bankAccount.slice(-4)}</div>
              </div>
              <div>
                <small style={{ color: "#64748b", fontWeight: 700, display: "block", marginBottom: 2 }}>IFSC Code</small>
                <div style={{ fontWeight: 800, color: "#0f172a" }}>{ifscCode}</div>
              </div>
              <div>
                <small style={{ color: "#64748b", fontWeight: 700, display: "block", marginBottom: 2 }}>Settlement Status</small>
                <div style={{ fontWeight: 800, color: "#166534" }}>✓ Verified Automated Bridge</div>
              </div>
            </div>
          </div>

          {/* Card C: Corporate & KYC Details (If B2B/B2C) */}
          {(role === "b2b" || role === "b2c") && (
            <div style={{ background: "#ffffff", border: "1.5px solid #152922", borderRadius: 14, padding: 20, boxShadow: "3px 3px 0 #152922" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <h3 style={{ fontSize: 15, fontWeight: 900, margin: 0, color: "#152922", display: "flex", alignItems: "center", gap: 8 }}>
                  <Building2 size={16} /> Enterprise &amp; License Info
                </h3>
                <button
                  type="button"
                  onClick={() => openEditModal("tax")}
                  style={{ background: "none", border: "none", color: "#15803d", fontWeight: 800, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
                >
                  <Edit3 size={12} /> Edit
                </button>
              </div>
              <div style={{ display: "grid", gap: 12, fontSize: 13 }}>
                <div>
                  <small style={{ color: "#64748b", fontWeight: 700, display: "block", marginBottom: 2 }}>Entity Name</small>
                  <div style={{ fontWeight: 800, color: "#0f172a", wordBreak: "break-word" }}>{businessName}</div>
                </div>
                <div>
                  <small style={{ color: "#64748b", fontWeight: 700, display: "block", marginBottom: 2 }}>GSTIN Number</small>
                  <div style={{ fontWeight: 800, color: "#0f172a" }}>{gstin}</div>
                </div>
                <div>
                  <small style={{ color: "#64748b", fontWeight: 700, display: "block", marginBottom: 2 }}>PAN Number</small>
                  <div style={{ fontWeight: 800, color: "#0f172a" }}>{pan}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SAVED ADDRESSES */}
      {activeTab === "addresses" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 900, margin: 0, color: "#152922" }}>Saved Doorstep Pickup Locations</h3>
            <button
              type="button"
              className="neo-btn neo-btn-primary neo-btn-sm"
              onClick={() => openAddressModal(null)}
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <Plus size={14} /> Add New Address
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
            {addresses.map((addr) => (
              <div
                key={addr.id}
                style={{
                  background: addr.isDefault ? "#f0fdf4" : "#ffffff",
                  border: addr.isDefault ? "2px solid #166534" : "1.5px solid #152922",
                  borderRadius: 12,
                  padding: 16,
                  boxShadow: "2px 2px 0 #152922",
                  position: "relative"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <div>
                    <span style={{ fontSize: 14, fontWeight: 900, color: "#0f172a" }}>{addr.nickname}</span>
                    <span style={{ fontSize: 10, fontWeight: 800, padding: "2px 6px", borderRadius: 4, background: "#e2e8f0", marginLeft: 8 }}>
                      {addr.type}
                    </span>
                  </div>
                  {addr.isDefault && (
                    <span style={{ fontSize: 10, fontWeight: 800, color: "#166534", background: "#bbf7d0", padding: "2px 8px", borderRadius: 10 }}>
                      DEFAULT
                    </span>
                  )}
                </div>

                <div style={{ fontSize: 13, color: "#334155", marginBottom: 8, lineHeight: 1.4 }}>
                  {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
                  {addr.landmark && <div style={{ color: "#64748b", fontSize: 12 }}>Landmark: {addr.landmark}</div>}
                </div>

                <div style={{ fontSize: 12, color: "#475569", marginBottom: 12 }}>
                  Contact: <strong>{addr.contactPerson}</strong> ({addr.phone})
                </div>

                <div style={{ display: "flex", gap: 8, borderTop: "1px dashed #cbd5e1", paddingTop: 10 }}>
                  {!addr.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefaultAddress(addr.id)}
                      style={{ fontSize: 11, fontWeight: 800, color: "#15803d", background: "none", border: "none", cursor: "pointer" }}
                    >
                      Make Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openAddressModal(addr)}
                    style={{ fontSize: 11, fontWeight: 800, color: "#0369a1", background: "none", border: "none", cursor: "pointer", marginLeft: addr.isDefault ? 0 : "auto" }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr.id)}
                    style={{ fontSize: 11, fontWeight: 800, color: "#b91c1c", background: "none", border: "none", cursor: "pointer" }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: KYC & DOCUMENTS */}
      {activeTab === "documents" && (
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 900, marginTop: 0, marginBottom: 16, color: "#152922" }}>KYC &amp; Compliance Documents</h3>
          <div style={{ display: "grid", gap: 12 }}>
            {[
              { title: "Government Identity Proof (Aadhaar / Passport)", status: "VERIFIED", docNo: "•••• •••• 9812", date: "Verified Jan 2025" },
              { title: "PAN Card Registration", status: "VERIFIED", docNo: pan, date: "Verified Feb 2025" },
              { title: role === "b2b" ? "CPCB EPR Recycler Authorization" : "Address Proof Document", status: "VERIFIED", docNo: "CPCB/AUTH/2025/991", date: "Valid till Mar 2028" }
            ].map((doc, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  background: "#f8fafc",
                  border: "1.5px solid #152922",
                  borderRadius: 10,
                  padding: 14
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: 14, color: "#0f172a" }}>{doc.title}</div>
                  <small style={{ color: "#64748b" }}>Doc No: {doc.docNo} • {doc.date}</small>
                </div>
                <span style={{ fontSize: 11, fontWeight: 800, color: "#15803d", background: "#dcfce7", padding: "4px 10px", borderRadius: 12, border: "1px solid #152922" }}>
                  ✓ {doc.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SECURITY & PRIVACY */}
      {activeTab === "security" && (
        <div style={{ display: "grid", gap: 16 }}>
          <div style={{ background: "#f8fafc", border: "1.5px solid #152922", borderRadius: 12, padding: 18 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h4 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: "#0f172a" }}>Two-Factor Authentication (2FA)</h4>
                <small style={{ color: "#64748b" }}>Require SMS/WhatsApp OTP authorization during login and sensitive transactions</small>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTwoFactorEnabled(!twoFactorEnabled);
                  setNotice?.(twoFactorEnabled ? "2FA disabled." : "2FA enabled successfully!");
                }}
                style={{
                  padding: "6px 14px",
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 800,
                  cursor: "pointer",
                  border: "1.5px solid #152922",
                  background: twoFactorEnabled ? "#15803d" : "#e2e8f0",
                  color: twoFactorEnabled ? "#ffffff" : "#475569"
                }}
              >
                {twoFactorEnabled ? "ENABLED" : "DISABLED"}
              </button>
            </div>
          </div>

          <div style={{ background: "#f8fafc", border: "1.5px solid #152922", borderRadius: 12, padding: 18 }}>
            <h4 style={{ margin: "0 0 10px 0", fontSize: 15, fontWeight: 900, color: "#0f172a" }}>Active Login Sessions</h4>
            <div style={{ fontSize: 13, color: "#334155" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span>🖥️ Chrome Browser — Windows 11 (Current)</span>
                <span style={{ fontWeight: 800, color: "#15803d" }}>Active Now</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>📱 BWM Mobile App — iPhone 15</span>
                <span style={{ color: "#64748b" }}>2 hours ago</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* EDIT PROFILE MODAL (HIGHLY SPACIOUS, RESPONSIVE, ZERO NO CUT-OFFS) */}
      {/* ========================================================================= */}
      {showEditModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(4px)",
            display: "grid",
            placeItems: "center",
            zIndex: 110,
            padding: 16,
            boxSizing: "border-box"
          }}
        >
          <div
            className="neo-card"
            style={{
              width: "100%",
              maxWidth: 640,
              background: "#ffffff",
              borderRadius: 16,
              padding: "24px 28px",
              maxHeight: "90vh",
              overflowY: "auto",
              boxSizing: "border-box",
              boxShadow: "8px 8px 0 #152922",
              border: "2px solid #152922"
            }}
          >
            {/* Modal Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, borderBottom: "2px solid #e2e8f0", paddingBottom: 14 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: "#152922", display: "flex", alignItems: "center", gap: 8 }}>
                  <Edit3 size={18} /> Edit Profile Information
                </h3>
                <small style={{ color: "#64748b" }}>Update your contact, financial settlement &amp; compliance credentials</small>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                style={{
                  background: "#f1f5f9",
                  border: "1px solid #cbd5e1",
                  borderRadius: "50%",
                  width: 32,
                  height: 32,
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer"
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Sub-Tabs */}
            <div style={{ display: "flex", gap: 6, marginBottom: 20, background: "#f8fafc", padding: 4, borderRadius: 10, border: "1px solid #e2e8f0" }}>
              <button
                type="button"
                onClick={() => setActiveEditSection("basic")}
                style={{
                  flex: 1,
                  padding: "6px 12px",
                  fontSize: 12,
                  fontWeight: 800,
                  borderRadius: 8,
                  border: "none",
                  cursor: "pointer",
                  background: activeEditSection === "basic" ? "#152922" : "transparent",
                  color: activeEditSection === "basic" ? "#ffffff" : "#64748b"
                }}
              >
                Basic Contact
              </button>
              <button
                type="button"
                onClick={() => setActiveEditSection("financial")}
                style={{
                  flex: 1,
                  padding: "6px 12px",
                  fontSize: 12,
                  fontWeight: 800,
                  borderRadius: 8,
                  border: "none",
                  cursor: "pointer",
                  background: activeEditSection === "financial" ? "#152922" : "transparent",
                  color: activeEditSection === "financial" ? "#ffffff" : "#64748b"
                }}
              >
                Bank &amp; UPI
              </button>
              {(role === "b2b" || role === "b2c") && (
                <button
                  type="button"
                  onClick={() => setActiveEditSection("tax")}
                  style={{
                    flex: 1,
                    padding: "6px 12px",
                    fontSize: 12,
                    fontWeight: 800,
                    borderRadius: 8,
                    border: "none",
                    cursor: "pointer",
                    background: activeEditSection === "tax" ? "#152922" : "transparent",
                    color: activeEditSection === "tax" ? "#ffffff" : "#64748b"
                  }}
                >
                  Tax &amp; License
                </button>
              )}
            </div>

            <form onSubmit={handleSaveProfile} style={{ display: "grid", gap: 16 }}>
              {/* SECTION: BASIC */}
              {activeEditSection === "basic" && (
                <>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6, color: "#152922" }}>
                      Full Name / Entity Display Name
                    </label>
                    <input
                      type="text"
                      className="neo-input"
                      style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px" }}
                      value={editForm.name || ""}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6, color: "#152922" }}>
                      Mobile Phone Number
                    </label>
                    <input
                      type="text"
                      className="neo-input"
                      style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px" }}
                      value={editForm.phone || ""}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6, color: "#152922" }}>
                      Email Address
                    </label>
                    <input
                      type="email"
                      className="neo-input"
                      style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px" }}
                      value={editForm.email || ""}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      required
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4, color: "#152922" }}>City</label>
                      <input
                        type="text"
                        className="neo-input"
                        style={{ width: "100%", boxSizing: "border-box", padding: "8px 10px" }}
                        value={editForm.city || ""}
                        onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4, color: "#152922" }}>State</label>
                      <input
                        type="text"
                        className="neo-input"
                        style={{ width: "100%", boxSizing: "border-box", padding: "8px 10px" }}
                        value={editForm.state || ""}
                        onChange={(e) => setEditForm({ ...editForm, state: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 11, fontWeight: 800, marginBottom: 4, color: "#152922" }}>Pincode</label>
                      <input
                        type="text"
                        className="neo-input"
                        style={{ width: "100%", boxSizing: "border-box", padding: "8px 10px" }}
                        value={editForm.pincode || ""}
                        onChange={(e) => setEditForm({ ...editForm, pincode: e.target.value })}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* SECTION: FINANCIAL */}
              {activeEditSection === "financial" && (
                <>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6, color: "#152922" }}>
                      UPI ID for Instant Payouts
                    </label>
                    <input
                      type="text"
                      className="neo-input"
                      style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px" }}
                      value={editForm.upiId || ""}
                      onChange={(e) => setEditForm({ ...editForm, upiId: e.target.value })}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6, color: "#152922" }}>
                      Bank Account Number
                    </label>
                    <input
                      type="text"
                      className="neo-input"
                      style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px" }}
                      value={editForm.bankAccount || ""}
                      onChange={(e) => setEditForm({ ...editForm, bankAccount: e.target.value })}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6, color: "#152922" }}>
                      Bank IFSC Code
                    </label>
                    <input
                      type="text"
                      className="neo-input"
                      style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px" }}
                      value={editForm.ifscCode || ""}
                      onChange={(e) => setEditForm({ ...editForm, ifscCode: e.target.value })}
                    />
                  </div>
                </>
              )}

              {/* SECTION: TAX */}
              {activeEditSection === "tax" && (
                <>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6, color: "#152922" }}>
                      Registered Business Legal Name
                    </label>
                    <input
                      type="text"
                      className="neo-input"
                      style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px" }}
                      value={editForm.businessName || ""}
                      onChange={(e) => setEditForm({ ...editForm, businessName: e.target.value })}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6, color: "#152922" }}>
                        GSTIN Number
                      </label>
                      <input
                        type="text"
                        className="neo-input"
                        style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px" }}
                        value={editForm.gstin || ""}
                        onChange={(e) => setEditForm({ ...editForm, gstin: e.target.value })}
                      />
                    </div>
                    <div>
                      <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 6, color: "#152922" }}>
                        PAN Number
                      </label>
                      <input
                        type="text"
                        className="neo-input"
                        style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px" }}
                        value={editForm.pan || ""}
                        onChange={(e) => setEditForm({ ...editForm, pan: e.target.value })}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Footer Actions */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 12, borderTop: "1.5px solid #e2e8f0", paddingTop: 16 }}>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  style={{
                    padding: "9px 18px",
                    borderRadius: 8,
                    border: "1.5px solid #152922",
                    background: "#ffffff",
                    fontWeight: 800,
                    fontSize: 13,
                    cursor: "pointer"
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="neo-btn neo-btn-primary"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "9px 20px",
                    fontSize: 13,
                    fontWeight: 800
                  }}
                >
                  <Save size={15} /> Save Profile Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DELETE ACCOUNT MODAL */}
      {/* ========================================================================= */}
      {showDeleteModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.65)", backdropFilter: "blur(4px)", display: "grid", placeItems: "center", zIndex: 110, padding: 16 }}>
          <div className="neo-card" style={{ width: "100%", maxWidth: 460, background: "#ffffff", padding: 24, borderRadius: 16, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
            <div style={{ textAlign: "center", marginBottom: 16 }}>
              <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#fee2e2", color: "#991b1b", display: "grid", placeItems: "center", margin: "0 auto 12px auto", border: "2px solid #152922" }}>
                <AlertTriangle size={28} />
              </div>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: "#152922" }}>Delete BWM Account?</h3>
              <p style={{ fontSize: 13, color: "#64748b", marginTop: 6, lineHeight: 1.4 }}>
                This action will revoke your active sessions, anonymize personal contact information, and archive compliance documents according to platform retention policies.
              </p>
            </div>

            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                style={{ padding: "10px 18px", borderRadius: 8, border: "1.5px solid #152922", background: "#ffffff", fontWeight: 800, cursor: "pointer" }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteAccount}
                style={{ padding: "10px 18px", borderRadius: 8, border: "1.5px solid #152922", background: "#991b1b", color: "#ffffff", fontWeight: 800, cursor: "pointer", boxShadow: "2px 2px 0 #152922" }}
              >
                Confirm Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD / EDIT ADDRESS MODAL */}
      {/* ========================================================================= */}
      {showAddressModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.65)", backdropFilter: "blur(4px)", display: "grid", placeItems: "center", zIndex: 110, padding: 16 }}>
          <div className="neo-card" style={{ width: "100%", maxWidth: 480, background: "#ffffff", padding: 24, borderRadius: 16, border: "2px solid #152922", boxShadow: "6px 6px 0 #152922" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900 }}>
                {editingAddress ? "Edit Saved Location" : "Add New Doorstep Location"}
              </h3>
              <button type="button" onClick={() => setShowAddressModal(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setShowAddressModal(false);
                setNotice?.("Saved location saved successfully!");
              }}
              style={{ display: "grid", gap: 12 }}
            >
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 4 }}>Location Nickname (e.g. Home, BKC Office)</label>
                <input
                  type="text"
                  className="neo-input"
                  value={addressModalForm.nickname}
                  onChange={e => setAddressModalForm({ ...addressModalForm, nickname: e.target.value })}
                  required
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 800, marginBottom: 4 }}>Full Address Line</label>
                <input
                  type="text"
                  className="neo-input"
                  value={addressModalForm.addressLine}
                  onChange={e => setAddressModalForm({ ...addressModalForm, addressLine: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                <input
                  type="text"
                  className="neo-input"
                  placeholder="City"
                  value={addressModalForm.city}
                  onChange={e => setAddressModalForm({ ...addressModalForm, city: e.target.value })}
                  required
                />
                <input
                  type="text"
                  className="neo-input"
                  placeholder="State"
                  value={addressModalForm.state}
                  onChange={e => setAddressModalForm({ ...addressModalForm, state: e.target.value })}
                  required
                />
                <input
                  type="text"
                  className="neo-input"
                  placeholder="Pincode"
                  value={addressModalForm.pincode}
                  onChange={e => setAddressModalForm({ ...addressModalForm, pincode: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
                <button type="button" onClick={() => setShowAddressModal(false)} style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #cbd5e1" }}>
                  Cancel
                </button>
                <button type="submit" className="neo-btn neo-btn-primary">
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

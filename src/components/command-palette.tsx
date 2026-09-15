"use client";

import {
  Building2,
  CalendarClock,
  LayoutDashboard,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
  X
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const items = [
    {
      id: "nav-home",
      title: "Home Page",
      subtitle: "BWM waste management platform overview & services",
      icon: <Store size={18} color="#16a34a" />,
      category: "Navigation",
      action: () => {
        router.push("/");
        onClose();
      }
    },
    {
      id: "nav-user-dash",
      title: "User Workspace (Personal)",
      subtitle: "Doorstep scrap scheduling, wallet payouts & Form-6 receipts",
      icon: <LayoutDashboard size={18} color="#16a34a" />,
      category: "Workspaces",
      action: () => {
        router.push("/dashboard/user");
        onClose();
      }
    },
    {
      id: "nav-b2b-dash",
      title: "B2B Partner Workspace",
      subtitle: "Corporate tenders, EPR compliance & fleet bulk dispatch",
      icon: <Building2 size={18} color="#0284c7" />,
      category: "Workspaces",
      action: () => {
        router.push("/dashboard/vendor/b2b");
        onClose();
      }
    },
    {
      id: "nav-b2c-dash",
      title: "B2C Doorstep Driver Workspace",
      subtitle: "Field queue, GPS route mapping & Bluetooth scale QC",
      icon: <Truck size={18} color="#d97706" />,
      category: "Workspaces",
      action: () => {
        router.push("/dashboard/vendor/b2c");
        onClose();
      }
    },
    {
      id: "act-schedule",
      title: "Schedule Doorstep Pickup",
      subtitle: "Book 2-hour express e-waste collection",
      icon: <CalendarClock size={18} color="#16a34a" />,
      category: "Quick Actions",
      action: () => {
        router.push("/dashboard/user");
        onClose();
      }
    },
    {
      id: "act-vision-ai",
      title: "Vision AI Photo Valuation",
      subtitle: "Upload scrap photos for instant VLM condition grading",
      icon: <Sparkles size={18} color="#9333ea" />,
      category: "Quick Actions",
      action: () => {
        router.push("/dashboard/user");
        onClose();
      }
    },
    {
      id: "act-cpcb",
      title: "CPCB Form-6 Certifications",
      subtitle: "Download official tax & hazardous waste certificates",
      icon: <ShieldCheck size={18} color="#0284c7" />,
      category: "Compliance",
      action: () => {
        router.push("/dashboard/vendor/b2b");
        onClose();
      }
    },
    {
      id: "act-scale-qc",
      title: "Bluetooth Scale Calibration",
      subtitle: "Live weighbridge zeroing & tare verification",
      icon: <RefreshCw size={18} color="#d97706" />,
      category: "Operations",
      action: () => {
        router.push("/dashboard/vendor/b2c");
        onClose();
      }
    },
    {
      id: "act-account-center",
      title: "Account Center & Identity Settings",
      subtitle: "Manage profile, 2FA security, saved locations & payout bank details",
      icon: <Store size={18} color="#16a34a" />,
      category: "Account & Security",
      action: () => {
        router.push("/dashboard/user");
        onClose();
      }
    },
    {
      id: "act-security-2fa",
      title: "Security & Login Controls",
      subtitle: "Two-Factor Auth, active device sessions & password management",
      icon: <ShieldCheck size={18} color="#0284c7" />,
      category: "Account & Security",
      action: () => {
        router.push("/dashboard/user");
        onClose();
      }
    }
  ];

  const filteredItems = items.filter(
    item =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(18, 35, 28, 0.6)",
        backdropFilter: "blur(6px)",
        display: "grid",
        placeItems: "center",
        zIndex: 9999,
        padding: 20,
        animation: "paletteFadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)"
      }}
      onClick={onClose}
    >
      <div
        className="neo-card"
        style={{
          width: "min(620px, calc(100vw - 24px))",
          background: "#faf8f5",
          border: "2px solid #152922",
          boxShadow: "8px 8px 0 #152922",
          borderRadius: 20,
          overflow: "hidden",
          padding: 0
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Search Header Input */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "16px 20px",
            borderBottom: "2px solid #152922",
            background: "#ffffff"
          }}
        >
          <Search size={20} color="#152922" />
          <input
            type="text"
            placeholder="Type a command or search workspace features... (Esc to close)"
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
            style={{
              width: "100%",
              border: "none",
              outline: "none",
              fontSize: 15,
              fontWeight: 700,
              color: "#152922",
              background: "transparent"
            }}
          />
          <button
            type="button"
            onClick={onClose}
            style={{ border: "none", background: "transparent", cursor: "pointer", padding: 4 }}
          >
            <X size={18} color="#61776c" />
          </button>
        </div>

        {/* Results List */}
        <div style={{ maxHeight: 380, overflowY: "auto", padding: "12px 14px" }}>
          {filteredItems.length === 0 ? (
            <div style={{ padding: "30px 20px", textAlign: "center", color: "#61776c", fontWeight: 700 }}>
              No commands matching &quot;{query}&quot;
            </div>
          ) : (
            filteredItems.map(item => (
              <div
                key={item.id}
                onClick={item.action}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 14px",
                  margin: "4px 0",
                  borderRadius: 12,
                  background: "#ffffff",
                  border: "1.5px solid #152922",
                  boxShadow: "2px 2px 0 #152922",
                  cursor: "pointer",
                  transition: "transform 0.15s ease, background 0.15s ease"
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "#f0fdf4")}
                onMouseLeave={e => (e.currentTarget.style.background = "#ffffff")}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      padding: 10,
                      borderRadius: 10,
                      background: "#faf8f5",
                      border: "1px solid #152922",
                      display: "grid",
                      placeItems: "center"
                    }}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#152922" }}>{item.title}</div>
                    <div style={{ fontSize: 12, color: "#61776c" }}>{item.subtitle}</div>
                  </div>
                </div>

                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    padding: "4px 8px",
                    background: "#f0f4f1",
                    border: "1px solid #152922",
                    borderRadius: 6,
                    color: "#152922"
                  }}
                >
                  {item.category}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div
          style={{
            padding: "10px 20px",
            background: "#f0f4f1",
            borderTop: "1.5px solid #152922",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 11,
            fontWeight: 700,
            color: "#61776c"
          }}
        >
          <span>Use &uarr; &darr; keys to navigate</span>
          <span>
            Press <kbd style={{ padding: "2px 6px", background: "#fff", border: "1px solid #152922", borderRadius: 4 }}>Ctrl</kbd> + <kbd style={{ padding: "2px 6px", background: "#fff", border: "1px solid #152922", borderRadius: 4 }}>K</kbd> anytime
          </span>
        </div>
      </div>
    </div>
  );
}

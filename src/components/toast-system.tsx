"use client";

import { CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { useEffect } from "react";

export interface ToastMessage {
  id: string;
  type: "success" | "info" | "warning";
  text: string;
}

interface ToastSystemProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastSystem({ toasts, onDismiss }: ToastSystemProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 10000,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        maxWidth: 420,
        width: "calc(100% - 48px)"
      }}
    >
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss }: { toast: ToastMessage; onDismiss: (id: string) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(toast.id);
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const bg = toast.type === "success" ? "#dcfce7" : toast.type === "warning" ? "#fef3c7" : "#e0f2fe";
  const borderColor = toast.type === "success" ? "#16a34a" : toast.type === "warning" ? "#d97706" : "#0284c7";
  const icon =
    toast.type === "success" ? (
      <CheckCircle2 size={18} color="#15803d" />
    ) : toast.type === "warning" ? (
      <AlertTriangle size={18} color="#b45309" />
    ) : (
      <Info size={18} color="#0369a1" />
    );

  return (
    <div
      className="neo-card"
      style={{
        padding: "12px 16px",
        background: bg,
        border: `2px solid #152922`,
        boxShadow: "4px 4px 0 #152922",
        borderRadius: 14,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        animation: "toastSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        position: "relative",
        overflow: "hidden"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
        {icon}
        <span style={{ fontSize: 13, fontWeight: 800, color: "#152922", lineHeight: 1.4 }}>
          {toast.text}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        style={{
          border: "none",
          background: "transparent",
          cursor: "pointer",
          padding: 4,
          display: "grid",
          placeItems: "center"
        }}
      >
        <X size={15} color="#152922" />
      </button>

      {/* Timer Bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          height: 3,
          background: borderColor,
          width: "100%",
          animation: "toastProgress 4.5s linear forwards"
        }}
      />
    </div>
  );
}

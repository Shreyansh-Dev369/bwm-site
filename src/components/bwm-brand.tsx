"use client";

import React from "react";

export function Brand({
  theme = "light",
  compact = false,
}: {
  theme?: "light" | "dark";
  compact?: boolean;
}) {
  const isDark = theme === "dark";
  return (
    <span className="brand" style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <span
        className="brand-mark shrink-0"
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          background: isDark ? "#faf8f5" : "#12241d",
          color: isDark ? "#12241d" : "#faf8f5",
          display: "grid",
          placeItems: "center",
          fontWeight: 800,
          fontSize: 11,
          letterSpacing: "-0.03em",
          border: isDark ? "1px solid rgba(255,255,255,0.2)" : "1px solid #12241d",
        }}
      >
        BWM
      </span>
      <span className="flex flex-col">
        <strong
          style={{
            fontSize: "clamp(13px, 3.5vw, 15px)",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            color: isDark ? "#ffffff" : "#13241e",
            whiteSpace: "nowrap",
          }}
        >
          BWM <span style={{ color: isDark ? "#d4e0d9" : "#2e6b52", fontWeight: 700 }}>· R-Cube</span>
        </strong>
        <small
          className={compact ? "hidden" : "hidden sm:block"}
          style={{
            fontSize: 9,
            color: isDark ? "#a3b8af" : "#62756d",
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          R3 · Reduce · Reuse · Recycle
        </small>
      </span>
    </span>
  );
}

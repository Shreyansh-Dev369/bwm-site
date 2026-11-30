import { ImageResponse } from "next/og";
import { getConfiguredSiteHostLabel } from "@/lib/public-site-config";

export const alt = "R CUBE — Unified material collection and recovery ecosystem";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  const configuredHost = getConfiguredSiteHostLabel();

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#F8F6F0",
          backgroundImage:
            "radial-gradient(circle at 10% 20%, rgba(200, 243, 91, 0.28) 0%, transparent 40%), radial-gradient(circle at 90% 85%, rgba(38, 81, 61, 0.12) 0%, transparent 45%)",
          padding: "64px 72px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          color: "#0F1613",
        }}
      >
        {/* Top Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <svg width="48" height="48" viewBox="0 0 40 40" fill="none">
              <polygon
                points="20,4 34,12 20,20 6,12"
                fill="#C8F35B"
                stroke="#0F1613"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <polygon
                points="6,12 20,20 20,36 6,28"
                fill="#D7E6DC"
                stroke="#0F1613"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <polygon
                points="34,12 20,20 20,36 34,28"
                fill="#0F1613"
                stroke="#0F1613"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M13 16L20 12L27 16"
                stroke="#0F1613"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "26px",
                  fontWeight: 900,
                  letterSpacing: "-0.03em",
                  lineHeight: 1,
                }}
              >
                R CUBE
              </span>
              <span
                style={{
                  fontSize: "12px",
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#3C4B43",
                  marginTop: "4px",
                  fontWeight: 700,
                }}
              >
                Reuse · Reduce · Recycle
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "8px 18px",
              borderRadius: "999px",
              backgroundColor: "#FFFFFF",
              border: "1px solid rgba(15, 22, 19, 0.18)",
              fontSize: "13px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#26513D",
            }}
          >
            B2C · B2B · On-Demand Vision
          </div>
        </div>

        {/* Central Display */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "980px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#0F1613",
            }}
          >
            Everything has another life.
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.35,
              color: "#2E3A33",
              fontWeight: 500,
            }}
          >
            From a single recyclable item at home to bulk material requirements across businesses, connecting material owners with suitable collection partners and recovery channels through one unified ecosystem.
          </div>
        </div>

        {/* Bottom Banner */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            borderTop: "1px solid rgba(15, 22, 19, 0.14)",
            paddingTop: "24px",
          }}
        >
          <div style={{ display: "flex", gap: "28px" }}>
            <span style={{ fontSize: "14px", fontWeight: 700, color: "#0F1613" }}>
              • Electronics &amp; IT
            </span>
            <span style={{ fontSize: "14px", fontWeight: 700, color: "#0F1613" }}>
              • Metals &amp; Conductors
            </span>
            <span style={{ fontSize: "14px", fontWeight: 700, color: "#0F1613" }}>
              • Paper &amp; Cardboard
            </span>
            <span style={{ fontSize: "14px", fontWeight: 700, color: "#0F1613" }}>
              • Eligible Batteries
            </span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "13px",
              fontFamily: "monospace",
              color: "#3C4B43",
            }}
          >
            {configuredHost || "R CUBE"}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

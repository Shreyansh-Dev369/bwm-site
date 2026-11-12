"use client";

import React from "react";
import { usePathname } from "next/navigation";

export type BackgroundIntensity = "marketing" | "customer" | "vendor" | "minimal";

interface AmbientMaterialBackgroundProps {
  intensity?: BackgroundIntensity;
}

const PAPER_GRAIN_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 0.08 0 0 0 0 0.16 0 0 0 0 0.13 0 0 0 0.055 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/**
 * Multi-layered, performance-first organic backdrop:
 * 1. Botanical sage, sky-mist & warm amber radial aurora washes.
 * 2. Cached inline SVG fractal micro-grain tile (unbleached editorial paper feel, zero DOM filter lag).
 * 3. Delicate circularity topographic contour arcs (only on marketing / customer views).
 */
export function AmbientMaterialBackground({ intensity }: AmbientMaterialBackgroundProps) {
  const pathname = usePathname() || "/";

  let currentIntensity: BackgroundIntensity = intensity || "marketing";
  if (!intensity) {
    if (pathname.includes("/dashboard/vendor") || pathname.includes("/admin")) {
      currentIntensity = "vendor";
    } else if (pathname.includes("/dashboard") || pathname.includes("/portal")) {
      currentIntensity = "customer";
    } else {
      currentIntensity = "marketing";
    }
  }

  const isMarketing = currentIntensity === "marketing";
  const isCustomer = currentIntensity === "customer";

  const auroraOpacity: Record<BackgroundIntensity, number> = {
    marketing: 0.92,
    customer: 0.55,
    vendor: 0.3,
    minimal: 0.2,
  };

  const grainOpacity: Record<BackgroundIntensity, number> = {
    marketing: 0.62,
    customer: 0.38,
    vendor: 0.22,
    minimal: 0.18,
  };

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
        overflow: "hidden",
      }}
    >
      {/* Layer 1: Organic Mesh Aurora */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: auroraOpacity[currentIntensity],
          backgroundImage: `
            radial-gradient(ellipse 56% 48% at 8% 10%, rgba(134, 239, 172, 0.28) 0%, rgba(187, 247, 208, 0.09) 48%, transparent 74%),
            radial-gradient(ellipse 50% 44% at 92% 14%, rgba(125, 211, 252, 0.22) 0%, rgba(186, 230, 253, 0.08) 45%, transparent 72%),
            radial-gradient(ellipse 54% 46% at 78% 76%, rgba(253, 230, 138, 0.22) 0%, rgba(254, 243, 199, 0.08) 46%, transparent 72%),
            radial-gradient(ellipse 46% 40% at 18% 82%, rgba(167, 243, 208, 0.16) 0%, transparent 68%)
          `,
        }}
      />

      {/* Layer 2: Cached Unbleached Editorial Paper Micro-Grain */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: grainOpacity[currentIntensity],
          backgroundImage: PAPER_GRAIN_DATA_URI,
          backgroundRepeat: "repeat",
          backgroundSize: "160px 160px",
        }}
      />

      {/* Layer 3: Delicate Topographic Circularity Contours */}
      {(isMarketing || isCustomer) && (
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            opacity: isMarketing ? 0.55 : 0.24,
          }}
        >
          {/* Upper orbital contour arc */}
          <path
            d="M-80 260 C 260 110, 560 40, 920 150 C 1180 230, 1360 180, 1520 70"
            stroke="#15803d"
            strokeOpacity="0.11"
            strokeWidth="1.25"
            strokeDasharray="5 9"
          />
          <path
            d="M-120 340 C 220 210, 540 160, 880 255 C 1160 335, 1360 285, 1540 190"
            stroke="#152922"
            strokeOpacity="0.065"
            strokeWidth="1"
          />

          {/* Subtle R-Cube circular ring halo on top-right */}
          <circle
            cx="1190"
            cy="210"
            r="260"
            stroke="#15803d"
            strokeOpacity="0.085"
            strokeWidth="1"
          />
          <circle
            cx="1190"
            cy="210"
            r="345"
            stroke="#0369a1"
            strokeOpacity="0.065"
            strokeWidth="1"
            strokeDasharray="3 10"
          />

          {/* Lower gentle horizon ripple */}
          <path
            d="M-60 720 C 310 610, 690 790, 1080 680 C 1270 626, 1390 660, 1500 710"
            stroke="#b45309"
            strokeOpacity="0.08"
            strokeWidth="1.1"
          />
          <circle
            cx="210"
            cy="740"
            r="190"
            stroke="#15803d"
            strokeOpacity="0.075"
            strokeWidth="1"
            strokeDasharray="4 8"
          />
        </svg>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Network,
  Truck,
  Building2,
  CheckCircle,
  MapPin,
  Shield,
  Zap,
  ArrowRight,
  Filter,
  CheckCheck
} from "lucide-react";

interface VendorNode {
  id: string;
  name: string;
  location: string;
  type: "B2B Recycler" | "Smelter" | "Disposal Hub" | "Fleet Logistics";
  cpcbCertified: boolean;
  capacity: string;
  latency: string;
  matchScore: number;
  isSelected?: boolean;
}

const VENDOR_NODES: VendorNode[] = [
  {
    id: "v1",
    name: "Apex Metal Refinement Hub",
    location: "Taloja MIDC, Navi Mumbai",
    type: "Smelter",
    cpcbCertified: true,
    capacity: "450 Tons / Mo",
    latency: "18 mins",
    matchScore: 99.2,
    isSelected: true
  },
  {
    id: "v2",
    name: "GreenTech IT Recycling Facility",
    location: "Bhiwandi Logistics Hub, Thane",
    type: "B2B Recycler",
    cpcbCertified: true,
    capacity: "220 Tons / Mo",
    latency: "32 mins",
    matchScore: 94.6
  },
  {
    id: "v3",
    name: "EcoDisposal CPCB Hazardous Hub",
    location: "Tarapur MIDC, Palghar",
    type: "Disposal Hub",
    cpcbCertified: true,
    capacity: "180 Tons / Mo",
    latency: "45 mins",
    matchScore: 91.0
  },
  {
    id: "v4",
    name: "BWM Express Doorstep Fleet-04",
    location: "Andheri West, Mumbai",
    type: "Fleet Logistics",
    cpcbCertified: true,
    capacity: "15 Tons / Day",
    latency: "12 mins",
    matchScore: 98.8
  }
];

export function MatchingNetworkVisualizer() {
  const [activeVendorId, setActiveVendorId] = useState<string>("v1");

  const selectedVendor = VENDOR_NODES.find((v) => v.id === activeVendorId) || VENDOR_NODES[0];

  return (
    <section
      id="matching-network"
      style={{
        padding: "clamp(48px, 7vw, 88px) 0",
        background: "#faf8f5",
        position: "relative",
        zIndex: 5
      }}
    >
      <div className="container">
        {/* Section Header */}
        <div style={{ textAlign: "center", maxWidth: 760, margin: "0 auto 40px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 16px",
              borderRadius: 20,
              background: "#152922",
              color: "#38bdf8",
              fontSize: 11,
              fontWeight: 900,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: 12,
              boxShadow: "0 4px 12px rgba(21, 41, 34, 0.12)"
            }}
          >
            <Network size={14} color="#38bdf8" /> BWM MARKETPLACE MATCHING INFRASTRUCTURE
          </div>

          <h2
            style={{
              fontSize: "clamp(28px, 4vw, 44px)",
              fontWeight: 900,
              color: "#12231c",
              letterSpacing: "-0.03em",
              lineHeight: 1.12,
              margin: "0 0 14px"
            }}
          >
            Intelligent Vendor &amp; Smelter Routing
          </h2>

          <p style={{ color: "#4f675e", fontSize: 16, fontWeight: 600, lineHeight: 1.6, margin: 0 }}>
            Materials do not wander randomly. BWM&apos;s matching engine routes verified scrap lots directly to authorized processors, smelters, and fleet operators based on location, capacity, and CPCB license validity.
          </p>
        </div>

        {/* Network Infrastructure Dashboard Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 24,
            alignItems: "stretch"
          }}
        >
          {/* Left Panel: Animated Node Diagram */}
          <div
            className="neo-card"
            style={{
              background: "#081410",
              color: "#ffffff",
              border: "2.5px solid #152922",
              boxShadow: "8px 8px 0 #152922",
              borderRadius: 24,
              padding: 24,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: 380,
              position: "relative",
              overflow: "hidden"
            }}
          >
            {/* Top Node Indicator */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", zIndex: 10 }}>
              <span style={{ fontSize: 11, fontWeight: 900, color: "#4ade80", letterSpacing: "0.06em" }}>
                ORIGIN MATERIAL LOT: #BWM-8842-CU
              </span>
              <span className="bwm-live-pulse" />
            </div>

            {/* Simulated Interactive Network Flow Diagram */}
            <div
              style={{
                margin: "24px 0",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                gap: 16
              }}
            >
              {/* Origin Node */}
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: 12,
                  background: "rgba(21, 128, 61, 0.25)",
                  border: "1.5px solid #4ade80",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Zap size={18} color="#4ade80" />
                  <div>
                    <strong style={{ fontSize: 13, fontWeight: 900, color: "#ffffff" }}>Identified Scrap Lot</strong>
                    <small style={{ display: "block", color: "#a7c7ba", fontSize: 10, fontWeight: 700 }}>Heavy Copper Wire (1,250 kg)</small>
                  </div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 900, color: "#4ade80" }}>Ready for Routing →</span>
              </div>

              {/* Connecting Pulse Vector Line */}
              <div style={{ height: 20, display: "flex", justifyContent: "center", alignItems: "center" }}>
                <motion.div
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  style={{ width: 2, height: "100%", background: "#38bdf8" }}
                />
              </div>

              {/* Destination Vendor Nodes */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {VENDOR_NODES.map((vendor) => {
                  const isSelected = vendor.id === activeVendorId;
                  return (
                    <button
                      key={vendor.id}
                      type="button"
                      onClick={() => setActiveVendorId(vendor.id)}
                      style={{
                        padding: "10px 12px",
                        borderRadius: 12,
                        background: isSelected ? "rgba(56, 189, 248, 0.2)" : "rgba(255, 255, 255, 0.04)",
                        border: isSelected ? "1.5px solid #38bdf8" : "1px solid rgba(255, 255, 255, 0.12)",
                        textAlign: "left",
                        cursor: "pointer",
                        transition: "all 0.2s ease"
                      }}
                    >
                      <span style={{ fontSize: 10, fontWeight: 900, color: isSelected ? "#38bdf8" : "#8aa095", display: "block" }}>
                        {vendor.type}
                      </span>
                      <strong style={{ fontSize: 12, fontWeight: 800, color: "#ffffff", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {vendor.name.split(" ")[0]} {vendor.name.split(" ")[1]}
                      </strong>
                      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 10, color: "#a7c7ba", fontWeight: 700 }}>
                        <span>Match: {vendor.matchScore}%</span>
                        <span>{vendor.latency}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer status */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, color: "#8aa095", fontWeight: 700 }}>
              <span>Engine: Real-time Geo-Haversine + CPCB License Matrix</span>
              <span style={{ color: "#38bdf8", fontWeight: 900 }}>4 Active Hubs Matched</span>
            </div>
          </div>

          {/* Right Panel: Selected Vendor Detail Card */}
          <div
            className="neo-card"
            style={{
              background: "#ffffff",
              border: "2.5px solid #152922",
              boxShadow: "8px 8px 0 #152922",
              borderRadius: 24,
              padding: 24,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between"
            }}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <div>
                  <span className="platform-badge doorstep" style={{ fontSize: 10, padding: "3px 8px" }}>
                    SELECTED OPTIMAL PROCESSOR
                  </span>
                  <h3 style={{ fontSize: 22, fontWeight: 900, color: "#12231c", margin: "4px 0 0", letterSpacing: "-0.02em" }}>
                    {selectedVendor.name}
                  </h3>
                </div>

                <div style={{ textAlign: "right" }}>
                  <span style={{ fontSize: 10, fontWeight: 900, color: "#61776c", display: "block" }}>MATCH SCORE</span>
                  <strong style={{ fontSize: 22, fontWeight: 900, color: "#0369a1" }}>
                    {selectedVendor.matchScore}%
                  </strong>
                </div>
              </div>

              {/* Attributes Grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "10px 12px", borderRadius: 10 }}>
                  <span style={{ fontSize: 10, fontWeight: 900, color: "#166534", display: "block" }}>LOCATION &amp; RADIUS</span>
                  <strong style={{ fontSize: 12, fontWeight: 800, color: "#12231c", display: "flex", alignItems: "center", gap: 4 }}>
                    <MapPin size={12} color="#166534" /> {selectedVendor.location}
                  </strong>
                </div>

                <div style={{ background: "#eff6ff", border: "1px solid #bae6fd", padding: "10px 12px", borderRadius: 10 }}>
                  <span style={{ fontSize: 10, fontWeight: 900, color: "#0369a1", display: "block" }}>MONTHLY PROCESSING CAPACITY</span>
                  <strong style={{ fontSize: 12, fontWeight: 800, color: "#12231c", display: "flex", alignItems: "center", gap: 4 }}>
                    <Building2 size={12} color="#0369a1" /> {selectedVendor.capacity}
                  </strong>
                </div>
              </div>

              {/* Compliance Badges */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 800, color: "#14261f" }}>
                  <CheckCheck size={16} color="#15803d" /> CPCB Authorization Verified: Valid thru 2028
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 800, color: "#14261f" }}>
                  <CheckCheck size={16} color="#15803d" /> Automated Form-6 Electronic Manifest Dispatch
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 800, color: "#14261f" }}>
                  <CheckCheck size={16} color="#15803d" /> Guaranteed Zero-Landfill Smelting &amp; Recovery
                </div>
              </div>
            </div>

            {/* Action CTA inside Card */}
            <div
              style={{
                background: "#faf8f5",
                border: "1.5px solid #152922",
                borderRadius: 14,
                padding: "12px 14px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div>
                <span style={{ fontSize: 10, fontWeight: 900, color: "#61776c", display: "block" }}>DISPATCH LATENCY</span>
                <strong style={{ fontSize: 14, fontWeight: 900, color: "#12231c" }}>
                  {selectedVendor.latency} estimated fleet response
                </strong>
              </div>

              <button
                type="button"
                className="neo-btn neo-btn-primary"
                style={{ padding: "8px 14px", fontSize: 12, fontWeight: 900 }}
              >
                View Network Node <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

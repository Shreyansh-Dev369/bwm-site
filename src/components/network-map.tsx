"use client";

import React, { useState } from "react";
import { MapPin, Navigation, Warehouse, Zap, ShieldCheck, Activity } from "lucide-react";

export interface MapMarker {
  id: string;
  name: string;
  x: number; // percentage width 0-100
  y: number; // percentage height 0-100
  type: "lead" | "facility" | "corridor" | "hub";
  status: "active" | "busy" | "idle" | "high_density";
  leadsCount?: number;
  capacity?: string;
  address?: string;
  details?: string;
}

const DEFAULT_B2C_MARKERS: MapMarker[] = [
  {
    id: "mumbai_central",
    name: "Mumbai Central & South",
    x: 28,
    y: 65,
    type: "lead",
    status: "high_density",
    leadsCount: 18,
    address: "Lower Parel & Worli Industrial Belt",
    details: "High e-waste lead density. Pickup ETA < 45m."
  },
  {
    id: "bandra_andheri",
    name: "Bandra - Andheri Suburban Zone",
    x: 32,
    y: 42,
    type: "lead",
    status: "active",
    leadsCount: 24,
    address: "BKC Tech Hub & MIDC Andheri",
    details: "Active enterprise pickup requests."
  },
  {
    id: "navi_mumbai",
    name: "Navi Mumbai Hub",
    x: 58,
    y: 54,
    type: "hub",
    status: "active",
    leadsCount: 12,
    address: "Rabale & Mahape Industrial Park",
    details: "Primary sorting hub & field queue nexus."
  },
  {
    id: "thane_zone",
    name: "Thane Industrial Belt",
    x: 48,
    y: 28,
    type: "lead",
    status: "active",
    leadsCount: 15,
    address: "Wagle Industrial Estate, Thane",
    details: "Heavy commercial scrap volume."
  },
  {
    id: "pune_cluster",
    name: "Pune Automotive Cluster",
    x: 82,
    y: 82,
    type: "hub",
    status: "busy",
    leadsCount: 31,
    address: "Pimpri-Chinchwad & Hinjawadi Phase 1-3",
    details: "High volume metal scrap & server e-waste."
  }
];

const DEFAULT_B2B_MARKERS: MapMarker[] = [
  {
    id: "b2b_mumbai_hub",
    name: "Central Mumbai B2B Processing Yard",
    x: 30,
    y: 62,
    type: "facility",
    status: "active",
    capacity: "450 MT / Month",
    address: "BPT Industrial Corridor, Wadala",
    details: "Class 1 Recycler certified. Fully automated bale press."
  },
  {
    id: "b2b_navi_mumbai",
    name: "Navi Mumbai Enterprise Material Depot",
    x: 58,
    y: 50,
    type: "facility",
    status: "active",
    capacity: "1,200 MT / Month",
    address: "TTC Industrial Area, Mahape",
    details: "Heavy scrap storage & shredding line."
  },
  {
    id: "b2b_jamnagar",
    name: "Jamnagar Brass & Alloy Smelting Unit",
    x: 18,
    y: 22,
    type: "hub",
    status: "active",
    capacity: "2,500 MT / Month",
    address: "GIDC Phase 3, Jamnagar, Gujarat",
    details: "Direct furnace feed destination for non-ferrous alloys."
  },
  {
    id: "b2b_pune_facility",
    name: "Pune Scrap Aggregation & Demanufacturing Plant",
    x: 80,
    y: 78,
    type: "facility",
    status: "busy",
    capacity: "800 MT / Month",
    address: "Chakan Industrial Zone Phase 2, Pune",
    details: "Automotive press & PCB extraction unit."
  }
];

interface NetworkMapProps {
  variant?: "b2c" | "b2b";
  markers?: MapMarker[];
  selectedMarkerId?: string | null;
  onSelectMarker?: (marker: MapMarker) => void;
  height?: string;
}

export function NetworkMap({
  variant = "b2c",
  markers,
  selectedMarkerId,
  onSelectMarker,
  height = "380px"
}: NetworkMapProps) {
  const activeMarkers = markers || (variant === "b2b" ? DEFAULT_B2B_MARKERS : DEFAULT_B2C_MARKERS);
  const [hoveredMarker, setHoveredMarker] = useState<MapMarker | null>(null);

  const selectedMarker = activeMarkers.find(m => m.id === selectedMarkerId) || null;

  return (
    <div
      className="relative w-full rounded-2xl overflow-hidden shadow-xl border border-slate-700/80 select-none"
      style={{
        height,
        background: "radial-gradient(circle at 50% 50%, #0f172a 0%, #020617 100%)"
      }}
    >
      {/* Grid Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)",
          backgroundSize: "28px 28px"
        }}
      />

      {/* Title & Live Pulse Badge */}
      <div className="absolute top-4 left-4 z-10 flex items-center space-x-3 bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-slate-700/80 shadow-md">
        <div className="flex items-center space-x-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
            {variant === "b2b" ? "B2B Logistics & Yard Radar" : "Field Lead & Radius Network"}
          </span>
        </div>
        <span className="text-slate-600">|</span>
        <span className="text-[11px] text-emerald-400 font-mono">
          {activeMarkers.length} Active Nodes
        </span>
      </div>

      {/* SVG Connecting Vectors */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        <defs>
          <linearGradient id="vectorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.6" />
            <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* Draw vector lines between consecutive hub markers */}
        {activeMarkers.map((marker, i) => {
          if (i === 0) return null;
          const prev = activeMarkers[i - 1];
          return (
            <line
              key={`line_${prev.id}_${marker.id}`}
              x1={`${prev.x}%`}
              y1={`${prev.y}%`}
              x2={`${marker.x}%`}
              y2={`${marker.y}%`}
              stroke="url(#vectorGrad)"
              strokeWidth="1.5"
              strokeDasharray="4 3"
              className="animate-pulse"
            />
          );
        })}
      </svg>

      {/* Interactive Markers */}
      {activeMarkers.map((marker) => {
        const isSelected = selectedMarkerId === marker.id;
        const isHovered = hoveredMarker?.id === marker.id;

        let badgeBg = "bg-emerald-500";
        if (marker.status === "high_density") badgeBg = "bg-amber-500";
        if (marker.status === "busy") badgeBg = "bg-indigo-500";

        return (
          <div
            key={marker.id}
            onClick={() => onSelectMarker?.(marker)}
            onMouseEnter={() => setHoveredMarker(marker)}
            onMouseLeave={() => setHoveredMarker(null)}
            style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 transition-all duration-200 group ${
              isSelected ? "scale-125 z-30" : "hover:scale-110"
            }`}
          >
            {/* Outer Pulsing Aura for Selected/Hovered */}
            {(isSelected || isHovered) && (
              <span
                className={`absolute inset-0 rounded-full animate-ping opacity-40 ${badgeBg}`}
                style={{ margin: "-6px" }}
              />
            )}

            {/* Marker Pin Icon */}
            <div
              className={`p-2 rounded-full border shadow-lg flex items-center justify-center transition-colors ${
                isSelected
                  ? "bg-emerald-500 border-white text-slate-950 shadow-emerald-500/50"
                  : isHovered
                  ? "bg-slate-800 border-emerald-400 text-emerald-400"
                  : "bg-slate-900/90 border-slate-700 text-slate-300"
              }`}
            >
              {marker.type === "facility" || marker.type === "hub" ? (
                <Warehouse className="w-4 h-4" />
              ) : (
                <MapPin className="w-4 h-4" />
              )}
            </div>

            {/* Label Pin Badge */}
            <div
              className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2 py-0.5 rounded text-[10px] font-medium whitespace-nowrap shadow-md pointer-events-none transition-opacity ${
                isSelected
                  ? "bg-emerald-500 text-slate-950 font-bold opacity-100"
                  : "bg-slate-900/90 text-slate-300 border border-slate-700/80 opacity-80 group-hover:opacity-100"
              }`}
            >
              {marker.name}
            </div>
          </div>
        );
      })}

      {/* Floating Hover / Selection Card Detail */}
      {(hoveredMarker || selectedMarker) && (
        <div className="absolute bottom-4 right-4 left-4 sm:left-auto z-30 max-w-sm bg-slate-900/95 backdrop-blur-md p-4 rounded-xl border border-slate-700 shadow-2xl text-slate-100 animate-in fade-in slide-in-from-bottom-2 duration-150">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[10px] font-mono tracking-wider uppercase text-emerald-400 font-semibold block mb-0.5">
                {(hoveredMarker || selectedMarker)?.type === "facility"
                  ? "B2B Processing Hub"
                  : "Field Dispatch Zone"}
              </span>
              <h4 className="text-sm font-bold text-slate-100">
                {(hoveredMarker || selectedMarker)?.name}
              </h4>
            </div>
            <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {(hoveredMarker || selectedMarker)?.status.replace("_", " ")}
            </span>
          </div>

          <p className="text-xs text-slate-300 mt-1.5 flex items-center gap-1.5">
            <Navigation className="w-3 h-3 text-slate-400 shrink-0" />
            {(hoveredMarker || selectedMarker)?.address}
          </p>

          <p className="text-xs text-slate-400 mt-1 italic">
            {(hoveredMarker || selectedMarker)?.details}
          </p>

          <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
            {(hoveredMarker || selectedMarker)?.leadsCount !== undefined && (
              <span className="text-slate-300 font-medium">
                Active Queue:{" "}
                <strong className="text-emerald-400 font-bold">
                  {(hoveredMarker || selectedMarker)?.leadsCount} Leads
                </strong>
              </span>
            )}
            {(hoveredMarker || selectedMarker)?.capacity !== undefined && (
              <span className="text-slate-300 font-medium">
                Processing Capacity:{" "}
                <strong className="text-cyan-400 font-bold">
                  {(hoveredMarker || selectedMarker)?.capacity}
                </strong>
              </span>
            )}
            <span className="text-[10px] text-slate-400">Click to filter list</span>
          </div>
        </div>
      )}

      {/* Legend Footer */}
      <div className="absolute bottom-3 left-4 hidden sm:flex items-center space-x-4 bg-slate-900/80 backdrop-blur-sm px-3 py-1 rounded-lg border border-slate-800 text-[11px] text-slate-400">
        <div className="flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          <span>Active Hub</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
          <span>High Volume</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
          <span>In Transit / Processing</span>
        </div>
      </div>
    </div>
  );
}

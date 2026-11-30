"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowDownRight, ArrowRight, Layers, PackageCheck } from "lucide-react";
import { ArchitecturalSealBadge } from "./RCubeIllustrations";

interface HeroSpecimen {
  id: string;
  code: string;
  name: string;
  composition: string;
  scaleTag: string;
  routeNote: string;
  pinPosition: string;
}

const HERO_SPECIMENS: HeroSpecimen[] = [
  {
    id: "chassis",
    code: "01",
    name: "Aluminium Frame",
    composition: "Machined 6061 Alloy",
    scaleTag: "ENTERPRISE",
    routeNote: "Clean structural housings sorted straight to secondary alloy recovery.",
    pinPosition: "top-[46%] left-[22%]",
  },
  {
    id: "copper",
    code: "02",
    name: "Copper Heat Pipe",
    composition: "Bare Cu Conductor",
    scaleTag: "SMALL LOT",
    routeNote: "High-conductivity thermal tubing handled without open cable burning.",
    pinPosition: "top-[61%] left-[37%]",
  },
  {
    id: "pcb",
    code: "03",
    name: "Logic Board",
    composition: "AU · CU · FR-4",
    scaleTag: "SINGLE ITEM",
    routeNote: "Viable modules evaluated for reuse; spent PCBs directed to specialised recovery.",
    pinPosition: "top-[57%] left-[60%]",
  },
  {
    id: "carton",
    code: "04",
    name: "Kraft Fibre",
    composition: "20 PAP Dry Fibre",
    scaleTag: "HOME / SHOP",
    routeNote: "Dry unsoiled corrugated fibre consolidated for paper repulping channels.",
    pinPosition: "top-[53%] left-[80%]",
  },
];

const SCALE_PROFILES = [
  {
    id: "home",
    label: "Home · 1 Item",
    mode: "assembled" as const,
    focusSpecimen: "pcb",
    summary: "Single laptop, cables, or home bundles — no truckload minimum.",
  },
  {
    id: "shop",
    label: "Shop & Studio",
    mode: "layers" as const,
    focusSpecimen: "carton",
    summary: "Dry packaging cartons, fixtures, and light commercial off-cuts.",
  },
  {
    id: "bulk",
    label: "Bulk Enterprise",
    mode: "layers" as const,
    focusSpecimen: "chassis",
    summary: "Multi-workstation refreshes, alloy lots, and coordinated site pickups.",
  },
];

export function HeroMaterialsInMotion() {
  const [collageMode, setCollageMode] = useState<"assembled" | "layers">("assembled");
  const [activeProfileId, setActiveProfileId] = useState<string>("home");
  const [selectedSpecimen, setSelectedSpecimen] = useState<string>("pcb");

  const isLayers = collageMode === "layers";
  const currentSpecimen =
    HERO_SPECIMENS.find((s) => s.id === selectedSpecimen) || HERO_SPECIMENS[2];
  const currentProfile =
    SCALE_PROFILES.find((p) => p.id === activeProfileId) || SCALE_PROFILES[0];

  const handleProfileSelect = (profile: (typeof SCALE_PROFILES)[number]) => {
    setActiveProfileId(profile.id);
    setCollageMode(profile.mode);
    setSelectedSpecimen(profile.focusSpecimen);
  };

  const toggleSpecimenMode = (specimenId?: string) => {
    if (specimenId) {
      setSelectedSpecimen(specimenId);
      setCollageMode("layers");
      return;
    }
    setCollageMode((prev) => (prev === "assembled" ? "layers" : "assembled"));
  };

  return (
    <section
      id="top"
      className="relative rcube-studio-mat rcube-paper-grain border-b border-[#0D1511]/14 pt-8 pb-14 sm:pt-12 sm:pb-18 lg:py-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-12 items-center">
          {/* LEFT — Editorial Typography & Mineral Surface Hierarchy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#EAE3D5] border border-[#0D1511]/14 text-[#184734]">
              <span className="w-2 h-2 rounded-full bg-[#9B512A] inline-block shrink-0" aria-hidden="true" />
              <span className="rcube-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                R Cube · Material Recovery Ecosystem
              </span>
            </div>

            <h1 className="rcube-serif text-[clamp(2.9rem,5.4vw,4.95rem)] leading-[0.97] tracking-[-0.035em] text-[#0D1511] font-normal">
              Everything has{" "}
              <span className="block mt-1 italic text-[#184734]">another life.</span>
            </h1>

            <p className="text-base sm:text-[17px] text-[#2B3A32] leading-relaxed max-w-md font-normal">
              From one retired device at home to bulk enterprise clearances—one curated route to reuse and clean material recovery.
            </p>

            {/* Warm Stone Scale Switcher with Live Contextual Preview */}
            <div className="space-y-2.5 max-w-lg">
              <div
                className="inline-flex flex-wrap gap-1 rounded-2xl sm:rounded-full bg-[#CFC5B2]/75 border border-[#0D1511]/14 p-1"
                role="group"
                aria-label="Scale prompt examples"
              >
                {SCALE_PROFILES.map((profile) => {
                  const selected = activeProfileId === profile.id;
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => handleProfileSelect(profile)}
                      aria-pressed={selected}
                      className={`px-3 sm:px-4 py-2 rounded-xl sm:rounded-full text-xs font-semibold transition-all min-h-[36px] ${
                        selected
                          ? "bg-[#0D1511] text-[#EAE3D5] shadow-sm"
                          : "text-[#2B3A32] hover:text-[#0D1511] hover:bg-[#EAE3D5]/60"
                      }`}
                    >
                      {profile.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#46574F] pl-1 leading-relaxed">
                {currentProfile.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-0.5">
              <a
                href="#contact"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full rcube-btn-primary text-sm font-semibold min-h-[46px]"
              >
                <span>Start an Enquiry</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="#journey"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full rcube-btn-secondary text-sm font-semibold min-h-[46px]"
              >
                <span>On-Demand Vision</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <div className="pt-5 border-t border-[#0D1511]/14 grid grid-cols-3 gap-4 sm:gap-5 max-w-lg">
              <div>
                <div className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9B512A]">
                  B2C + B2B
                </div>
                <p className="text-xs text-[#2B3A32] mt-1 leading-snug">
                  1 item to bulk lots
                </p>
              </div>
              <div>
                <div className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9B512A]">
                  On-Demand
                </div>
                <p className="text-xs text-[#2B3A32] mt-1 leading-snug">
                  Planned 5-step flow
                </p>
              </div>
              <div>
                <div className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9B512A]">
                  R³ Priority
                </div>
                <p className="text-xs text-[#2B3A32] mt-1 leading-snug">
                  Reuse before recovery
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT — Museum-Grade Basalt Sculpture Plinth with Interactive Specimen Reticles */}
          <div className="lg:col-span-6 relative lg:mt-2">
            <button
              type="button"
              onClick={() => toggleSpecimenMode()}
              aria-label="Toggle studio specimen layers using rotating R Cube seal"
              className="hidden sm:block absolute -top-7 right-4 z-30 rounded-full cursor-pointer hover:scale-105 transition-transform shadow-lg"
            >
              <ArchitecturalSealBadge size={82} tone="light" />
            </button>

            <div className="relative rounded-3xl bg-[#0E1813] text-[#EAE3D5] rcube-dark-plate overflow-hidden">
              {/* Plinth Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#EAE3D5]/12 bg-[#14241C] sm:pr-24">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C8F35B]" aria-hidden="true" />
                  <span className="rcube-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#EAE3D5]">
                    Specimen Archive · 01–04
                  </span>
                </div>

                <div
                  className="inline-flex rounded-full border border-[#EAE3D5]/16 bg-[#0D1511] p-0.5"
                  role="group"
                  aria-label="Collage composition view"
                >
                  <button
                    type="button"
                    onClick={() => setCollageMode("assembled")}
                    aria-pressed={!isLayers}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-colors min-h-[30px] ${
                      !isLayers
                        ? "bg-[#EAE3D5] text-[#0D1511]"
                        : "text-[#BCCAC2] hover:text-[#EAE3D5]"
                    }`}
                  >
                    <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Overview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCollageMode("layers")}
                    aria-pressed={isLayers}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-colors min-h-[30px] ${
                      isLayers
                        ? "bg-[#C8F35B] text-[#0D1511]"
                        : "text-[#BCCAC2] hover:text-[#EAE3D5]"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Inspect Materials</span>
                  </button>
                </div>
              </div>

              {/* Hero Studio Sculpture Canvas */}
              <div className="relative aspect-[16/10] bg-[#0D1511] overflow-hidden">
                <Image
                  src="/images/studio/hero-sculpture.jpg"
                  alt="Aluminium chassis, bare copper heat pipes, printed circuit board, and folded kraft cardboard arranged on a dark basalt stone plinth"
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className={`object-cover transition-transform duration-700 ease-out ${
                    isLayers ? "scale-[1.03] brightness-[0.88]" : "scale-100"
                  }`}
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1511]/85 via-transparent to-[#0D1511]/25"
                  aria-hidden="true"
                />

                {/* Architectural dashed calibration guide in inspect mode */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-3.5 border border-dashed border-[#C49445]/50 rounded-2xl transition-opacity duration-300 ${
                    isLayers ? "opacity-100" : "opacity-0"
                  }`}
                />

                {/* Interactive specimen reticles directly aligned to the 4 physical materials */}
                {HERO_SPECIMENS.map((spec) => {
                  const active = selectedSpecimen === spec.id;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => toggleSpecimenMode(spec.id)}
                      aria-pressed={active && isLayers}
                      aria-label={`Inspect ${spec.name} specimen (${spec.composition})`}
                      className={`absolute ${spec.pinPosition} -translate-x-1/2 -translate-y-1/2 z-20 inline-flex items-center gap-1.5 rounded-full rcube-mono text-[10px] font-semibold border backdrop-blur-md transition-all min-h-[28px] whitespace-nowrap ${
                        isLayers
                          ? active
                            ? "px-2.5 py-1 bg-[#C8F35B] text-[#0D1511] border-[#C8F35B] shadow-lg scale-105"
                            : "px-2.5 py-1 bg-[#0D1511]/88 text-[#EAE3D5] border-[#EAE3D5]/35 hover:border-[#C8F35B]"
                          : active
                          ? "px-2 py-1 bg-[#C8F35B]/95 text-[#0D1511] border-[#C8F35B] shadow-md"
                          : "px-2 py-1 bg-[#0D1511]/75 text-[#EAE3D5] border-[#EAE3D5]/28 hover:border-[#C8F35B]"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          active ? "bg-[#0D1511]" : "bg-[#C8F35B]"
                        }`}
                        aria-hidden="true"
                      />
                      <span>{spec.code}</span>
                      {isLayers && (
                        <span className="hidden sm:inline">· {spec.name.split(" ")[0]}</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Clean Specimen Selector Strip Below Photo */}
              <div className="bg-[#0D1511] border-t border-[#EAE3D5]/12 p-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {HERO_SPECIMENS.map((spec) => {
                  const active = selectedSpecimen === spec.id;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => toggleSpecimenMode(spec.id)}
                      className={`text-left px-3 py-2 rounded-xl border transition-all ${
                        active
                          ? "bg-[#1B3026] border-[#C8F35B] text-[#EAE3D5]"
                          : "bg-[#14241C]/65 border-[#EAE3D5]/12 text-[#BCCAC2] hover:border-[#EAE3D5]/35"
                      }`}
                    >
                      <span className="rcube-mono text-[9.5px] font-semibold block truncate text-[#C8F35B]">
                        {spec.code} · {spec.scaleTag}
                      </span>
                      <span className="text-[11px] font-semibold block truncate text-[#EAE3D5]">
                        {spec.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Integrated Dark Basalt Dossier Strip */}
              <div className="bg-[#14241C] border-t border-[#EAE3D5]/12 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="rcube-mono text-[10px] font-semibold text-[#C49445] uppercase tracking-[0.14em]">
                      {currentSpecimen.code} · {currentSpecimen.name}
                    </span>
                    <span className="rcube-mono text-[10px] text-[#BCCAC2]/70">
                      ({currentSpecimen.composition})
                    </span>
                  </div>
                  <p className="text-xs text-[#D2DFD6] leading-snug">
                    {currentSpecimen.routeNote}
                  </p>
                </div>
                <span className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8F35B] shrink-0">
                  {isLayers ? "LAYER VIEW" : "STUDIO PLATE"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

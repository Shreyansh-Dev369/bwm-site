"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowDownRight, ArrowRight, Layers, PackageCheck } from "lucide-react";
import { ArchitecturalSealBadge } from "./RCubeIllustrations";

const SCALE_PROFILES = [
  {
    id: "home",
    label: "Home · 1 Item",
    mode: "assembled" as const,
    focusSpecimen: "pcb",
  },
  {
    id: "shop",
    label: "Shop & Studio",
    mode: "layers" as const,
    focusSpecimen: "carton",
  },
  {
    id: "bulk",
    label: "Bulk Enterprise",
    mode: "layers" as const,
    focusSpecimen: "metals",
  },
];

export function HeroMaterialsInMotion() {
  const [collageMode, setCollageMode] = useState<"assembled" | "layers">("assembled");
  const [activeProfileId, setActiveProfileId] = useState<string>("home");
  const [selectedSpecimen, setSelectedSpecimen] = useState<string>("pcb");

  const isLayers = collageMode === "layers";

  const handleProfileSelect = (profile: (typeof SCALE_PROFILES)[number]) => {
    setActiveProfileId(profile.id);
    setCollageMode(profile.mode);
    setSelectedSpecimen(profile.focusSpecimen);
  };

  const toggleSpecimenMode = (specimenId?: string) => {
    if (specimenId) setSelectedSpecimen(specimenId);
    setCollageMode((prev) => (prev === "assembled" ? "layers" : "assembled"));
  };

  return (
    <section
      id="top"
      className="relative rcube-studio-mat rcube-paper-grain border-b border-[#0D1511]/10 pt-8 pb-12 sm:pt-12 sm:pb-16 lg:py-14"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          {/* LEFT — Restrained Luxury Editorial Typography */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2.5 text-[#1E4D3B]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B88C3E] inline-block shrink-0" aria-hidden="true" />
              <span className="rcube-mono text-[10.5px] font-semibold tracking-[0.16em] uppercase">
                R Cube · Material Recovery Ecosystem
              </span>
            </div>

            <h1 className="rcube-serif text-[clamp(2.9rem,5.4vw,4.9rem)] leading-[0.98] tracking-[-0.035em] text-[#0D1511] font-normal">
              Everything has{" "}
              <span className="block mt-1 italic text-[#1E4D3B]">another life.</span>
            </h1>

            <p className="text-base sm:text-[17px] text-[#37453E] leading-relaxed max-w-md font-normal">
              From one retired device at home to bulk enterprise clearances—one curated route to reuse and clean recovery.
            </p>

            {/* Architectural Segmented Scale Switcher */}
            <div
              className="inline-flex flex-wrap gap-1 rounded-2xl sm:rounded-full bg-[#EBE6DA]/80 border border-[#0D1511]/10 p-1"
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
                        ? "bg-[#0D1511] text-[#F6F3EC] shadow-sm"
                        : "text-[#37453E] hover:text-[#0D1511]"
                    }`}
                  >
                    {profile.label}
                  </button>
                );
              })}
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

            <div className="pt-5 border-t border-[#0D1511]/10 grid grid-cols-3 gap-5 max-w-lg">
              <div>
                <div className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1E4D3B]">
                  B2C + B2B
                </div>
                <p className="text-xs text-[#56665E] mt-1 leading-snug">
                  1 item to bulk lots
                </p>
              </div>
              <div>
                <div className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1E4D3B]">
                  On-Demand
                </div>
                <p className="text-xs text-[#56665E] mt-1 leading-snug">
                  Planned 5-step flow
                </p>
              </div>
              <div>
                <div className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1E4D3B]">
                  R³ Priority
                </div>
                <p className="text-xs text-[#56665E] mt-1 leading-snug">
                  Reuse before recovery
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT — Architectural Gallery Specimen Tray (No cards-inside-cards) */}
          <div className="lg:col-span-6 relative lg:mt-3">
            <button
              type="button"
              onClick={() => toggleSpecimenMode()}
              aria-label="Toggle studio specimen layers using rotating R Cube seal"
              className="hidden sm:block absolute -top-7 right-4 z-30 rounded-full cursor-pointer hover:scale-105 transition-transform shadow-lg"
            >
              <ArchitecturalSealBadge size={82} tone="light" />
            </button>

            <div className="relative rounded-3xl bg-white rcube-plate overflow-hidden">
              {/* Gallery Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#0D1511]/10 bg-[#F6F3EC]/65 sm:pr-24">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1E4D3B]" aria-hidden="true" />
                  <span className="rcube-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#0D1511]">
                    Specimen Archive · 01–04
                  </span>
                </div>

                <div
                  className="inline-flex rounded-full border border-[#0D1511]/14 bg-white p-0.5"
                  role="group"
                  aria-label="Collage composition view"
                >
                  <button
                    type="button"
                    onClick={() => setCollageMode("assembled")}
                    aria-pressed={!isLayers}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-colors min-h-[30px] ${
                      !isLayers
                        ? "bg-[#0D1511] text-[#F6F3EC]"
                        : "text-[#56665E] hover:text-[#0D1511]"
                    }`}
                  >
                    <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Assembled</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCollageMode("layers")}
                    aria-pressed={isLayers}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-colors min-h-[30px] ${
                      isLayers
                        ? "bg-[#1E4D3B] text-[#C8F35B]"
                        : "text-[#56665E] hover:text-[#0D1511]"
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Inspect Layers</span>
                  </button>
                </div>
              </div>

              {/* Architectural Hairline Bento Specimen Grid */}
              <div className="relative p-4 sm:p-5 bg-[#FAF8F3]">
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-4 border border-dashed border-[#B88C3E]/45 rounded-2xl transition-opacity duration-300 ${
                    isLayers ? "opacity-100" : "opacity-0"
                  }`}
                />

                <div className="grid grid-cols-12 gap-3.5 items-stretch">
                  {/* Specimen 1: Circuit Board Macro */}
                  <button
                    type="button"
                    aria-pressed={isLayers}
                    aria-label="Toggle specimen layer inspection for logic board"
                    onClick={() => toggleSpecimenMode("pcb")}
                    style={{
                      transform: isLayers
                        ? "translate(-6px, -6px) scale(1.01)"
                        : "translate(0, 0) scale(1)",
                      transition: "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                    className={`col-span-7 group relative z-10 rounded-2xl overflow-hidden text-left border transition-colors bg-white ${
                      selectedSpecimen === "pcb"
                        ? "border-[#0D1511] shadow-md"
                        : "border-[#0D1511]/12 hover:border-[#0D1511]/35"
                    }`}
                  >
                    <span className="block relative aspect-[16/10] bg-[#101E18] overflow-hidden">
                      <Image
                        src="/images/materials/pcb-macro.webp"
                        alt="Close-up of a printed circuit board showing soldered components and metallic traces"
                        fill
                        loading="eager"
                        fetchPriority="high"
                        sizes="(max-width: 768px) 60vw, 28vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      {isLayers && (
                        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-[#0D1511]/88 text-[#C8F35B] rcube-mono text-[9px] font-semibold backdrop-blur-sm">
                          AU · CU · FR-4
                        </span>
                      )}
                    </span>
                    <span className="flex items-center justify-between gap-2 px-3 py-2.5 bg-white">
                      <span className="rcube-mono text-[10px] font-semibold text-[#0D1511] truncate">
                        01 · LOGIC BOARD
                      </span>
                      <span className="rcube-mono text-[10px] font-medium text-[#1E4D3B] shrink-0">
                        {isLayers ? "SPECIALISED" : "SINGLE ITEM"}
                      </span>
                    </span>
                  </button>

                  {/* Specimen 2: Conductor Coil Cutout */}
                  <button
                    type="button"
                    aria-pressed={isLayers}
                    aria-label="Toggle specimen layer inspection for conductor wire coil"
                    onClick={() => toggleSpecimenMode("copper")}
                    style={{
                      transform: isLayers
                        ? "translate(6px, -6px) scale(1.01)"
                        : "translate(0, 0) scale(1)",
                      transition: "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                    className={`col-span-5 group relative z-10 rounded-2xl overflow-hidden text-left border transition-colors bg-[#F6F3EC] flex flex-col justify-between ${
                      selectedSpecimen === "copper"
                        ? "border-[#0D1511] shadow-md"
                        : "border-[#0D1511]/12 hover:border-[#0D1511]/35"
                    }`}
                  >
                    <span className="block relative flex-1 min-h-[106px] bg-[#F6F3EC] p-3 flex items-center justify-center">
                      <span className="block relative w-full h-full min-h-[82px]">
                        <Image
                          src="/images/materials/copper-wire.webp"
                          alt="Coiled metallic conductor wire specimen prepared for recovery"
                          fill
                          loading="eager"
                          fetchPriority="high"
                          sizes="(max-width: 768px) 40vw, 18vw"
                          className="object-contain rcube-cutout-multiply transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      </span>
                    </span>
                    <span className="flex items-center justify-between gap-1 px-3 py-2.5 bg-white border-t border-[#0D1511]/8">
                      <span className="rcube-mono text-[10px] font-semibold text-[#0D1511] truncate">
                        02 · WIRE COIL
                      </span>
                      <span className="rcube-mono text-[10px] font-medium text-[#8C4A27] shrink-0">
                        {isLayers ? "CU + AL" : "SMALL LOT"}
                      </span>
                    </span>
                  </button>

                  {/* Specimen 3: Corrugated Cardboard Texture */}
                  <button
                    type="button"
                    aria-pressed={isLayers}
                    aria-label="Toggle specimen layer inspection for corrugated cardboard"
                    onClick={() => toggleSpecimenMode("carton")}
                    style={{
                      transform: isLayers
                        ? "translate(-6px, 6px) scale(1.01)"
                        : "translate(0, 0) scale(1)",
                      transition: "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                    className={`col-span-6 group relative z-10 rounded-2xl overflow-hidden text-left border transition-colors bg-white ${
                      selectedSpecimen === "carton"
                        ? "border-[#0D1511] shadow-md"
                        : "border-[#0D1511]/12 hover:border-[#0D1511]/35"
                    }`}
                  >
                    <span className="block relative aspect-[16/10] overflow-hidden">
                      <Image
                        src="/images/materials/cardboard.webp"
                        alt="Kraft corrugated cardboard imprinted with recycling symbol 20 PAP"
                        fill
                        loading="eager"
                        sizes="(max-width: 768px) 50vw, 24vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </span>
                    <span className="flex items-center justify-between gap-2 px-3 py-2.5 bg-white">
                      <span className="rcube-mono text-[10px] font-semibold text-[#0D1511] truncate">
                        03 · 20 PAP CARTON
                      </span>
                      <span className="rcube-mono text-[10px] text-[#56665E] shrink-0">
                        {isLayers ? "DRY FIBRE" : "SHOP / HOME"}
                      </span>
                    </span>
                  </button>

                  {/* Specimen 4: Compacted Metal Cube */}
                  <button
                    type="button"
                    aria-pressed={isLayers}
                    aria-label="Toggle specimen layer inspection for compacted metal cubes"
                    onClick={() => toggleSpecimenMode("metals")}
                    style={{
                      transform: isLayers
                        ? "translate(6px, 6px) scale(1.01)"
                        : "translate(0, 0) scale(1)",
                      transition: "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                    className={`col-span-6 group relative z-10 rounded-2xl overflow-hidden text-left border transition-colors bg-[#101E18] ${
                      selectedSpecimen === "metals"
                        ? "border-[#C8F35B] shadow-md"
                        : "border-[#0D1511] hover:border-[#1E4D3B]"
                    }`}
                  >
                    <span className="block relative aspect-[16/10] overflow-hidden">
                      <Image
                        src="/images/materials/metals-steel.webp"
                        alt="Compacted metallic scrap cubes prepared for recovery transport"
                        fill
                        loading="eager"
                        sizes="(max-width: 768px) 50vw, 24vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </span>
                    <span className="flex items-center justify-between gap-2 px-3 py-2.5 bg-[#101E18] text-[#F6F3EC]">
                      <span className="rcube-mono text-[10px] font-semibold text-[#C8F35B] truncate">
                        04 · METAL CUBES
                      </span>
                      <span className="rcube-mono text-[10px] text-[#D5E2DA] shrink-0">
                        {isLayers ? "ALLOY SORT" : "BULK LOAD"}
                      </span>
                    </span>
                  </button>
                </div>
              </div>

              {/* Integrated Dark-Pine Telemetry Footer Strip */}
              <div className="bg-[#101E18] text-[#F6F3EC] px-5 py-3 flex items-center justify-between gap-3">
                <p className="text-xs text-[#D5E2DA] leading-snug">
                  {isLayers
                    ? "Separated layers reveal how material type, condition & scale shape each route."
                    : "Click any specimen or the studio seal to inspect separated recovery layers."}
                </p>
                <span className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8F35B] shrink-0">
                  {isLayers ? "EXPLODED" : "UNIFIED"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

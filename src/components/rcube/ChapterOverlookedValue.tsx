"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

interface AnatomyLayer {
  id: string;
  code: string;
  pinLabel: string;
  pinClass: string;
  name: string;
  material: string;
  explanation: string;
  destination: string;
  materialTag: string;
}

const DEVICE_LAYERS: AnatomyLayer[] = [
  {
    id: "chassis",
    code: "LAYER 01",
    pinLabel: "01 · Chassis",
    pinClass: "top-[16%] right-[10%]",
    name: "Enclosure & Structural Frames",
    material: "Aluminium alloys & steel brackets",
    explanation:
      "Housings remain structurally sound long after hardware slows down—sorted cleanly into secondary metal recovery.",
    destination: "Alloy sorting & metal streams",
    materialTag: "ALUMINIUM · STEEL",
  },
  {
    id: "conductors",
    code: "LAYER 02",
    pinLabel: "02 · Copper Pipe",
    pinClass: "top-[16%] left-[10%]",
    name: "Heat Pipes, Motors & Wiring",
    material: "Bare & insulated copper conductors",
    explanation:
      "Dense thermal tubes and internal wiring belong in controlled stripping channels—never unsafe informal burning.",
    destination: "Clean copper recovery channels",
    materialTag: "COPPER CONDUCTOR",
  },
  {
    id: "boards",
    code: "LAYER 03",
    pinLabel: "03 · Logic Board",
    pinClass: "bottom-[26%] right-[12%]",
    name: "Circuit Boards & Assemblies",
    material: "Multi-layer PCBs & silicon",
    explanation:
      "Working modules are evaluated for reuse; spent boards go strictly to controlled electronics recovery.",
    destination: "Refurbishment or PCB recovery",
    materialTag: "MULTI-LAYER PCB",
  },
  {
    id: "cooling",
    code: "LAYER 04",
    pinLabel: "04 · Cooling & Power",
    pinClass: "bottom-[16%] left-[10%]",
    name: "Cooling Unit & Power Interface",
    material: "Fans, heat sinks & battery headers",
    explanation:
      "Batteries are never ordinary scrap—they require casing checks, containment, and dedicated procedures.",
    destination: "Specialised battery containment",
    materialTag: "SEPARATE CONTAINMENT",
  },
];

const CAPABILITY_MATRIX = [
  "Single Household Items",
  "Shop & Studio Lots",
  "Bulk Commercial Loads",
  "IT & Logic Boards",
  "Copper & Alloys",
  "Dry 20 PAP Cartons",
  "Clean PET Polymers",
  "Restricted Battery Review",
];

export function ChapterOverlookedValue() {
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);

  const handleAccordionKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex = index;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      nextIndex = (index + 1) % DEVICE_LAYERS.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      nextIndex = (index - 1 + DEVICE_LAYERS.length) % DEVICE_LAYERS.length;
    } else if (e.key === "Home") {
      e.preventDefault();
      nextIndex = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      nextIndex = DEVICE_LAYERS.length - 1;
    }
    if (nextIndex !== index) {
      setActiveLayerIdx(nextIndex);
      triggerRefs.current[nextIndex]?.focus();
    }
  };

  const currentLayer = DEVICE_LAYERS[activeLayerIdx];

  return (
    <section
      id="anatomy"
      className="scroll-mt-20 rcube-dark-zone rcube-studio-mat-dark text-[#EAE3D5] py-16 sm:py-24 border-b border-[#EAE3D5]/12"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end border-b border-[#EAE3D5]/12 pb-8">
          <div className="lg:col-span-7 space-y-3">
            <span className="rcube-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#C49445] block">
              01 · Material Anatomy
            </span>
            <h2 className="rcube-serif text-[clamp(2.05rem,4.1vw,3.4rem)] leading-[1.03] tracking-[-0.03em] text-[#EAE3D5] font-normal">
              What looks finished holds distinct recoverable layers.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-[#BCCAC2] leading-relaxed max-w-md">
              A single retired device combines alloys, copper conductors, silicon boards, and restricted cells—each routed to its own recovery lane.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Precision Flat-Lay Hardware Teardown on Dark Slate */}
          <div className="lg:col-span-6 space-y-5">
            <div className="relative rounded-3xl rcube-dark-plate bg-[#0D1511] p-3">
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#0D1511]">
                <Image
                  src="/images/studio/anatomy-teardown.jpg"
                  alt="Overhead flat-lay laptop teardown on dark slate displaying copper heat pipe, aluminium chassis, cooling fan with battery pack, and green logic board"
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0 shadow-[inset_0_0_42px_rgba(13,21,17,0.55)]"
                  aria-hidden="true"
                />
                {DEVICE_LAYERS.map((layer, idx) => {
                  const active = activeLayerIdx === idx;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setActiveLayerIdx(idx)}
                      aria-pressed={active}
                      className={`absolute ${layer.pinClass} px-2.5 py-1 rounded-full text-[10px] rcube-mono font-semibold border backdrop-blur-md transition-all min-h-[28px] whitespace-nowrap inline-flex items-center gap-1.5 ${
                        active
                          ? "bg-[#C8F35B] text-[#0D1511] border-[#C8F35B] shadow-lg z-10 scale-105"
                          : "bg-[#0D1511]/86 text-[#EAE3D5] border-[#EAE3D5]/28 hover:border-[#C8F35B]"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          active ? "bg-[#0D1511]" : "bg-[#C8F35B]"
                        }`}
                        aria-hidden="true"
                      />
                      <span>{layer.pinLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-[#BCCAC2]">
                <span className="rcube-mono text-[10px] uppercase tracking-wider">
                  Select reticle to inspect hardware layer
                </span>
                <span className="rcube-mono text-[10px] px-2.5 py-0.5 rounded bg-[#14241C] border border-[#EAE3D5]/16 text-[#C8F35B]">
                  {currentLayer.materialTag}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#EAE3D5]/14 bg-[#0D1511]/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2.5 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rcube-mono text-[10px] uppercase tracking-[0.14em] text-[#C49445]">
                    08 Streams Connected
                  </span>
                  <a
                    href="#materials"
                    className="inline-flex items-center gap-1.5 text-[11px] rcube-mono font-semibold text-[#C8F35B] hover:underline underline-offset-4"
                  >
                    <span>Explore Materials</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11.5px] text-[#D2DFD6]">
                  {CAPABILITY_MATRIX.map((cap) => (
                    <li key={cap} className="flex items-center gap-1.5 truncate">
                      <span className="w-1 h-1 rounded-full bg-[#C8F35B] shrink-0" aria-hidden="true" />
                      <span className="truncate">{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div
                className="rcube-serif text-4xl sm:text-5xl leading-none text-[#EAE3D5] font-normal shrink-0 select-none"
                aria-hidden="true"
              >
                08<span className="text-[#C8F35B]">.</span>
              </div>
            </div>
          </div>

          {/* Right: Dark Architectural Hairline Ledger */}
          <div className="lg:col-span-6 border-y border-[#EAE3D5]/16 divide-y divide-[#EAE3D5]/12">
            {DEVICE_LAYERS.map((layer, index) => {
              const isSelected = activeLayerIdx === index;
              return (
                <div
                  key={layer.id}
                  className={`transition-colors ${
                    isSelected
                      ? "bg-[#14241C] border-l-2 border-l-[#C8F35B]"
                      : "hover:bg-[#14241C]/50"
                  }`}
                >
                  <h3 className="m-0">
                    <button
                      ref={(el) => {
                        triggerRefs.current[index] = el;
                      }}
                      type="button"
                      id={`anatomy-trigger-${layer.id}`}
                      aria-expanded={isSelected}
                      aria-controls={`anatomy-panel-${layer.id}`}
                      onClick={() => setActiveLayerIdx(index)}
                      onKeyDown={(e) => handleAccordionKeyDown(e, index)}
                      className="w-full text-left px-5 py-4.5 block"
                    >
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] ${
                            isSelected ? "text-[#C8F35B]" : "text-[#C49445]"
                          }`}
                        >
                          {layer.code}
                        </span>
                        <span className="rcube-mono text-[11px] text-[#BCCAC2]">
                          {layer.material}
                        </span>
                      </span>

                      <span className="rcube-serif text-xl sm:text-[23px] mt-1.5 text-[#EAE3D5] font-normal block">
                        {layer.name}
                      </span>
                    </button>
                  </h3>

                  {isSelected && (
                    <div
                      id={`anatomy-panel-${layer.id}`}
                      role="region"
                      aria-labelledby={`anatomy-trigger-${layer.id}`}
                      className="px-5 pb-5"
                    >
                      <div className="pt-2.5 border-t border-[#EAE3D5]/12 space-y-2">
                        <p className="text-sm text-[#D2DFD6] leading-relaxed">
                          {layer.explanation}
                        </p>
                        <div className="rcube-mono text-[11px] text-[#C8F35B] font-medium">
                          Route → <span className="text-[#EAE3D5]">{layer.destination}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

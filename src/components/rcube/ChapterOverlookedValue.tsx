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
    pinClass: "top-[14%] right-[5%]",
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
    pinClass: "top-[30%] left-[8%] sm:left-[18%]",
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
    pinClass: "bottom-[28%] right-[12%] sm:right-[20%]",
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
    pinClass: "bottom-[10%] left-[6%] sm:left-[12%]",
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
      className="scroll-mt-20 rcube-dark-zone rcube-studio-mat-dark text-[#F6F3EC] py-16 sm:py-22 border-b border-[#F6F3EC]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-11">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 space-y-2.5">
            <span className="rcube-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#B88C3E] block">
              01 · Material Anatomy
            </span>
            <h2 className="rcube-serif text-[clamp(2rem,4.1vw,3.35rem)] leading-[1.04] tracking-[-0.03em] text-white font-normal">
              What looks finished is{" "}
              <span className="italic text-[#C8F35B]">layered</span> with resources.
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-[#D5E2DA]/80 leading-relaxed max-w-md">
              One retired device holds distinct alloys, copper conductors, and boards—each belonging in its own reuse or recovery channel.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Studio-Graded Hardware Teardown + Connected Streams */}
          <div className="lg:col-span-6 space-y-5">
            <div className="relative rounded-3xl rcube-dark-plate bg-[#0D1511] p-3">
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden">
                <Image
                  src="/images/materials/ewaste-laptop.webp"
                  alt="Disassembled laptop interior exposing outer chassis, copper heat pipe, cooling fan, logic board, and battery power header"
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover contrast-[1.04] saturate-[0.88] brightness-[0.94]"
                />
                <div
                  className="pointer-events-none absolute inset-0 shadow-[inset_0_0_48px_rgba(13,21,17,0.65)]"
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
                          : "bg-[#0D1511]/82 text-[#F6F3EC] border-[#F6F3EC]/25 hover:border-[#C8F35B]"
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

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1.5 text-xs text-[#D5E2DA]/75">
                <span className="rcube-mono text-[10px] uppercase tracking-wider">
                  Select reticle to inspect hardware layer
                </span>
                <span className="rcube-mono text-[10px] px-2.5 py-0.5 rounded bg-[#162820] border border-[#F6F3EC]/14 text-[#C8F35B]">
                  {currentLayer.materialTag}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#F6F3EC]/12 bg-[#0D1511]/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2.5 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rcube-mono text-[10px] uppercase tracking-[0.14em] text-[#B88C3E]">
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
                <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11.5px] text-[#D5E2DA]/90">
                  {CAPABILITY_MATRIX.map((cap) => (
                    <li key={cap} className="flex items-center gap-1.5 truncate">
                      <span className="w-1 h-1 rounded-full bg-[#C8F35B] shrink-0" aria-hidden="true" />
                      <span className="truncate">{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div
                className="rcube-serif text-4xl sm:text-5xl leading-none text-[#F6F3EC] font-normal shrink-0 select-none"
                aria-hidden="true"
              >
                08<span className="text-[#C8F35B]">.</span>
              </div>
            </div>
          </div>

          {/* Right: Cohesive Dark-Luxury Architectural Hairline Rows */}
          <div className="lg:col-span-6 border-y border-[#F6F3EC]/14 divide-y divide-[#F6F3EC]/12">
            {DEVICE_LAYERS.map((layer, index) => {
              const isSelected = activeLayerIdx === index;
              return (
                <div
                  key={layer.id}
                  className={`transition-colors ${
                    isSelected
                      ? "bg-[#162820] border-l-2 border-l-[#C8F35B]"
                      : "hover:bg-[#162820]/45"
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
                            isSelected ? "text-[#C8F35B]" : "text-[#B88C3E]"
                          }`}
                        >
                          {layer.code}
                        </span>
                        <span className="rcube-mono text-[11px] text-[#D5E2DA]/70">
                          {layer.material}
                        </span>
                      </span>

                      <span className="rcube-serif text-xl sm:text-[23px] mt-1.5 text-white font-normal block">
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
                      <div className="pt-2.5 border-t border-[#F6F3EC]/10 space-y-2">
                        <p className="text-sm text-[#D5E2DA]/90 leading-relaxed">
                          {layer.explanation}
                        </p>
                        <div className="rcube-mono text-[11px] text-[#C8F35B] font-medium">
                          Route → <span className="text-white">{layer.destination}</span>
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

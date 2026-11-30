"use client";

import React, { useRef, useState } from "react";

interface EcosystemScenario {
  id: string;
  label: string;
  who: string;
  headline: string;
  description: string;
  flow: string[];
  tag: string;
  cubeFace: "reuse" | "reduce" | "recycle";
}

const SCENARIOS: EcosystemScenario[] = [
  {
    id: "household",
    label: "B2C · Homes",
    who: "Single items & small loads",
    headline: "One retired laptop, spare cables, or dry household bundles.",
    description:
      "Households belong without truckload minimums—requests are routed by material type, condition, and scale.",
    flow: ["Share details", "Establish scale", "Match option", "Handover"],
    tag: "INDIVIDUAL SCALE",
    cubeFace: "reuse",
  },
  {
    id: "office",
    label: "Small Shops",
    who: "Local stores & studios",
    headline: "Replaced monitors, routers, packaging cartons & small clearances.",
    description:
      "Small commercial batches matched to actual quantity and locality without forcing enterprise contracts.",
    flow: ["Share lot", "Check eligibility", "Right-sized match", "Handover"],
    tag: "LOCAL COMMERCIAL",
    cubeFace: "reduce",
  },
  {
    id: "organisation",
    label: "B2B · Bulk Lots",
    who: "Enterprises & warehouses",
    headline: "IT hardware refreshes, industrial alloys & multi-site volumes.",
    description:
      "Coordinated around load tonnage, compliance checks, dedicated cargo, and external recovery partners.",
    flow: ["Share manifest", "Review compliance", "Coordinate cargo", "Recover"],
    tag: "ENTERPRISE SCALE",
    cubeFace: "recycle",
  },
  {
    id: "partner",
    label: "Partners",
    who: "Collectors & recyclers",
    headline: "Requests aligned to vehicle capability, geography, and capacity.",
    description:
      "Field collectors and external recovery facilities receive requests suited to their exact handling scope.",
    flow: ["Receive match", "Verify load", "Confirm pickup", "Route downstream"],
    tag: "ECOSYSTEM NETWORK",
    cubeFace: "recycle",
  },
];

export function ApproachAudienceTabs({
  onScenarioChange,
}: {
  onScenarioChange?: (face: "reuse" | "reduce" | "recycle") => void;
}) {
  const [selectedId, setSelectedId] = useState<string>("household");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = SCENARIOS.find((s) => s.id === selectedId) || SCENARIOS[0];

  const selectScenario = (sc: EcosystemScenario) => {
    setSelectedId(sc.id);
    onScenarioChange?.(sc.cubeFace);
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex = index;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      nextIndex = (index + 1) % SCENARIOS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      nextIndex = (index - 1 + SCENARIOS.length) % SCENARIOS.length;
    } else if (e.key === "Home") {
      e.preventDefault();
      nextIndex = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      nextIndex = SCENARIOS.length - 1;
    }
    if (nextIndex !== index) {
      selectScenario(SCENARIOS[nextIndex]);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="space-y-5">
      <div
        className="flex border-b border-[#0D1511]/12 overflow-x-auto gap-1 sm:gap-2"
        role="tablist"
        aria-label="Participant scales inside the unified R Cube ecosystem"
      >
        {SCENARIOS.map((sc, idx) => {
          const active = sc.id === selectedId;
          return (
            <button
              key={sc.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`approach-tab-${sc.id}`}
              aria-selected={active}
              aria-controls="rcube-approach-panel"
              tabIndex={active ? 0 : -1}
              onClick={() => selectScenario(sc)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`shrink-0 px-4 py-3 text-xs font-semibold border-b-2 transition-colors min-h-[42px] rounded-t-xl ${
                active
                  ? "bg-[#0D1511] border-[#0D1511] text-[#F6F3EC]"
                  : "border-transparent text-[#56665E] hover:text-[#0D1511] hover:bg-white/50"
              }`}
            >
              {sc.label}
            </button>
          );
        })}
      </div>

      <div
        key={current.id}
        id="rcube-approach-panel"
        role="tabpanel"
        aria-labelledby={`approach-tab-${current.id}`}
        className="rcube-spread-enter rounded-3xl bg-white rcube-plate p-6 sm:p-8 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rcube-mono text-[10px] uppercase tracking-[0.14em] text-[#1E4D3B] font-semibold">
            {current.tag}
          </span>
          <span className="rcube-mono text-xs text-[#56665E]">{current.who}</span>
        </div>

        <div className="space-y-2.5">
          <h3 className="rcube-serif text-2xl sm:text-[30px] text-[#0D1511] font-normal leading-snug">
            {current.headline}
          </h3>
          <p className="text-sm sm:text-[15px] text-[#37453E] leading-relaxed">
            {current.description}
          </p>
        </div>

        <div className="pt-4 border-t border-[#0D1511]/10 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {current.flow.map((step, i) => (
            <div key={step} className="space-y-0.5">
              <span className="rcube-mono text-[9.5px] text-[#B88C3E] font-semibold block">
                0{i + 1}
              </span>
              <span className="text-xs font-semibold text-[#0D1511] block">
                {step}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

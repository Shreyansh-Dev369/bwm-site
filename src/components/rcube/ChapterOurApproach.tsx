"use client";

import React, { useState } from "react";
import { R3CubeUnfoldSVG } from "./RCubeIllustrations";
import { ApproachAudienceTabs } from "./ApproachAudienceTabs";

const R3_PILLARS = [
  {
    id: "reuse",
    word: "Reuse",
    note: "First priority",
    description: "Viable items assessed for refurbishment before recovery.",
  },
  {
    id: "reduce",
    word: "Reduce",
    note: "Prevent avoidable waste",
    description: "Clean separation keeps valuable resources out of mixed trash.",
  },
  {
    id: "recycle",
    word: "Recycle",
    note: "Downstream recovery",
    description: "Eligible metals, fibre, and polymers routed to external processors.",
  },
];

export function ChapterOurApproach() {
  const [activeR3, setActiveR3] = useState<"reuse" | "reduce" | "recycle">("reuse");
  const activePillar = R3_PILLARS.find((p) => p.id === activeR3) || R3_PILLARS[0];

  return (
    <section
      id="approach"
      className="scroll-mt-20 py-16 sm:py-22 bg-[#F6F3EC] rcube-paper-grain border-b border-[#0D1511]/10 overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="rcube-mono text-[10.5px] uppercase tracking-[0.16em] text-[#1E4D3B] font-semibold block">
              03 · Unified Scale &amp; R³
            </span>
            <h2 className="rcube-serif text-[clamp(2rem,4.1vw,3.3rem)] leading-[1.05] tracking-[-0.03em] text-[#0D1511] font-normal">
              Different scales.{" "}
              <span className="italic text-[#1E4D3B]">One connected</span> ecosystem.
            </h2>
          </div>
          <p className="text-sm text-[#37453E] max-w-md leading-relaxed">
            Classified by material type, quantity, location, and partner capability—not customer label alone.
          </p>
        </div>

        {/* Participant Switcher + Dark Obsidian Architectural Plinth */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <ApproachAudienceTabs onScenarioChange={setActiveR3} />
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm rounded-3xl bg-[#0D1511] text-[#F6F3EC] rcube-dark-plate p-6 space-y-4">
              <div
                className="flex items-center justify-center gap-1.5"
                role="group"
                aria-label="Highlight R3 commitment plane"
              >
                {R3_PILLARS.map((p) => {
                  const selected = p.id === activeR3;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActiveR3(p.id as "reuse" | "reduce" | "recycle")}
                      aria-pressed={selected}
                      className={`px-3.5 py-1.5 rounded-full rcube-mono text-[10px] font-bold uppercase tracking-wider border transition-colors min-h-[32px] ${
                        selected
                          ? "bg-[#C8F35B] text-[#0D1511] border-[#C8F35B]"
                          : "bg-[#162820] text-[#D5E2DA] border-[#F6F3EC]/14 hover:border-[#F6F3EC]/40"
                      }`}
                    >
                      {p.word}
                    </button>
                  );
                })}
              </div>

              <R3CubeUnfoldSVG activeFace={activeR3} className="w-full h-auto" />

              <div className="text-center pt-3 border-t border-[#F6F3EC]/12 space-y-1">
                <span className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8F35B] block">
                  R³ · {activePillar.word} — {activePillar.note}
                </span>
                <p className="text-xs text-[#D5E2DA]/85 leading-relaxed">
                  {activePillar.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Architectural Hairline R³ Triad */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-[#0D1511]/16 divide-y md:divide-y-0 md:divide-x divide-[#0D1511]/12">
          {R3_PILLARS.map((pillar, idx) => (
            <div
              key={pillar.word}
              className="pt-6 pb-4 md:py-7 md:px-7 first:md:pl-0 last:md:pr-0 space-y-1.5"
            >
              <span className="rcube-mono text-[10px] uppercase tracking-[0.14em] text-[#B88C3E] font-semibold block">
                0{idx + 1} · {pillar.note}
              </span>
              <h3 className="rcube-serif text-3xl text-[#0D1511] font-normal italic">
                {pillar.word}
              </h3>
              <p className="text-sm text-[#37453E] leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

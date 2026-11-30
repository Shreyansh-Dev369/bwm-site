"use client";

import React, { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./motion-helpers";
import { OnDemandPickupConceptSVG } from "./RCubeIllustrations";

interface JourneyStage {
  step: string;
  title: string;
  subtitle: string;
  detail: string;
  individualExample: string;
  businessExample: string;
  verification: string;
}

const JOURNEY_STAGES: JourneyStage[] = [
  {
    step: "01",
    title: "SHOW — Share a photo or note",
    subtitle: "Intake",
    detail: "Share a photo or brief description of your item or commercial lot.",
    individualExample: "Home: 1 retired laptop, spare cables, or carton stack.",
    businessExample: "Business: Lot photos, notes, and approximate site volume.",
    verification: "Public forms build a local brief only; photo AI is planned.",
  },
  {
    step: "02",
    title: "IDENTIFY — Category & scale",
    subtitle: "Classification",
    detail: "Establish material type, condition, and handling needs upfront.",
    individualExample: "Home: Identify IT gear, copper, dry cartons, or cells.",
    businessExample: "Business: Classify IT assets, alloys, or restricted items.",
    verification: "Automated recognition is a planned product capability.",
  },
  {
    step: "03",
    title: "MATCH — Fit collection option",
    subtitle: "Routing",
    detail: "Align location, eligibility, and volume with a suitable partner.",
    individualExample: "Home: Compact doorstep option matched to small loads.",
    businessExample: "Business: Cargo transport matched to commercial scale.",
    verification: "Live matching and availability are planned capabilities.",
  },
  {
    step: "04",
    title: "PICKUP — Confirm & inspect",
    subtitle: "Handover",
    detail: "Confirm schedule, inspect condition on site, and agree terms.",
    individualExample: "Home: Doorstep inspection before final handover.",
    businessExample: "Business: Scheduled bay pickup aligned to site rules.",
    verification: "Availability and terms are confirmed per arrangement.",
  },
  {
    step: "05",
    title: "RECOVER — Reuse or recovery",
    subtitle: "Downstream",
    detail: "Material moves to reuse, refurbishment, or external recovery.",
    individualExample: "Home: Viable electronics reused; clean materials recovered.",
    businessExample: "Business: Sorted lots routed to external recovery facilities.",
    verification: "Smelting & refining occur at external licensed facilities.",
  },
];

const MARQUEE_PHRASES = [
  "REUSE · REDUCE · RECYCLE",
  "SINGLE HOUSEHOLD ITEMS",
  "SHOP & STUDIO LOTS",
  "BULK ENTERPRISE CLEARANCES",
  "ON-DEMAND PICKUP VISION",
  "ELIGIBILITY & SAFE CONTAINMENT",
];

export function ChapterMaterialJourney() {
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const manualLockRef = useRef(false);
  const lockTimerRef = useRef<number | null>(null);
  const [activeStage, setActiveStage] = useState(0);
  const [previewScale, setPreviewScale] = useState<"individual" | "business">("individual");

  useEffect(() => {
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      return () => {
        if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (manualLockRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const idx = Number(visible[0].target.getAttribute("data-stage-index"));
          if (Number.isInteger(idx) && idx >= 0 && idx < JOURNEY_STAGES.length) {
            setActiveStage(idx);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: [0.25, 0.6] }
    );

    cardRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
      if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    };
  }, []);

  const selectStage = (idx: number, shouldScrollCard = false) => {
    manualLockRef.current = true;
    if (lockTimerRef.current !== null) window.clearTimeout(lockTimerRef.current);
    lockTimerRef.current = window.setTimeout(() => {
      manualLockRef.current = false;
    }, 950);
    setActiveStage(idx);
    if (shouldScrollCard) {
      const card = cardRefs.current[idx];
      if (card) {
        card.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "nearest",
        });
      }
    }
  };

  const currentStage = JOURNEY_STAGES[activeStage];
  const progressPct = ((activeStage + 1) / JOURNEY_STAGES.length) * 100;

  return (
    <>
      <section
        id="journey"
        className="scroll-mt-20 rcube-dark-zone rcube-studio-mat-dark bg-[#101E18] text-[#F6F3EC] py-16 sm:py-22 border-b border-[#F6F3EC]/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="rcube-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#B88C3E] block">
                04 · On-Demand Pickup — Product Vision
              </span>
              <h2 className="rcube-serif text-[clamp(2rem,4.1vw,3.35rem)] leading-[1.04] tracking-[-0.03em] text-white font-normal">
                Five clear steps to{" "}
                <span className="italic text-[#C8F35B]">material recovery</span>.
              </h2>
            </div>
            <p className="text-sm text-[#D5E2DA]/80 max-w-md leading-relaxed">
              Designed to make material collection as intuitive as an on-demand request—across home and bulk scale.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Dark Glass-Matte Instrument Console */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="rounded-3xl bg-[#162820] text-[#F6F3EC] rcube-dark-plate p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rcube-mono text-xs font-semibold px-3 py-1 rounded-full bg-[#0D1511] border border-[#F6F3EC]/14 text-[#C8F35B]">
                    STEP {currentStage.step} / 0{JOURNEY_STAGES.length}
                  </span>
                  <span className="rcube-mono text-[10px] font-semibold uppercase tracking-widest text-[#B88C3E]">
                    Planned Vision
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1.5 rounded-full bg-[#0D1511] border border-[#F6F3EC]/12 p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewScale("individual")}
                    aria-pressed={previewScale === "individual"}
                    className={`flex-1 py-1.5 px-2.5 rounded-full rcube-mono text-[10.5px] font-semibold transition-colors min-h-[32px] ${
                      previewScale === "individual"
                        ? "bg-[#C8F35B] text-[#0D1511]"
                        : "text-[#D5E2DA] hover:text-white"
                    }`}
                  >
                    Home / Small Load
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewScale("business")}
                    aria-pressed={previewScale === "business"}
                    className={`flex-1 py-1.5 px-2.5 rounded-full rcube-mono text-[10.5px] font-semibold transition-colors min-h-[32px] ${
                      previewScale === "business"
                        ? "bg-[#C8F35B] text-[#0D1511]"
                        : "text-[#D5E2DA] hover:text-white"
                    }`}
                  >
                    Bulk / Business Lot
                  </button>
                </div>

                {/* First SVG inside #journey MUST remain OnDemandPickupConceptSVG */}
                <OnDemandPickupConceptSVG
                  activeStep={activeStage}
                  scale={previewScale}
                  className="w-full h-auto"
                />

                <div>
                  <div className="relative h-1 rounded-full bg-[#0D1511] overflow-hidden">
                    <div
                      className="h-full bg-[#C8F35B] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-5 gap-1.5 mt-2.5">
                    {JOURNEY_STAGES.map((st, idx) => (
                      <button
                        key={st.step}
                        type="button"
                        onClick={() => selectStage(idx, true)}
                        aria-label={`Jump to step ${st.step}: ${st.title}`}
                        aria-pressed={idx === activeStage}
                        className={`py-1 rounded-lg rcube-mono text-[11px] font-semibold border transition-colors min-h-[32px] ${
                          idx === activeStage
                            ? "bg-[#C8F35B] text-[#0D1511] border-[#C8F35B]"
                            : idx < activeStage
                            ? "bg-[#1E4D3B] text-[#F6F3EC] border-[#1E4D3B]"
                            : "bg-[#0D1511]/60 text-[#9BB0A5] border-[#F6F3EC]/12 hover:border-[#F6F3EC]/35"
                        }`}
                      >
                        {st.step}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[#F6F3EC]/12 pt-3 space-y-1">
                  <div className="text-xs font-medium text-white">
                    {previewScale === "individual"
                      ? currentStage.individualExample
                      : currentStage.businessExample}
                  </div>
                  <div className="rcube-mono text-[10.5px] text-[#C8F35B]/90">
                    {currentStage.verification}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Clean Interactive 5-Step Architectural Spine */}
            <div className="lg:col-span-7 space-y-2.5">
              {JOURNEY_STAGES.map((stage, idx) => {
                const isActive = idx === activeStage;
                return (
                  <button
                    key={stage.step}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    data-stage-index={idx}
                    type="button"
                    onClick={() => selectStage(idx, false)}
                    aria-pressed={isActive}
                    className={`w-full text-left rounded-2xl px-5 py-4 border transition-all block ${
                      isActive
                        ? "bg-[#162820] border-[#C8F35B]/65 shadow-lg"
                        : "bg-[#0D1511]/55 border-[#F6F3EC]/10 hover:border-[#F6F3EC]/30"
                    }`}
                  >
                    <span className="flex items-center gap-4">
                      <span
                        className={`rcube-mono text-xs font-semibold w-9 h-9 rounded-full grid place-items-center shrink-0 border ${
                          isActive
                            ? "bg-[#C8F35B] text-[#0D1511] border-[#C8F35B]"
                            : "bg-transparent text-[#D5E2DA] border-[#F6F3EC]/22"
                        }`}
                      >
                        {stage.step}
                      </span>
                      <span className="flex-1 block">
                        <span className="flex flex-wrap items-baseline justify-between gap-2">
                          <span
                            role="heading"
                            aria-level={3}
                            className="rcube-serif text-lg sm:text-xl text-white font-normal block"
                          >
                            {stage.title}
                          </span>
                          <span className="rcube-mono text-[10px] font-semibold uppercase tracking-wider text-[#B88C3E]">
                            {stage.subtitle}
                          </span>
                        </span>
                        <span className="text-xs sm:text-sm text-[#D5E2DA]/80 leading-snug block mt-0.5">
                          {stage.detail}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Matte Architectural Studio Ticker */}
      <div
        className="rcube-marquee-wrap bg-[#090F0C] text-[#D5E2DA] border-b border-[#F6F3EC]/10 py-3 overflow-hidden select-none"
        aria-hidden="true"
      >
        <div className="rcube-marquee-track items-center gap-8">
          {[...MARQUEE_PHRASES, ...MARQUEE_PHRASES].map((phrase, idx) => (
            <span
              key={`${phrase}-${idx}`}
              className="inline-flex items-center gap-8 rcube-mono text-[10.5px] font-semibold tracking-[0.16em] uppercase whitespace-nowrap"
            >
              <span>{phrase}</span>
              <span className="w-1.5 h-1.5 rotate-45 bg-[#B88C3E]" />
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

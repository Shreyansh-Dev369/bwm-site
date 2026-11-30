"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  BatteryWarning,
  Cable,
  Check,
  CheckCircle2,
  CheckSquare,
  Cpu,
  Laptop,
  Package,
  Recycle,
  RotateCcw,
  Square,
} from "lucide-react";

type MaterialIconKey = "laptop" | "cpu" | "cable" | "package" | "recycle" | "battery";

export interface MaterialStory {
  id: string;
  code: string;
  name: string;
  icon: MaterialIconKey;
  tagline: string;
  scaleContext: string;
  image: string;
  imageAlt: string;
  examples: string[];
  readinessChecks: string[];
  handlingNote: string;
  recoveryPath: string;
}

const MATERIALS: MaterialStory[] = [
  {
    id: "electronics",
    code: "01",
    name: "Electronics & IT",
    icon: "laptop",
    tagline: "Devices retired before their components are spent.",
    scaleContext: "Home devices to office IT lots · Eligibility review",
    image: "/images/studio/mat-devices.jpg",
    imageAlt: "Brushed dark aluminium laptop, titanium smartphone, and braided USB cables resting on textured stone",
    examples: ["Laptops & towers", "Phones & tablets", "Monitors", "Chargers & cables"],
    readinessChecks: [
      "Sign out of personal or corporate accounts",
      "Include chargers or adapters where available",
      "Note working vs non-working condition",
    ],
    handlingNote:
      "Accounts must be cleared prior to handover. Enterprise servers and bulk IT require prior arrangement.",
    recoveryPath:
      "Viable hardware assessed for reuse; non-working units routed for controlled separation.",
  },
  {
    id: "pcb",
    code: "02",
    name: "Circuit Boards",
    icon: "cpu",
    tagline: "Dense assemblies of copper traces, solder, and silicon.",
    scaleContext: "Specialised stream · Eligibility & grade check",
    image: "/images/studio/mat-pcb-silicon.jpg",
    imageAlt: "Macro arrangement of green and dark multi-layer circuit boards with gold edge connectors and silicon packages",
    examples: ["Motherboards", "RAM & logic cards", "Network boards", "Control PCBs"],
    readinessChecks: [
      "Separate from heavy outer metal or plastic shells",
      "Keep dry and free from moisture",
      "Never expose to open burning or acid",
    ],
    handlingNote:
      "Specialised electronic assembly—kept separated from casings for visual grade review.",
    recoveryPath:
      "Directed to specialised downstream recovery partners—never informal open burning.",
  },
  {
    id: "metals",
    code: "03",
    name: "Copper & Metals",
    icon: "cable",
    tagline: "Conductors and structural alloys suited for material recovery.",
    scaleContext: "Home off-cuts to commercial alloy lots",
    image: "/images/studio/mat-copper-alloys.jpg",
    imageAlt: "Coiled bare copper conductor spool alongside machined aluminium blocks and solid brass billets on dark basalt",
    examples: ["Copper cables", "Aluminium heatsinks", "Brass fittings", "Steel frames"],
    readinessChecks: [
      "Bundle insulated cables apart from bare copper",
      "Separate ferrous steel from non-ferrous alloys",
      "Keep clear of mixed household waste",
    ],
    handlingNote:
      "Sorted by alloy family and insulation; weighing & terms confirmed per load before handover.",
    recoveryPath:
      "Segregated lots routed to secondary metal recovery channels without cable burning.",
  },
  {
    id: "paper",
    code: "04",
    name: "Paper & Cartons",
    icon: "package",
    tagline: "Fibre from shipping cartons, books, and offices.",
    scaleContext: "Domestic bundles to warehouse OCC loads",
    image: "/images/studio/mat-paper-fibre.jpg",
    imageAlt: "Stacked corrugated kraft fibre sheets and twine-bound paper bundles on warm travertine stone",
    examples: ["20 PAP cartons", "Dry newspapers", "Books & manuals", "Office paper"],
    readinessChecks: [
      "Keep dry and away from oil or food stains",
      "Flatten bulky corrugated cartons",
      "Remove laminated or foil packaging",
    ],
    handlingNote:
      "Must remain dry and uncontaminated; collection depends on bundle condition and volume.",
    recoveryPath:
      "Consolidated by grade toward external paper repulping and packaging channels.",
  },
  {
    id: "plastics",
    code: "05",
    name: "Plastics",
    icon: "recycle",
    tagline: "Cleanly sorted PET and rigid HDPE containers.",
    scaleContext: "Household batches to commercial resin lots",
    image: "/images/studio/mat-polymers.jpg",
    imageAlt: "Clear and sage-tinted PET polymer vessels beside frosted rigid HDPE blocks on travertine stone",
    examples: ["Rinsed PET bottles", "HDPE containers", "Plastic crates", "Clean rigid packaging"],
    readinessChecks: [
      "Empty and rinse beverage containers",
      "Separate clear PET from rigid HDPE",
      "Exclude wet organics or film",
    ],
    handlingNote:
      "Resin segregation and cleanliness determine eligibility; contaminated loads are declined.",
    recoveryPath:
      "Eligible sorted polymers move toward downstream sorting and reprocessing facilities.",
  },
  {
    id: "batteries",
    code: "06",
    name: "Batteries & Gear",
    icon: "battery",
    tagline: "Power units and cooling gear requiring strict containment.",
    scaleContext: "Restricted category · Prior eligibility review required",
    image: "/images/studio/mat-batteries.jpg",
    imageAlt: "Grid of cylindrical lithium-ion battery cells seated in a dark machined inspection tray with brass contacts",
    examples: ["UPS & inverter units", "Lithium-ion packs", "Refrigerators & ACs", "Cooling gear"],
    readinessChecks: [
      "Inspect casings for swelling or leaks",
      "Keep cells isolated from ordinary scrap",
      "Flag battery or appliance types upfront",
    ],
    handlingNote:
      "Restricted category—never ordinary pickup. Requires prior eligibility review and dedicated containment.",
    recoveryPath:
      "Proceeds only where dedicated downstream battery or refrigerant handling is confirmed.",
  },
];

interface SorterItem {
  id: string;
  name: string;
  hint: string;
  correctLane: "reuse" | "recovery" | "specialised";
  explanation: string;
}

const SORTER_ITEMS: SorterItem[] = [
  {
    id: "working-laptop",
    name: "Working 4-yr-old Laptop",
    hint: "Powers on cleanly",
    correctLane: "reuse",
    explanation: "Reuse first: clear accounts and assess for refurbishment before dismantling.",
  },
  {
    id: "copper-cables",
    name: "Clean Copper & Alum Heatsinks",
    hint: "Dry separated alloys",
    correctLane: "recovery",
    explanation: "Clean recovery: dry non-ferrous metals enter secondary recovery without burning.",
  },
  {
    id: "swollen-battery",
    name: "Lithium-Ion Battery Pack",
    hint: "Restricted power cell",
    correctLane: "specialised",
    explanation: "Specialised containment: requires casing inspection and dedicated battery protocol.",
  },
  {
    id: "dry-occ",
    name: "Flattened 20 PAP Cartons",
    hint: "Clean dry fibre",
    correctLane: "recovery",
    explanation: "Clean recovery: dry corrugated fibre stays unspoiled for repulping.",
  },
];

const LANES: Array<{
  id: "reuse" | "recovery" | "specialised";
  title: string;
}> = [
  { id: "reuse", title: "01 · Reuse" },
  { id: "recovery", title: "02 · Material Recovery" },
  { id: "specialised", title: "03 · Specialised Containment" },
];

function MaterialCategoryIcon({
  icon,
  className = "w-4 h-4",
}: {
  icon: MaterialIconKey;
  className?: string;
}) {
  switch (icon) {
    case "laptop":
      return <Laptop className={className} aria-hidden="true" />;
    case "cpu":
      return <Cpu className={className} aria-hidden="true" />;
    case "cable":
      return <Cable className={className} aria-hidden="true" />;
    case "package":
      return <Package className={className} aria-hidden="true" />;
    case "recycle":
      return <Recycle className={className} aria-hidden="true" />;
    case "battery":
      return <BatteryWarning className={className} aria-hidden="true" />;
  }
}

export function ChapterMaterialGallery() {
  const [activeId, setActiveId] = useState<string>(MATERIALS[0].id);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [activeItemIdx, setActiveItemIdx] = useState(0);
  const [chosenLane, setChosenLane] = useState<"reuse" | "recovery" | "specialised" | null>(null);
  const [sortedCount, setSortedCount] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeMaterial = MATERIALS.find((m) => m.id === activeId) || MATERIALS[0];

  const toggleCheck = (key: string) => {
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let nextIndex = index;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      nextIndex = (index + 1) % MATERIALS.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      nextIndex = (index - 1 + MATERIALS.length) % MATERIALS.length;
    } else if (e.key === "Home") {
      e.preventDefault();
      nextIndex = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      nextIndex = MATERIALS.length - 1;
    }
    if (nextIndex !== index) {
      setActiveId(MATERIALS[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const currentSorterItem = SORTER_ITEMS[activeItemIdx];
  const isSortCorrect = chosenLane === currentSorterItem.correctLane;

  const handleChooseLane = (laneId: "reuse" | "recovery" | "specialised") => {
    if (!chosenLane && laneId === currentSorterItem.correctLane) {
      setSortedCount((c) => c + 1);
    }
    setChosenLane(laneId);
  };

  const handleNextSorter = () => {
    setChosenLane(null);
    setActiveItemIdx((i) => (i + 1) % SORTER_ITEMS.length);
  };

  const handleResetSorter = () => {
    setChosenLane(null);
    setActiveItemIdx(0);
    setSortedCount(0);
  };

  return (
    <section
      id="materials"
      className="scroll-mt-20 py-16 sm:py-24 bg-[#E4DDD0] rcube-paper-grain border-b border-[#0D1511]/14"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#0D1511]/14 pb-6">
          <div className="space-y-2">
            <span className="rcube-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9B512A] font-semibold block">
              02 · Materials Archive
            </span>
            <h2 className="rcube-serif text-[clamp(2rem,4.1vw,3.3rem)] leading-[1.04] tracking-[-0.03em] text-[#0D1511] font-normal">
              Material categories &amp; handling protocols.
            </h2>
          </div>
          <p className="text-sm text-[#2B3A32] max-w-md leading-relaxed">
            Eligibility depends on type, condition, and quantity. Restricted items require prior review before handover.
          </p>
        </div>

        {/* Architectural Index Tabs */}
        <div
          className="flex border-b border-[#0D1511]/16 overflow-x-auto gap-1 sm:gap-2"
          role="tablist"
          aria-label="Material categories"
        >
          {MATERIALS.map((mat, idx) => {
            const selected = mat.id === activeId;
            return (
              <button
                key={mat.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                id={`mat-tab-${mat.id}`}
                aria-selected={selected}
                aria-controls="rcube-material-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(mat.id)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-colors min-h-[44px] rounded-t-xl ${
                  selected
                    ? "bg-[#0D1511] border-[#0D1511] text-[#EAE3D5]"
                    : "border-transparent text-[#46574F] hover:text-[#0D1511] hover:bg-[#EAE3D5]/70"
                }`}
              >
                <span className={`rcube-mono text-[10px] ${selected ? "text-[#C8F35B]" : "text-[#9B512A]"}`}>
                  {mat.code}
                </span>
                <MaterialCategoryIcon icon={mat.icon} className="w-3.5 h-3.5" />
                <span>{mat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Warm Mineral Folio Spread (No bleached white card) */}
        <div
          key={activeMaterial.id}
          id="rcube-material-panel"
          role="tabpanel"
          aria-labelledby={`mat-tab-${activeMaterial.id}`}
          className="rcube-spread-enter rounded-3xl rcube-plate p-5 sm:p-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-5 space-y-4">
              <div className="relative rounded-2xl border border-[#0D1511]/16 overflow-hidden aspect-[4/3] bg-[#0E1813] group">
                <Image
                  src={activeMaterial.image}
                  alt={activeMaterial.imageAlt}
                  fill
                  loading="lazy"
                  decoding="async"
                  sizes="(max-width: 768px) 100vw, 38vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#0D1511]/88 text-[#C8F35B] rcube-mono text-[10px] font-semibold tracking-wider backdrop-blur-sm border border-[#EAE3D5]/14">
                  MAT · {activeMaterial.code}
                </span>
              </div>

              <div className="border-l-2 border-[#9B512A] pl-3.5 py-0.5">
                <span className="rcube-mono text-[10px] uppercase tracking-[0.12em] text-[#9B512A] font-semibold block">
                  Handling Protocol
                </span>
                <p className="text-xs text-[#2B3A32] leading-relaxed mt-0.5">
                  {activeMaterial.handlingNote}
                </p>
              </div>
            </div>

            <div className="md:col-span-7 space-y-5">
              <div className="space-y-1.5">
                <span className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9B512A] block">
                  {activeMaterial.scaleContext}
                </span>
                <h3 className="rcube-serif text-2xl sm:text-[32px] text-[#0D1511] font-normal leading-tight">
                  {activeMaterial.name}
                </h3>
                <p className="rcube-serif italic text-base text-[#184734]">
                  {activeMaterial.tagline}
                </p>
              </div>

              {/* Clean Architectural Hairline Grid for Accepted Items */}
              <div className="grid grid-cols-2 border-y border-[#0D1511]/14 divide-x divide-[#0D1511]/12 bg-[#DFD7C6]/45">
                {activeMaterial.examples.map((ex, i) => (
                  <div
                    key={ex}
                    className={`flex items-center gap-2 text-xs sm:text-[13px] text-[#0D1511] py-2.5 px-3 ${
                      i >= 2 ? "border-t border-[#0D1511]/12" : ""
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 text-[#184734] shrink-0" aria-hidden="true" />
                    <span className="truncate">{ex}</span>
                  </div>
                ))}
              </div>

              {/* Minimal Toggle Prep Checklist */}
              <div className="space-y-1">
                <span className="rcube-mono text-[10px] uppercase tracking-[0.12em] text-[#46574F] font-semibold block pb-1">
                  Preparation Checklist
                </span>
                <div className="divide-y divide-[#0D1511]/12 border-y border-[#0D1511]/12">
                  {activeMaterial.readinessChecks.map((checkItem, i) => {
                    const checkKey = `${activeMaterial.id}-${i}`;
                    const checked = Boolean(checkedMap[checkKey]);
                    return (
                      <button
                        key={checkKey}
                        type="button"
                        onClick={() => toggleCheck(checkKey)}
                        aria-pressed={checked}
                        className="w-full text-left flex items-center gap-2.5 py-2.5 px-2 text-xs transition-colors hover:bg-[#DFD7C6]/65"
                      >
                        {checked ? (
                          <CheckSquare className="w-3.5 h-3.5 text-[#184734] shrink-0" aria-hidden="true" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-[#46574F] shrink-0" aria-hidden="true" />
                        )}
                        <span
                          className={
                            checked
                              ? "line-through decoration-[#184734] text-[#46574F]"
                              : "text-[#0D1511]"
                          }
                        >
                          {checkItem}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#2B3A32] max-w-md">
                  <strong className="text-[#0D1511]">Downstream:</strong> {activeMaterial.recoveryPath}
                </p>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0D1511] underline decoration-[#9B512A] decoration-2 underline-offset-4 hover:text-[#184734]"
                >
                  <span>Enquire</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Basalt Architectural R³ Calibration Bench */}
        <div className="rounded-2xl bg-[#0E1813] text-[#EAE3D5] rcube-dark-plate px-5 py-4.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C8F35B] px-2.5 py-1 rounded bg-[#14241C] border border-[#EAE3D5]/14">
                R³ Calibration · {activeItemIdx + 1}/{SORTER_ITEMS.length}
              </span>
              <span className="rcube-serif text-lg sm:text-xl text-[#EAE3D5]">
                {currentSorterItem.name}
              </span>
              <span className="text-xs text-[#BCCAC2]">({currentSorterItem.hint})</span>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="rcube-mono text-[11px] font-semibold text-[#D2DFD6]">
                {sortedCount}/{SORTER_ITEMS.length}
              </span>
              <button
                type="button"
                onClick={handleResetSorter}
                aria-label="Reset interactive R3 material sorter"
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#14241C] border border-[#EAE3D5]/18 text-[11px] font-semibold text-[#EAE3D5] hover:border-[#C8F35B]"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {LANES.map((lane) => {
                const picked = chosenLane === lane.id;
                const isAnswer = chosenLane !== null && lane.id === currentSorterItem.correctLane;
                return (
                  <button
                    key={lane.id}
                    type="button"
                    onClick={() => handleChooseLane(lane.id)}
                    className={`px-4 py-2 rounded-full border text-xs font-semibold transition-colors min-h-[36px] ${
                      isAnswer
                        ? "bg-[#C8F35B] text-[#0D1511] border-[#C8F35B]"
                        : picked
                        ? "bg-[#14241C] text-[#EAE3D5] border-[#C49445]"
                        : "bg-[#0D1511]/80 text-[#D2DFD6] border-[#EAE3D5]/18 hover:border-[#EAE3D5]/45"
                    }`}
                  >
                    {lane.title}
                  </button>
                );
              })}
            </div>

            {chosenLane && (
              <div
                role="status"
                className="flex flex-wrap items-center gap-3 text-xs text-[#EAE3D5] bg-[#14241C] rounded-xl px-3.5 py-2 border border-[#C8F35B]/45"
              >
                <CheckCircle2 className="w-4 h-4 text-[#C8F35B] shrink-0" aria-hidden="true" />
                <span>
                  <strong className="text-[#C8F35B]">
                    {isSortCorrect ? "Accurate:" : "Note:"}
                  </strong>{" "}
                  {currentSorterItem.explanation}
                </span>
                <button
                  type="button"
                  onClick={handleNextSorter}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#C8F35B] text-[#0D1511] text-[11px] font-bold"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

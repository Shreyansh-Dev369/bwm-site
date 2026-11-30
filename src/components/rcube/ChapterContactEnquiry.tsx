"use client";

import React, { useRef, useState } from "react";
import { Check, ChevronDown, Copy, Download, FileText, RotateCcw } from "lucide-react";
import { prefersReducedMotion } from "./motion-helpers";

type EnquiryAudience = "individual" | "small_business" | "enterprise" | "partner";

const AUDIENCE_OPTIONS: Array<{
  id: EnquiryAudience;
  label: string;
  hint: string;
}> = [
  { id: "individual", label: "Individual / Home", hint: "Single items & bundles" },
  { id: "small_business", label: "Small Shop / Studio", hint: "Light commercial lots" },
  { id: "enterprise", label: "Bulk / Enterprise", hint: "Warehouses & IT refreshes" },
  { id: "partner", label: "Recovery Partner", hint: "Collection & downstream" },
];

const MATERIAL_TAGS = [
  "Electronics & IT",
  "Circuit Boards",
  "Copper & Metals",
  "Paper & Cartons",
  "Plastics",
  "Batteries & Appliances",
];

const QUICK_SCENARIOS: Array<{
  id: string;
  label: string;
  audience: EnquiryAudience;
  materials: string[];
  quantity: string;
  notes: string;
}> = [
  {
    id: "home-laptop",
    label: "1 Old Laptop + Chargers",
    audience: "individual",
    materials: ["Electronics & IT"],
    quantity: "1 laptop + 2 adapters",
    notes: "Personal laptop (accounts cleared), powers on, looking for reuse or clean recovery.",
  },
  {
    id: "shop-cartons",
    label: "Shop Cartons & Cables",
    audience: "small_business",
    materials: ["Paper & Cartons", "Copper & Metals"],
    quantity: "~20 kg cartons + cables",
    notes: "Dry corrugated packaging kept indoors, ground-floor access.",
  },
  {
    id: "office-it",
    label: "Office IT Refresh Lot",
    audience: "enterprise",
    materials: ["Electronics & IT", "Circuit Boards"],
    quantity: "15 monitors, 10 desktops",
    notes: "Corporate accounts cleared; requires eligibility review and scheduled pickup.",
  },
];

const FAQ_ITEMS = [
  {
    q: "Can I enquire for just one laptop or home item?",
    a: "Yes—households don't need bulk minimums. Options depend on eligibility and location.",
  },
  {
    q: "Why do batteries and cooling gear have extra checks?",
    a: "They are restricted categories requiring prior eligibility review and dedicated containment.",
  },
  {
    q: "Does this submit an automatic pickup dispatch?",
    a: "No—this form generates a local text brief in your browser to copy or download. Live matching is planned.",
  },
];

export function ChapterContactEnquiry() {
  const [audience, setAudience] = useState<EnquiryAudience>("individual");
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>(["Electronics & IT"]);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [location, setLocation] = useState("");
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const [submittedSlip, setSubmittedSlip] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [liveStatus, setLiveStatus] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const slipHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const toggleMaterial = (tag: string) => {
    setSelectedMaterials((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const applyQuickScenario = (scenario: (typeof QUICK_SCENARIOS)[number]) => {
    setAudience(scenario.audience);
    setSelectedMaterials(scenario.materials);
    setQuantity(scenario.quantity);
    setNotes(scenario.notes);
    setActiveTemplateId(scenario.id);
    setLiveStatus(`Applied ${scenario.label} example details.`);
  };

  const handlePrepareEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    const audienceLabel =
      AUDIENCE_OPTIONS.find((a) => a.id === audience)?.label || "Enquiry";
    const materialsList =
      selectedMaterials.length > 0 ? selectedMaterials.join(", ") : "General materials";

    const formatted = [
      "R CUBE — ENQUIRY BRIEF",
      `Requirement Type: ${audienceLabel}`,
      `From: ${name.trim()}`,
      `Contact: ${contact.trim()}`,
      `Collection Location: ${location.trim()}`,
      `Materials: ${materialsList}`,
      `Approximate Quantity: ${quantity.trim()}`,
      `Additional Details: ${notes.trim()}`,
      `Generated: ${new Date().toLocaleDateString("en-GB")} (Local browser brief — not submitted automatically)`,
    ].join("\n");

    setSubmittedSlip(formatted);
    setCopied(false);
    setLiveStatus("Enquiry brief prepared locally in your browser.");
    setTimeout(() => {
      slipHeadingRef.current?.focus({ preventScroll: true });
      slipHeadingRef.current?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "nearest",
      });
    }, 50);
  };

  const handleCopy = async () => {
    if (!submittedSlip) return;
    try {
      await navigator.clipboard.writeText(submittedSlip);
      setCopied(true);
      setLiveStatus("Enquiry brief copied to clipboard.");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
      setLiveStatus("Unable to copy automatically. Use Download.");
    }
  };

  const handleDownload = () => {
    if (!submittedSlip) return;
    const blob = new Blob([submittedSlip + "\n"], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rcube-enquiry-brief.txt";
    a.click();
    URL.revokeObjectURL(url);
    setLiveStatus("Downloaded rcube-enquiry-brief.txt.");
  };

  const handleReset = () => {
    setSubmittedSlip(null);
    setCopied(false);
    setLiveStatus("Returned to enquiry form.");
  };

  return (
    <section
      id="contact"
      className="scroll-mt-20 py-16 sm:py-24 bg-[#DDD5C5] rcube-paper-grain border-b border-[#0D1511]/14"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="sr-only" aria-live="polite">
          {liveStatus}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Concise Guidance + 3 Compact FAQs */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <span className="rcube-mono text-[10.5px] uppercase tracking-[0.16em] text-[#9B512A] font-semibold block">
                05 · Unified Enquiry
              </span>
              <h2 className="rcube-serif text-[clamp(2rem,4.1vw,3.3rem)] leading-[1.04] tracking-[-0.03em] text-[#0D1511] font-normal">
                One intake for every scale.
              </h2>
              <p className="text-sm sm:text-base text-[#2B3A32] leading-relaxed">
                Prepare a structured requirement brief locally in your browser for home items, commercial clearances, or partner outreach.
              </p>
            </div>

            <div className="border-l-2 border-[#9B512A] pl-4 py-1 text-xs text-[#2B3A32] leading-relaxed">
              <strong className="text-[#0D1511]">Local Brief Only:</strong> Generates a summary to copy or download—does not transmit automatically. Live matching is planned.
            </div>

            <div className="rounded-2xl bg-[#EAE3D5] border border-[#0D1511]/15 p-5 space-y-1.5">
              <span className="rcube-mono text-[10px] uppercase tracking-[0.14em] font-semibold text-[#184734] block pb-1">
                Quick Clarifications
              </span>
              <div className="divide-y divide-[#0D1511]/12">
                {FAQ_ITEMS.map((faq, idx) => {
                  const open = openFaqIdx === idx;
                  return (
                    <div key={faq.q} className="py-2 first:pt-1 last:pb-1">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(open ? null : idx)}
                        aria-expanded={open}
                        className="w-full text-left flex items-center justify-between gap-3 py-1 text-xs sm:text-sm font-bold text-[#0D1511] min-h-[34px]"
                      >
                        <span>{faq.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform ${
                            open ? "rotate-180 text-[#9B512A]" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {open && (
                        <p className="text-xs text-[#2B3A32] leading-relaxed pt-1 pb-0.5">
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Mineral Stone Specification Brief Builder (Zero bleached white) */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl rcube-plate p-6 sm:p-8 relative">
              {submittedSlip ? (
                <div className="space-y-5">
                  <div className="flex items-center gap-3 border-b border-[#0D1511]/12 pb-4">
                    <span className="w-10 h-10 rounded-full bg-[#0E1813] text-[#C8F35B] grid place-items-center shrink-0">
                      <FileText className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3
                        ref={slipHeadingRef}
                        tabIndex={-1}
                        className="rcube-serif text-2xl text-[#0D1511] font-normal focus:outline-none"
                      >
                        Enquiry Brief Prepared
                      </h3>
                      <p className="text-xs text-[#2B3A32]">
                        Local browser summary — copy or download to share directly.
                      </p>
                    </div>
                  </div>

                  <pre className="whitespace-pre-wrap rounded-2xl bg-[#DFD7C6] border border-[#0D1511]/16 p-5 rcube-mono text-xs sm:text-sm text-[#0D1511] leading-relaxed">
                    {submittedSlip}
                  </pre>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full rcube-btn-primary text-xs font-semibold min-h-[44px]"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-[#C8F35B]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          <span>Copy Brief</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full rcube-btn-secondary text-xs font-semibold min-h-[44px]"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Download .txt</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full rcube-btn-secondary text-xs font-semibold min-h-[44px]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[#0D1511]/12">
                    <span className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#184734]">
                      Quick-fill templates
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_SCENARIOS.map((sc) => {
                        const isTplActive = activeTemplateId === sc.id;
                        return (
                          <button
                            key={sc.id}
                            type="button"
                            onClick={() => applyQuickScenario(sc)}
                            className={`rounded-full px-3 py-1 border text-[11px] font-semibold transition-colors min-h-[30px] ${
                              isTplActive
                                ? "bg-[#9B512A] text-[#EAE3D5] border-[#9B512A]"
                                : "bg-[#DFD7C6]/80 border-[#0D1511]/16 hover:border-[#0D1511] text-[#0D1511]"
                            }`}
                          >
                            {sc.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <form onSubmit={handlePrepareEnquiry} className="space-y-4">
                    <fieldset className="space-y-2 border-0 p-0 m-0">
                      <legend className="rcube-mono text-[10px] uppercase tracking-[0.14em] text-[#46574F] font-semibold block mb-1.5">
                        01 · Scale / Sender
                      </legend>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {AUDIENCE_OPTIONS.map((opt) => {
                          const active = audience === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setAudience(opt.id)}
                              aria-pressed={active}
                              className={`text-left rounded-xl px-4 py-3 border transition-all min-h-[44px] ${
                                active
                                  ? "bg-[#0D1511] text-[#EAE3D5] border-[#0D1511]"
                                  : "bg-[#DFD7C6]/65 text-[#0D1511] border-[#0D1511]/16 hover:border-[#0D1511]/45"
                              }`}
                            >
                              <span className="text-xs font-bold block leading-tight">
                                {opt.label}
                              </span>
                              <span
                                className={`text-[11px] block mt-0.5 leading-tight ${
                                  active ? "text-[#D2DFD6]" : "text-[#46574F]"
                                }`}
                              >
                                {opt.hint}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <fieldset className="space-y-2 border-0 p-0 m-0">
                      <legend className="rcube-mono text-[10px] uppercase tracking-[0.14em] text-[#46574F] font-semibold block mb-1.5">
                        02 · Materials
                      </legend>
                      <div className="flex flex-wrap gap-1.5">
                        {MATERIAL_TAGS.map((tag) => {
                          const active = selectedMaterials.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => toggleMaterial(tag)}
                              aria-pressed={active}
                              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors min-h-[34px] ${
                                active
                                  ? "bg-[#184734] text-[#C8F35B] border-[#184734]"
                                  : "bg-[#EFE9DC] text-[#2B3A32] border-[#0D1511]/18 hover:border-[#0D1511]"
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label
                          htmlFor="rcube-name"
                          className="rcube-mono text-[10px] uppercase tracking-wider text-[#0D1511] font-semibold block"
                        >
                          Name / Organisation
                        </label>
                        <input
                          id="rcube-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name or workplace"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#DFD7C6]/75 border border-[#0D1511]/20 text-sm text-[#0D1511] placeholder:text-[#56665E] focus:bg-[#EFE9DC] focus:border-[#184734] focus:outline-none min-h-[44px]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="rcube-contact"
                          className="rcube-mono text-[10px] uppercase tracking-wider text-[#0D1511] font-semibold block"
                        >
                          Email or Phone
                        </label>
                        <input
                          id="rcube-contact"
                          type="text"
                          required
                          value={contact}
                          onChange={(e) => setContact(e.target.value)}
                          placeholder="Email or phone"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#DFD7C6]/75 border border-[#0D1511]/20 text-sm text-[#0D1511] placeholder:text-[#56665E] focus:bg-[#EFE9DC] focus:border-[#184734] focus:outline-none min-h-[44px]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="rcube-location"
                          className="rcube-mono text-[10px] uppercase tracking-wider text-[#0D1511] font-semibold block"
                        >
                          Location
                        </label>
                        <input
                          id="rcube-location"
                          type="text"
                          required
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="City, locality, or pincode"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#DFD7C6]/75 border border-[#0D1511]/20 text-sm text-[#0D1511] placeholder:text-[#56665E] focus:bg-[#EFE9DC] focus:border-[#184734] focus:outline-none min-h-[44px]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="rcube-quantity"
                          className="rcube-mono text-[10px] uppercase tracking-wider text-[#0D1511] font-semibold block"
                        >
                          Approx. Quantity
                        </label>
                        <input
                          id="rcube-quantity"
                          type="text"
                          required
                          value={quantity}
                          onChange={(e) => setQuantity(e.target.value)}
                          placeholder="e.g. 1 laptop or ~25 kg"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#DFD7C6]/75 border border-[#0D1511]/20 text-sm text-[#0D1511] placeholder:text-[#56665E] focus:bg-[#EFE9DC] focus:border-[#184734] focus:outline-none min-h-[44px]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="rcube-notes"
                        className="rcube-mono text-[10px] uppercase tracking-wider text-[#0D1511] font-semibold block"
                      >
                        Condition &amp; Details
                      </label>
                      <textarea
                        id="rcube-notes"
                        rows={2}
                        required
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Item condition, packaging, or access notes..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#DFD7C6]/75 border border-[#0D1511]/20 text-sm text-[#0D1511] placeholder:text-[#56665E] focus:bg-[#EFE9DC] focus:border-[#184734] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 px-6 rounded-full rcube-btn-primary text-sm font-semibold tracking-wide min-h-[46px]"
                    >
                      Prepare Enquiry Brief
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

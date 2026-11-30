import React from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { ArchitecturalSealBadge, RCubeLogoMark } from "./RCubeIllustrations";

export function ChapterClosingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="rcube-dark-zone rcube-studio-mat-dark bg-[#0D1511] text-[#F6F3EC] pt-14 sm:pt-18 pb-9">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
        {/* Luxury Closing Statement */}
        <div className="pb-9 border-b border-[#F6F3EC]/10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B88C3E] block">
              R CUBE · ONE ECOSYSTEM
            </span>
            <h2 className="rcube-serif text-[clamp(2rem,4.4vw,3.5rem)] leading-[1.03] tracking-[-0.03em] text-white font-normal">
              Let&apos;s give materials{" "}
              <span className="italic text-[#C8F35B]">another life.</span>
            </h2>
          </div>

          <div className="flex items-center gap-4 self-start md:self-auto">
            <div className="hidden sm:block rounded-full overflow-hidden">
              <ArchitecturalSealBadge size={70} tone="dark" />
            </div>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full rcube-btn-lime text-xs font-bold min-h-[44px]"
            >
              <span>Start an Enquiry</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#F6F3EC]/10 items-start">
          <div className="md:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-3">
              <RCubeLogoMark size={30} tone="light" />
              <div>
                <span className="text-sm font-extrabold tracking-[-0.02em] text-white block leading-none">
                  R CUBE
                </span>
                <span className="rcube-mono text-[9.5px] uppercase tracking-[0.16em] text-[#D5E2DA]/70 mt-1 block">
                  Reuse · Reduce · Recycle
                </span>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[#D5E2DA]/78 leading-relaxed max-w-sm">
              Connecting single household items and bulk business lots with suitable collection partners and recovery channels.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <span className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B88C3E] block">
              Sections
            </span>
            <nav aria-label="Footer navigation">
              <ul className="grid grid-cols-2 md:grid-cols-1 gap-y-1.5 gap-x-4 text-xs sm:text-sm text-[#D5E2DA]/85">
                <li>
                  <a href="#top" className="hover:text-[#C8F35B] transition-colors">
                    Specimen Archive
                  </a>
                </li>
                <li>
                  <a href="#anatomy" className="hover:text-[#C8F35B] transition-colors">
                    Material Anatomy
                  </a>
                </li>
                <li>
                  <a href="#materials" className="hover:text-[#C8F35B] transition-colors">
                    Materials
                  </a>
                </li>
                <li>
                  <a href="#approach" className="hover:text-[#C8F35B] transition-colors">
                    Unified Scale &amp; R³
                  </a>
                </li>
                <li>
                  <a href="#journey" className="hover:text-[#C8F35B] transition-colors">
                    Product Vision
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-[#C8F35B] transition-colors">
                    Enquire
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <span className="rcube-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B88C3E] block">
              Concept &amp; Scope
            </span>
            <p className="text-xs text-[#D5E2DA]/72 leading-relaxed">
              Automated recognition, live matching, and tracking are planned capabilities. Public enquiries create a local text brief only; collection terms depend on eligibility and confirmed arrangements. External facilities handle smelting and specialised processing.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-between items-center gap-4 text-xs rcube-mono text-[#D5E2DA]/70">
          <div>© {year} R CUBE. All rights reserved.</div>
          <div className="flex items-center gap-4">
            <span>Reuse · Reduce · Recycle</span>
            <a
              href="#top"
              aria-label="Back to top"
              className="w-9 h-9 rounded-full bg-[#162820] border border-[#F6F3EC]/16 hover:border-[#C8F35B] text-[#C8F35B] grid place-items-center transition-transform hover:-translate-y-0.5"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

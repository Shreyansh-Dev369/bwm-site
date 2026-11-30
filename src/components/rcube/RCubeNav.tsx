"use client";

import React, { useEffect, useRef, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { RCubeLogoMark } from "./RCubeIllustrations";

const NAV_ITEMS = [
  { href: "#anatomy", label: "Anatomy" },
  { href: "#materials", label: "Materials" },
  { href: "#approach", label: "Unified Scale" },
  { href: "#journey", label: "Vision" },
  { href: "#contact", label: "Enquire" },
];

export function RCubeNav() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const firstLinkRef = useRef<HTMLAnchorElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const bar = progressRef.current;
      if (!bar) return;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    firstLinkRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        toggleBtnRef.current?.focus();
        return;
      }

      if (e.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  return (
    <header className="sticky top-0 z-50 bg-[#F6F3EC]/88 backdrop-blur-md border-b border-[#0D1511]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-[70px] flex items-center justify-between gap-4">
        <a
          href="#top"
          className="inline-flex items-center gap-3 group min-h-[44px]"
          aria-label="R Cube Home"
        >
          <RCubeLogoMark
            size={32}
            tone="dark"
            className="transition-transform duration-300 group-hover:scale-105 shrink-0"
          />
          <div className="flex flex-col">
            <span className="text-[14.5px] font-extrabold tracking-[-0.02em] text-[#0D1511] leading-none">
              R CUBE
            </span>
            <span className="rcube-mono text-[9px] tracking-[0.16em] uppercase text-[#56665E] mt-1">
              Reuse · Reduce · Recycle
            </span>
          </div>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-8 text-[12.5px] font-semibold tracking-wide text-[#37453E]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="py-2 hover:text-[#0D1511] transition-colors relative after:content-[''] after:absolute after:left-0 after:bottom-1 after:w-0 after:h-[1px] after:bg-[#0D1511] hover:after:w-full after:transition-all after:duration-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href="#contact"
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full rcube-btn-primary text-xs font-semibold tracking-wide min-h-[40px]"
          >
            <span>Start an Enquiry</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>

          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] p-2.5 rounded-xl border border-[#0D1511]/16 text-[#0D1511] bg-white/75 hover:bg-white transition-colors"
            aria-expanded={drawerOpen}
            aria-controls="rcube-mobile-drawer"
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Zero-rerender GPU scroll progress hairline */}
      <div className="h-[1.5px] w-full bg-[#0D1511]/8 overflow-hidden" aria-hidden="true">
        <div
          ref={progressRef}
          className="h-full w-full bg-[#1E4D3B] origin-left"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {drawerOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 top-[72px] z-40 bg-[#0D1511]/30 backdrop-blur-[2px]"
            aria-hidden="true"
            onClick={() => {
              setDrawerOpen(false);
              toggleBtnRef.current?.focus();
            }}
          />
          <div
            ref={drawerRef}
            id="rcube-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation Menu"
            className="lg:hidden relative z-50 bg-[#F6F3EC] border-b border-[#0D1511]/14 px-4 sm:px-6 py-5 shadow-xl"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#0D1511]/10">
              {NAV_ITEMS.map((item, idx) => (
                <a
                  key={item.href}
                  ref={idx === 0 ? firstLinkRef : undefined}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className="py-3.5 text-base font-semibold text-[#0D1511] flex items-center justify-between min-h-[44px]"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#37453E]" aria-hidden="true" />
                </a>
              ))}
            </nav>
            <div className="pt-4">
              <a
                href="#contact"
                onClick={() => setDrawerOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-full rcube-btn-primary text-sm font-semibold min-h-[48px]"
              >
                <span>Start an Enquiry</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </>
      )}
    </header>
  );
}

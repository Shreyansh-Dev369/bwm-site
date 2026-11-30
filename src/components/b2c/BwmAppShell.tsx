"use client";

import React, { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { AmbientMaterialBackground } from "@/components/ambient-material-background";

export interface BwmNavItem<T extends string = string> {
  id: T;
  label: string;
  icon: LucideIcon;
  badge?: number;
}

interface BwmAppShellProps<T extends string> {
  header: React.ReactNode;
  headerVariant?: "light" | "forest";
  navItems: Array<BwmNavItem<T>>;
  activeTab: T;
  onSelectTab: (tab: T) => void;
  accent?: "emerald" | "amber";
  children: React.ReactNode;
}

/**
 * Shared mobile-first application shell for Customer & B2C Partner experiences.
 * Solves bottom navigation overlap at the layout root:
 * - Content always clears the fixed navigation bar + safe-area-inset-bottom.
 * - Automatically tucks the bottom bar away when a mobile soft keyboard opens.
 * - Adapts cleanly across 320px phones, tablets, desktops, and landscape views.
 */
export function BwmAppShell<T extends string>({
  header,
  headerVariant = "light",
  navItems,
  activeTab,
  onSelectTab,
  accent = "emerald",
  children,
}: BwmAppShellProps<T>) {
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) return;
    const vv = window.visualViewport;
    const baseline = Math.max(window.innerHeight, vv.height);

    const handleResize = () => {
      // Only treat as an open software keyboard on touch/narrow viewports
      const isNarrow = window.innerWidth <= 900;
      const heightDrop = baseline - vv.height;
      setKeyboardOpen(isNarrow && heightDrop > 150);
    };

    vv.addEventListener("resize", handleResize);
    return () => vv.removeEventListener("resize", handleResize);
  }, []);

  const colsClass =
    navItems.length === 4 ? "grid-cols-4" : navItems.length === 5 ? "grid-cols-5" : "grid-cols-3";

  return (
    <div className="bwm-b2c-shell relative">
      <AmbientMaterialBackground
        intensity={headerVariant === "forest" ? "vendor" : "customer"}
      />
      <header
        className={`bwm-safe-header sticky top-0 z-30 border-b px-3.5 pb-2.5 sm:px-6 transition-colors ${
          headerVariant === "forest"
            ? "border-[#244339] bg-[#152922] text-white"
            : "border-[#e6dfd3] bg-[#faf8f5]/95 text-[#14261f] backdrop-blur-md"
        }`}
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col gap-2">
            <div>{header}</div>
            
            {/* Desktop Navigation Tabs — visible on md and up */}
            <div className="hidden md:flex items-center justify-between border-t pt-2.5 mt-1 border-black/5 dark:border-white/10">
              <nav aria-label="Desktop workspace navigation" className="flex items-center gap-1.5">
                {navItems.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  const activeDesktopClass =
                    headerVariant === "forest"
                      ? "bg-[#234c42] text-[#4ade80] shadow-sm"
                      : accent === "amber"
                      ? "bg-[#fef3c7] text-[#b45309] font-bold shadow-xs"
                      : "bg-[#eaf6ef] text-[#15803d] font-bold shadow-xs";

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onSelectTab(tab.id)}
                      aria-current={active ? "page" : undefined}
                      className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        active
                          ? activeDesktopClass
                          : headerVariant === "forest"
                          ? "text-[#a7c7ba] hover:text-white hover:bg-white/5"
                          : "text-[#54665f] hover:text-[#152922] hover:bg-black/5"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={active ? 2.2 : 1.8} />
                      <span>{tab.label}</span>
                      {tab.badge ? (
                        <span
                          className={`inline-flex items-center justify-center px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                            headerVariant === "forest"
                              ? "bg-[#4ade80] text-[#0f2018]"
                              : "bg-[#b45309] text-white"
                          }`}
                        >
                          {tab.badge > 99 ? "99+" : tab.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2 text-xs text-[#54665f]">
                <span className="inline-block w-2 h-2 rounded-full bg-[#15803d] animate-pulse" />
                <span className="font-medium">Live sync active</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main
        className="bwm-b2c-main relative z-10 mx-auto max-w-7xl px-3.5 pt-4 sm:px-6 sm:pt-6 md:pb-12"
        style={
          keyboardOpen
            ? { paddingBottom: "calc(1.5rem + env(safe-area-inset-bottom, 0px))" }
            : undefined
        }
      >
        {children}
      </main>

      {/* Mobile-only Bottom Navigation — hidden on md and up */}
      {!keyboardOpen && (
        <nav
          aria-label="Primary mobile app navigation"
          className="bwm-safe-bottom-nav md:hidden fixed right-0 bottom-0 left-0 z-40 border-t border-[#e6dfd3] bg-white/95 backdrop-blur-md"
        >
          <div className={`mx-auto grid max-w-md ${colsClass} items-stretch`}>
            {navItems.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              const pillActiveClass =
                accent === "amber"
                  ? "bg-[#fef3c7] text-[#b45309]"
                  : "bg-[#dcfce7] text-[#15803d]";

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  aria-current={active ? "page" : undefined}
                  className={`bwm-touch-btn relative flex min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[10px] leading-tight sm:px-1 sm:text-[11px] transition-colors ${
                    active ? "font-bold text-[#152922]" : "font-medium text-[#54665f]"
                  }`}
                >
                  <span
                    className={`relative flex h-7 w-10 items-center justify-center rounded-full sm:w-11 transition-colors ${
                      active ? pillActiveClass : "text-[#54665f]"
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.25 : 1.9} />
                    {tab.badge ? (
                      <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#b45309] px-1 text-[10px] font-bold text-white">
                        {tab.badge > 99 ? "99+" : tab.badge}
                      </span>
                    ) : null}
                  </span>
                  <span className="whitespace-nowrap tracking-tight">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}

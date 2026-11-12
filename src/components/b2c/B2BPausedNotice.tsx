"use client";

import Link from "next/link";
import { ArrowLeft, PauseCircle, Recycle, Truck } from "lucide-react";

import "./bwm-b2c.css";

export function B2BPausedNotice({ contextLabel = "R CUBE B2B & Corporate Operations" }: { contextLabel?: string }) {
  return (
    <div className="bwm-b2c-shell min-h-[100dvh] justify-center bg-[#faf8f5] px-4 py-10 text-[#14261f] sm:px-6">
      <div className="mx-auto w-full max-w-xl rounded-3xl border border-[#e6dfd3] bg-white p-6 shadow-[0_6px_24px_rgba(21,41,34,0.05)] sm:p-10">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#fdf4ea] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#b45309]">
          <PauseCircle className="h-4 w-4" />
          <span>Active Product Focus: B2C Only</span>
        </div>

        <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#152922] sm:text-3xl">
          {contextLabel} are currently paused
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[#54665f] sm:text-base">
          BWM by R-Cube (R3) is focused exclusively on on-demand doorstep pickups for individual households and
          residents — photograph items, get indicative estimates, match with a capacity-verified nearby
          partner, track your driver, verify weights on arrival, and settle seamlessly.
        </p>

        <div className="mt-6 rounded-2xl bg-[#faf8f5] p-4 text-xs leading-relaxed text-[#54665f]">
          Corporate bulk auctions, enterprise RFQs, and B2B vendor operations remain preserved and
          safely paused until the next phase.
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <Link
            href="/dashboard/user"
            className="bwm-touch-btn bwm-btn-dark inline-flex items-center justify-center gap-2 rounded-xl bg-[#152922] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#1e3a31]"
          >
            <Recycle className="h-4 w-4" />
            <span>Sell Household Items</span>
          </Link>
          <Link
            href="/dashboard/vendor/b2c"
            className="bwm-touch-btn inline-flex items-center justify-center gap-2 rounded-xl bg-[#eef4f1] px-5 py-3 text-sm font-semibold text-[#152922] transition hover:bg-[#e1ece7]"
          >
            <Truck className="h-4 w-4" />
            <span>B2C Partner App</span>
          </Link>
        </div>

        <div className="mt-6 border-t border-[#efe9de] pt-4">
          <Link
            href="/"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#54665f] hover:text-[#152922]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to BWM Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

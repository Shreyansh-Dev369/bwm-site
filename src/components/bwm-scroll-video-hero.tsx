"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { ArrowRight, Zap, ShieldCheck, Sparkles, Smartphone, Building2, Lock, Unlock } from "lucide-react";
import Link from "next/link";

export function BWMScrollVideoHero() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);

  const [isReady, setIsReady] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isLocked, setIsLocked] = useState(true);
  const [activeStage, setActiveStage] = useState(0);

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);

  // 1. Smooth RAF Lerp Loop for 60FPS Video Seeking & Progress Sync
  useEffect(() => {
    let active = true;

    const loop = () => {
      if (!active) return;

      const target = targetProgressRef.current;
      const current = currentProgressRef.current;
      const diff = target - current;

      if (Math.abs(diff) > 0.0001) {
        const next = current + diff * 0.14; // Responsive velocity lerp
        currentProgressRef.current = next;
        setScrollProgress(next);

        // Map progress (0 -> 1) directly to video currentTime
        const video = videoRef.current;
        if (video && video.duration && !isNaN(video.duration)) {
          const seekTime = next * video.duration;
          if (Math.abs(video.currentTime - seekTime) > 0.03) {
            video.currentTime = seekTime;
          }
        }

        // Update Progress UI Bar
        const pct = Math.round(next * 100);
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${pct}%`;
        }
        if (progressTextRef.current) {
          progressTextRef.current.textContent = `${pct}%`;
        }

        // Update Active Stage Card
        const stage = Math.min(3, Math.floor(next * 4));
        setActiveStage(stage);
      }

      rafIdRef.current = requestAnimationFrame(loop);
    };

    rafIdRef.current = requestAnimationFrame(loop);

    return () => {
      active = false;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  // 2. Strict Scroll-Freeze Hijack Engine: Locks page scroll until video reaches 100% (down) or 0% (up)
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let isSectionInView = false;

    // Check if section is centered / active in viewport
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isSectionInView = entry.isIntersecting && entry.intersectionRatio >= 0.7;
        });
      },
      { threshold: [0.1, 0.5, 0.7, 0.9, 1.0] }
    );

    observer.observe(section);

    // Wheel Event Listener: Hijacks wheel scrolling when locked
    const handleWheel = (e: WheelEvent) => {
      const rect = section.getBoundingClientRect();
      const inViewport = rect.top <= 10 && rect.bottom >= window.innerHeight - 10;

      if (!inViewport) return;

      const isScrollingDown = e.deltaY > 0;
      const isScrollingUp = e.deltaY < 0;
      const currentProg = targetProgressRef.current;

      // Lock conditions:
      // - Scrolling DOWN while progress < 1.0 => Freeze page, advance video
      // - Scrolling UP while progress > 0.0 => Freeze page, reverse video
      if ((isScrollingDown && currentProg < 0.999) || (isScrollingUp && currentProg > 0.001)) {
        e.preventDefault(); // FREEZE PAGE SCROLL COMPLETELY

        // Proportional velocity scrub (faster scroll = faster video playback)
        const sensitivity = 0.0018;
        const deltaProgress = e.deltaY * sensitivity;
        const nextProgress = Math.max(0, Math.min(1, currentProg + deltaProgress));

        targetProgressRef.current = nextProgress;
        setIsLocked(true);
      } else if (isScrollingDown && currentProg >= 0.999) {
        setIsLocked(false); // Unlocks scroll down to rest of page
      } else if (isScrollingUp && currentProg <= 0.001) {
        setIsLocked(false); // Unlocks scroll up above hero
      }
    };

    // Touch Event Hijack for mobile touch scrubbing
    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchStartY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      const rect = section.getBoundingClientRect();
      const inViewport = rect.top <= 10 && rect.bottom >= window.innerHeight - 10;
      if (!inViewport || e.touches.length === 0) return;

      const touchY = e.touches[0].clientY;
      const deltaY = touchStartY - touchY;
      touchStartY = touchY;

      const isScrollingDown = deltaY > 0;
      const isScrollingUp = deltaY < 0;
      const currentProg = targetProgressRef.current;

      if ((isScrollingDown && currentProg < 0.999) || (isScrollingUp && currentProg > 0.001)) {
        if (e.cancelable) e.preventDefault();

        const sensitivity = 0.003;
        const deltaProgress = deltaY * sensitivity;
        const nextProgress = Math.max(0, Math.min(1, currentProg + deltaProgress));

        targetProgressRef.current = nextProgress;
        setIsLocked(true);
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      observer.disconnect();
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  const stages = [
    {
      step: "01 / 04",
      tag: "AUTOMATED FACILITY",
      title: "CPCB-Certified Infrastructure",
      desc: "Pan-India robotic scrap sorting, shredded non-ferrous recovery, and zero-landfill electronic material processing.",
      stat1: "1,200 MT/Mo",
      stat2: "99.8% Purity"
    },
    {
      step: "02 / 04",
      tag: "MATERIAL INTELLIGENCE",
      title: "AI Circuit & Metal Scanning",
      desc: "Spectrometric real-time identification of gold, copper, aluminum, and rare-earth components across e-waste batches.",
      stat1: "< 2.5s Scan",
      stat2: "99.4% Accuracy"
    },
    {
      step: "03 / 04",
      tag: "DUAL PORTAL APPS",
      title: "User & Vendor Digital Control",
      desc: "Seamless real-time mobile portals for doorstep scrap booking, live weight telemetry, and instant UPI payouts.",
      stat1: "Mobile Apps",
      stat2: "Live Telemetry"
    },
    {
      step: "04 / 04",
      tag: "CIRCULAR MARKETPLACE",
      title: "Instant B2B & B2C Payouts",
      desc: "Direct transparent UPI & NEFT liquidations backed by live commodity market index pricing for scrap & IT gear.",
      stat1: "< 60s Payout",
      stat2: "10,000+ Vendors"
    }
  ];

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen overflow-hidden bg-[#08120e]"
      style={{ margin: 0, padding: 0 }}
    >
      {/* HTML5 Video Layer */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
        style={{
          filter: "contrast(1.08) brightness(0.95) saturate(1.15)",
          opacity: isReady ? 1 : 0.85
        }}
        src="/videos/bwm-brand-showcase-merged.mp4"
        muted
        playsInline
        preload="auto"
        onLoadedData={() => setIsReady(true)}
      />

      {/* Recykal Soft Light Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(circle at center, transparent 35%, rgba(8, 18, 14, 0.6) 75%, rgba(8, 18, 14, 0.94) 100%),
            linear-gradient(to bottom, rgba(8, 18, 14, 0.8) 0%, transparent 20%, transparent 80%, rgba(8, 18, 14, 0.95) 100%)
          `
        }}
      />

      {/* Tech Grid Pattern */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(74, 222, 128, 0.04) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(74, 222, 128, 0.04) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px"
        }}
      />

      {/* Top Telemetry & Scroll Lock Indicator */}
      <div className="absolute top-6 left-6 right-6 z-20 flex justify-between items-center max-w-7xl mx-auto pointer-events-none">
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0d221b]/85 border border-[#4ade80]/40 backdrop-blur-md text-[#4ade80] text-xs font-extrabold tracking-wider shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#4ade80] shadow-[0_0_8px_#4ade80] animate-pulse" />
            BWM SCROLL-LOCKED HERO · 4K
          </div>
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0d221b]/75 border border-[#38bdf8]/30 backdrop-blur-md text-[#38bdf8] text-xs font-bold">
            <ShieldCheck size={14} /> CPCB Certified Recycler
          </div>
        </div>

        {/* Lock / Unlock Status Pill */}
        <div className="flex items-center gap-2">
          <div
            className={`px-3 py-1.5 rounded-full backdrop-blur-md text-xs font-mono font-bold flex items-center gap-2 transition-colors duration-300 ${
              isLocked
                ? "bg-emerald-950/80 border border-emerald-500/40 text-emerald-400"
                : "bg-sky-950/80 border border-sky-500/40 text-sky-400"
            }`}
          >
            {isLocked ? <Lock size={13} /> : <Unlock size={13} />}
            <span>{isLocked ? "PAGE SCROLL FROZEN" : "UNLOCKED ✓"}</span>
            <span ref={progressTextRef} className="px-2 py-0.5 rounded bg-white/10 text-white">
              0%
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Overlay */}
      <div className="absolute inset-0 z-10 flex items-center px-6 sm:px-12 max-w-7xl mx-auto">
        <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Left Column: Headline */}
          <div className="md:col-span-7">
            <div className="inline-flex items-center gap-2 text-[#4ade80] text-xs font-extrabold uppercase tracking-widest mb-3">
              <Sparkles size={14} /> CIRCULAR METALS &amp; E-WASTE RECYCLING
            </div>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white leading-none tracking-tight drop-shadow-md">
              Empowering India&apos;s <br />
              <span className="bg-gradient-to-r from-[#4ade80] via-[#2dd4bf] to-[#38bdf8] bg-clip-text text-transparent">
                Digital Material Future
              </span>
            </h1>
            <p className="mt-4 text-emerald-100/80 text-sm sm:text-base max-w-lg leading-relaxed font-medium">
              Scroll down to scrub seamlessly forward through our automated recycling facilities. The faster you scroll, the faster the video plays. Page scroll unlocks once video reaches 100%.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="#rates"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-700 to-emerald-500 text-slate-950 font-black text-sm shadow-lg shadow-emerald-500/25 hover:scale-105 transition-transform"
              >
                <Zap size={16} className="fill-slate-950" /> Explore Live Rates <ArrowRight size={16} />
              </Link>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-white font-bold text-sm backdrop-blur-md hover:bg-white/20 transition-colors"
              >
                Schedule Pickup
              </a>
            </div>
          </div>

          {/* Right Column: Dynamic Stage Card & Dual Portal Showcase */}
          <div className="md:col-span-5 flex flex-col items-end gap-4">
            {/* Dual App Showcase Badge when on Stage 2 (0.50 -> 0.75 progress) */}
            {activeStage === 2 && (
              <div className="w-full max-w-md bg-[#0d221b]/90 border border-[#4ade80]/40 rounded-2xl p-4 shadow-2xl backdrop-blur-xl animate-fadeIn">
                <div className="flex items-center gap-2 text-[#4ade80] text-xs font-bold mb-2">
                  <Smartphone size={15} /> <Building2 size={15} /> Integrated B2C User &amp; B2B Vendor Apps
                </div>
                <div className="relative rounded-xl overflow-hidden border border-white/10 shadow-inner">
                  <img
                    src="/images/bwm_dual_apps_showcase.png"
                    alt="BWM Mobile Apps Showcase"
                    className="w-full h-32 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d221b] via-transparent to-transparent opacity-80" />
                </div>
              </div>
            )}

            {/* Dynamic Stage Progression Card */}
            <div className="w-full max-w-md bg-[#0d221b]/85 border border-[#4ade80]/35 rounded-2xl p-6 shadow-2xl backdrop-blur-xl transition-all duration-300">
              <div className="flex justify-between items-center mb-3">
                <span className="px-3 py-1 rounded-full bg-[#4ade80]/15 border border-[#4ade80]/30 text-[#4ade80] text-xs font-black tracking-wider">
                  {stages[activeStage].tag}
                </span>
                <span className="text-xs font-mono font-bold text-emerald-200/60">
                  {stages[activeStage].step}
                </span>
              </div>
              <h3 className="text-xl font-black text-white tracking-tight">
                {stages[activeStage].title}
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-emerald-100/70 leading-relaxed font-medium">
                {stages[activeStage].desc}
              </p>
              <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-3">
                <div className="bg-white/5 border border-white/10 rounded-lg p-2.5">
                  <span className="text-[10px] font-bold text-emerald-300/60 uppercase block">SPECIFICATION</span>
                  <strong className="text-sm font-black text-[#4ade80]">{stages[activeStage].stat1}</strong>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-lg p-2.5">
                  <span className="text-[10px] font-bold text-emerald-300/60 uppercase block">PERFORMANCE</span>
                  <strong className="text-sm font-black text-[#4ade80]">{stages[activeStage].stat2}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar & Scroll Hijack Status (Bottom) */}
      <div className="absolute bottom-0 left-0 right-0 z-20">
        {/* Scroll Guidance Pill */}
        <div className="flex justify-center pb-4 pointer-events-none">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0d221b]/90 border border-[#4ade80]/40 backdrop-blur-md text-white text-xs font-extrabold shadow-xl">
            <span className="text-[#4ade80] animate-bounce">
              {scrollProgress >= 0.99 ? "✓" : "↓"}
            </span>
            <span>
              {scrollProgress >= 0.99
                ? "VIDEO COMPLETE · SCROLL DOWN TO CONTINUE PAGE"
                : "SCROLL DOWN TO SCRUB FORWARD · SCROLL UP TO SCRUB BACKWARD"}
            </span>
          </div>
        </div>

        {/* Master Progress Bar */}
        <div className="w-full h-1.5 bg-white/15 relative">
          <div
            ref={progressBarRef}
            className="h-full bg-gradient-to-r from-emerald-600 via-[#4ade80] to-sky-400 transition-none shadow-[0_0_12px_#4ade80]"
            style={{ width: "0%" }}
          />
        </div>
      </div>
    </section>
  );
}

export default BWMScrollVideoHero;

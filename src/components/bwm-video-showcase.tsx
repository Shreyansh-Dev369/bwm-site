"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Sparkles,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Activity,
  Cpu,
  RefreshCw,
  Globe,
  Flame,
  Clock
} from "lucide-react";
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from "framer-motion";

export function BWMVideoShowcaseExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLInputElement>(null);
  const currentTimeTextRef = useRef<HTMLSpanElement>(null);
  const durationTimeTextRef = useRef<HTMLSpanElement>(null);

  // Video State Management (Lightweight state only for UI toggles)
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [activeTab, setActiveTab] = useState<"merged" | "scene1" | "scene2">("merged");
  const [isHovered, setIsHovered] = useState(false);

  // Video source resolution
  const videoSources = {
    merged: "/videos/bwm-brand-showcase-merged.mp4",
    scene1: "/videos/scene-1-infrastructure.mp4",
    scene2: "/videos/scene-2-digital-transformation.mp4"
  };

  const currentSource = videoSources[activeTab];

  // Framer Motion Scroll-Driven Animations - Ultra Optimized GPU Springs
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 28, restDelta: 0.001 });

  const scale = useTransform(smoothProgress, [0, 0.4, 0.8, 1], [0.94, 1, 1, 0.96]);
  const opacity = useTransform(smoothProgress, [0, 0.2, 0.85, 1], [0.5, 1, 1, 0.7]);
  const videoY = useTransform(smoothProgress, [0, 0.5, 1], [30, 0, -20]);

  // Helper to format seconds into mm:ss
  const formatTime = useCallback((secs: number) => {
    if (isNaN(secs)) return "0:00";
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }, []);

  // ZERO-LAG Direct DOM Time Update (Prevents 60 React state re-renders per second)
  const lastUpdateRef = useRef<number>(0);
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const now = performance.now();
    // Throttle DOM updates to max ~30fps for input slider & timer text to ensure zero lag
    if (now - lastUpdateRef.current < 33) return;
    lastUpdateRef.current = now;

    const cur = video.currentTime;
    const dur = video.duration || 1;
    const pct = (cur / dur) * 100;

    if (progressBarRef.current) {
      progressBarRef.current.value = String(pct);
      progressBarRef.current.style.background = `linear-gradient(to right, #4ade80 ${pct}%, rgba(255, 255, 255, 0.2) ${pct}%)`;
    }

    if (currentTimeTextRef.current) {
      currentTimeTextRef.current.textContent = formatTime(cur);
    }
    if (durationTimeTextRef.current && !isNaN(dur)) {
      durationTimeTextRef.current.textContent = formatTime(dur);
    }
  };

  // Toggle Play / Pause
  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    }
  };

  // Toggle Sound
  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  // Timeline Scrubbing
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (videoRef.current) {
      const dur = videoRef.current.duration || 1;
      const seekTime = (val / 100) * dur;
      videoRef.current.currentTime = seekTime;
      if (currentTimeTextRef.current) {
        currentTimeTextRef.current.textContent = formatTime(seekTime);
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.background = `linear-gradient(to right, #4ade80 ${val}%, rgba(255, 255, 255, 0.2) ${val}%)`;
      }
    }
  };

  // Toggle Fullscreen
  const toggleFullscreen = () => {
    if (containerRef.current) {
      if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  // Switch video tab smoothly
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  }, [activeTab]);

  return (
    <section
      ref={containerRef}
      style={{
        position: "relative",
        background: "linear-gradient(180deg, #0d1e18 0%, #0c201f 35%, #132b2a 70%, #0b1915 100%)",
        padding: "clamp(60px, 9vw, 120px) 0",
        color: "#f4fbf7",
        overflow: "hidden",
        borderTop: "2px solid #1a3a32",
        borderBottom: "2px solid #1a3a32",
        contain: "content"
      }}
    >
      {/* Background GPU-Accelerated Glow Layers */}
      <div
        style={{
          position: "absolute",
          top: "15%",
          left: "50%",
          transform: "translateX(-50%) translateZ(0)",
          width: "min(950px, 90vw)",
          height: 480,
          background: "radial-gradient(circle, rgba(74, 222, 128, 0.16) 0%, rgba(21, 128, 61, 0.08) 45%, rgba(12, 32, 31, 0) 75%)",
          pointerEvents: "none",
          zIndex: 1,
          willChange: "opacity"
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "10%",
          right: "8%",
          width: 420,
          height: 420,
          background: "radial-gradient(circle, rgba(56, 189, 248, 0.12) 0%, rgba(12, 32, 31, 0) 70%)",
          pointerEvents: "none",
          zIndex: 1,
          willChange: "opacity"
        }}
      />

      {/* Hardware-Accelerated Pattern Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            linear-gradient(to right, rgba(74, 222, 128, 0.035) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(74, 222, 128, 0.035) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
          pointerEvents: "none",
          zIndex: 1
        }}
      />

      <div className="container" style={{ position: "relative", zIndex: 10 }}>
        {/* Section Header */}
        <div style={{ textAlign: "center", maxWidth: 840, margin: "0 auto 48px" }}>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 16px",
              borderRadius: 999,
              background: "rgba(74, 222, 128, 0.1)",
              border: "1px solid rgba(74, 222, 128, 0.3)",
              color: "#4ade80",
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              marginBottom: 16,
              boxShadow: "0 0 20px rgba(74, 222, 128, 0.15)"
            }}
          >
            <Sparkles size={14} color="#4ade80" /> BWM CINEMATIC BRAND SHOWCASE · CPCB CERTIFIED
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.08 }}
            style={{
              fontFamily: "var(--font-display), Georgia, serif",
              fontSize: "clamp(34px, 4.5vw, 64px)",
              lineHeight: 1.05,
              fontWeight: 520,
              letterSpacing: "-0.04em",
              margin: "0 0 18px",
              color: "#ffffff"
            }}
          >
            Engineering Next-Gen <br />
            <span
              style={{
                background: "linear-gradient(135deg, #4ade80 0%, #2dd4bf 50%, #38bdf8 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: 800
              }}
            >
              Circular Sustainability &amp; E-Waste ITAD
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            style={{
              fontSize: "clamp(15px, 1.8vw, 18px)",
              color: "#9ab5aa",
              lineHeight: 1.6,
              margin: "0 auto",
              maxWidth: 680
            }}
          >
            Explore our automated high-throughput e-waste processing facility, certified data destruction, and pan-India digital circular recycling platform in action.
          </motion.p>

          {/* Interactive Scene Switcher Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            style={{
              display: "inline-flex",
              gap: 6,
              padding: 6,
              marginTop: 28,
              borderRadius: 16,
              background: "rgba(18, 38, 30, 0.9)",
              border: "1.5px solid rgba(74, 222, 128, 0.25)",
              boxShadow: "0 12px 30px rgba(0, 0, 0, 0.4)"
            }}
          >
            <button
              type="button"
              onClick={() => setActiveTab("merged")}
              style={{
                padding: "8px 18px",
                borderRadius: 12,
                fontSize: 13,
                fontWeight: 900,
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                background: activeTab === "merged" ? "linear-gradient(135deg, #15803d 0%, #4ade80 100%)" : "transparent",
                color: activeTab === "merged" ? "#0f2018" : "#a3b8af",
                boxShadow: activeTab === "merged" ? "0 4px 15px rgba(74, 222, 128, 0.35)" : "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 6
              }}
            >
              <Zap size={14} color={activeTab === "merged" ? "#0f2018" : "#4ade80"} /> Full Merged Film (20s)
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("scene1")}
              style={{
                padding: "8px 18px",
                borderRadius: 12,
                fontSize: 13,
                fontWeight: 900,
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                background: activeTab === "scene1" ? "linear-gradient(135deg, #15803d 0%, #4ade80 100%)" : "transparent",
                color: activeTab === "scene1" ? "#0f2018" : "#a3b8af",
                boxShadow: activeTab === "scene1" ? "0 4px 15px rgba(74, 222, 128, 0.35)" : "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 6
              }}
            >
              <Cpu size={14} color={activeTab === "scene1" ? "#0f2018" : "#4ade80"} /> Scene 1: Smart Recycling
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("scene2")}
              style={{
                padding: "8px 18px",
                borderRadius: 12,
                fontSize: 13,
                fontWeight: 900,
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                background: activeTab === "scene2" ? "linear-gradient(135deg, #15803d 0%, #4ade80 100%)" : "transparent",
                color: activeTab === "scene2" ? "#0f2018" : "#a3b8af",
                boxShadow: activeTab === "scene2" ? "0 4px 15px rgba(74, 222, 128, 0.35)" : "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 6
              }}
            >
              <Globe size={14} color={activeTab === "scene2" ? "#0f2018" : "#38bdf8"} /> Scene 2: Enterprise Portal
            </button>
          </motion.div>
        </div>

        {/* The Main Video Container with GPU Acceleration */}
        <motion.div
          style={{
            scale,
            opacity,
            y: videoY,
            position: "relative",
            maxWidth: 1120,
            margin: "0 auto",
            willChange: "transform, opacity",
            transformStyle: "preserve-3d"
          }}
        >
          <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            style={{
              position: "relative",
              borderRadius: 24,
              overflow: "hidden",
              border: "2px solid rgba(74, 222, 128, 0.4)",
              background: "#081410",
              boxShadow: "0 35px 80px rgba(0, 0, 0, 0.7), 0 0 50px rgba(74, 222, 128, 0.25)",
              contain: "paint"
            }}
          >
            {/* HTML5 Video Element with GPU Layer Decoding */}
            <video
              ref={videoRef}
              src={currentSource}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              preload="metadata"
              onTimeUpdate={handleTimeUpdate}
              onClick={togglePlay}
              style={{
                width: "100%",
                height: "auto",
                aspectRatio: "16/9",
                display: "block",
                objectFit: "cover",
                cursor: "pointer",
                transform: "translateZ(0)",
                backfaceVisibility: "hidden"
              }}
            />

            {/* Subtle Gradient Overlays for Video Vignette */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "radial-gradient(circle at center, transparent 55%, rgba(6, 18, 14, 0.45) 100%)",
                pointerEvents: "none"
              }}
            />

            {/* Top Bar Floating Badges: Live Stream Telemetry */}
            <div
              style={{
                position: "absolute",
                top: 20,
                left: 20,
                right: 20,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                zIndex: 20,
                pointerEvents: "none"
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 14px",
                  borderRadius: 99,
                  background: "rgba(12, 28, 22, 0.85)",
                  border: "1px solid rgba(74, 222, 128, 0.35)",
                  fontSize: 11,
                  fontWeight: 900,
                  color: "#e8f7f0"
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#4ade80",
                    boxShadow: "0 0 8px #4ade80",
                    animation: "bwmGlowPulse 1.5s ease-in-out infinite"
                  }}
                />
                LIVE RECYCLING PLANT STREAM · MUMBAI HUB #01
              </div>

              <div style={{ pointerEvents: "auto" }}>
                <span
                  style={{
                    padding: "6px 12px",
                    borderRadius: 99,
                    background: "rgba(12, 28, 22, 0.85)",
                    border: "1px solid rgba(56, 189, 248, 0.35)",
                    fontSize: 11,
                    fontWeight: 800,
                    color: "#38bdf8",
                    display: "flex",
                    alignItems: "center",
                    gap: 5
                  }}
                >
                  <ShieldCheck size={13} color="#38bdf8" /> CPCB Form-6 Manifest Active
                </span>
              </div>
            </div>

            {/* Play / Pause Big Center Button Overlay */}
            <AnimatePresence>
              {(!isPlaying || isHovered) && (
                <motion.button
                  type="button"
                  onClick={togglePlay}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.18 }}
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: 74,
                    height: 74,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, rgba(21, 128, 61, 0.92) 0%, rgba(74, 222, 128, 0.92) 100%)",
                    border: "2px solid #ffffff",
                    color: "#0c201f",
                    display: "grid",
                    placeItems: "center",
                    cursor: "pointer",
                    boxShadow: "0 0 35px rgba(74, 222, 128, 0.6), 0 10px 25px rgba(0, 0, 0, 0.5)",
                    zIndex: 25
                  }}
                >
                  {isPlaying ? <Pause size={30} fill="#0c201f" /> : <Play size={30} fill="#0c201f" style={{ marginLeft: 3 }} />}
                </motion.button>
              )}
            </AnimatePresence>

            {/* Bottom Floating Control Bar */}
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                padding: "24px 20px 16px",
                background: "linear-gradient(to top, rgba(6, 18, 14, 0.95) 0%, rgba(6, 18, 14, 0.6) 60%, transparent 100%)",
                zIndex: 20,
                display: "flex",
                flexDirection: "column",
                gap: 10
              }}
            >
              {/* Interactive Timeline Scrubber */}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span
                  ref={currentTimeTextRef}
                  style={{ fontSize: 11, fontWeight: 800, color: "#a3c2b5", minWidth: 35, fontFamily: "monospace" }}
                >
                  0:00
                </span>
                <input
                  ref={progressBarRef}
                  type="range"
                  min="0"
                  max="100"
                  defaultValue="0"
                  onChange={handleSeek}
                  style={{
                    flex: 1,
                    height: 5,
                    borderRadius: 5,
                    background: "linear-gradient(to right, #4ade80 0%, rgba(255, 255, 255, 0.2) 0%)",
                    appearance: "none",
                    outline: "none",
                    cursor: "pointer"
                  }}
                />
                <span
                  ref={durationTimeTextRef}
                  style={{ fontSize: 11, fontWeight: 800, color: "#a3c2b5", minWidth: 35, fontFamily: "monospace" }}
                >
                  0:20
                </span>
              </div>

              {/* Action Buttons & Audio Toggle */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <button
                    type="button"
                    onClick={togglePlay}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#4ade80",
                      cursor: "pointer",
                      display: "grid",
                      placeItems: "center"
                    }}
                  >
                    {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                  </button>

                  <button
                    type="button"
                    onClick={toggleMute}
                    style={{
                      background: "rgba(255, 255, 255, 0.12)",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      borderRadius: 8,
                      padding: "4px 10px",
                      color: "#ffffff",
                      fontSize: 12,
                      fontWeight: 800,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6
                    }}
                  >
                    {isMuted ? <VolumeX size={15} color="#f87171" /> : <Volume2 size={15} color="#4ade80" />}
                    <span>{isMuted ? "Unmute Audio" : "Mute Audio"}</span>
                  </button>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#87a398", display: "flex", alignItems: "center", gap: 5 }}>
                    <Activity size={13} color="#4ade80" /> 1080p Ultra-HD 60FPS
                  </span>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#ffffff",
                      cursor: "pointer",
                      display: "grid",
                      placeItems: "center"
                    }}
                  >
                    <Maximize2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Glassmorphic Telemetry Metric Cards */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 16,
              marginTop: 24
            }}
          >
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              style={{
                background: "rgba(18, 38, 30, 0.75)",
                border: "1.5px solid rgba(74, 222, 128, 0.25)",
                borderRadius: 16,
                padding: "18px 20px",
                boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 900, color: "#7aa493", textTransform: "uppercase", letterSpacing: "0.08em" }}>RECYCLING EFFICIENCY</span>
                <RefreshCw size={16} color="#4ade80" />
              </div>
              <strong style={{ fontSize: 26, fontWeight: 900, color: "#ffffff", letterSpacing: "-0.04em" }}>99.4%</strong>
              <p style={{ margin: "4px 0 0", fontSize: 11, color: "#9ab5aa", fontWeight: 700 }}>Zero Landfill Processing Guarantee</p>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              style={{
                background: "rgba(18, 38, 30, 0.75)",
                border: "1.5px solid rgba(56, 189, 248, 0.25)",
                borderRadius: 16,
                padding: "18px 20px",
                boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 900, color: "#7aa493", textTransform: "uppercase", letterSpacing: "0.08em" }}>ANNUAL CO2 OFFSET</span>
                <Flame size={16} color="#38bdf8" />
              </div>
              <strong style={{ fontSize: 26, fontWeight: 900, color: "#ffffff", letterSpacing: "-0.04em" }}>14,250 MT</strong>
              <p style={{ margin: "4px 0 0", fontSize: 11, color: "#9ab5aa", fontWeight: 700 }}>Equivalent to planting 640k trees</p>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              style={{
                background: "rgba(18, 38, 30, 0.75)",
                border: "1.5px solid rgba(245, 158, 11, 0.25)",
                borderRadius: 16,
                padding: "18px 20px",
                boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 900, color: "#7aa493", textTransform: "uppercase", letterSpacing: "0.08em" }}>CPCB GOVT AUDIT</span>
                <CheckCircle2 size={16} color="#f59e0b" />
              </div>
              <strong style={{ fontSize: 26, fontWeight: 900, color: "#ffffff", letterSpacing: "-0.04em" }}>100% Compliant</strong>
              <p style={{ margin: "4px 0 0", fontSize: 11, color: "#9ab5aa", fontWeight: 700 }}>Instant Form-6 Legal Certificate</p>
            </motion.div>

            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              style={{
                background: "rgba(18, 38, 30, 0.75)",
                border: "1.5px solid rgba(192, 132, 252, 0.25)",
                borderRadius: 16,
                padding: "18px 20px",
                boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 900, color: "#7aa493", textTransform: "uppercase", letterSpacing: "0.08em" }}>PAN-INDIA FLEET</span>
                <Clock size={16} color="#c084fc" />
              </div>
              <strong style={{ fontSize: 26, fontWeight: 900, color: "#ffffff", letterSpacing: "-0.04em" }}>&lt; 24 hr Doorstep</strong>
              <p style={{ margin: "4px 0 0", fontSize: 11, color: "#9ab5aa", fontWeight: 700 }}>Real-time GPS dispatch &amp; Bluetooth scale</p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

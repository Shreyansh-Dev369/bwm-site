"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { motion, AnimatePresence } from "motion/react";

// ============================================================================
// 1. ANIMATED COUNTER (Scroll-Triggered Number Counting with GSAP Easing)
// ============================================================================
interface AnimatedCounterProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
  style?: React.CSSProperties;
}

export function AnimatedCounter({
  value,
  duration = 1800,
  prefix = "",
  suffix = "",
  decimals = 0,
  className = "",
  style
}: AnimatedCounterProps) {
  const [count, setCount] = useState<number>(() =>

    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? value : 0
  );
  const [hasAnimated, setHasAnimated] = useState<boolean>(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const elementRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const element = elementRef.current;
    if (!element) return;


    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            const obj = { val: 0 };
            gsap.to(obj, {
              val: value,
              duration: duration / 1000,
              ease: "power2.out",
              onUpdate: () => {
                setCount(obj.val);
              }
            });
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [value, duration, hasAnimated]);

  const formatted = (hasAnimated ? count : 0).toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });

  return (
    <span ref={elementRef} className={`bwm-counter ${className}`} style={style}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

// ============================================================================
// 2. SCROLL REVEAL (Viewport Staggered Motion Animation)
// ============================================================================
interface ScrollRevealProps {
  children: React.ReactNode;
  animation?: "up" | "down" | "left" | "right" | "fade" | "scale";
  delay?: number;
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
  once?: boolean;
}

export function ScrollReveal({
  children,
  animation = "up",
  delay = 0,
  duration = 600,
  className = "",
  style = {},
  once = true
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let yOffset = 0;
    let xOffset = 0;
    let scaleVal = 1;

    switch (animation) {
      case "up": yOffset = 30; break;
      case "down": yOffset = -30; break;
      case "left": xOffset = 30; break;
      case "right": xOffset = -30; break;
      case "scale": scaleVal = 0.92; break;
    }

    gsap.fromTo(
      node,
      { opacity: 0, y: yOffset, x: xOffset, scale: scaleVal },
      {
        opacity: 1,
        y: 0,
        x: 0,
        scale: 1,
        duration: duration / 1000,
        delay: delay / 1000,
        ease: "power3.out"
      }
    );
  }, [animation, delay, duration]);

  return (
    <div ref={ref} className={`bwm-reveal ${className}`} style={style}>
      {children}
    </div>
  );
}

// ============================================================================
// 3. FRAMER MOTION GLOW CARD (Cursor Following & Tactile Spring Feedback)
// ============================================================================
interface GlowCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export function GlowCard({
  children,
  className = "",
  glowColor = "rgba(74, 222, 128, 0.18)",
  style = {},
  onClick
}: GlowCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: -200, y: -200 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseMove={handleMouseMove}
      whileHover={{ y: -3, scale: 1.008 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 380, damping: 25 }}
      className={`bwm-glow-card ${className}`}
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: "var(--neo-radius, 18px)",
        cursor: onClick ? "pointer" : "default",
        ...style
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: "none",
          zIndex: 1,
          opacity: isHovered ? 1 : 0,
          transition: "opacity 0.3s ease",
          background: `radial-gradient(400px circle at ${mousePos.x}px ${mousePos.y}px, ${glowColor}, transparent 70%)`
        }}
      />
      <div style={{ position: "relative", zIndex: 2 }}>{children}</div>
    </motion.div>
  );
}

// ============================================================================
// 4. TECH PARTICLE OVERLAY (Subtle Micro Grid & Animated Nodes)
// ============================================================================
export function TechParticleOverlay({ className = "" }: { className?: string }) {
  return (
    <div
      className={`bwm-tech-overlay ${className}`}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
        zIndex: 0
      }}
    >
      <svg
        width="100%"
        height="100%"
        style={{ opacity: 0.28 }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="bwmGridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(80, 147, 125, 0.35)" strokeWidth="0.8" />
            <circle cx="40" cy="40" r="1.5" fill="#4ade80" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bwmGridPattern)" />
      </svg>
    </div>
  );
}

// ============================================================================
// 5. STATUS PULSE NODE (Live Status & Step Progress Indicator)
// ============================================================================
export function StatusPulseNode({
  color = "#4ade80",
  size = 10,
  label,
  className = ""
}: {
  color?: string;
  size?: number;
  label?: string;
  className?: string;
}) {
  return (
    <span className={`bwm-status-pulse ${className}`} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <span
        style={{
          position: "relative",
          display: "inline-block",
          width: size,
          height: size,
          borderRadius: "50%",
          backgroundColor: color
        }}
      >
        <span
          style={{
            position: "absolute",
            inset: -3,
            borderRadius: "50%",
            backgroundColor: color,
            opacity: 0.75,
            animation: "bwmPulseRing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite"
          }}
        />
      </span>
      {label && <span style={{ fontSize: 12, fontWeight: 700, color: "inherit" }}>{label}</span>}
    </span>
  );
}

// ============================================================================
// 6. SVG RECYCLING WHEEL DIAGRAM
// ============================================================================
export function SVGRecycleWheel({ size = 48, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={`bwm-recycle-wheel ${className}`}
      style={{ animation: "bwmSlowSpin 24s linear infinite", transformOrigin: "center" }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(74, 222, 128, 0.3)" strokeWidth="4" strokeDasharray="6 6" />
      <circle cx="50" cy="50" r="32" fill="none" stroke="#152922" strokeWidth="2" />
      <path
        d="M 50 12 A 38 38 0 0 1 82 30"
        fill="none"
        stroke="#4ade80"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 82 30 A 38 38 0 0 1 68 82"
        fill="none"
        stroke="#38bdf8"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M 68 82 A 38 38 0 0 1 18 68"
        fill="none"
        stroke="#b9dc67"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ============================================================================
// 7. GSAP HERO TIMELINE ENTRANCE COMPONENT
// ============================================================================
export function GSAPHeroEntrance({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const ctx = gsap.context(() => {
      const badge = containerRef.current?.querySelector(".gsap-hero-badge");
      const title = containerRef.current?.querySelector(".gsap-hero-title");
      const sub = containerRef.current?.querySelectorAll(".gsap-hero-sub");
      const actions = containerRef.current?.querySelector(".gsap-hero-actions");

      const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.7 } });
      if (badge) tl.from(badge, { opacity: 0, y: -20, scale: 0.9 });
      if (title) tl.from(title, { opacity: 0, y: 30, duration: 0.8 }, "-=0.4");
      if (sub && sub.length > 0) tl.from(sub, { opacity: 0, y: 20 }, "-=0.5");
      if (actions) tl.from(actions, { opacity: 0, y: 15, scale: 0.95 }, "-=0.4");
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return <div ref={containerRef}>{children}</div>;
}

// ============================================================================
// 8. FLOATING BADGE WITH FRAMER MOTION PHYSICS
// ============================================================================
export function FloatingBadgeMotion({
  children,
  className = "",
  style
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <motion.div
      animate={{ y: [0, -7, 0] }}
      transition={{
        duration: 3.2,
        repeat: Infinity,
        ease: "easeInOut"
      }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}

export { motion, AnimatePresence };

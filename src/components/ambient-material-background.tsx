"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export type BackgroundIntensity = "marketing" | "customer" | "vendor" | "minimal";

interface AmbientMaterialBackgroundProps {
  intensity?: BackgroundIntensity;
}

interface MaterialParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  angle: number;
  rotationSpeed: number;
  type: "copper" | "aluminium" | "circuit_node" | "chip" | "data_stream";
  color: string;
}

export function AmbientMaterialBackground({ intensity }: AmbientMaterialBackgroundProps) {
  const pathname = usePathname() || "/";
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const mousePosRef = useRef<{ x: number; y: number }>({ x: -1000, y: -1000 });

  // Automatic page-type intensity detection if not explicitly passed
  let currentIntensity: BackgroundIntensity = intensity || "marketing";
  if (!intensity) {
    if (pathname.includes("/dashboard/vendor") || pathname.includes("/admin")) {
      currentIntensity = "vendor";
    } else if (pathname.includes("/dashboard") || pathname.includes("/portal")) {
      currentIntensity = "customer";
    } else if (pathname.includes("/qc") || pathname.includes("/auth")) {
      currentIntensity = "minimal";
    } else {
      currentIntensity = "marketing";
    }
  }

  // Opacity map tuned for readability & Apple/Awwwards subtle elegance
  const opacityMap: Record<BackgroundIntensity, number> = {
    marketing: 0.22,
    customer: 0.12,
    vendor: 0.08,
    minimal: 0.04
  };

  const targetOpacity = opacityMap[currentIntensity];

  // 1. Detect prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setPrefersReducedMotion(true);
    }
    const handleChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Mouse move tracking for subtle particle magnetic push
  useEffect(() => {
    if (prefersReducedMotion) return;
    const handleMouseMove = (e: MouseEvent) => {
      mousePosRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [prefersReducedMotion]);

  // 2. Ultra-HD Material Intelligence Canvas Engine
  useEffect(() => {
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = 0;
    let height = 0;

    const updateDimensions = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions, { passive: true });

    // Initialize Material Intelligence particles: Copper, Aluminium, Circuit Nodes, Micro Chips
    const count = Math.min(Math.floor(width / 32), 48);
    const particles: MaterialParticle[] = [];

    const particleTypes: Array<MaterialParticle["type"]> = [
      "copper",
      "aluminium",
      "circuit_node",
      "chip",
      "data_stream"
    ];

    const colors = {
      copper: "rgba(217, 119, 6, 0.55)",       // Metallic Warm Copper
      aluminium: "rgba(56, 189, 248, 0.45)",   // Metallic Silver Cyan
      circuit_node: "rgba(74, 222, 128, 0.65)",// Emerald Tech Node
      chip: "rgba(20, 38, 31, 0.35)",         // Micro-silicon Dark Green
      data_stream: "rgba(45, 212, 191, 0.5)"   // Teal Pulse Stream
    };

    for (let i = 0; i < count; i++) {
      const pType = particleTypes[i % particleTypes.length];
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: pType === "chip" ? 3 : pType === "copper" ? 2.5 : 2,
        alpha: Math.random() * 0.4 + 0.25,
        angle: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.015,
        type: pType,
        color: colors[pType]
      });
    }

    let scrollY = window.scrollY;
    const handleScroll = () => {
      scrollY = window.scrollY;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const mouseX = mousePosRef.current.x;
      const mouseY = mousePosRef.current.y;

      // Render subtle circuit trace lines between nearby nodes
      ctx.lineWidth = 0.6;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 135) {
            const lineAlpha = (1 - dist / 135) * 0.12;
            ctx.strokeStyle = `rgba(74, 222, 128, ${lineAlpha})`;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Render Material Intelligence Particles with dynamic rotation, mouse push & parallax
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy - scrollY * 0.00004;
        p.angle += p.rotationSpeed;

        // Subtle mouse repulsion effect
        if (mouseX >= 0 && mouseY >= 0) {
          const mdx = p.x - mouseX;
          const mdy = p.y - mouseY;
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mdist < 130 && mdist > 0) {
            const force = (130 - mdist) / 130;
            p.x += (mdx / mdist) * force * 0.6;
            p.y += (mdy / mdist) * force * 0.6;
          }
        }

        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;

        if (p.type === "copper") {
          // Elongated copper wire/flake fragment
          ctx.fillRect(-p.size, -p.size / 2, p.size * 2, p.size);
        } else if (p.type === "aluminium") {
          // Metallic diamond flake
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 1.2);
          ctx.lineTo(p.size, 0);
          ctx.lineTo(0, p.size * 1.2);
          ctx.lineTo(-p.size, 0);
          ctx.closePath();
          ctx.fill();
        } else if (p.type === "chip") {
          // Square micro-silicon chip
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        } else if (p.type === "data_stream") {
          // Glowing cyan data pulse with tail
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 1.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Circuit node dot
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", updateDimensions);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
        opacity: targetOpacity,
        transition: "opacity 0.5s ease-out",
        overflow: "hidden"
      }}
    >
      {/* 1. LAYER 1: AMBIENT BWM MATERIAL INTELLIGENCE VIDEO LAYER */}
      {!prefersReducedMotion && (
        <video
          ref={videoRef}
          src="/videos/bwm_ambient_flow.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            top: 0,
            left: 0,
            filter: "contrast(1.06) brightness(0.98)",
            mixBlendMode: "multiply"
          }}
        />
      )}

      {/* 2. SEAMLESS SOFT EDGE BLENDING MASK — Fades edges cleanly into #faf8f5 ivory theme */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `
            radial-gradient(ellipse at center, transparent 25%, rgba(250, 248, 245, 0.45) 70%, #faf8f5 100%),
            linear-gradient(to bottom, #faf8f5 0%, transparent 10%, transparent 90%, #faf8f5 100%),
            linear-gradient(to right, #faf8f5 0%, transparent 8%, transparent 92%, #faf8f5 100%)
          `,
          pointerEvents: "none"
        }}
      />

      {/* 3. LAYER 2: INTERACTIVE MATERIAL INTELLIGENCE PARTICLE CANVAS */}
      {!prefersReducedMotion && (
        <canvas
          ref={canvasRef}
          style={{
            width: "100%",
            height: "100%",
            display: "block",
            position: "relative",
            zIndex: 2,
            pointerEvents: "none"
          }}
        />
      )}
    </div>
  );
}

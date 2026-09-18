"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const TOTAL_FRAMES = 60;
const FRAME_PATHS: string[] = Array.from({ length: TOTAL_FRAMES }, (_, i) => {
  const num = i + 1;
  const numStr = num < 10 ? `00${num}` : num < 100 ? `0${num}` : `${num}`;
  return `/images/bwm_motion_frames/frame_${numStr}.jpg`;
});

export function BWMCinematicScrollSection() {
  const triggerRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const imagesRef = useRef<HTMLImageElement[]>([]);
  const [imagesLoaded, setImagesLoaded] = useState<boolean>(false);
  const [useVideoElement, setUseVideoElement] = useState<boolean>(true);
  const currentFrameRef = useRef<number>(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  // Check prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setPrefersReducedMotion(true);
    }
    const handleChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Preload HD video frames fallback
  useEffect(() => {
    let loadedCount = 0;
    const imgs: HTMLImageElement[] = [];

    FRAME_PATHS.forEach((src, idx) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        loadedCount++;
        if (loadedCount === TOTAL_FRAMES) {
          setImagesLoaded(true);
        }
      };
      imgs[idx] = img;
    });

    imagesRef.current = imgs;
  }, []);

  // Render HD frame to canvas with aspect-ratio cover fill
  const renderFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = imagesRef.current[frameIndex];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cw = canvas.width;
    const ch = canvas.height;
    ctx.clearRect(0, 0, cw, ch);

    // Cover scaling calculation
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = cw / ch;

    let renderW = cw;
    let renderH = ch;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      renderH = cw / imgRatio;
      offsetY = (ch - renderH) / 2;
    } else {
      renderW = ch * imgRatio;
      offsetX = (cw - renderW) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, renderW, renderH);
  }, []);

  // Update canvas resolution on resize
  useEffect(() => {
    const updateCanvasDimensions = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = (rect.width || window.innerWidth) * dpr;
      canvas.height = (rect.height || window.innerHeight) * dpr;
      renderFrame(currentFrameRef.current);
    };

    updateCanvasDimensions();
    window.addEventListener("resize", updateCanvasDimensions, { passive: true });
    return () => window.removeEventListener("resize", updateCanvasDimensions);
  }, [renderFrame, imagesLoaded]);

  // Initial draw when images load
  useEffect(() => {
    if (imagesLoaded && !useVideoElement) {
      renderFrame(0);
    }
  }, [imagesLoaded, useVideoElement, renderFrame]);

  // GSAP ScrollTrigger Pin + Scrub Engine (Video / Canvas scrub)
  useEffect(() => {
    if (prefersReducedMotion) return;

    const triggerEl = triggerRef.current;
    const pinEl = pinRef.current;
    if (!triggerEl || !pinEl) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: triggerEl,
        pin: pinEl,
        start: "top top",
        end: "+=120%", // Pin length calibrated for buttery scrub without dead space
        scrub: 0.5,     // Buttery 0.5s smooth scrubbing on scroll-down and scroll-up
        anticipatePin: 1,
        onUpdate: (self) => {
          const progress = Math.max(0, Math.min(1, self.progress));
          const video = videoRef.current;

          if (useVideoElement && video && video.duration && !isNaN(video.duration)) {
            const seekTime = progress * video.duration;
            if (Math.abs(video.currentTime - seekTime) > 0.02) {
              video.currentTime = seekTime;
            }
          } else {
            const targetFrame = Math.min(
              Math.floor(progress * (TOTAL_FRAMES - 1)),
              TOTAL_FRAMES - 1
            );
            if (targetFrame !== currentFrameRef.current) {
              currentFrameRef.current = targetFrame;
              renderFrame(targetFrame);
            }
          }
        }
      });
    }, triggerRef);

    return () => ctx.revert();
  }, [useVideoElement, imagesLoaded, renderFrame, prefersReducedMotion]);

  return (
    <div
      ref={triggerRef}
      id="cinematic-motion"
      style={{
        position: "relative",
        background: "#faf8f5",
        margin: 0,
        padding: 0
      }}
    >
      {/* Sticky / Pinned Viewport Wrapper */}
      <div
        ref={pinRef}
        style={{
          width: "100%",
          height: "100vh",
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          background: "#faf8f5"
        }}
      >
        <div
          style={{
            position: "relative",
            width: "min(1280px, 96vw)",
            height: "min(680px, 85vh)",
            overflow: "hidden"
          }}
        >
          {/* HTML5 Video Layer — Scrubbed by GSAP ScrollTrigger */}
          <video
            ref={videoRef}
            style={{
              width: "100%",
              height: "100%",
              display: useVideoElement ? "block" : "none",
              objectFit: "cover",
              mixBlendMode: "multiply",
              opacity: 0.95,
              filter: "contrast(1.05) brightness(0.98)"
            }}
            muted
            playsInline
            preload="auto"
            onError={() => setUseVideoElement(false)}
          >
            <source src="/videos/website_best_quality.mp4" type="video/mp4" />
            <source src="/videos/BWM_Video_HighClarity_1080p.mp4" type="video/mp4" />
            <source src="/videos/bwm-brand-showcase-merged.mp4" type="video/mp4" />
          </video>

          {/* Main Frame Canvas Fallback — Blended seamlessly into site background */}
          {!useVideoElement && (
            <canvas
              ref={canvasRef}
              style={{
                width: "100%",
                height: "100%",
                display: "block",
                objectFit: "cover",
                mixBlendMode: "multiply",
                opacity: 0.95,
                filter: "contrast(1.05) brightness(0.98)"
              }}
            />
          )}

          {/* Seamless Soft Edge Vignette Mask — Melts edges seamlessly into #faf8f5 background */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `
                radial-gradient(ellipse at center, transparent 35%, rgba(250, 248, 245, 0.45) 72%, #faf8f5 100%),
                linear-gradient(to bottom, #faf8f5 0%, transparent 6%, transparent 94%, #faf8f5 100%),
                linear-gradient(to right, #faf8f5 0%, transparent 5%, transparent 95%, #faf8f5 100%)
              `,
              pointerEvents: "none"
            }}
          />
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";

const TOTAL_FRAMES = 60;
const FRAME_PATHS: string[] = Array.from({ length: TOTAL_FRAMES }, (_, i) => {
  const num = i + 1;
  const numStr = num < 10 ? `00${num}` : num < 100 ? `0${num}` : `${num}`;
  return `/images/bwm_motion_frames/frame_${numStr}.jpg`;
});

export function BWMCinematicScrollSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const imagesRef = useRef<HTMLImageElement[]>([]);
  const [imagesLoaded, setImagesLoaded] = useState<boolean>(false);

  const currentFrameRef = useRef<number>(0);

  // Preload HD video frames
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
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      renderFrame(currentFrameRef.current);
    };

    updateCanvasDimensions();
    window.addEventListener("resize", updateCanvasDimensions, { passive: true });
    return () => window.removeEventListener("resize", updateCanvasDimensions);
  }, [renderFrame, imagesLoaded]);

  // Section-Local Scroll Progress Engine (getBoundingClientRect local boundaries)
  // ZERO autoplay, ZERO setInterval, ZERO timers, ZERO momentum delay.
  // Strictly: Scroll DOWN = advance, STOP = freeze instantly, Scroll UP = reverse, STOP = freeze instantly.
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          const section = sectionRef.current;
          if (section) {
            const rect = section.getBoundingClientRect();
            const travelDistance = rect.height - window.innerHeight;
            if (travelDistance > 0) {
              // localScroll = distance scrolled into this section
              const localScroll = -rect.top;
              const progress = Math.min(Math.max(localScroll / travelDistance, 0), 1);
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
          ticking = false;
        });
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    // Initial sync
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [renderFrame, imagesLoaded]);

  // Initial draw when images load
  useEffect(() => {
    if (imagesLoaded) {
      renderFrame(0);
    }
  }, [imagesLoaded, renderFrame]);

  return (
    <section
      ref={sectionRef}
      id="cinematic-motion"
      style={{
        position: "relative",
        height: "200vh", // Dedicated invisible section scroll track
        background: "transparent"
      }}
    >
      {/* Sticky Viewport - Pinned during section scroll, un-sticks naturally when timeline finishes */}
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          overflow: "hidden"
        }}
      >
        {/* Pure BWM Cinematic Visual — NO headers, NO badges, NO progress bar, NO card borders */}
        <div
          style={{
            position: "relative",
            width: "min(1150px, 96vw)",
            height: "min(560px, 72vh)",
            overflow: "hidden"
          }}
        >
          {/* Canvas Element with soft multiply blend mode into #faf8f5 */}
          <canvas
            ref={canvasRef}
            style={{
              width: "100%",
              height: "100%",
              display: "block",
              objectFit: "cover",
              mixBlendMode: "multiply",
              opacity: 0.9,
              filter: "contrast(1.05) brightness(0.98)"
            }}
          />

          {/* Seamless Soft Edge Vignette Mask - Melts edges cleanly into site background */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `
                radial-gradient(ellipse at center, transparent 40%, rgba(250, 248, 245, 0.45) 75%, #faf8f5 100%),
                linear-gradient(to bottom, #faf8f5 0%, transparent 8%, transparent 92%, #faf8f5 100%),
                linear-gradient(to right, #faf8f5 0%, transparent 6%, transparent 94%, #faf8f5 100%)
              `,
              pointerEvents: "none"
            }}
          />
        </div>
      </div>
    </section>
  );
}

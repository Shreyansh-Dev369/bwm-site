"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Leaf, Recycle } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function SitePreloader() {
  const pathname = usePathname() || "/";
  const reduceMotion = useReducedMotion();
  const isHome = pathname === "/";
  const [visible, setVisible] = useState(isHome);

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), reduceMotion ? 100 : 350);
    return () => window.clearTimeout(timer);
  }, [visible, reduceMotion]);

  if (!isHome) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="bwm-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3, ease: "easeOut" } }}
          aria-label="Loading BWM website"
          role="status"
        >
          <div className="loader-grid" />
          <div className="loader-content">
            <div className="loader-mark-wrap">
              <span className="loader-orbit orbit-one" />
              <span className="loader-orbit orbit-two" />
              <div className="loader-mark">
                <span>BWM</span>
                <Recycle size={23} />
              </div>
            </div>
            <div className="loader-kicker">R-Cube (R3) · Reduce · Reuse · Recycle</div>
            <h1>
              Better materials.
              <br />
              <em>Brighter futures.</em>
            </h1>
            <div className="loader-progress">
              <span className="loader-progress-fill" />
            </div>
            <div className="loader-meta">
              <span>
                <Leaf size={13} /> Circular marketplace
              </span>
              <span>BWM · R3</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

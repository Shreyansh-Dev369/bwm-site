"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Leaf, Recycle } from "lucide-react";
import { useEffect, useState } from "react";

export function SitePreloader() {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), reduceMotion ? 350 : 1950);
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);
  return <AnimatePresence>{visible && <motion.div className="bwm-preloader" initial={{opacity:1}} exit={{opacity:0,transition:{duration:.5,ease:"easeInOut"}}} aria-label="Loading BWM website" role="status">
    <div className="loader-grid"/><div className="loader-glow loader-glow-one"/><div className="loader-glow loader-glow-two"/>
    <motion.div className="loader-content" initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.45}}>
      <div className="loader-mark-wrap"><span className="loader-orbit orbit-one"/><span className="loader-orbit orbit-two"/><motion.span className="loader-particle particle-one" animate={reduceMotion ? {} : {y:[0,-14,0],x:[0,5,0]}} transition={{duration:1.6,repeat:Infinity,ease:"easeInOut"}}/><motion.span className="loader-particle particle-two" animate={reduceMotion ? {} : {y:[0,11,0],x:[0,-4,0]}} transition={{duration:1.9,repeat:Infinity,ease:"easeInOut",delay:.2}}/><div className="loader-mark"><span>BWM</span><Recycle size={23}/></div></div>
      <motion.div className="loader-kicker" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.25}}>Bhangarwala Waste Management</motion.div>
      <h1>Better materials.<br/><em>Brighter futures.</em></h1>
      <div className="loader-progress"><span className="loader-progress-fill"/><b>100</b></div>
      <div className="loader-meta"><span><Leaf size={13}/> Building circularity</span><span>EST. 2026</span></div>
    </motion.div>
  </motion.div>}</AnimatePresence>;
}

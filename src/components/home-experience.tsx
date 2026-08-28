"use client";

import { ArrowRight, ArrowUpRight, Building2, ChevronDown, LockKeyhole, Recycle, ShieldCheck, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { gsap } from "gsap";
import { useEffect, useRef, useState, type ReactNode } from "react";

const reveal = { hidden: { opacity: 0, y: 25 }, visible: { opacity: 1, y: 0 } };

export function Brand() { return <span className="brand"><span className="brand-mark">BWM</span><span>BWM <small>group</small></span></span>; }

export function HomeExperience() {
  const orbit = useRef<SVGSVGElement>(null);
  const reduceMotion = useReducedMotion();
  const [feature, setFeature] = useState<Feature | null>(null);
  useEffect(() => {
    if (reduceMotion || !orbit.current) return;
    const animation = gsap.to(orbit.current, { rotate: 360, transformOrigin: "50% 50%", duration: 22, repeat: -1, ease: "none" });
    return () => { animation.kill(); };
  }, [reduceMotion]);

  return <main className="site-shell">
    <div className="container nav"><a href="#top"><Brand /></a><nav className="nav-links"><a href="#services">Solutions</a><a href="#journey">How it works</a><a href="#impact">Our impact</a><a href="#contact">Contact</a></nav><a href="/portal" className="pill">Access BWM <ArrowUpRight size={15}/></a></div>
    <section className="hero" id="top"><div className="container hero-grid">
      <motion.div initial="hidden" animate="visible" transition={{staggerChildren:.12}}>
        <motion.div variants={reveal} className="eyebrow"><span className="eyebrow-dot"/> Sustainability through circularity</motion.div>
        <motion.h1 variants={reveal}>Give materials a <em>better</em> next life.</motion.h1>
        <motion.p variants={reveal} className="hero-copy">BWM makes responsible recycling beautifully simple—securely collecting, recovering and renewing the value inside your waste.</motion.p>
        <motion.div variants={reveal} className="hero-actions"><a className="pill" href="/portal">Request a pickup <ArrowRight size={16}/></a><a className="outline-pill" href="#journey">Explore the journey <ChevronDown size={15}/></a></motion.div>
        <motion.div variants={reveal} className="trusted">Trusted for better waste outcomes <div className="trusted-list"><span>✦ CPCB authorised</span><span>✦ Pan-India collection</span><span>✦ 100% traceable</span></div></motion.div>
      </motion.div>
      <motion.div className="hero-visual" initial={{opacity:0, scale:.92}} animate={{opacity:1, scale:1}} transition={{duration:.7,delay:.16}}>
        <div className="orb orb-one"/><div className="orb orb-two"/><svg ref={orbit} className="scribble" viewBox="0 0 160 160" aria-hidden="true"><path d="M24 55c34-43 93-33 107 4 11 29-8 69-42 68-34-1-56-40-35-67 22-28 59-2 51 25-7 24-41 17-37-8"/><path d="M9 125c22-8 37-5 48 10"/></svg>
        <div className="portal-preview"><div className="portal-top"><span>My BWM</span><span className="live"><i/> pickup in progress</span></div><div className="portal-main"><div className="portal-label">Next collection</div><div className="portal-title">Thursday, 10:30 AM</div><div className="pickup-card"><small>BM-98214 · E-waste pickup</small><div className="pickup-row"><strong>12.6 kg</strong><span>On route</span></div><div className="progress"><i/><i/><i/><i/></div></div><div className="mini-stats"><div><b>₹1,840</b><span>Wallet balance</span></div><div><b>08</b><span>Items recycled</span></div><div><b>42kg</b><span>Impact to date</span></div></div></div></div>
        <div className="float-badge"><span><ShieldCheck size={14}/></span> Your data stays protected</div><div className="leaf"><Recycle size={37}/></div>
      </motion.div>
    </div></section>
    <div className="marquee"><div className="marquee-track">{["E-waste recycling","Secure IT asset disposal","Corporate collection","Data destruction","Circular recovery","E-waste recycling","Secure IT asset disposal","Corporate collection","Data destruction","Circular recovery"].map((text,i)=><span key={i}>{text} <b>✦</b></span>)}</div></div>
    <section className="section surface" id="impact"><div className="container"><SectionHead eyebrow="What moves us" title="Waste isn’t the end of the story." note="We bring together collection, compliance and recovery so more materials stay in useful circulation."/><div className="impact-grid"><div className="impact-copy"><div className="eyebrow"><span className="eyebrow-dot"/> BWM in motion</div><h3>Every recovery creates a cleaner tomorrow.</h3><p>From doorstep pickups to enterprise-scale IT asset disposal, every BWM journey is designed for confidence, compliance and measurable positive impact.</p><div className="impact-metrics"><Metric value="17+" label="states covered"/><Metric value="100%" label="compliance-first"/><Metric value="125+" label="clients served"/><Metric value="9" label="waste streams"/></div></div><div className="impact-art"><div className="art-dots"/><div className="art-ring"/><div className="art-device"/></div></div></div></section>
    <section className="section" id="services"><div className="container"><SectionHead eyebrow="One trusted ecosystem" title="Everything waste needs, thoughtfully connected." note="Select a solution to see the actual journey it unlocks."/><div className="service-grid">{features.map((item, index)=><Service key={item.title} {...item} index={index} onOpen={() => setFeature(item)}/>)}</div>{feature && <FeatureDrawer feature={feature} onClose={() => setFeature(null)}/>}</div></section>
    <section className="section surface" id="journey"><div className="container"><SectionHead eyebrow="Clear at every step" title="A better journey from pickup to proof." note="Designed to be simple for people and accountable for businesses."/><div className="process"><Step num="01" title="Tell us what you have" text="Describe your material or upload a quick photo."/><Step num="02" title="Choose a pickup" text="Select a convenient date, time and address."/><Step num="03" title="We collect safely" text="Our verified partner completes collection."/><Step num="04" title="Track every detail" text="Follow progress and final assessment."/><Step num="05" title="See your impact" text="Access receipts and green certificates."/></div></div></section>
    <section className="container section" id="contact"><div className="access-band"><div><div className="eyebrow"><span className="eyebrow-dot"/> One BWM, three ways in</div><h2>Whether you’re recycling, buying or partnering, your space is ready.</h2></div><a href="/portal" className="pill">Open your BWM space <ArrowRight size={16}/></a></div></section>
    <footer className="footer"><div className="container"><div className="footer-grid"><div><Brand/><p>Making sustainability through circularity a daily practice.</p></div><FooterColumn title="Explore" items={["Who we are","What we manage","Impact & sustainability"]}/><FooterColumn title="For business" items={["IT asset disposal","Corporate collection","Partner with BWM"]}/><FooterColumn title="Need help?" items={["+91 77109 03010","info@bwmgroup.in","Mumbai, India"]}/></div><div className="footer-bottom"><span>© 2026 Bhangarwala Waste Management</span><span>Privacy · Terms · Compliance</span></div></div></footer>
  </main>;
}
function SectionHead({eyebrow,title,note}:{eyebrow:string,title:string,note:string}) { return <div className="section-head"><div><div className="eyebrow"><span className="eyebrow-dot"/>{eyebrow}</div><h2>{title}</h2></div>{note && <p className="section-note">{note}</p>}</div>; }
function Metric({value,label}:{value:string,label:string}) { return <div className="impact-metric"><b>{value}</b><span>{label}</span></div>; }
type Feature = { icon:ReactNode; title:string; text:string; detail:string; points:string[]; audience:string };
const features:Feature[] = [
  {icon:<Recycle/>,title:"Recycling, reimagined",text:"A transparent pathway for e-waste, batteries, metals and materials that still have value.",detail:"Start with a pickup request, choose your material and then follow every collection milestone inside your BWM dashboard.",points:["Guided material selection","Live pickup tracking","Digital receipt and impact view"],audience:"For homes and organisations"},
  {icon:<LockKeyhole/>,title:"IT assets, securely retired",text:"Protect your data and prove your compliance from device pickup to certified destruction.",detail:"A dedicated secure-disposal flow keeps collection, data handling and compliance proof together, rather than scattered across emails.",points:["IT asset collection request","Secure data-destruction record","Downloadable compliance certificate"],audience:"For IT and operations teams"},
  {icon:<Building2/>,title:"Circularity for business",text:"Reliable, scalable programmes for offices, institutions and sustainability teams.",detail:"BWM partners get a clear onboarding path, then use their workspace to manage leads, jobs, payments and compliant growth.",points:["B2B and B2C vendor onboarding","Lead, job and settlement tools","KYC and payout readiness"],audience:"For collection and recycling partners"}
];
function Service({icon,title,text,index,onOpen}:{icon:ReactNode;title:string;text:string;index:number;onOpen:()=>void}) { return <article className={`service-card service-card-${index + 1}`}><div className="service-icon">{icon}</div><h3>{title}</h3><p>{text}</p><button type="button" className="card-link" onClick={onOpen}>Explore this journey <ArrowUpRight size={14}/></button></article>; }
function FeatureDrawer({feature,onClose}:{feature:Feature;onClose:()=>void}) { return <motion.div className="feature-drawer" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}}><button className="feature-close" onClick={onClose} aria-label="Close feature details"><X size={16}/></button><div className="feature-drawer-icon">{feature.icon}</div><div><span className="feature-audience">{feature.audience}</span><h3>{feature.title}</h3><p>{feature.detail}</p><ul>{feature.points.map(point=><li key={point}><ShieldCheck size={14}/>{point}</li>)}</ul></div><a href="/portal" className="pill">Start this journey <ArrowRight size={15}/></a></motion.div>; }
function Step({num,title,text}:{num:string,title:string,text:string}) { return <div className="process-step"><div className="step-number">{num}</div><h3>{title}</h3><p>{text}</p></div>; }
function FooterColumn({title,items}:{title:string,items:string[]}) { return <div><h4>{title}</h4><ul>{items.map((item)=><li key={item}>{item}</li>)}</ul></div>; }

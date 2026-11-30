"use client";

import React from "react";

interface IllustrationProps {
  className?: string;
  style?: React.CSSProperties;
  stage?: "snap" | "weigh" | "settle";
}

const HERO_STAGE_COPY = {
  snap: {
    customerTitle: "Old laptop & boxes?",
    customerSub: "Snap photo · Instant range",
    partnerTitle: "Vehicle matched!",
    partnerSub: "Arriving at your doorstep",
    scaleText: "EST · 12 KG",
  },
  weigh: {
    customerTitle: "Ready at my door!",
    customerSub: "Shared 4-digit Arrival OTP",
    partnerTitle: "Weighed at your door!",
    partnerSub: "Verified scale · Final quote",
    scaleText: "12.4 KG",
  },
  settle: {
    customerTitle: "Offer looks fair!",
    customerSub: "Approved in 1 tap",
    partnerTitle: "Settled instantly!",
    partnerSub: "UPI credited + R3 receipt",
    scaleText: "₹1,420",
  },
} as const;

/**
 * Editorial ink line art with warm duotone fills & stage-reactive focus halos.
 * Hero scene: Customer + B2C Collector exchanging recyclable tech & scrap with speech bubbles.
 */
export function HeroCircularityIllustration({
  className = "",
  style,
  stage = "weigh",
}: IllustrationProps) {
  const copy = HERO_STAGE_COPY[stage];

  return (
    <svg
      viewBox="0 0 540 416"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ width: "100%", height: "auto", display: "block", ...style }}
      role="img"
      aria-label="Illustration of a customer handing recyclable electronics and boxes to a B2C collector partner with speech bubbles"
    >
      <defs>
        <radialGradient id="heroSageWash" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#DCFCE7" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#EEF8F1" stopOpacity="0.15" />
        </radialGradient>
        <radialGradient id="heroAmberWash" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0.05" />
        </radialGradient>
        <radialGradient id="heroSkyWash" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.05" />
        </radialGradient>
      </defs>

      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .bwm-dash-flow {
            animation: bwmDashFlow 26s linear infinite;
          }
          @keyframes bwmDashFlow {
            to { stroke-dashoffset: -220; }
          }
        }
      `}</style>

      {/* Warm layered organic backdrop */}
      <circle cx="272" cy="216" r="172" fill="url(#heroSageWash)" />
      <circle cx="412" cy="134" r="76" fill="url(#heroSkyWash)" />
      <circle cx="136" cy="268" r="64" fill="url(#heroAmberWash)" />

      {/* Delicate outer orbital hairline */}
      <circle
        cx="272"
        cy="216"
        r="182"
        stroke="#15803D"
        strokeOpacity="0.16"
        strokeWidth="1"
        strokeDasharray="3 8"
      />

      {/* Active Stage Focus Spotlight */}
      {stage === "snap" && (
        <circle
          cx="164"
          cy="226"
          r="56"
          fill="#DCFCE7"
          fillOpacity="0.7"
          stroke="#15803D"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
      )}
      {stage === "weigh" && (
        <ellipse
          cx="272"
          cy="332"
          rx="58"
          ry="24"
          fill="#DCFCE7"
          fillOpacity="0.85"
          stroke="#15803D"
          strokeWidth="1.6"
          strokeDasharray="4 4"
        />
      )}
      {stage === "settle" && (
        <circle
          cx="434"
          cy="264"
          r="72"
          fill="#DCFCE7"
          fillOpacity="0.65"
          stroke="#15803D"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
      )}

      {/* Circularity R3 dashed loop */}
      <path
        className="bwm-dash-flow"
        d="M116 142C146 72 222 38 302 52C382 66 440 124 452 200"
        stroke="#15803D"
        strokeWidth="2.2"
        strokeDasharray="7 7"
        strokeLinecap="round"
      />
      <path
        d="M442 186L453 203L466 188"
        stroke="#15803D"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Ground baseline */}
      <path d="M36 352H504" stroke="#152922" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M68 364H180" stroke="#152922" strokeOpacity="0.45" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="4 8" />
      <path d="M342 364H462" stroke="#152922" strokeOpacity="0.45" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="4 8" />

      {/* Botanical leaf sprout accent by EV cart */}
      <g opacity="0.9">
        <path d="M500 352V326" stroke="#15803D" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M500 338C500 329 509 324 516 326C514 334 507 339 500 338Z" fill="#86EFAC" stroke="#152922" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M500 332C494 323 485 322 482 325C486 332 493 335 500 332Z" fill="#DCFCE7" stroke="#152922" strokeWidth="1.5" strokeLinejoin="round" />
      </g>

      {/* Speech Bubble 1 (Customer) */}
      <g>
        <rect x="44" y="42" width="176" height="58" rx="16" fill="#FFFFFF" stroke="#152922" strokeWidth="2.1" />
        <path d="M98 100L92 115L114 100" fill="#FFFFFF" stroke="#152922" strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M97 99H113" stroke="#FFFFFF" strokeWidth="3.5" />
        <circle cx="67" cy="71" r="11" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.6" />
        <path d="M63 71L66 74L72 67" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="86" y="66" fill="#152922" fontSize="11.5" fontWeight="800" fontFamily="system-ui, sans-serif">
          {copy.customerTitle}
        </text>
        <text x="86" y="83" fill="#4F675E" fontSize="10" fontWeight="700" fontFamily="system-ui, sans-serif">
          {copy.customerSub}
        </text>
      </g>

      {/* Speech Bubble 2 (Collector) */}
      <g>
        <rect x="304" y="34" width="194" height="62" rx="16" fill="#152922" stroke="#152922" strokeWidth="2.1" />
        <path d="M388 96L396 111L372 96" fill="#152922" stroke="#152922" strokeWidth="2.1" strokeLinejoin="round" />
        <circle cx="328" cy="65" r="11" fill="#4ADE80" />
        {stage === "settle" ? (
          <path d="M323 65L327 69L334 61" stroke="#152922" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M324 65H332M328 61V69" stroke="#152922" strokeWidth="2" strokeLinecap="round" />
        )}
        <text x="347" y="59" fill="#FFFFFF" fontSize="11.5" fontWeight="800" fontFamily="system-ui, sans-serif">
          {copy.partnerTitle}
        </text>
        <text x="347" y="77" fill="#B9DC67" fontSize="10" fontWeight="700" fontFamily="system-ui, sans-serif">
          {copy.partnerSub}
        </text>
      </g>

      {/* LEFT CHARACTER: Friendly Customer holding recyclable crate + laptop */}
      <g>
        <path d="M126 276L118 350" stroke="#152922" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M150 276L158 350" stroke="#152922" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M108 350H125C125 344 119 342 112 344C109 345 108 348 108 350Z" fill="#152922" />
        <path d="M151 350H170C170 344 164 342 156 344C152 345 151 348 151 350Z" fill="#152922" />
        <path
          d="M110 202C110 189 121 180 138 180C155 180 166 189 166 202L168 278H108L110 202Z"
          fill="#FFFFFF"
          stroke="#152922"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path d="M124 182L138 196L152 182" stroke="#152922" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="116" y="218" width="44" height="10" rx="5" fill="#4ADE80" stroke="#152922" strokeWidth="1.8" />
        <circle cx="138" cy="152" r="22" fill="#FFFFFF" stroke="#152922" strokeWidth="2.3" />
        <path
          d="M117 148C118 131 132 124 146 127C156 129 162 137 160 146C151 140 132 140 117 148Z"
          fill="#152922"
        />
        <circle cx="132" cy="152" r="2.1" fill="#152922" />
        <circle cx="146" cy="152" r="2.1" fill="#152922" />
        <path d="M134 161C137 165 143 165 146 161" stroke="#152922" strokeWidth="2" strokeLinecap="round" />
        <path d="M114 198L94 234L124 242" stroke="#152922" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M162 198L188 232L170 242" stroke="#152922" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />

        {/* Cardboard Box + Laptop inside */}
        <rect x="122" y="216" width="84" height="48" rx="8" fill="#FEF3C7" stroke="#152922" strokeWidth="2.2" />
        <path d="M122 232H206" stroke="#152922" strokeWidth="1.8" />
        <path d="M138 216L146 190H188L180 216" fill="#E0F2FE" stroke="#152922" strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M158 203H172" stroke="#152922" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="164" cy="248" r="9" fill="#FFFFFF" stroke="#152922" strokeWidth="1.6" />
        <path d="M161 248L164 244L167 248M164 245V252" stroke="#15803D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* CENTER: Digital Scale & Verification Tag */}
      <g>
        <rect x="234" y="324" width="76" height="28" rx="7" fill="#FFFFFF" stroke="#152922" strokeWidth="2.2" />
        <rect x="242" y="318" width="60" height="8" rx="4" fill="#4ADE80" stroke="#152922" strokeWidth="1.8" />
        <rect x="250" y="331" width="44" height="14" rx="4" fill="#152922" />
        <text x="272" y="341" textAnchor="middle" fill="#4ADE80" fontSize="8" fontWeight="800" fontFamily="monospace">
          {copy.scaleText}
        </text>
      </g>

      {/* RIGHT CHARACTER: B2C Collector Partner + Eco Pickup Cart */}
      <g>
        <rect x="372" y="218" width="124" height="92" rx="16" fill="#DCFCE7" stroke="#152922" strokeWidth="2.2" />
        <path d="M446 218V310" stroke="#152922" strokeWidth="2" />
        <rect x="456" y="232" width="30" height="30" rx="6" fill="#E0F2FE" stroke="#152922" strokeWidth="2" />
        <rect x="386" y="242" width="48" height="26" rx="8" fill="#152922" />
        <text x="410" y="259" textAnchor="middle" fill="#4ADE80" fontSize="11.5" fontWeight="900" fontFamily="system-ui, sans-serif">
          R3 EV
        </text>
        <circle cx="396" cy="332" r="20" fill="#FFFFFF" stroke="#152922" strokeWidth="2.5" />
        <circle cx="396" cy="332" r="7" fill="#4ADE80" stroke="#152922" strokeWidth="1.8" />
        <circle cx="472" cy="332" r="20" fill="#FFFFFF" stroke="#152922" strokeWidth="2.5" />
        <circle cx="472" cy="332" r="7" fill="#4ADE80" stroke="#152922" strokeWidth="1.8" />

        <path d="M326 276L320 350" stroke="#152922" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M348 276L354 350" stroke="#152922" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M311 350H328C328 344 322 342 315 344C312 345 311 348 311 350Z" fill="#152922" />
        <path d="M347 350H364C364 344 358 342 351 344C348 345 347 348 347 350Z" fill="#152922" />

        <path
          d="M312 200C312 187 322 178 338 178C354 178 364 187 364 200L366 278H310L312 200Z"
          fill="#E0F2FE"
          stroke="#152922"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <rect x="339" y="204" width="17" height="12" rx="3" fill="#F59E0B" stroke="#152922" strokeWidth="1.6" />
        <circle cx="338" cy="150" r="22" fill="#FFFFFF" stroke="#152922" strokeWidth="2.3" />
        <path d="M316 142C318 128 334 122 350 127C356 129 360 135 360 142H316Z" fill="#152922" />
        <path d="M304 142H358" stroke="#152922" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="331" cy="151" r="2.1" fill="#152922" />
        <circle cx="344" cy="151" r="2.1" fill="#152922" />
        <path d="M332 160C336 164 341 164 344 160" stroke="#152922" strokeWidth="2" strokeLinecap="round" />

        <path d="M314 198L282 222L292 238" stroke="#152922" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="266" y="216" width="24" height="36" rx="5" fill="#FFFFFF" stroke="#152922" strokeWidth="2" />
        <rect x="270" y="222" width="16" height="18" rx="2" fill="#4ADE80" />
      </g>

      {/* Playful Floating Sparks */}
      <path d="M254 136L258 146L268 150L258 154L254 164L250 154L240 150L250 146Z" fill="#F59E0B" stroke="#152922" strokeWidth="1.6" />
      <circle cx="222" cy="182" r="5" fill="#38BDF8" stroke="#152922" strokeWidth="1.6" />
      <circle cx="488" cy="148" r="6" fill="#4ADE80" stroke="#152922" strokeWidth="1.6" />
    </svg>
  );
}

/**
 * Open, continuous Reduce · Reuse · Recycle (R-Cube / R3) storytelling illustration
 * (avoiding boxed card-inside-card containers).
 */
export function R3StoryIllustration({ className = "", style }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 720 206"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ width: "100%", height: "auto", display: "block", ...style }}
      role="img"
      aria-label="Illustration of Reduce, Reuse, and Recycle — R-Cube R3 circular flow"
    >
      {/* Flowing circularity horizon arc connecting all three stages */}
      <path
        d="M118 98C190 42 288 42 360 98C432 154 530 154 602 98"
        stroke="#15803D"
        strokeOpacity="0.24"
        strokeWidth="1.8"
        strokeDasharray="6 6"
      />

      {/* Node 1: REDUCE */}
      <g>
        <circle cx="118" cy="96" r="58" fill="#EEF8F1" />
        <circle cx="118" cy="96" r="50" stroke="#CBE3D3" strokeWidth="1.2" strokeDasharray="4 6" />
        <rect x="76" y="16" width="84" height="22" rx="11" fill="#DCFCE7" />
        <text x="118" y="31" textAnchor="middle" fill="#166534" fontSize="10" fontWeight="800" fontFamily="system-ui, sans-serif">
          1. REDUCE
        </text>
        <circle cx="99" cy="82" r="13" fill="#FFFFFF" stroke="#152922" strokeWidth="2" />
        <path d="M88 77C90 69 101 67 109 72" stroke="#152922" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="95" cy="83" r="1.6" fill="#152922" />
        <circle cx="104" cy="83" r="1.6" fill="#152922" />
        <path d="M96 89C98 91 102 91 104 89" stroke="#152922" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M83 125C83 109 89 102 99 102C109 102 115 109 115 125" fill="#FFFFFF" stroke="#152922" strokeWidth="2" />
        <rect x="122" y="75" width="38" height="48" rx="8" fill="#FEF3C7" stroke="#152922" strokeWidth="1.9" />
        <path d="M131 91H150M131 101H147M131 111H143" stroke="#152922" strokeWidth="1.8" strokeLinecap="round" />
        <text x="118" y="182" textAnchor="middle" fill="#152922" fontSize="12.5" fontWeight="700" fontFamily="system-ui, sans-serif">
          Keep landfill waste out
        </text>
      </g>

      {/* Connector 1 -> 2 */}
      <path d="M214 96H258M251 89L259 96L251 103" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Node 2: REUSE */}
      <g>
        <circle cx="360" cy="96" r="58" fill="#EFF6FF" />
        <circle cx="360" cy="96" r="50" stroke="#BFDBFE" strokeWidth="1.2" strokeDasharray="4 6" />
        <rect x="320" y="16" width="80" height="22" rx="11" fill="#E0F2FE" />
        <text x="360" y="31" textAnchor="middle" fill="#0369A1" fontSize="10" fontWeight="800" fontFamily="system-ui, sans-serif">
          2. REUSE
        </text>
        <rect x="319" y="76" width="52" height="35" rx="6" fill="#FFFFFF" stroke="#152922" strokeWidth="2" />
        <path d="M313 115H377" stroke="#152922" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="380" y="82" width="23" height="38" rx="5" fill="#38BDF8" stroke="#152922" strokeWidth="1.9" />
        <path d="M337 93L343 99L353 87" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <text x="360" y="182" textAnchor="middle" fill="#152922" fontSize="12.5" fontWeight="700" fontFamily="system-ui, sans-serif">
          Extend usable device life
        </text>
      </g>

      {/* Connector 2 -> 3 */}
      <path d="M462 96H506M499 89L507 96L499 103" stroke="#0369A1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Node 3: RECYCLE */}
      <g>
        <circle cx="602" cy="96" r="58" fill="#FEF7EA" />
        <circle cx="602" cy="96" r="50" stroke="#FDE68A" strokeWidth="1.2" strokeDasharray="4 6" />
        <rect x="558" y="16" width="88" height="22" rx="11" fill="#FEF3C7" />
        <text x="602" y="31" textAnchor="middle" fill="#92400E" fontSize="10" fontWeight="800" fontFamily="system-ui, sans-serif">
          3. RECYCLE
        </text>
        <circle cx="602" cy="96" r="31" stroke="#152922" strokeWidth="2" strokeDasharray="6 5" fill="#FFFFFF" />
        <rect x="585" y="89" width="16" height="14" rx="3" fill="#4ADE80" stroke="#152922" strokeWidth="1.7" />
        <rect x="603" y="89" width="16" height="14" rx="3" fill="#F59E0B" stroke="#152922" strokeWidth="1.7" />
        <text x="602" y="182" textAnchor="middle" fill="#152922" fontSize="12.5" fontWeight="700" fontFamily="system-ui, sans-serif">
          Recover pure metals &amp; pulp
        </text>
      </g>
    </svg>
  );
}

/**
 * Open, borderless doorstep physical inspection & weighing illustration.
 */
export function DoorstepInspectionIllustration({ className = "", style }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 420 156"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ width: "100%", height: "auto", display: "block", ...style }}
      role="img"
      aria-label="Illustration showing doorstep digital weighing and customer approval before payout"
    >
      {/* Delicate connecting curve */}
      <path d="M72 56C118 28 164 28 210 56C256 84 302 84 348 56" stroke="#D5E2DA" strokeWidth="1.5" strokeDasharray="5 5" />

      {/* Node 1: Photo Estimate */}
      <circle cx="72" cy="54" r="38" fill="#F0F9FF" />
      <rect x="44" y="36" width="56" height="36" rx="8" fill="#FFFFFF" stroke="#152922" strokeWidth="1.7" />
      <circle cx="72" cy="54" r="10" fill="#E0F2FE" stroke="#152922" strokeWidth="1.6" />
      <circle cx="72" cy="54" r="3.8" fill="#0284C7" />
      <text x="72" y="114" textAnchor="middle" fill="#152922" fontSize="11.5" fontWeight="700" fontFamily="system-ui, sans-serif">
        Photo / List
      </text>
      <text x="72" y="131" textAnchor="middle" fill="#B45309" fontSize="10" fontWeight="600" fontFamily="system-ui, sans-serif">
        Indicative range
      </text>

      <path d="M126 54H154M148 48L155 54L148 60" stroke="#54665F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* Node 2: Physical Scale QC */}
      <circle cx="210" cy="54" r="38" fill="#EEF8F1" />
      <rect x="176" y="44" width="68" height="28" rx="8" fill="#152922" />
      <text x="210" y="62" textAnchor="middle" fill="#4ADE80" fontSize="10.5" fontWeight="800" fontFamily="monospace">
        SCALE QC
      </text>
      <rect x="188" y="31" width="44" height="11" rx="4" fill="#FFFFFF" stroke="#152922" strokeWidth="1.6" />
      <text x="210" y="114" textAnchor="middle" fill="#152922" fontSize="11.5" fontWeight="700" fontFamily="system-ui, sans-serif">
        Doorstep Weigh
      </text>
      <text x="210" y="131" textAnchor="middle" fill="#15803D" fontSize="10" fontWeight="600" fontFamily="system-ui, sans-serif">
        Final valuation
      </text>

      <path d="M266 54H294M288 48L295 54L288 60" stroke="#54665F" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* Node 3: Accept & Settle */}
      <circle cx="348" cy="54" r="38" fill="#FEF7EA" />
      <circle cx="348" cy="54" r="21" fill="#FFFFFF" stroke="#152922" strokeWidth="1.7" />
      <path d="M339 54L345 60L357 47" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="348" y="114" textAnchor="middle" fill="#152922" fontSize="11.5" fontWeight="700" fontFamily="system-ui, sans-serif">
        You Approve
      </text>
      <text x="348" y="131" textAnchor="middle" fill="#92400E" fontSize="10" fontWeight="600" fontFamily="system-ui, sans-serif">
        Instant settlement
      </text>
    </svg>
  );
}

/**
 * Clean duotone vector spot illustrations for material categories.
 */
export function MaterialCategorySpotIllustration({
  categoryKey,
  size = 44,
}: {
  categoryKey: string;
  size?: number;
}) {
  const k = categoryKey.toUpperCase();
  if (k.includes("EWASTE") || k.includes("TECH") || k.includes("IT")) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="8" y="10" width="32" height="22" rx="5" fill="#E0F2FE" stroke="#152922" strokeWidth="2" />
        <path d="M5 36H43" stroke="#152922" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M18 21L22 25L30 17" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (k.includes("METAL") || k.includes("COPPER") || k.includes("BRASS") || k.includes("ALUM")) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="14" fill="#FEF3C7" stroke="#152922" strokeWidth="2" />
        <circle cx="24" cy="24" r="6" fill="#FFFFFF" stroke="#152922" strokeWidth="1.8" />
        <path d="M24 10V18M24 30V38M10 24H18M30 24H38" stroke="#B45309" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }
  if (k.includes("BATTER")) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="11" y="14" width="26" height="24" rx="4" fill="#DCFCE7" stroke="#152922" strokeWidth="2" />
        <path d="M17 10V14M31 10V14" stroke="#152922" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M25 20L21 26H27L23 32" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (k.includes("PAPER") || k.includes("BOOK") || k.includes("CARD")) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="10" y="13" width="28" height="24" rx="4" fill="#DCFCE7" stroke="#152922" strokeWidth="2" />
        <path d="M14 19H34M14 25H30M14 31H24" stroke="#152922" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }
  if (k.includes("PLASTIC")) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M18 10H30V15L34 20V38H14V20L18 15V10Z" fill="#E0F2FE" stroke="#152922" strokeWidth="2" strokeLinejoin="round" />
        <path d="M20 26L24 22L28 26" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (k.includes("APPL") || k.includes("COOL")) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <rect x="12" y="8" width="24" height="32" rx="4" fill="#F0FDF4" stroke="#152922" strokeWidth="2" />
        <path d="M12 20H36" stroke="#152922" strokeWidth="1.9" />
        <path d="M17 14V16M17 25V29" stroke="#15803D" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="15" fill="#DCFCE7" stroke="#152922" strokeWidth="2" />
      <path d="M18 24L22 28L30 20" stroke="#152922" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Clean empty-state & confirmation illustrations for customer/vendor screens.
 */
export function EmptyStateIllustration({
  variant,
}: {
  variant: "pickups" | "items" | "wallet" | "jobs" | "completed" | "success";
}) {
  return (
    <svg
      width="130"
      height="100"
      viewBox="0 0 130 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ margin: "0 auto", display: "block" }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="emptySageGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#dcfce7" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#f0fdf4" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="emptyAmberGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#fffbeb" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft ground reflection */}
      <ellipse cx="65" cy="88" rx="46" ry="5" fill="#e9e3d8" opacity="0.6" />

      {variant === "pickups" || variant === "jobs" ? (
        <>
          <circle cx="65" cy="46" r="38" fill="url(#emptySageGlow)" />
          {/* Subtle radar pulse ring */}
          <circle cx="65" cy="46" r="32" stroke="#86efac" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />

          {/* Electric Van Silhouette */}
          <rect x="36" y="36" width="38" height="26" rx="6" fill="#14261f" />
          <path d="M74 44h14l8 9v9H74V44z" fill="#1e3a2f" />
          <path d="M76 46h10l6 7H76v-7z" fill="#dcfce7" opacity="0.85" />
          
          {/* Wheels */}
          <circle cx="48" cy="62" r="6" fill="#2d4a3e" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="86" cy="62" r="6" fill="#2d4a3e" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="48" cy="62" r="2.5" fill="#4ade80" />
          <circle cx="86" cy="62" r="2.5" fill="#4ade80" />

          {/* Eco badge */}
          <rect x="42" y="44" width="16" height="5" rx="2" fill="#4ade80" />
          <circle cx="98" cy="24" r="8" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1" />
          <path d="M98 21v6M95 24h6" stroke="#b45309" strokeWidth="1.2" strokeLinecap="round" />
        </>
      ) : variant === "wallet" ? (
        <>
          <circle cx="65" cy="46" r="38" fill="url(#emptyAmberGlow)" />
          {/* Subtle Card */}
          <rect x="32" y="30" width="66" height="42" rx="8" fill="#14261f" stroke="#2d4a3e" strokeWidth="1.5" />
          <rect x="40" y="40" width="12" height="9" rx="2" fill="#fbbf24" opacity="0.9" />
          <path d="M32 46h66" stroke="#2d4a3e" strokeWidth="1.5" />
          <circle cx="82" cy="56" r="6" fill="#166534" />
          <circle cx="76" cy="56" r="6" fill="#4ade80" opacity="0.75" />
          <path d="M42 58h18" stroke="#86efac" strokeWidth="1.5" strokeLinecap="round" />
        </>
      ) : variant === "success" || variant === "completed" ? (
        <>
          <circle cx="65" cy="48" r="34" fill="url(#emptySageGlow)" />
          <circle cx="65" cy="48" r="26" fill="#166534" stroke="#4ade80" strokeWidth="2" />
          <path d="M54 48l8 8 16-16" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <>
          <circle cx="65" cy="46" r="36" fill="url(#emptySageGlow)" />
          <rect x="38" y="28" width="54" height="46" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <rect x="52" y="24" width="26" height="7" rx="3.5" fill="#14261f" />
          <path d="M48 42h34M48 50h24M48 58h18" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
          <circle cx="84" cy="62" r="8" fill="#22c55e" />
          <path d="M81 62l2 2 4-4" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

/**
 * Calm, compact illustration for partner search / no-partner-available waiting state.
 */
export function SearchingPartnerIllustration({ size = 52 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="28" fill="#f0fdf4" />
      <circle cx="32" cy="32" r="20" stroke="#86efac" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx="32" cy="32" r="12" fill="#dcfce7" />
      <rect x="22" y="27" width="16" height="11" rx="3" fill="#14261f" />
      <path d="M38 30h5l3 4v4h-8v-8z" fill="#1e3a2f" />
      <circle cx="26" cy="38" r="2.5" fill="#4ade80" />
      <circle cx="42" cy="38" r="2.5" fill="#4ade80" />
      <circle cx="48" cy="18" r="4" fill="#f59e0b" />
    </svg>
  );
}

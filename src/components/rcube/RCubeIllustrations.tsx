import React from "react";

/**
 * R CUBE architectural geometric brand mark:
 * An unfolding isometric cube showing three connected planes (Reuse · Reduce · Recycle).
 */
export function RCubeLogoMark({
  size = 34,
  tone = "dark",
  className = "",
}: {
  size?: number;
  tone?: "dark" | "light";
  className?: string;
}) {
  const stroke = tone === "dark" ? "#0D1511" : "#F6F3EC";
  const topFill = "#C8F35B";
  const sideFill = tone === "dark" ? "#D5E2DA" : "#254E3C";
  const rightFill = tone === "dark" ? "#F6F3EC" : "#162820";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <polygon
        points="20,4 34,12 20,20 6,12"
        fill={topFill}
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <polygon
        points="6,12 20,20 20,36 6,28"
        fill={sideFill}
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <polygon
        points="34,12 20,20 20,36 34,28"
        fill={rightFill}
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M13 16L20 12L27 16"
        stroke="#0D1511"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Luxury circular rotating monograph seal with hairline brass ring and R-Cube emblem.
 */
export function ArchitecturalSealBadge({
  text = "REUSE · REDUCE · RECYCLE · R CUBE · ",
  size = 84,
  tone = "light",
  className = "",
}: {
  text?: string;
  size?: number;
  tone?: "light" | "dark";
  className?: string;
}) {
  const pathId = React.useId().replace(/:/g, "");
  const isDark = tone === "dark";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="60"
        cy="60"
        r="56"
        fill={isDark ? "#101E18" : "#F6F3EC"}
        stroke={isDark ? "#F6F3EC" : "#0D1511"}
        strokeOpacity="0.2"
        strokeWidth="1"
      />
      <circle
        cx="60"
        cy="60"
        r="52"
        stroke="#B88C3E"
        strokeOpacity="0.38"
        strokeWidth="0.75"
      />
      <g className="rcube-spin-slow" style={{ transformOrigin: "60px 60px" }}>
        <defs>
          <path
            id={pathId}
            d="M 60,60 m -42,0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
          />
        </defs>
        <text
          fill={isDark ? "#D5E2DA" : "#0D1511"}
          fontSize="7.7"
          fontWeight="600"
          fontFamily="monospace"
          letterSpacing="1.85"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {text}
          </textPath>
        </text>
      </g>

      <circle cx="60" cy="60" r="24" fill={isDark ? "#1B3328" : "#0D1511"} />
      <polygon points="60,47 71,53.5 60,60 49,53.5" fill="#C8F35B" />
      <polygon points="49,53.5 60,60 60,73 49,66.5" fill="#D5E2DA" />
      <polygon points="71,53.5 60,60 60,73 71,66.5" fill="#1E4D3B" />
    </svg>
  );
}

/**
 * Sculptural Isometric R³ Cube Prism designed for dark obsidian architectural plinth.
 */
export function R3CubeUnfoldSVG({
  activeFace = "reuse",
  className = "",
}: {
  activeFace?: "reuse" | "reduce" | "recycle";
  className?: string;
}) {
  const reuseActive = activeFace === "reuse";
  const reduceActive = activeFace === "reduce";
  const recycleActive = activeFace === "recycle";

  return (
    <svg
      viewBox="0 0 280 216"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Architectural isometric cube showing three connected planes: Reuse, Reduce, and Recycle"
    >
      <circle
        cx="140"
        cy="108"
        r="92"
        stroke="#F6F3EC"
        strokeOpacity="0.14"
        strokeWidth="1"
        strokeDasharray="2 6"
      />
      <circle
        cx="140"
        cy="108"
        r="74"
        stroke="#B88C3E"
        strokeOpacity="0.24"
        strokeWidth="0.75"
      />

      {/* TOP FACE: REUSE */}
      <g
        style={{
          transform: reuseActive ? "translateY(-6px)" : "translateY(0)",
          transition: "transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <polygon
          points="140,26 212,68 140,110 68,68"
          fill={reuseActive ? "#C8F35B" : "#1C3228"}
          stroke={reuseActive ? "#C8F35B" : "#D5E2DA"}
          strokeOpacity={reuseActive ? "1" : "0.3"}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <text
          x="140"
          y="72"
          textAnchor="middle"
          fill={reuseActive ? "#0D1511" : "#D5E2DA"}
          fontSize="11"
          fontWeight="700"
          fontFamily="monospace"
          letterSpacing="1.2"
        >
          REUSE
        </text>
      </g>

      {/* LEFT FACE: REDUCE */}
      <g
        style={{
          transform: reduceActive ? "translate(-5px, 3px)" : "translate(0, 0)",
          transition: "transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <polygon
          points="68,74 137,114 137,194 68,154"
          fill={reduceActive ? "#C8F35B" : "#162820"}
          stroke={reduceActive ? "#C8F35B" : "#D5E2DA"}
          strokeOpacity={reduceActive ? "1" : "0.3"}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <text
          x="102"
          y="138"
          textAnchor="middle"
          fill={reduceActive ? "#0D1511" : "#D5E2DA"}
          fontSize="10.5"
          fontWeight="700"
          fontFamily="monospace"
          letterSpacing="1"
        >
          REDUCE
        </text>
      </g>

      {/* RIGHT FACE: RECYCLE */}
      <g
        style={{
          transform: recycleActive ? "translate(5px, 3px)" : "translate(0, 0)",
          transition: "transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <polygon
          points="212,74 143,114 143,194 212,154"
          fill={recycleActive ? "#C8F35B" : "#0D1511"}
          stroke={recycleActive ? "#C8F35B" : "#D5E2DA"}
          strokeOpacity={recycleActive ? "1" : "0.3"}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <text
          x="178"
          y="138"
          textAnchor="middle"
          fill={recycleActive ? "#0D1511" : "#F6F3EC"}
          fontSize="10.5"
          fontWeight="700"
          fontFamily="monospace"
          letterSpacing="1"
        >
          RECYCLE
        </text>
      </g>
    </svg>
  );
}

/**
 * Sleek Precision Architectural Schematic for On-Demand Pickup Concept.
 * Clean single-layer framing without nested clutter.
 */
export function OnDemandPickupConceptSVG({
  activeStep,
  scale,
  className = "",
}: {
  activeStep: number;
  scale: "individual" | "business";
  className?: string;
}) {
  const stepIndex = Math.min(Math.max(activeStep, 0), 4);
  const nodes = [
    { x: 38, label: "SHOW" },
    { x: 104, label: "IDENTIFY" },
    { x: 170, label: "MATCH" },
    { x: 236, label: "PICKUP" },
    { x: 302, label: "RECOVER" },
  ];

  const leftPanel = [
    { title: "PHOTO / NOTE", sub: "Share item or lot" },
    { title: "CATEGORY & SCALE", sub: "Establish load profile" },
    { title: "ELIGIBILITY FIT", sub: "Location & transport" },
    { title: "SCHEDULED CHECK", sub: "Terms agreed on site" },
    { title: "HANDOVER LOGGED", sub: "Moves to next life" },
  ][stepIndex];

  const rightPanel = [
    { title: "UNIFIED INTAKE", sub: "Home or commercial" },
    { title: "PLANNED RECOGNITION", sub: "Under development" },
    { title: "PLANNED MATCHING", sub: "Partner capability" },
    { title: "CONFIRMED PICKUP", sub: "Subject to slot" },
    { title: "EXTERNAL RECOVERY", sub: "Reuse or processing" },
  ][stepIndex];

  return (
    <svg
      viewBox="0 0 340 164"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`On-demand pickup concept blueprint at step ${stepIndex + 1} of 5 for ${
        scale === "individual" ? "home small-load" : "business bulk-load"
      } collection`}
    >
      <rect
        x="4"
        y="4"
        width="332"
        height="156"
        rx="12"
        fill="#0D1511"
        stroke="#F6F3EC"
        strokeOpacity="0.16"
        strokeWidth="1"
      />

      <g>
        <path d="M4 26H336" stroke="#F6F3EC" strokeOpacity="0.1" strokeWidth="1" />
        <circle cx="18" cy="15" r="2.8" fill="#C8F35B" />
        <text
          x="27"
          y="18"
          fill="#D5E2DA"
          fontSize="7.6"
          fontWeight="600"
          fontFamily="monospace"
          letterSpacing="0.8"
        >
          R CUBE · CONCEPT SCHEMATIC
        </text>
        <text
          x="324"
          y="18"
          textAnchor="end"
          fill="#B88C3E"
          fontSize="7.2"
          fontWeight="700"
          fontFamily="monospace"
        >
          PLANNED VISION
        </text>
      </g>

      <line
        x1="38"
        y1="46"
        x2="302"
        y2="46"
        stroke="#F6F3EC"
        strokeOpacity="0.16"
        strokeWidth="1.4"
        strokeDasharray="3 3"
      />
      <line
        x1="38"
        y1="46"
        x2={nodes[stepIndex].x}
        y2="46"
        stroke="#C8F35B"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {nodes.map((n, idx) => {
        const isCurrent = idx === stepIndex;
        const isPassed = idx < stepIndex;
        return (
          <g key={n.label}>
            <circle
              cx={n.x}
              cy="46"
              r={isCurrent ? 10.5 : 8.5}
              fill={isCurrent ? "#C8F35B" : isPassed ? "#1E4D3B" : "#162820"}
              stroke={isCurrent ? "#C8F35B" : "#F6F3EC"}
              strokeOpacity={isCurrent ? "1" : "0.3"}
              strokeWidth={isCurrent ? "1.6" : "1"}
            />
            <text
              x={n.x}
              y="49"
              textAnchor="middle"
              fill={isCurrent ? "#0D1511" : "#F6F3EC"}
              fontSize="7.8"
              fontWeight="700"
              fontFamily="monospace"
            >
              0{idx + 1}
            </text>
            <text
              x={n.x}
              y="66"
              textAnchor="middle"
              fill={isCurrent ? "#C8F35B" : "#9BB0A5"}
              fontSize="7.2"
              fontWeight={isCurrent ? "700" : "500"}
              fontFamily="monospace"
            >
              {n.label}
            </text>
          </g>
        );
      })}

      {/* Hairline-divided readout zone (zero nested clutter) */}
      <g>
        <rect
          x="16"
          y="76"
          width="142"
          height="46"
          rx="7"
          fill="#162820"
          stroke="#F6F3EC"
          strokeOpacity="0.12"
          strokeWidth="1"
        />
        <text
          x="24"
          y="90"
          fill="#C8F35B"
          fontSize="7"
          fontWeight="600"
          fontFamily="monospace"
        >
          STEP 0{stepIndex + 1} · STATE
        </text>
        <text
          x="24"
          y="102"
          fill="#FFFFFF"
          fontSize="8"
          fontWeight="700"
          fontFamily="monospace"
        >
          {leftPanel.title}
        </text>
        <text
          x="24"
          y="114"
          fill="#D5E2DA"
          fontSize="7.3"
          fontFamily="monospace"
        >
          {leftPanel.sub}
        </text>

        <path
          d="M163 99H177M172 95L177 99L172 103"
          stroke="#C8F35B"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <rect
          x="182"
          y="76"
          width="142"
          height="46"
          rx="7"
          fill="#162820"
          stroke="#F6F3EC"
          strokeOpacity="0.12"
          strokeWidth="1"
        />
        <text
          x="190"
          y="90"
          fill="#B88C3E"
          fontSize="7"
          fontWeight="600"
          fontFamily="monospace"
        >
          CHANNEL
        </text>
        <text
          x="190"
          y="102"
          fill="#FFFFFF"
          fontSize="8"
          fontWeight="700"
          fontFamily="monospace"
        >
          {rightPanel.title}
        </text>
        <text
          x="190"
          y="114"
          fill="#D5E2DA"
          fontSize="7.3"
          fontFamily="monospace"
        >
          {rightPanel.sub}
        </text>
      </g>

      <path d="M16 132H324" stroke="#F6F3EC" strokeOpacity="0.1" strokeWidth="1" />
      <circle
        cx="22"
        cy="145"
        r="3.2"
        fill={scale === "individual" ? "#C8F35B" : "#B88C3E"}
      />
      <text
        x="32"
        y="148"
        fill="#D5E2DA"
        fontSize="7.8"
        fontWeight="600"
        fontFamily="monospace"
      >
        {scale === "individual"
          ? "HOME / SMALL LOAD · PHOTO → COMPACT PICKUP"
          : "BUSINESS / BULK LOT · DETAILS → DEDICATED PICKUP"}
      </text>
    </svg>
  );
}

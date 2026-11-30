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
  const stroke = tone === "dark" ? "#0D1511" : "#EAE3D5";
  const topFill = "#C8F35B";
  const sideFill = tone === "dark" ? "#C5D4C9" : "#254E3C";
  const rightFill = tone === "dark" ? "#EAE3D5" : "#14241C";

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
 * Circular rotating monograph seal with copper/brass ring and R-Cube emblem.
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
        fill={isDark ? "#0E1813" : "#EAE3D5"}
        stroke={isDark ? "#EAE3D5" : "#0D1511"}
        strokeOpacity="0.24"
        strokeWidth="1"
      />
      <circle
        cx="60"
        cy="60"
        r="51.5"
        stroke="#C49445"
        strokeOpacity="0.52"
        strokeWidth="0.9"
      />
      <g className="rcube-spin-slow" style={{ transformOrigin: "60px 60px" }}>
        <defs>
          <path
            id={pathId}
            d="M 60,60 m -42,0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
          />
        </defs>
        <text
          fill={isDark ? "#D2DFD6" : "#0D1511"}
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

      <circle cx="60" cy="60" r="24" fill={isDark ? "#1B3026" : "#0D1511"} />
      <polygon points="60,47 71,53.5 60,60 49,53.5" fill="#C8F35B" />
      <polygon points="49,53.5 60,60 60,73 49,66.5" fill="#D2DFD6" />
      <polygon points="71,53.5 60,60 60,73 71,66.5" fill="#184734" />
    </svg>
  );
}

/**
 * Sculptural Isometric R³ Cube Prism designed for dark basalt plinth.
 */
export function R3CubeUnfoldSVG({
  activeFace = "reuse",
  onSelectFace,
  className = "",
}: {
  activeFace?: "reuse" | "reduce" | "recycle";
  onSelectFace?: (face: "reuse" | "reduce" | "recycle") => void;
  className?: string;
}) {
  const reuseActive = activeFace === "reuse";
  const reduceActive = activeFace === "reduce";
  const recycleActive = activeFace === "recycle";

  return (
    <svg
      viewBox="0 0 280 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Architectural isometric cube showing three connected planes: Reuse, Reduce, and Recycle"
    >
      <circle
        cx="140"
        cy="110"
        r="94"
        stroke="#EAE3D5"
        strokeOpacity="0.14"
        strokeWidth="1"
        strokeDasharray="2 6"
      />
      <circle
        cx="140"
        cy="110"
        r="76"
        stroke="#C49445"
        strokeOpacity="0.32"
        strokeWidth="0.9"
      />
      <line x1="36" y1="110" x2="54" y2="110" stroke="#C49445" strokeOpacity="0.4" strokeWidth="1" />
      <line x1="226" y1="110" x2="244" y2="110" stroke="#C49445" strokeOpacity="0.4" strokeWidth="1" />

      {/* TOP FACE: REUSE */}
      <g
        onClick={() => onSelectFace?.("reuse")}
        className={onSelectFace ? "cursor-pointer" : undefined}
        style={{
          transform: reuseActive ? "translateY(-7px)" : "translateY(0)",
          transition: "transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <polygon
          points="140,28 212,70 140,112 68,70"
          fill={reuseActive ? "#C8F35B" : "#1B3026"}
          stroke={reuseActive ? "#C8F35B" : "#D2DFD6"}
          strokeOpacity={reuseActive ? "1" : "0.34"}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <text
          x="140"
          y="74"
          textAnchor="middle"
          fill={reuseActive ? "#0D1511" : "#EAE3D5"}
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
        onClick={() => onSelectFace?.("reduce")}
        className={onSelectFace ? "cursor-pointer" : undefined}
        style={{
          transform: reduceActive ? "translate(-6px, 4px)" : "translate(0, 0)",
          transition: "transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <polygon
          points="68,76 137,116 137,196 68,156"
          fill={reduceActive ? "#C8F35B" : "#14241C"}
          stroke={reduceActive ? "#C8F35B" : "#D2DFD6"}
          strokeOpacity={reduceActive ? "1" : "0.34"}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <text
          x="102"
          y="140"
          textAnchor="middle"
          fill={reduceActive ? "#0D1511" : "#D2DFD6"}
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
        onClick={() => onSelectFace?.("recycle")}
        className={onSelectFace ? "cursor-pointer" : undefined}
        style={{
          transform: recycleActive ? "translate(6px, 4px)" : "translate(0, 0)",
          transition: "transform 0.38s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <polygon
          points="212,76 143,116 143,196 212,156"
          fill={recycleActive ? "#C8F35B" : "#0D1511"}
          stroke={recycleActive ? "#C8F35B" : "#D2DFD6"}
          strokeOpacity={recycleActive ? "1" : "0.34"}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <text
          x="178"
          y="140"
          textAnchor="middle"
          fill={recycleActive ? "#0D1511" : "#EAE3D5"}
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
 * Precision Architectural Schematic for On-Demand Pickup Concept.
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
        stroke="#EAE3D5"
        strokeOpacity="0.18"
        strokeWidth="1"
      />

      <g>
        <path d="M4 26H336" stroke="#EAE3D5" strokeOpacity="0.1" strokeWidth="1" />
        <circle cx="18" cy="15" r="2.8" fill="#C8F35B" />
        <text
          x="27"
          y="18"
          fill="#D2DFD6"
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
          fill="#C49445"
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
        stroke="#EAE3D5"
        strokeOpacity="0.18"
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
              fill={isCurrent ? "#C8F35B" : isPassed ? "#184734" : "#14241C"}
              stroke={isCurrent ? "#C8F35B" : "#EAE3D5"}
              strokeOpacity={isCurrent ? "1" : "0.32"}
              strokeWidth={isCurrent ? "1.6" : "1"}
            />
            <text
              x={n.x}
              y="49"
              textAnchor="middle"
              fill={isCurrent ? "#0D1511" : "#EAE3D5"}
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

      <g>
        <rect
          x="16"
          y="76"
          width="142"
          height="46"
          rx="7"
          fill="#14241C"
          stroke="#EAE3D5"
          strokeOpacity="0.14"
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
          fill="#EAE3D5"
          fontSize="8"
          fontWeight="700"
          fontFamily="monospace"
        >
          {leftPanel.title}
        </text>
        <text
          x="24"
          y="114"
          fill="#BCCAC2"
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
          fill="#14241C"
          stroke="#EAE3D5"
          strokeOpacity="0.14"
          strokeWidth="1"
        />
        <text
          x="190"
          y="90"
          fill="#C49445"
          fontSize="7"
          fontWeight="600"
          fontFamily="monospace"
        >
          CHANNEL
        </text>
        <text
          x="190"
          y="102"
          fill="#EAE3D5"
          fontSize="8"
          fontWeight="700"
          fontFamily="monospace"
        >
          {rightPanel.title}
        </text>
        <text
          x="190"
          y="114"
          fill="#BCCAC2"
          fontSize="7.3"
          fontFamily="monospace"
        >
          {rightPanel.sub}
        </text>
      </g>

      <path d="M16 132H324" stroke="#EAE3D5" strokeOpacity="0.1" strokeWidth="1" />
      <circle
        cx="22"
        cy="145"
        r="3.2"
        fill={scale === "individual" ? "#C8F35B" : "#C49445"}
      />
      <text
        x="32"
        y="148"
        fill="#D2DFD6"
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

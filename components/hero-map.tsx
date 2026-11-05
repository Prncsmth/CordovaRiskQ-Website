import type { CSSProperties } from "react";
import {
  HERO_MAP,
  barangayPoints,
  boundaryPath,
  makeProjector,
  responderRoute,
} from "@/lib/cordova-map";

// Everything is computed once at build time from the real boundary data.
const project = makeProjector(HERO_MAP.width, HERO_MAP.height, HERO_MAP.padding);
const OUTLINE = boundaryPath(project);
const POINTS = barangayPoints(project);
const SOS_AT = POINTS.find((p) => p.name === "Poblacion") ?? POINTS[0];
const RESPONDER_FROM = POINTS.find((p) => p.name === "Day-as") ?? POINTS[1];
const ROUTE = responderRoute(project, RESPONDER_FROM.name, SOS_AT.name);
// The radar sweeps around the middle of the barangay cluster.
const RADAR = {
  x: POINTS.reduce((s, p) => s + p.x, 0) / POINTS.length,
  y: POINTS.reduce((s, p) => s + p.y, 0) / POINTS.length,
};

/**
 * The hero's signature visual: the real municipal boundary of Cordova drawing
 * itself, barangay dots, a radar sweep, and a demonstration of an SOS being
 * answered by a responder. Decorative only; it shows how the app works, not
 * live data.
 */
export function HeroMap({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      data-loop=""
      viewBox={`0 0 ${HERO_MAP.width} ${HERO_MAP.height}`}
      preserveAspectRatio="xMidYMid meet"
      className={`hero-map ${className}`}
    >
      <defs>
        <clipPath id="cordova-clip">
          <path d={OUTLINE} />
        </clipPath>
        <radialGradient id="map-glow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#3fe0c5" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#3fe0c5" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="radar-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3fe0c5" stopOpacity="0" />
          <stop offset="100%" stopColor="#3fe0c5" stopOpacity="0.35" />
        </linearGradient>
        <filter id="map-bloom" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      <ellipse cx={RADAR.x} cy={RADAR.y} rx="520" ry="420" fill="url(#map-glow)" />

      {/* Land: a soft fill, a blurred glow and the crisp outline that draws itself. */}
      <path d={OUTLINE} className="map-fill" />
      <path d={OUTLINE} className="map-outline map-outline-glow" pathLength={1} filter="url(#map-bloom)" />
      <path d={OUTLINE} className="map-outline" pathLength={1} />

      {/* Radar sweep, clipped to Cordova. */}
      <g clipPath="url(#cordova-clip)">
        <g className="map-radar" style={{ transformOrigin: `${RADAR.x}px ${RADAR.y}px` } as CSSProperties}>
          <path d={`M${RADAR.x} ${RADAR.y} L${RADAR.x + 900} ${RADAR.y - 260} L${RADAR.x + 900} ${RADAR.y} Z`} fill="url(#radar-beam)" />
        </g>
      </g>

      {POINTS.map((p, i) => (
        <circle
          key={p.name}
          className="map-dot"
          cx={p.x}
          cy={p.y}
          r="4"
          style={{ "--i": i } as CSSProperties}
        />
      ))}

      {/* Demonstration: a responder travels to the SOS. */}
      <path d={ROUTE} className="map-route" />
      <g transform={`translate(${SOS_AT.x} ${SOS_AT.y})`}>
        <circle className="sos-ring" r="10" />
        <circle className="sos-ring" r="10" style={{ animationDelay: "0.8s" }} />
        <circle className="sos-ring" r="10" style={{ animationDelay: "1.6s" }} />
        <circle className="sos-pin" r="9" />
      </g>
      <circle className="map-responder" r="7" style={{ offsetPath: `path("${ROUTE}")` } as CSSProperties} />

      {/* Label to the left of the pin, where the hero phones never cover it. */}
      <text x={SOS_AT.x - 22} y={SOS_AT.y - 16} className="map-label" textAnchor="end">
        {SOS_AT.name}
      </text>
    </svg>
  );
}

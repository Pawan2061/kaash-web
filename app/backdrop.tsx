"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";
import { VENUES } from "./content";

gsap.registerPlugin(useGSAP, MotionPathPlugin);

// Ambient "wiring" behind the page. The centered column is opaque, so you only see
// this in the side gutters — curves that arc out of the left gutter, pass behind
// the page, and re-emerge on the right, with pulses flowing across them. It reads
// as one connected system the page sits on top of. A lime glow in each gutter
// tracks the cursor's height so the sides react to where you are.

const VB_W = 1920;
const VB_H = 1200;
const RIDERS = 3; // venue logos streaming along each curve

// Soft left↔right curves at varied heights; each dips or rises through the centre.
const CURVES = [
  { y: 150, bend: -140 },
  { y: 360, bend: 160 },
  { y: 560, bend: -110 },
  { y: 720, bend: 150 },
  { y: 900, bend: -160 },
  { y: 1060, bend: 120 },
].map(({ y, bend }, i) => ({
  id: `bd-curve-${i}`,
  d: `M -60 ${y} C ${VB_W * 0.3} ${y + bend} ${VB_W * 0.7} ${y - bend} ${VB_W + 60} ${y}`,
  dur: 9 + i * 1.4,
  dir: i % 2 === 0 ? 1 : -1,
}));

export function Backdrop() {
  const root = useRef<HTMLDivElement>(null);
  const plane = useRef<SVGGElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // Flow along each curve: a dashed stroke drifting, plus a pulse travelling it.
      CURVES.forEach((c) => {
        gsap.to(`#${c.id}`, {
          strokeDashoffset: c.dir * -40,
          duration: c.dur * 0.5,
          ease: "none",
          repeat: -1,
        });
        for (let k = 0; k < RIDERS; k++) {
          const t = gsap.to(`#${c.id}-dot-${k}`, {
            motionPath: {
              path: `#${c.id}`,
              align: `#${c.id}`,
              alignOrigin: [0.5, 0.5],
              start: c.dir > 0 ? 0 : 1,
              end: c.dir > 0 ? 1 : 0,
            },
            duration: c.dur,
            ease: "none",
            repeat: -1,
          });
          t.progress(k / RIDERS); // space the riders evenly along the curve
        }
      });
    },
    { scope: root },
  );

  // The curves drift a touch toward the cursor — a subtle reaction, no glow.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const px = gsap.quickTo(plane.current, "x", { duration: 1.1, ease: "power2.out" });
    const py = gsap.quickTo(plane.current, "y", { duration: 1.1, ease: "power2.out" });
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        px((e.clientX / window.innerWidth - 0.5) * 26);
        py((e.clientY / window.innerHeight - 0.5) * 18);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      ref={root}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden lg:block"
    >
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <g ref={plane}>
          {CURVES.map((c, i) => (
            <g key={c.id}>
              <path
                id={c.id}
                d={c.d}
                fill="none"
                stroke={`color-mix(in srgb, ${VENUES[i % VENUES.length].accent} 22%, transparent)`}
                strokeWidth="1.2"
                strokeDasharray="2 16"
                strokeLinecap="round"
              />
              {/* a stream of venue logos flows along each curve */}
              {Array.from({ length: RIDERS }).map((_, k) => {
                const venue = VENUES[(i + k * 2) % VENUES.length];
                return (
                  <g key={k} id={`${c.id}-dot-${k}`} opacity="0.9">
                    <circle r="15" fill="#0f1115" stroke={`color-mix(in srgb, ${venue.accent} 55%, transparent)`} strokeWidth="1" />
                    <image href={`/logos/${venue.slug}.svg`} x="-10" y="-10" width="20" height="20" />
                  </g>
                );
              })}
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

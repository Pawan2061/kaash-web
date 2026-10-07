"use client";

import { useRef } from "react";
import gsap from "gsap";

// The Kaash brand lockup: the lime single-beat mark (the app icon's line), then
// the lowercase wordmark in the brand typeface. The beat traces on, and beats
// again each time you hover. The mark is sized in em, so it follows `textClass`.

// The beat from app/icon.svg, cropped to its own bounds.
const BEAT = "M9 32H21L27.5 14L36.5 50L43 32H55";

export function Logo({ textClass = "text-xl" }: { textClass?: string }) {
  const beat = useRef<SVGPathElement>(null);

  function replay() {
    if (!beat.current) return;
    gsap.fromTo(beat.current, { strokeDashoffset: 300 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" });
  }

  return (
    <span
      onMouseEnter={replay}
      onFocus={replay}
      className={`logo-lockup inline-flex items-center gap-[0.4em] transition-transform duration-300 ${textClass}`}
    >
      <svg viewBox="5 10 54 44" fill="none" aria-hidden className="h-[1em] w-auto overflow-visible">
        {/* pathLength matches the 300 dash the trace animates over. */}
        <path
          ref={beat}
          d={BEAT}
          pathLength={300}
          stroke="var(--color-accent)"
          strokeWidth={7.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={300}
          className="heartbeat-path"
        />
      </svg>
      <span className="wordmark font-brand font-bold lowercase tracking-tight text-fg">kaash</span>
    </span>
  );
}

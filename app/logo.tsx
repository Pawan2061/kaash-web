"use client";

import { useRef } from "react";
import gsap from "gsap";

// The Kaash brand lockup: the lowercase wordmark in the brand typeface, with the
// lime "heartbeat" mark (the app's live-price motif) on the right. It traces on,
// lights up on hover, and the heartbeat beats again each time you hover.

// The heartbeat path from the mobile app (viewBox 0 0 236 40).
const HEARTBEAT = "M1 22H80L87 8L96 35L106 13L116 22H235";
const RATIO = 236 / 40;

export function HeartbeatMark({ height = 16, animated = true }: { height?: number; animated?: boolean }) {
  return (
    <svg
      viewBox="0 0 236 40"
      height={height}
      width={height * RATIO}
      fill="none"
      aria-hidden
      className="overflow-visible"
    >
      <path
        d={HEARTBEAT}
        stroke="var(--color-accent)"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={animated ? "heartbeat-path" : undefined}
      />
    </svg>
  );
}

export function Logo({
  height = 14,
  textClass = "text-xl",
  withWordmark = true,
}: {
  height?: number;
  textClass?: string;
  withWordmark?: boolean;
}) {
  const beat = useRef<SVGPathElement>(null);

  function replay() {
    if (!beat.current) return;
    gsap.fromTo(beat.current, { strokeDashoffset: 300 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" });
  }

  return (
    <span
      onMouseEnter={replay}
      onFocus={replay}
      className="logo-lockup inline-flex items-center gap-2.5 transition-transform duration-300"
    >
      {withWordmark && (
        <span className={`wordmark font-brand font-bold lowercase tracking-tight text-fg ${textClass}`}>
          kaash
        </span>
      )}
      <svg viewBox="0 0 236 40" height={height} width={height * RATIO} fill="none" aria-hidden className="overflow-visible">
        <path
          ref={beat}
          d={HEARTBEAT}
          stroke="var(--color-accent)"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={300}
          className="heartbeat-path"
        />
      </svg>
    </span>
  );
}

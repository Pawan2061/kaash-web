"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Chart geometry, in a 1200 x 420 box. The mark wicks down at WICK; the oracle
// does not — so scrubbing across the wick shows the mark and oracle diverge.
const WICK = 70;
const CHART = Array.from({ length: 100 }, (_, i) => {
  const oracle = 215 - i * 0.55 + 14 * Math.sin(i * 0.31) + 8 * Math.sin(i * 0.83 + 1.3);
  const mark = oracle + 4 * Math.sin(i * 2.1) + (i === WICK ? 170 : i === WICK + 1 ? 55 : 0);
  return { x: i * 12, oracle, mark };
});
const path = (key: "oracle" | "mark", from = 0, to = CHART.length) =>
  CHART.slice(from, to)
    .map((p, i) => `${i ? "L" : "M"}${p.x} ${p[key].toFixed(1)}`)
    .join(" ");
const LAST = CHART[CHART.length - 1];
const SQUARES = [
  [2, 3], [6, 8], [8, 10], [3, 14], [12, 17], [36, 5], [44, 9], [41, 14], [45, 17], [47, 3],
];

// Map a chart y to an illustrative USD price (higher on the chart = higher price).
const priceAt = (y: number) => 90000 - (y - 40) * 26;
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function HeroChart() {
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const squaresWrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const raf = useRef(0);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;

      // Squares breathe.
      gsap.to("[data-hero-square]", {
        autoAlpha: 0.35,
        duration: 1.6,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        stagger: { each: 0.35, from: "random" },
      });

      // Draw the line left to right, then flag the wick and pulse the last point.
      tl.current = gsap
        .timeline({ delay: 0.2 })
        .from("[data-hero-clip]", { attr: { width: 0 }, duration: 2.6, ease: "none" })
        .from("[data-hero-wick]", { autoAlpha: 0, y: 8, duration: 0.4 }, 1.95)
        .from("[data-hero-check]", { autoAlpha: 0, y: -8, duration: 0.5 }, 2.2)
        .from("[data-hero-dot]", { autoAlpha: 0, scale: 0, duration: 0.3 }, 2.6)
        .fromTo(
          "[data-hero-pulse]",
          { scale: 1, autoAlpha: 0.7 },
          { scale: 3.2, autoAlpha: 0, duration: 1.4, ease: "power1.out", repeat: -1 },
          2.7,
        );

      // Scroll parallax: the chart drifts up and fades a touch as the hero leaves.
      gsap.to("[data-hero-plane]", {
        yPercent: -12,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: root },
  );

  function onMove(e: React.PointerEvent) {
    const el = root.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const frac = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const idx = Math.round(frac * (CHART.length - 1));
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      setActive(idx);
      // Subtle pointer parallax on the squares.
      const dx = (e.clientX - rect.left) / rect.width - 0.5;
      const dy = (e.clientY - rect.top) / rect.height - 0.5;
      gsap.to(squaresWrap.current, { x: dx * -24, y: dy * -16, duration: 0.6, ease: "power2.out" });
    });
  }
  function onLeave() {
    cancelAnimationFrame(raf.current);
    setActive(null);
    gsap.to(squaresWrap.current, { x: 0, y: 0, duration: 0.6, ease: "power2.out" });
  }

  const pt = active == null ? null : CHART[active];
  const markPrice = pt ? priceAt(pt.mark) : 0;
  const oraclePrice = pt ? priceAt(pt.oracle) : 0;
  const deltaBps = pt ? Math.round(((markPrice - oraclePrice) / oraclePrice) * 10000) : 0;
  const diverging = Math.abs(deltaBps) > 60;

  return (
    <div
      ref={root}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      role="img"
      aria-label="A price chart where the mark price wicks sharply down while the oracle price stays level. Move your pointer across it to compare mark and oracle."
      className="hero-grid relative aspect-[1200/420] min-h-64 w-full touch-none overflow-hidden"
    >
      <div ref={squaresWrap} className="absolute inset-0">
        {SQUARES.map(([col, row]) => (
          <span
            key={`${col}-${row}`}
            data-hero-square
            className="absolute size-6 bg-[#1c1f25]"
            style={{ left: col * 24, top: row * 24 }}
          />
        ))}
      </div>

      <div data-hero-plane className="absolute inset-0">
        <svg viewBox="0 0 1200 420" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <defs>
            <clipPath id="hero-clip">
              <rect data-hero-clip width="1200" height="420" />
            </clipPath>
            <linearGradient id="hero-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c8f169" stopOpacity="0.28" />
              <stop offset="1" stopColor="#c8f169" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g clipPath="url(#hero-clip)" fill="none" vectorEffect="non-scaling-stroke">
            <path d={`${path("mark")} L${LAST.x} 420 L0 420 Z`} fill="url(#hero-fill)" />
            <path
              d={path("oracle")}
              stroke="#6a727e"
              strokeOpacity="0.6"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              vectorEffect="non-scaling-stroke"
            />
            <path d={path("mark")} stroke="#c8f169" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            <path
              d={path("mark", WICK - 1, WICK + 3)}
              stroke="#ff6b5b"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        </svg>

        {/* Crosshair + markers while scrubbing */}
        {pt && (
          <>
            <span
              className="pointer-events-none absolute bottom-0 top-0 w-px bg-white/20"
              style={{ left: `${(pt.x / 1188) * 100}%` }}
            />
            <span
              className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-bg bg-[#c8f169]"
              style={{ left: `${(pt.x / 1188) * 100}%`, top: `${(pt.mark / 420) * 100}%` }}
            />
            <span
              className="pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6a727e]"
              style={{ left: `${(pt.x / 1188) * 100}%`, top: `${(pt.oracle / 420) * 100}%` }}
            />
            <div
              className="pointer-events-none absolute top-3 z-10 w-36 -translate-x-1/2 rounded-lg border border-line bg-bg/95 p-2.5 font-mono text-[10px] backdrop-blur-sm sm:top-4"
              style={{ left: `clamp(5rem, ${(pt.x / 1188) * 100}%, calc(100% - 5rem))` }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted">MARK</span>
                <span className="tabular-nums text-[#c8f169]">{money.format(markPrice)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-muted">ORACLE</span>
                <span className="tabular-nums text-fg">{money.format(oraclePrice)}</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-line pt-1.5">
                <span className="text-muted">Δ</span>
                <span className={`tabular-nums ${diverging ? "text-down" : "text-up"}`}>
                  {deltaBps >= 0 ? "+" : "−"}
                  {Math.abs(deltaBps)} bps
                </span>
              </div>
              {diverging && <p className="mt-1 text-[9px] tracking-wider text-down">⚠ MARK AND ORACLE DISAGREE</p>}
            </div>
          </>
        )}
      </div>

      <p
        data-hero-check
        className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full bg-bg/90 px-4 py-2 font-mono text-[10px] tracking-wider text-fg sm:left-8 sm:top-8 sm:text-xs"
      >
        <span className="size-2 rounded-full bg-down" />
        KAASH CHECK · MARK AND ORACLE DISAGREE
      </p>
      <p
        data-hero-wick
        className="pointer-events-none absolute -translate-x-1/2 rounded bg-bg/90 px-3 py-1.5 font-mono text-[10px] tracking-wider text-fg sm:text-xs"
        style={{ left: `${(CHART[WICK].x / 1200) * 100}%`, top: `${(CHART[WICK].mark / 420) * 100 + 3}%` }}
      >
        ONE BAD PRINT
      </p>
      <span
        className="pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${(LAST.x / 1200) * 100}%`, top: `${(LAST.mark / 420) * 100}%` }}
      >
        <span data-hero-pulse className="absolute inset-0 rounded-full bg-[#c8f169] opacity-0" />
        <span data-hero-dot className="absolute inset-0 rounded-full bg-[#c8f169]" />
      </span>

      <button
        type="button"
        onClick={() => tl.current?.restart()}
        className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5 rounded-full border border-line bg-bg/80 px-3 py-1.5 font-mono text-[10px] tracking-wider text-muted backdrop-blur-sm transition-colors hover:text-fg sm:bottom-4 sm:right-4"
      >
        <span aria-hidden>↻</span> REPLAY
      </button>
    </div>
  );
}

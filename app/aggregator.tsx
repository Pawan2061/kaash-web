"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { VENUES } from "./content";
import type { Price } from "./prices";

gsap.registerPlugin(useGSAP);

// ---------------------------------------------------------------------------
// Geometry. The constellation lives in a 1000 x 560 box: Kaash at the hub, the
// venues on an ellipse around it. Positions are pure and deterministic so the
// server and client render the same SVG, and the live tweens only touch text and
// bar widths afterwards.
// ---------------------------------------------------------------------------
const VB_W = 1000;
const VB_H = 560;
const HUB = { x: VB_W / 2, y: VB_H / 2 };
const RX = 376;
const RY = 198;

const NODES = VENUES.map((venue, i) => {
  const angle = ((-90 + i * (360 / VENUES.length)) * Math.PI) / 180;
  const x = +(HUB.x + RX * Math.cos(angle)).toFixed(2);
  const y = +(HUB.y + RY * Math.sin(angle)).toFixed(2);
  return { venue, x, y, leftPct: (x / VB_W) * 100, topPct: (y / VB_H) * 100 };
});

// Diverging funding scale: funding is a polarity (pay vs collect), so bars grow
// out from a zero baseline — green right, red left — not a magnitude ramp.
const F_MIN = -15;
const F_MAX = 45;
const F_SPAN = F_MAX - F_MIN;
const ZERO_PCT = ((0 - F_MIN) / F_SPAN) * 100;

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// FNV-1a → a stable [0,1) so every market/venue pair gets its own realistic
// baseline funding and quote, identical on every render.
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

type Quote = { funding: number; mark: number; spread: number };

function quoteFor(symbol: string, mid: number, venueName: string): Quote {
  const funding = lerp(-12, 40, hash(`${symbol}|${venueName}|f`));
  const spread = lerp(0.4, 6.5, hash(`${venueName}|${symbol}|s`));
  const drift = (hash(`${venueName}|${symbol}|m`) - 0.5) * 0.0009;
  return { funding, mark: mid * (1 + drift), spread };
}

const pct = (v: number) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}%`;
const money = (v: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: v >= 1000 ? 0 : 2,
  }).format(v);

function barStyle(v: number) {
  const p = clamp01((v - F_MIN) / F_SPAN) * 100;
  return v >= 0
    ? { left: `${ZERO_PCT}%`, width: `${p - ZERO_PCT}%` }
    : { left: `${p}%`, width: `${ZERO_PCT - p}%` };
}

export function Aggregator({ prices }: { prices: Price[] }) {
  const markets = prices.length ? prices : [{ symbol: "BTC", price: 85000, change: 0 }];
  const [active, setActive] = useState(0);
  const market = markets[Math.min(active, markets.length - 1)];

  // Base snapshot for the active market. The "best legs" and stat tiles are read
  // from this stable snapshot; the live jitter only wobbles the display around it.
  const snap = useMemo(() => {
    const quotes = VENUES.map((v) => ({ venue: v, ...quoteFor(market.symbol, market.price, v.name) }));
    const byFunding = [...quotes].sort((a, b) => a.funding - b.funding);
    const longLeg = byFunding[0]; // lowest funding → cheapest to be long
    const shortLeg = byFunding[byFunding.length - 1]; // highest funding → best to collect
    const tightest = quotes.reduce((m, q) => (q.spread < m.spread ? q : m));
    return {
      quotes,
      longIdx: VENUES.indexOf(longLeg.venue),
      shortIdx: VENUES.indexOf(shortLeg.venue),
      capture: shortLeg.funding - longLeg.funding,
      tightest,
    };
  }, [market.symbol, market.price]);

  // Focus follows hover/keyboard; default to the short leg so the panel is never empty.
  const [focus, setFocus] = useState(snap.shortIdx);
  const focused = snap.quotes[focus] ?? snap.quotes[snap.shortIdx];

  // Current baseline funding per venue (recomputed each render, pure).
  const bases = snap.quotes.map((q) => q.funding);

  // Refs the live tweens write to, so the numbers feel alive without re-rendering React.
  const baseRef = useRef<number[]>([]);
  const focusRef = useRef(focus);
  const fundingEls = useRef<(HTMLElement | null)[]>([]);
  const barEls = useRef<(HTMLElement | null)[]>([]);
  const nodeFundingEls = useRef<(HTMLElement | null)[]>([]);
  const readoutFundingEl = useRef<HTMLSpanElement | null>(null);
  const captureEl = useRef<HTMLSpanElement | null>(null);
  const root = useRef<HTMLDivElement | null>(null);

  // focusRef mirrors focus for the animation callbacks, which read it off-render.
  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  function writeFunding(i: number, v: number) {
    const text = pct(v);
    const color = v >= 0 ? "var(--color-up)" : "var(--color-down)";
    const list = fundingEls.current[i];
    if (list) {
      list.textContent = text;
      list.style.color = color;
    }
    const node = nodeFundingEls.current[i];
    if (node) {
      node.textContent = text;
      node.style.color = color;
    }
    const bar = barEls.current[i];
    if (bar) {
      const s = barStyle(v);
      bar.style.left = s.left;
      bar.style.width = s.width;
      bar.style.background = color;
    }
    if (i === focusRef.current && readoutFundingEl.current) {
      readoutFundingEl.current.textContent = text;
      readoutFundingEl.current.style.color = color;
    }
  }

  // All the motion: pulses travelling the wires, the hub ring, and the gentle
  // live wobble on every funding number. Guarded by reduced-motion; the page is
  // fully readable with its static baseline if none of this runs.
  useGSAP(
    () => {
      baseRef.current = bases;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      VENUES.forEach((_, i) => writeFunding(i, baseRef.current[i]));
      if (captureEl.current) captureEl.current.textContent = pct(snap.capture);

      if (reduce) return;

      // Pulses flow hub → venue along each wire, staggered, looping forever.
      gsap.utils.toArray<SVGCircleElement>("[data-pulse]").forEach((dot, i) => {
        const node = NODES[i];
        gsap.fromTo(
          dot,
          { attr: { cx: HUB.x, cy: HUB.y }, opacity: 0 },
          {
            attr: { cx: node.x, cy: node.y },
            keyframes: { opacity: [0, 1, 1, 0] },
            duration: gsap.utils.random(1.9, 2.8),
            ease: "power1.inOut",
            repeat: -1,
            delay: i * 0.22,
            repeatRefresh: true,
          },
        );
      });

      gsap.to("[data-ring]", { rotate: 360, transformOrigin: "center", duration: 32, ease: "none", repeat: -1 });
      gsap.fromTo(
        "[data-hub-glow]",
        { scale: 0.9, opacity: 0.35, transformOrigin: "center" },
        { scale: 1.15, opacity: 0.1, duration: 2.6, ease: "sine.inOut", repeat: -1, yoyo: true },
      );

      // Live wobble: each funding value drifts around its current baseline. The
      // target reads baseRef on every refresh, so switching markets glides the
      // numbers to the new snapshot instead of snapping.
      VENUES.forEach((_, i) => {
        const proxy = { v: baseRef.current[i] };
        gsap.to(proxy, {
          v: () => baseRef.current[i] + gsap.utils.random(-1.1, 1.1),
          duration: 1.6,
          ease: "sine.inOut",
          repeat: -1,
          repeatRefresh: true,
          onUpdate: () => writeFunding(i, proxy.v),
        });
      });
    },
    { scope: root },
  );

  // Re-sync the static bits when the market changes: baseline numbers, the
  // headline capture (counted up), and reset focus to the new short leg.
  useGSAP(
    () => {
      baseRef.current = bases;
      VENUES.forEach((_, i) => writeFunding(i, baseRef.current[i]));
      setFocus(snap.shortIdx);
      if (captureEl.current) {
        const o = { v: 0 };
        gsap.to(o, {
          v: snap.capture,
          duration: 0.8,
          ease: "power2.out",
          onUpdate: () => {
            if (captureEl.current) captureEl.current.textContent = pct(o.v);
          },
        });
      }
    },
    { scope: root, dependencies: [market.symbol] },
  );

  return (
    <section id="venues" ref={root} className="border-b border-line px-6 py-20 sm:px-14 sm:py-28">
      <p className="label" data-reveal>
        Aggregation
      </p>
      <h2
        className="mt-6 max-w-3xl text-[clamp(2rem,4.6vw,3.5rem)] font-light leading-[1.1] tracking-tight"
        data-reveal
      >
        Every major perp venue.{" "}
        <span className="text-muted">One screen, one position, one tap.</span>
      </h2>
      <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted" data-reveal>
        Kaash reads the mark, the spread and the funding on every venue at once, then shows you the two legs
        that pay. Pick a market to see it live.{" "}
        <span className="label align-middle">Illustrative</span>
      </p>

      {/* Market selector */}
      <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Markets" data-reveal>
        {markets.map((m, i) => (
          <button
            key={m.symbol}
            type="button"
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`rounded-full border px-4 py-1.5 font-mono text-xs tracking-wider transition-colors ${
              i === active
                ? "border-accent/60 bg-accent/15 text-fg"
                : "border-line text-muted hover:border-white/20 hover:text-fg"
            }`}
          >
            {m.symbol}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        {/* Constellation */}
        <div
          className="relative aspect-[1000/560] w-full overflow-hidden rounded-xl border border-line bg-panel"
          data-reveal
        >
          <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="absolute inset-0 size-full">
            <defs>
              <radialGradient id="agg-hub" cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="var(--color-accent)" stopOpacity="0.9" />
                <stop offset="1" stopColor="var(--color-accent)" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Wires. The two legs that make the trade are brighter and thicker. */}
            {NODES.map((node, i) => {
              const isLong = i === snap.longIdx;
              const isShort = i === snap.shortIdx;
              const isFocus = i === focus;
              const leg = isLong || isShort;
              const stroke = isLong
                ? "var(--color-info)"
                : isShort
                  ? "var(--color-accent)"
                  : "var(--color-line)";
              return (
                <line
                  key={node.venue.name}
                  x1={HUB.x}
                  y1={HUB.y}
                  x2={node.x}
                  y2={node.y}
                  stroke={stroke}
                  strokeWidth={leg ? 2 : 1}
                  strokeOpacity={leg ? 0.85 : isFocus ? 0.9 : 0.35}
                  className="transition-all duration-300"
                />
              );
            })}

            {/* Travelling pulses */}
            {NODES.map((node, i) => (
              <circle
                key={node.venue.name}
                data-pulse
                r={i === snap.longIdx || i === snap.shortIdx ? 4 : 2.5}
                fill={
                  i === snap.longIdx
                    ? "var(--color-info)"
                    : i === snap.shortIdx
                      ? "var(--color-accent)"
                      : node.venue.accent
                }
              />
            ))}

            {/* Hub */}
            <circle data-hub-glow cx={HUB.x} cy={HUB.y} r="92" fill="url(#agg-hub)" />
            <circle
              data-ring
              cx={HUB.x}
              cy={HUB.y}
              r="66"
              fill="none"
              stroke="var(--color-accent)"
              strokeOpacity="0.5"
              strokeWidth="1"
              strokeDasharray="4 10"
            />
          </svg>

          {/* Hub label (crisp HTML over the SVG) */}
          <div
            className="absolute flex size-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-accent/40 bg-bg/80 text-center backdrop-blur-sm"
            style={{ left: "50%", top: "50%" }}
          >
            <span className="text-lg font-medium tracking-tight">Kaash</span>
            <span className="label mt-1 text-[0.5rem]">Aggregator</span>
          </div>

          {/* Venue nodes */}
          {NODES.map((node, i) => {
            const isLong = i === snap.longIdx;
            const isShort = i === snap.shortIdx;
            const isFocus = i === focus;
            return (
              <button
                key={node.venue.name}
                type="button"
                onMouseEnter={() => setFocus(i)}
                onFocus={() => setFocus(i)}
                aria-label={`${node.venue.name} quote`}
                style={{ left: `${node.leftPct}%`, top: `${node.topPct}%` }}
                className={`absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border bg-bg/85 py-1.5 pl-2 pr-3 backdrop-blur-sm transition-all duration-200 ${
                  isFocus ? "scale-110 border-white/40 shadow-lg shadow-black/40" : "border-line hover:border-white/25"
                }`}
              >
                <span
                  className="size-4 shrink-0 rounded-full bg-contain bg-center bg-no-repeat"
                  style={{ backgroundImage: `url(/logos/${node.venue.slug}.svg)` }}
                />
                <span className="flex flex-col items-start leading-none">
                  <span className="text-xs">{node.venue.name}</span>
                  <span
                    ref={(el) => {
                      nodeFundingEls.current[i] = el;
                    }}
                    className="mt-0.5 font-mono text-[0.625rem] tabular-nums"
                  />
                </span>
                {(isLong || isShort) && (
                  <span
                    className="ml-0.5 rounded px-1 py-0.5 font-mono text-[0.5rem] tracking-wider"
                    style={{
                      background: isLong
                        ? "color-mix(in srgb, var(--color-info) 20%, transparent)"
                        : "color-mix(in srgb, var(--color-accent) 22%, transparent)",
                      color: isLong ? "var(--color-info)" : "var(--color-accent)",
                    }}
                  >
                    {isLong ? "LONG" : "SHORT"}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Readout panel */}
        <div className="flex flex-col gap-4" data-reveal>
          <div className="rounded-xl border border-line bg-panel p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-medium">{market.symbol}-PERP</span>
              <span className={`font-mono text-xs ${market.change < 0 ? "text-down" : "text-up"}`}>
                {pct(market.change * 100)}
              </span>
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums">{money(market.price)}</div>
            <p className="mt-1 text-xs text-muted">Aggregated mid across {VENUES.length} venues</p>
          </div>

          {/* Hero: delta-neutral funding capture */}
          <div className="rounded-xl border border-accent/30 bg-gradient-to-br from-accent/10 to-transparent p-5">
            <p className="label text-accent">Net funding capture · est. APR</p>
            <div className="mt-2 flex items-end gap-3">
              <span ref={captureEl} className="font-mono text-4xl font-semibold tabular-nums text-fg">
                {pct(snap.capture)}
              </span>
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-info" /> Long {VENUES[snap.longIdx].name}
              </span>
              <span className="text-muted/50">·</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-accent" /> Short {VENUES[snap.shortIdx].name}
              </span>
            </p>
          </div>

          {/* Focused venue */}
          <div className="rounded-xl border border-line bg-panel p-5">
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: focused.venue.accent }} />
              <span className="text-sm">{focused.venue.name}</span>
              <span className="label ml-auto">Inspecting</span>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div>
                <dt className="label">Mark</dt>
                <dd className="mt-1 font-mono text-sm tabular-nums">{money(focused.mark)}</dd>
              </div>
              <div>
                <dt className="label">Funding</dt>
                <dd className="mt-1 font-mono text-sm tabular-nums">
                  <span ref={readoutFundingEl}>{pct(focused.funding)}</span>
                </dd>
              </div>
              <div>
                <dt className="label">Spread</dt>
                <dd className="mt-1 font-mono text-sm tabular-nums">{focused.spread.toFixed(1)} bps</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Funding comparison — diverging bars, one row per venue */}
      <div className="mt-6 rounded-xl border border-line bg-panel p-5 sm:p-6" data-reveal>
        <div className="flex items-center justify-between">
          <p className="label">Funding by venue · {market.symbol}</p>
          <div className="flex items-center gap-4 font-mono text-[0.625rem] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-down" /> pay
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-up" /> collect
            </span>
          </div>
        </div>
        <ul className="mt-5 space-y-1">
          {snap.quotes.map((q, i) => {
            const venueIdx = VENUES.indexOf(q.venue);
            return (
              <li key={q.venue.name}>
                <button
                  type="button"
                  onMouseEnter={() => setFocus(venueIdx)}
                  onFocus={() => setFocus(venueIdx)}
                  className={`grid w-full grid-cols-[7.5rem_1fr_3.5rem] items-center gap-4 rounded-lg px-2 py-2 text-left transition-colors ${
                    venueIdx === focus ? "bg-white/5" : "hover:bg-white/[0.03]"
                  }`}
                >
                  <span className="flex items-center gap-2 text-sm">
                    <span
                      className="size-4 shrink-0 rounded-full bg-contain bg-center bg-no-repeat"
                      style={{ backgroundImage: `url(/logos/${q.venue.slug}.svg)` }}
                    />
                    <span className="truncate">{q.venue.name}</span>
                  </span>
                  <span className="relative h-2 w-full rounded-full bg-white/[0.04]">
                    {/* zero baseline */}
                    <span
                      className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-white/15"
                      style={{ left: `${ZERO_PCT}%` }}
                    />
                    <span
                      ref={(el) => {
                        barEls.current[i] = el;
                      }}
                      className="absolute top-0 h-full rounded-full"
                      style={barStyle(q.funding)}
                    />
                  </span>
                  <span
                    ref={(el) => {
                      fundingEls.current[i] = el;
                    }}
                    className="text-right font-mono text-xs tabular-nums"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

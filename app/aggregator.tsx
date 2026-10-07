"use client";

import { useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { useGSAP } from "@gsap/react";
import { VENUES, type Venue } from "./content";
import type { Price } from "./prices";
import { SectionHeader, sectionClass } from "./ui";

gsap.registerPlugin(useGSAP, Flip);

// "Where the funding is": one market at a time, told as a sentence, one chart
// and a quiet table.
//   - the sentence names the two legs and the yearly capture
//   - the funding axis places every venue at its rate; a bracket spans the long
//     and short legs — that gap is the trade
//   - the table re-sorts itself (GSAP Flip) when you switch markets, and rows
//     and axis dots highlight each other on hover
// Prices are live; per-venue funding, spread and mark drift are illustrative,
// derived from a stable hash so every render agrees.

const AXIS_MIN = -15;
const AXIS_MAX = 45;
const TICKS = [-10, 0, 10, 20, 30, 40];
const at = (v: number) => ((Math.min(AXIS_MAX, Math.max(AXIS_MIN, v)) - AXIS_MIN) / (AXIS_MAX - AXIS_MIN)) * 100;

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Quote = { venue: Venue; funding: number; mark: number; spread: number };

function quotesFor(p: Price): Quote[] {
  return VENUES.map((venue) => ({
    venue,
    funding: lerp(-12, 40, hash(`${p.symbol}|${venue.name}|f`)),
    spread: lerp(0.4, 6.5, hash(`${venue.name}|${p.symbol}|s`)),
    mark: p.price * (1 + (hash(`${venue.name}|${p.symbol}|m`) - 0.5) * 0.0009),
  }));
}

const money = (v: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: v >= 1000 ? 0 : 2 }).format(v);
const signed = (v: number) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}%`;

export function Aggregator({ prices }: { prices: Price[] }) {
  const markets = prices.length ? prices : [{ symbol: "BTC", price: 85000, change: 0 }];
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const market = markets[Math.min(active, markets.length - 1)];

  const root = useRef<HTMLElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const underline = useRef<HTMLSpanElement>(null);
  const capture = useRef<HTMLSpanElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const lastCapture = useRef<number | null>(null);

  const { sorted, long, short, spread } = useMemo(() => {
    const q = quotesFor(market);
    const s = [...q].sort((a, b) => b.funding - a.funding);
    const short = s[0]; // highest funding: shorts collect it
    const long = s[s.length - 1]; // lowest funding: cheapest to hold long
    return { sorted: s, long, short, spread: short.funding - long.funding };
  }, [market]);

  // Stack dots that would overlap on the axis into lanes.
  const lanes = useMemo(() => {
    const out = new Map<string, number>();
    const lastInLane: number[] = [];
    [...sorted].reverse().forEach((q) => {
      const x = at(q.funding);
      let lane = lastInLane.findIndex((lx) => x - lx > 7);
      if (lane === -1) lane = lastInLane.length;
      lastInLane[lane] = x;
      out.set(q.venue.slug, lane);
    });
    return out;
  }, [sorted]);

  function select(i: number) {
    if (i === active) return;
    flipState.current = Flip.getState("[data-agg-row]");
    setActive(i);
  }

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Slide the tab underline.
      const tab = tabs.current?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
      if (tab && underline.current) {
        gsap.to(underline.current, {
          x: tab.offsetLeft,
          width: tab.offsetWidth,
          duration: reduce ? 0 : 0.6,
          ease: "expo.out",
        });
      }

      // Re-sort the table rows physically.
      if (flipState.current && !reduce) {
        Flip.from(flipState.current, { duration: 0.8, ease: "expo.out", stagger: 0.02 });
      }
      flipState.current = null;

      // Roll the headline number from the previous market's value.
      const from = lastCapture.current ?? spread;
      lastCapture.current = spread;
      const o = { v: from };
      gsap.to(o, {
        v: spread,
        duration: reduce ? 0 : 0.9,
        ease: "power3.out",
        onUpdate: () => {
          if (capture.current) capture.current.textContent = `${o.v.toFixed(1)}%`;
        },
      });
    },
    { scope: root, dependencies: [active, spread] },
  );

  const isLeg = (q: Quote) => q === long || q === short;
  const dim = (slug: string) => hover !== null && hover !== slug;

  return (
    <section id="venues" ref={root} className={sectionClass}>
      <SectionHeader
        index="05"
        label="Aggregation"
        title={
          <>
            Every major perp venue. <span className="marker">One screen, one position.</span>
          </>
        }
        lede="Kaash reads mark, spread and funding on every venue at once, then shows you the two legs that pay. Pick a market."
      />

      {/* Market tabs */}
      <div className="relative mt-14 overflow-x-auto [scrollbar-width:none]" data-reveal>
        <div ref={tabs} role="tablist" aria-label="Markets" className="relative flex w-max gap-7 border-b border-line">
          {markets.map((m, i) => (
            <button
              key={m.symbol}
              type="button"
              role="tab"
              data-tab={i}
              aria-selected={i === active}
              onClick={() => select(i)}
              className={`pb-3 text-sm transition-colors duration-300 ${i === active ? "text-fg" : "text-muted2 hover:text-muted"}`}
            >
              {m.symbol}
            </button>
          ))}
          <span ref={underline} aria-hidden className="absolute -bottom-px left-0 h-px w-0 bg-fg" />
        </div>
      </div>

      {/* The trade, in a sentence */}
      <div className="mt-14 grid items-end gap-10 lg:grid-cols-[1fr_auto]" data-reveal>
        <p className="max-w-2xl text-[clamp(1.5rem,2.6vw,2.125rem)] font-medium leading-[1.25] tracking-tight text-muted">
          On <span className="text-fg">{market.symbol}</span> right now, go long on{" "}
          <VenueName venue={long.venue} /> and short on <VenueName venue={short.venue} />. The legs cancel out on price,
          so what&apos;s left is the funding.
        </p>
        <div className="lg:text-right">
          <p className="text-sm text-muted">Funding collected, per year</p>
          <p className="mt-1 text-[clamp(3.5rem,7vw,5.5rem)] font-medium leading-none tracking-[-0.05em] tabular-nums">
            <span ref={capture}>{spread.toFixed(1)}%</span>
          </p>
        </div>
      </div>

      {/* Funding axis */}
      <div className="relative mt-16 select-none" data-reveal>
        <div className="relative h-36">
          {/* bracket between the legs */}
          <div
            aria-hidden
            className="absolute top-0 h-5 border-x border-t border-fg/40 transition-all duration-700 ease-[var(--ease-out-expo)]"
            style={{ left: `${at(long.funding)}%`, width: `${at(short.funding) - at(long.funding)}%` }}
          >
            <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-bg px-2 text-xs tabular-nums text-fg">
              {spread.toFixed(1)}% spread
            </span>
          </div>

          {/* axis */}
          <div className="absolute inset-x-0 bottom-7 h-px bg-line-strong" />
          <div className="absolute bottom-7 h-16 w-px bg-white/20" style={{ left: `${at(0)}%` }} />
          {TICKS.map((t) => (
            <span
              key={t}
              className="absolute bottom-0 -translate-x-1/2 text-[11px] tabular-nums text-muted2"
              style={{ left: `${at(t)}%` }}
            >
              {t > 0 ? `+${t}` : t}%
            </span>
          ))}

          {/* venue dots */}
          {sorted.map((q) => {
            const lane = lanes.get(q.venue.slug) ?? 0;
            const leg = isLeg(q);
            return (
              <button
                key={q.venue.slug}
                type="button"
                onPointerEnter={() => setHover(q.venue.slug)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(q.venue.slug)}
                onBlur={() => setHover(null)}
                aria-label={`${q.venue.name}: ${signed(q.funding)} funding`}
                className="absolute -translate-x-1/2 transition-[left,bottom,opacity] duration-700 ease-[var(--ease-out-expo)]"
                style={{
                  left: `${at(q.funding)}%`,
                  bottom: `${44 + lane * 34}px`,
                  opacity: dim(q.venue.slug) ? 0.3 : leg || hover === q.venue.slug ? 1 : 0.55,
                }}
              >
                <span
                  className={`grid size-8 place-items-center rounded-full border bg-bg transition-transform duration-300 ${
                    hover === q.venue.slug ? "scale-125" : ""
                  } ${leg ? "border-fg/60" : "border-line-strong"}`}
                >
                  <span
                    className="size-4 bg-contain bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(/logos/${q.venue.slug}.svg)` }}
                  />
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex justify-between text-[11px] text-muted2">
          <span>← longs collect</span>
          <span>shorts collect →</span>
        </div>
      </div>

      {/* Table */}
      <div className="mt-12" data-reveal>
        <div className="grid grid-cols-[1fr_auto_auto] gap-x-8 border-b border-line pb-3 text-[13px] text-muted2 sm:grid-cols-[1fr_8rem_6rem_6rem]">
          <span>Venue</span>
          <span className="text-right max-sm:hidden">Mark</span>
          <span className="text-right">Spread</span>
          <span className="text-right">Funding / yr</span>
        </div>
        <ul>
          {sorted.map((q) => {
            const role = q === short ? "Short leg" : q === long ? "Long leg" : null;
            return (
              <li
                key={q.venue.slug}
                data-agg-row
                onPointerEnter={() => setHover(q.venue.slug)}
                onPointerLeave={() => setHover(null)}
                className={`grid grid-cols-[1fr_auto_auto] items-center gap-x-8 border-b border-line py-4 transition-[opacity,background-color] duration-300 sm:grid-cols-[1fr_8rem_6rem_6rem] ${
                  dim(q.venue.slug) ? "opacity-40" : ""
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className="size-5 shrink-0 bg-contain bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(/logos/${q.venue.slug}.svg)` }}
                  />
                  <span className="text-[15px]">{q.venue.name}</span>
                  {role && <span className="text-[13px] text-muted">· {role}</span>}
                </span>
                <span className="text-right text-sm tabular-nums text-muted max-sm:hidden">{money(q.mark)}</span>
                <span className="text-right text-sm tabular-nums text-muted">{q.spread.toFixed(1)} bp</span>
                <span className={`text-right text-sm tabular-nums ${q.funding < 0 ? "text-down" : "text-fg"}`}>
                  {signed(q.funding)}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-xs text-muted2">
          Live {market.symbol} price. Per-venue funding, spread and mark are illustrative.
        </p>
      </div>
    </section>
  );
}

function VenueName({ venue }: { venue: Venue }) {
  return (
    <span className="inline-flex items-baseline gap-2 text-fg">
      <span
        aria-hidden
        className="inline-block size-[0.8em] translate-y-[0.08em] bg-contain bg-center bg-no-repeat"
        style={{ backgroundImage: `url(/logos/${venue.slug}.svg)` }}
      />
      {venue.name}
    </span>
  );
}

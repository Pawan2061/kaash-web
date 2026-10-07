"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Price } from "./prices";
import { SectionHeader, sectionClass } from "./ui";

// "Try Kaash Check": build an order and watch the pre-trade checks recompute.
// Prices and 24h moves are live from the page's price feed; book depth, typical
// volatility and funding per market are illustrative constants, and the whole
// thing is labelled as a demo.

type Status = "ok" | "review" | "block";
type Side = "long" | "short";

const PICKS = ["BTC", "ETH", "SOL", "TSLA", "NVDA", "GOLD"];
const SIZES = [150, 1_000, 10_000, 100_000, 1_000_000];

// depth: $ resting within ~0.5% of mid; vol: typical daily move; funding: annual
// rate longs pay (negative = shorts pay).
const PARAMS: Record<string, { depth: number; vol: number; funding: number; skew: number }> = {
  BTC: { depth: 40e6, vol: 0.028, funding: 0.11, skew: 2 },
  ETH: { depth: 18e6, vol: 0.038, funding: 0.09, skew: 3 },
  SOL: { depth: 5e6, vol: 0.055, funding: 0.14, skew: 5 },
  TSLA: { depth: 2.5e6, vol: 0.035, funding: -0.06, skew: 6 },
  NVDA: { depth: 2.5e6, vol: 0.032, funding: 0.05, skew: 4 },
  GOLD: { depth: 3e6, vol: 0.012, funding: 0.03, skew: 3 },
};
const FALLBACK_PARAMS = { depth: 5e6, vol: 0.04, funding: 0.05, skew: 4 };

const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const compact = (v: number) =>
  `$${new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(v)}`;
const pct = (v: number, d = 1) => `${(v * 100).toFixed(d)}%`;

const RANK: Record<Status, number> = { ok: 0, review: 1, block: 2 };
const TONE: Record<Status, string> = {
  ok: "var(--color-accent)",
  review: "var(--color-warn)",
  block: "var(--color-down)",
};
const VERDICT: Record<Status, string> = {
  ok: "Clear to trade",
  review: "Review before trading",
  block: "Blocked — Kaash won't send this",
};

type Check = { label: string; value: string; detail: string; status: Status; meter: number };

function runChecks(p: Price, side: Side, size: number, lev: number, badPrint: boolean) {
  const m = PARAMS[p.symbol] ?? FALLBACK_PARAMS;
  const vol = Math.max(m.vol, Math.abs(p.change));

  const devBps = badPrint ? 184 : m.skew;
  const impactBps = (size / m.depth) * 10_000 * 0.5;
  const liqDist = 0.9 / lev;
  const liqRatio = liqDist / vol;
  const pays = side === "long" ? m.funding > 0 : m.funding < 0;
  const rate = Math.abs(m.funding);

  const checks: Check[] = [
    {
      label: "Mark vs oracle",
      value: `${devBps} bps`,
      detail: badPrint ? "Mark is far from the oracle — likely a bad print" : "Mark and oracle agree",
      status: devBps < 25 ? "ok" : devBps < 80 ? "review" : "block",
      meter: Math.min(1, devBps / 150),
    },
    {
      label: "Price impact",
      value: `${impactBps < 0.1 ? "<0.1" : impactBps.toFixed(1)} bps`,
      detail: impactBps < 15 ? "Book is deep enough for this size" : `Book within 0.5% holds about ${compact(m.depth)}`,
      status: impactBps < 15 ? "ok" : impactBps < 60 ? "review" : "block",
      meter: Math.min(1, impactBps / 100),
    },
    {
      label: "Liquidation distance",
      value: pct(liqDist),
      detail: `${liqRatio.toFixed(1)}× a typical ${p.symbol} day (${pct(vol)})`,
      status: liqRatio >= 3 ? "ok" : liqRatio >= 1.5 ? "review" : "block",
      meter: Math.min(1, 1.5 / Math.max(liqRatio, 0.01) / 1.5),
    },
    {
      label: "Funding",
      value: `${pays ? "−" : "+"}${pct(rate)} /yr`,
      detail: pays ? `${side === "long" ? "Longs" : "Shorts"} pay right now` : "You collect funding on this side",
      status: pays && rate > 0.1 ? "review" : "ok",
      meter: Math.min(1, rate / 0.2),
    },
  ];

  const worst = checks.reduce<Status>((w, c) => (RANK[c.status] > RANK[w] ? c.status : w), "ok");
  let advice = "All four checks pass. Kaash would route this to the deepest healthy book.";
  if (badPrint) advice = "Wait for mark and oracle to converge before trading.";
  else if (checks[1].status !== "ok") advice = `Size down to about ${compact((15 / 10_000 / 0.5) * m.depth)} or split the order.`;
  else if (checks[2].status !== "ok") advice = `Lower leverage to ${Math.max(1, Math.floor(0.9 / (3 * vol)))}× or less for a safer buffer.`;
  else if (checks[3].status !== "ok") advice = `Funding costs ${pct(rate)} a year on this side. Consider the other leg.`;
  return { checks, worst, advice };
}

type LogEntry = { id: number; time: string; text: string; status: Status };

export function CheckPlayground({ prices }: { prices: Price[] }) {
  const markets = useMemo(() => {
    const picked = PICKS.map((s) => prices.find((p) => p.symbol === s)).filter((p): p is Price => !!p);
    return picked.length ? picked : prices.slice(0, 6);
  }, [prices]);

  const [mi, setMi] = useState(0);
  const [side, setSide] = useState<Side>("long");
  const [size, setSize] = useState(10_000);
  const [lev, setLev] = useState(5);
  const [badPrint, setBadPrint] = useState(false);
  const [log, setLog] = useState<LogEntry[]>([]);
  const nextId = useRef(0);

  const market = markets[mi];
  const { checks, worst, advice } = runChecks(market, side, size, lev, badPrint);

  // Write each settled order to the session log.
  useEffect(() => {
    const id = setTimeout(() => {
      const time = new Date().toLocaleTimeString("en-GB", { hour12: false });
      setLog((l) =>
        [
          {
            id: nextId.current++,
            time,
            text: `${market.symbol} ${side} ${compact(size)} ${lev}×${badPrint ? " · bad print" : ""}`,
            status: worst,
          },
          ...l,
        ].slice(0, 6),
      );
    }, 350);
    return () => clearTimeout(id);
  }, [market.symbol, side, size, lev, badPrint, worst]);

  const margin = size / lev;

  return (
    <section id="check" className={sectionClass}>
      <SectionHeader
        index="01"
        label="Kaash Check"
        title={
          <>
            Build an order. <span className="marker">Watch it get checked.</span>
          </>
        }
        lede="Every order runs through four checks before it leaves your phone. Change the market, size or leverage, or inject a bad print, and see what Kaash would do."
      />

      <div className="ring-hairline mt-16 grid overflow-hidden rounded-3xl bg-panel lg:grid-cols-[1fr_1.15fr]" data-reveal>
        {/* ---------------- Order ticket ---------------- */}
        <div className="flex flex-col gap-7 border-line p-6 sm:p-8 lg:border-r">
          <div className="flex items-center justify-between">
            <p className="label">Order ticket</p>
            <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] tracking-wider text-muted2">DEMO</span>
          </div>

          <fieldset>
            <legend className="mb-3 text-[13px] text-muted">Market</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {markets.map((m, i) => (
                <button
                  key={m.symbol}
                  type="button"
                  aria-pressed={i === mi}
                  onClick={() => setMi(i)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition-colors duration-200 ${
                    i === mi ? "border-white/30 bg-white/[0.06]" : "border-line hover:border-white/15"
                  }`}
                >
                  <span className="block text-sm font-medium">{m.symbol}</span>
                  <span className="mt-0.5 flex items-center justify-between gap-1 font-mono text-[10px] tabular-nums">
                    <span className="truncate text-muted">{usd2.format(m.price)}</span>
                    <span className={m.change < 0 ? "text-down" : "text-up"}>
                      {m.change >= 0 ? "+" : ""}
                      {pct(m.change, 1)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-[13px] text-muted">Side</legend>
            <div className="relative grid grid-cols-2 rounded-full border border-line bg-bg p-1">
              <span
                aria-hidden
                className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full transition-all duration-500 ease-[var(--ease-out-expo)] ${
                  side === "short" ? "translate-x-full bg-down/15" : "bg-accent/15"
                }`}
              />
              {(["long", "short"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={side === s}
                  onClick={() => setSide(s)}
                  className={`relative py-2 text-sm capitalize transition-colors ${
                    side === s ? (s === "long" ? "text-up" : "text-down") : "text-muted hover:text-fg"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-3 flex w-full justify-between text-[13px] text-muted">
              <span>Size</span>
              <span className="font-mono text-xs tabular-nums text-fg">{usd0.format(size)}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={size === s}
                  onClick={() => setSize(s)}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors ${
                    size === s ? "border-white/30 bg-fg text-accent-ink" : "border-line text-muted hover:text-fg"
                  }`}
                >
                  {compact(s)}
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="lev" className="mb-3 flex justify-between text-[13px] text-muted">
              <span>Leverage</span>
              <span className="font-mono text-xs tabular-nums text-fg">{lev}×</span>
            </label>
            <input
              id="lev"
              type="range"
              min={1}
              max={50}
              value={lev}
              onChange={(e) => setLev(Number(e.target.value))}
              className="kaash-range w-full"
              style={{ "--fill": `${((lev - 1) / 49) * 100}%` } as React.CSSProperties}
            />
            <div className="mt-2 flex justify-between font-mono text-[10px] text-muted2">
              <span>1×</span>
              <span>25×</span>
              <span>50×</span>
            </div>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <p className="font-mono text-[11px] text-muted">
              Margin <span className="text-fg">{usd0.format(margin)}</span> · Notional{" "}
              <span className="text-fg">{usd0.format(size)}</span>
            </p>
            <button
              type="button"
              aria-pressed={badPrint}
              onClick={() => setBadPrint((v) => !v)}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[11px] tracking-wider transition-colors ${
                badPrint ? "border-down/60 bg-down/15 text-down" : "border-line text-muted hover:border-down/40 hover:text-down"
              }`}
            >
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden>
                <path d="M1 9h4l2-6 2.5 11L12 6l1 3h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {badPrint ? "BAD PRINT ON" : "INJECT BAD PRINT"}
            </button>
          </div>
        </div>

        {/* ---------------- Verdict ---------------- */}
        <div className="flex flex-col bg-[#0c0e11] p-6 sm:p-8" aria-live="polite">
          <div key={`${worst}-${badPrint}`} className="animate-[verdict-in_0.5s_var(--ease-out-expo)]">
            <p className="label">Kaash Check · {market.symbol}-PERP</p>
            <p className="mt-4 flex items-center gap-3 text-2xl font-medium tracking-tight sm:text-3xl" style={{ color: TONE[worst] }}>
              <span className="relative flex size-3">
                <span className="absolute inset-0 animate-ping rounded-full opacity-60" style={{ background: TONE[worst] }} />
                <span className="relative size-3 rounded-full" style={{ background: TONE[worst] }} />
              </span>
              {VERDICT[worst]}
            </p>
            <p className="mt-2 text-sm text-muted">{advice}</p>
          </div>

          <ul className="mt-7 space-y-px overflow-hidden rounded-2xl border border-line">
            {checks.map((c) => (
              <li key={c.label} className="bg-panel px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <StatusIcon status={c.status} />
                  <span className="text-sm">{c.label}</span>
                  <span className="ml-auto font-mono text-xs tabular-nums" style={{ color: TONE[c.status] }}>
                    {c.value}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-3 pl-7">
                  <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <span
                      className="absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-700 ease-[var(--ease-out-expo)]"
                      style={{ width: `${Math.max(4, c.meter * 100)}%`, background: TONE[c.status] }}
                    />
                  </span>
                </div>
                <p className="mt-1.5 pl-7 text-xs text-muted2">{c.detail}</p>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <p className="label mb-3 flex items-center justify-between">
              <span>Session log</span>
              <span className="normal-case tracking-normal text-muted2">your checks, newest first</span>
            </p>
            <ol className="min-h-[9.5rem] space-y-1 font-mono text-[11px]">
              {log.map((e) => (
                <li
                  key={e.id}
                  className="flex animate-[log-in_0.45s_var(--ease-out-expo)] items-center gap-3 rounded-md px-2 py-1 odd:bg-white/[0.02]"
                >
                  <span className="text-muted2">{e.time}</span>
                  <span className="truncate text-muted">{e.text}</span>
                  <span className="ml-auto shrink-0" style={{ color: TONE[e.status] }}>
                    {e.status === "ok" ? "✓ clear" : e.status === "review" ? "! review" : "✕ blocked"}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs text-muted2">
        Live prices; depth, volatility and funding figures are illustrative. Not trading advice.
      </p>
    </section>
  );
}

function StatusIcon({ status }: { status: Status }) {
  const color = TONE[status];
  return (
    <span
      className="grid size-4 shrink-0 place-items-center rounded-full transition-colors"
      style={{ background: `color-mix(in srgb, ${color} 18%, transparent)` }}
      aria-label={status === "ok" ? "passes" : status === "review" ? "needs review" : "fails"}
    >
      <svg viewBox="0 0 16 16" width="10" height="10" fill="none" aria-hidden>
        {status === "ok" ? (
          <path d="M3.5 8.5l3 3 6-7" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        ) : status === "review" ? (
          <path d="M8 3.5v5M8 12v.5" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        ) : (
          <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        )}
      </svg>
    </span>
  );
}

"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Chapter, ChapterHeader } from "./ui";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// "The wick": one bad print, told twice.
//
// Scrolling through the section moves a playhead along a BTC chart (hovering the
// chart takes over the playhead). Two copies of the same 10× long play out below:
// without a check it's liquidated by the print; with Kaash, the mark drifting
// from the oracle triggers an alert a few ticks earlier, leverage is cut to 3× in
// one tap, and the position rides the wick out. All numbers are illustrative.

// ---------------------------------------------------------------------------
// The story's data (deterministic, so server and client agree).
// ---------------------------------------------------------------------------
const N = 100;
const WICK = 70;
const ENTRY = 12;
const ALERT = WICK - 5;
const REDUCE = WICK - 4;
const MARGIN = 1_000;
const MAINT = 0.05; // maintenance margin, fraction of notional

const ORACLE = Array.from({ length: N }, (_, i) => 84_000 * (1 + 0.012 * Math.sin(i * 0.13) + 0.006 * Math.sin(i * 0.41 + 1) + 0.00035 * i));
const MARK = ORACLE.map((o, i) => {
  let m = o * (1 + 0.0006 * Math.sin(i * 2.1));
  if (i >= WICK - 6 && i < WICK) m *= 1 - 0.0013 * (i - (WICK - 7)); // the drift Kaash catches
  if (i === WICK) m *= 1 - 0.088; // the print
  if (i === WICK + 1) m *= 1 - 0.024;
  return m;
});

// Position equity over time for a long opened at ENTRY.
function simulate(reduceAt: number | null) {
  const entry = MARK[ENTRY];
  let notional = MARGIN * 10;
  let basis = entry; // price the current notional is measured from
  let realised = 0;
  let dead = -1;
  const equity: number[] = [];
  const lev: number[] = [];
  for (let i = 0; i < N; i++) {
    if (i < ENTRY) {
      equity.push(MARGIN);
      lev.push(10);
      continue;
    }
    if (dead >= 0) {
      equity.push(0);
      lev.push(0);
      continue;
    }
    if (reduceAt !== null && i === reduceAt) {
      // close down to 3× of current equity: realise the pnl so far, re-base
      realised += notional * (MARK[i] / basis - 1);
      notional = (MARGIN + realised) * 3;
      basis = MARK[i];
    }
    const eq = MARGIN + realised + notional * (MARK[i] / basis - 1);
    if (eq < notional * MAINT) {
      dead = i;
      equity.push(0);
      lev.push(0);
      continue;
    }
    equity.push(eq);
    lev.push(notional / MARGIN >= 9.5 ? 10 : 3);
  }
  return { equity, lev, dead };
}
const PLAIN = simulate(null);
const GUARDED = simulate(REDUCE);

// Chart geometry (viewBox 1200 x 360, stretched to the container).
const VB_W = 1200;
const VB_H = 360;
const LO = Math.min(...MARK) * 0.995;
const HI = Math.max(...ORACLE, ...MARK) * 1.004;
const X = (i: number) => (i / (N - 1)) * VB_W;
const Y = (p: number) => 24 + (1 - (p - LO) / (HI - LO)) * (VB_H - 48);
const line = (arr: number[], from = 0, to = N) =>
  arr
    .slice(from, to)
    .map((p, k) => `${k ? "L" : "M"}${X(from + k).toFixed(1)} ${Y(p).toFixed(1)}`)
    .join(" ");
const GRID = [0.25, 0.5, 0.75].map((f) => LO + (HI - LO) * f);

const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const pctX = (i: number) => `${(i / (N - 1)) * 100}%`;
const pctY = (p: number) => `${(Y(p) / VB_H) * 100}%`;

export function Wick() {
  const [idx, setIdx] = useState(WICK + 18);
  const hovering = useRef(false);
  const scrollIdx = useRef(WICK + 18);
  const chart = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    ScrollTrigger.create({
      trigger: chart.current,
      start: "top 80%",
      end: "bottom 30%",
      onUpdate: (self) => {
        scrollIdx.current = Math.round(ENTRY + self.progress * (N - 1 - ENTRY));
        if (!hovering.current) setIdx(scrollIdx.current);
      },
    });
  });

  function onMove(e: React.PointerEvent) {
    const r = chart.current?.getBoundingClientRect();
    if (!r) return;
    hovering.current = true;
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setIdx(Math.round(f * (N - 1)));
  }
  function onLeave() {
    hovering.current = false;
    setIdx(scrollIdx.current);
  }

  const mark = MARK[idx];
  const oracle = ORACLE[idx];
  const gapPct = (mark / oracle - 1) * 100;
  const past = (i: number) => idx >= i;

  return (
    <Chapter id="guard" tone="paper">
      <ChapterHeader
        index="02"
        label="The wick"
        title={
          <>
            One bad print can liquidate you. <em>Kaash sees it coming.</em>
          </>
        }
        lede="Scroll to play it, or run your cursor along the chart. The same 10× long, twice: once on its own, once with Kaash watching mark against oracle."
      />

      {/* ---------------- chart ---------------- */}
      <div
        ref={chart}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        role="img"
        aria-label="A BTC chart where the mark price drifts from the oracle, Kaash alerts, the trader cuts leverage, then one bad print wicks the mark down 9% while the oracle holds."
        className="relative mt-20 h-[clamp(16rem,32vw,24rem)] md:mt-28 cursor-crosshair touch-pan-y select-none"
        data-reveal
      >
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          <defs>
            <clipPath id="wick-played">
              <rect width={X(idx)} height={VB_H} />
            </clipPath>
            <linearGradient id="wick-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--color-fg)" stopOpacity="0.08" />
              <stop offset="1" stopColor="var(--color-fg)" stopOpacity="0" />
            </linearGradient>
          </defs>

          {GRID.map((g) => (
            <line key={g} x1="0" x2={VB_W} y1={Y(g)} y2={Y(g)} stroke="var(--color-line)" vectorEffect="non-scaling-stroke" />
          ))}

          {/* ghost of what's still to come */}
          <path d={line(MARK)} fill="none" stroke="var(--color-fg)" strokeOpacity="0.1" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />

          <g clipPath="url(#wick-played)">
            <path d={`${line(MARK)} L${VB_W} ${VB_H} L0 ${VB_H} Z`} fill="url(#wick-fill)" />
            <path
              d={line(ORACLE)}
              fill="none"
              stroke="var(--color-muted2)"
              strokeWidth="1.25"
              strokeDasharray="5 5"
              vectorEffect="non-scaling-stroke"
            />
            <path d={line(MARK)} fill="none" stroke="var(--color-fg)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            <path
              d={line(MARK, WICK - 7, WICK)}
              fill="none"
              stroke="var(--color-warn)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
            <path d={line(MARK, WICK - 1, WICK + 3)} fill="none" stroke="var(--color-down)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </g>

          {/* playhead */}
          <line x1={X(idx)} x2={X(idx)} y1="0" y2={VB_H} stroke="var(--color-fg)" strokeOpacity="0.25" vectorEffect="non-scaling-stroke" />
        </svg>

        {/* price labels */}
        {GRID.map((g) => (
          <span key={g} className="absolute right-0 -translate-y-full pb-1 text-[11px] tabular-nums text-muted2" style={{ top: pctY(g) }}>
            {usd0.format(g)}
          </span>
        ))}

        {/* story beats */}
        <Beat show={past(ALERT)} left={pctX(ALERT)} top={pctY(MARK[ALERT])} above tone="var(--color-warn)">
          Kaash alert · mark drifting from oracle
        </Beat>
        <Beat show={past(REDUCE)} left={pctX(REDUCE + 1)} top={pctY(MARK[REDUCE])} above offset={44} tone="var(--color-fg)">
          You cut to 3× in one tap
        </Beat>
        <Beat show={past(WICK)} left={pctX(WICK)} top={pctY(MARK[WICK])} tone="var(--color-down)">
          One bad print · mark −9%, oracle unmoved
        </Beat>

        {/* playhead dot + readout */}
        <span
          className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-fg)_14%,transparent)]"
          style={{ left: pctX(idx), top: pctY(mark) }}
        />
        <div
          className="pointer-events-none absolute -top-2 flex -translate-x-1/2 -translate-y-full gap-4 whitespace-nowrap text-[11px] tabular-nums"
          style={{ left: `clamp(6rem, ${pctX(idx)}, calc(100% - 6rem))` }}
        >
          <span className="text-muted2">
            Mark <span className="text-fg">{usd0.format(mark)}</span>
          </span>
          <span className="text-muted2">
            Oracle <span className="text-fg">{usd0.format(oracle)}</span>
          </span>
          <span className={Math.abs(gapPct) > 0.5 ? "text-down" : "text-muted"}>
            {gapPct >= 0 ? "+" : "−"}
            {Math.abs(gapPct).toFixed(2)}%
          </span>
        </div>
      </div>

      {/* ---------------- two outcomes ---------------- */}
      <div className="mt-14 grid border-t border-line md:grid-cols-2" data-reveal>
        <Outcome
          title="Without a check"
          sim={PLAIN}
          idx={idx}
          className="md:pr-10"
          events={[
            { at: ENTRY, text: "Opened BTC long at 10×", tone: "muted" },
            { at: WICK, text: "Bad print hits the mark. Liquidated.", tone: "down" },
          ]}
        />
        <Outcome
          title="With Kaash"
          sim={GUARDED}
          idx={idx}
          className="md:border-l md:border-line md:pl-10"
          events={[
            { at: ENTRY, text: "Opened BTC long at 10×", tone: "muted" },
            { at: ALERT, text: "Alert: mark is drifting from the oracle", tone: "warn" },
            { at: REDUCE, text: "Cut to 3× in one tap", tone: "fg" },
            { at: WICK + 2, text: "Wick passed. Position intact.", tone: "up" },
          ]}
        />
      </div>
    </Chapter>
  );
}

function Beat({
  show,
  left,
  top,
  above = false,
  offset = 18,
  tone,
  children,
}: {
  show: boolean;
  left: string;
  top: string;
  above?: boolean;
  offset?: number;
  tone: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`pointer-events-none absolute flex -translate-x-1/2 items-center gap-2 whitespace-nowrap text-xs transition-all duration-500 ease-[var(--ease-out-expo)] ${
        show ? "opacity-100" : "translate-y-1 opacity-0"
      }`}
      style={{ left, top, transform: `translate(-50%, ${above ? `calc(-100% - ${offset}px)` : `${offset}px`})` }}
    >
      <span className="size-1.5 rounded-full" style={{ background: tone }} />
      <span style={{ color: tone === "var(--color-fg)" ? undefined : tone }}>{children}</span>
    </span>
  );
}

const TONES: Record<string, string> = {
  muted: "text-muted",
  warn: "text-warn",
  fg: "text-fg",
  up: "text-up",
  down: "text-down",
};

function Outcome({
  title,
  sim,
  idx,
  events,
  className = "",
}: {
  title: string;
  sim: ReturnType<typeof simulate>;
  idx: number;
  events: { at: number; text: string; tone: string }[];
  className?: string;
}) {
  const eq = sim.equity[idx];
  const dead = sim.dead >= 0 && idx >= sim.dead;
  const lev = sim.lev[idx];
  const shown = events.filter((e) => idx >= e.at);
  return (
    <div className={`pt-8 max-md:pb-10 ${className}`}>
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-lg font-medium tracking-tight">{title}</h3>
        <span className={`text-[13px] ${dead ? "text-down" : "text-muted"}`}>
          {dead ? "Liquidated" : idx < ENTRY ? "No position" : `BTC long · ${lev}×`}
        </span>
      </div>
      <p
        className={`mt-5 font-serif text-[clamp(2.75rem,5.4vw,4.25rem)] leading-none tracking-[-0.02em] tabular-nums transition-colors duration-300 ${
          dead ? "text-down" : ""
        }`}
      >
        {usd0.format(eq)}
      </p>
      <p className="mt-2 text-[13px] text-muted2">Equity on {usd0.format(MARGIN)} margin</p>
      <div className="mt-5 h-1 overflow-hidden rounded-full bg-fg/[0.08]">
        <div
          className="h-full rounded-full transition-[width,background-color] duration-300"
          style={{
            width: `${Math.min(100, (eq / (MARGIN * 1.4)) * 100)}%`,
            background: dead ? "var(--color-down)" : "var(--color-fg)",
          }}
        />
      </div>
      <ol className="mt-6 min-h-[7.5rem] space-y-2.5 text-sm">
        {shown.map((e) => (
          <li key={e.text} className={`flex animate-[log-in_0.4s_var(--ease-out-expo)] gap-3 ${TONES[e.tone]}`}>
            <span className="w-14 shrink-0 tabular-nums text-muted2">t+{e.at - ENTRY}</span>
            {e.text}
          </li>
        ))}
      </ol>
    </div>
  );
}

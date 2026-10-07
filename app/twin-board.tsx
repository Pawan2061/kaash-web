"use client";

import { useEffect, useRef, useState } from "react";
import { VENUE } from "./content";
import { formatBp } from "./rates";
import type { TwinBoard as Board } from "./twins";
import { VenueLogo } from "./ui";

const CYCLE_MS = 4500;
const HOLD_MS = 800;
const OPEN_MS = 2600;

// The twins, playable. It walks through the ones with a gap until someone touches
// it, and each can be opened with a hold: the same press the app asks for. The
// rates are the live ones; the hold opens nothing.
export function TwinBoard({ board }: { board: Board }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [onScreen, setOnScreen] = useState(false);
  const [phase, setPhase] = useState<"idle" | "holding" | "open">("idle");
  const timer = useRef(0);

  const live = board.state === "live" ? board : undefined;
  const gapped = live?.rows.filter((r) => r.gapHourly !== 0) ?? [];
  const flat = live?.rows.filter((r) => r.gapHourly === 0) ?? [];
  const rows = gapped.length ? gapped : (live?.rows ?? []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cycling = auto && onScreen && rows.length > 1;
  useEffect(() => {
    if (!cycling || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % rows.length), CYCLE_MS);
    return () => window.clearInterval(id);
  }, [cycling, rows.length]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!live) {
    return (
      <div className="ring-hairline rounded-3xl bg-panel px-6 py-14 text-center sm:px-10" data-reveal role="status">
        <p className="text-xl font-medium tracking-tight">Live rates unavailable right now</p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          Hyperliquid or Pacifica did not answer. The board stays empty until both do, because an old rate looks
          the same as a live one.
        </p>
      </div>
    );
  }

  function pick(i: number) {
    setAuto(false);
    window.clearTimeout(timer.current);
    setPhase("idle");
    setActive(i);
  }
  function start() {
    if (phase !== "idle") return;
    setAuto(false);
    setPhase("holding");
    timer.current = window.setTimeout(() => {
      setPhase("open");
      timer.current = window.setTimeout(() => setPhase("idle"), OPEN_MS);
    }, HOLD_MS);
  }
  function release() {
    if (phase !== "holding") return;
    window.clearTimeout(timer.current);
    setPhase("idle");
  }

  const row = rows[Math.min(active, rows.length - 1)];
  const asOf = new Date(live.asOf);

  return (
    <div ref={root} data-reveal>
      <div className="ring-hairline overflow-hidden rounded-3xl bg-panel">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 lg:px-6">
          <p className="flex items-center gap-2.5 text-[13px] text-muted">
            <span className="live-dot shrink-0" aria-hidden />
            Mainnet rates from Hyperliquid and Pacifica, in basis points per hour
          </p>
          <p className="font-mono text-xs tabular-nums text-muted">
            as of <time dateTime={asOf.toISOString()}>{asOf.toISOString().slice(11, 16)} UTC</time>
          </p>
        </div>

        <div className="grid border-t border-line lg:grid-cols-[1fr_1.5fr]">
          <ul className="border-line max-lg:flex max-lg:overflow-x-auto max-lg:border-b lg:border-r">
            {rows.map((r, i) => (
              <li key={r.asset} className="border-line max-lg:shrink-0 lg:border-b lg:last:border-b-0">
                <button type="button" aria-pressed={i === active} onClick={() => pick(i)} className="twin-pick relative flex w-full items-center gap-4 px-5 py-4 text-left lg:px-6">
                  <span className="flex-1 text-[17px] font-medium tracking-tight">{r.asset}</span>
                  <span className={`font-mono text-[13px] tabular-nums ${r.gapHourly === 0 ? "text-muted2" : "text-accent"}`}>
                    {r.gapHourly === 0 ? "no gap" : formatBp(r.gapHourly)}
                  </span>
                  {i === active && cycling && (
                    <span key={active} aria-hidden className="twin-progress" style={{ "--cycle": `${CYCLE_MS}ms` } as React.CSSProperties} />
                  )}
                </button>
              </li>
            ))}
          </ul>

          <div key={row.asset} className="twin-panel flex flex-col gap-5 p-6 sm:p-8" data-phase={phase} style={{ "--hold": `${HOLD_MS}ms` } as React.CSSProperties}>
            <div className="flex items-end justify-between gap-6">
              <h3 className="text-4xl font-medium tracking-tight">{row.asset}</h3>
              <p className="text-right">
                <span className="block font-mono text-2xl tabular-nums text-accent">
                  {row.gapHourly === 0 ? "no gap" : formatBp(row.gapHourly)}
                </span>
                <span className="block text-[12px] text-muted">gap per hour</span>
              </p>
            </div>
            <ul className="flex flex-col gap-2">
              {row.legs.map((leg) => (
                <li key={leg.venue} className="hold-leg flex items-center gap-3 rounded-xl border border-line bg-bg/60 px-3.5 py-3 text-[14px]">
                  <VenueLogo id={leg.venue} />
                  <span className="min-w-0 flex-1 truncate">
                    {row.gapHourly !== 0 && (row.long === leg.venue ? "Long " : "Short ")}
                    <span className="text-muted2">
                      {row.gapHourly !== 0 && "· "}
                      {VENUE[leg.venue].name}
                    </span>
                  </span>
                  <span className="font-mono text-[13px] tabular-nums text-muted">{formatBp(leg.fundingHourly)}</span>
                  <span className="hold-status w-12 font-mono text-[11px]">
                    <span className="hold-ready text-muted2">Ready</span>
                    <span className="hold-open flex items-center gap-1.5 text-up">
                      <span className="size-1.5 rounded-full bg-up" /> Open
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                className="hold-button"
                onPointerDown={start}
                onPointerUp={release}
                onPointerLeave={release}
                onPointerCancel={release}
                onContextMenu={(e) => e.preventDefault()}
                onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && start()}
                onKeyUp={release}
              >
                <span aria-hidden className="hold-fill" />
                <span className="relative">{phase === "open" ? "Both legs open" : "Hold to open both legs"}</span>
              </button>
              <p className="font-mono text-[11px] text-muted2" aria-live="polite">
                {phase === "open" ? "Sent together" : "Press and hold to try it"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {gapped.length > 0 && flat.length > 0 && (
        <p className="mt-4 text-[13px] leading-relaxed text-muted2">
          No gap right now: <span className="text-muted">{flat.map((r) => r.asset).join(", ")}</span>. Both venues
          charge the same rate.
        </p>
      )}
    </div>
  );
}

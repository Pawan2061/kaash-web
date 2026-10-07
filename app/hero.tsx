"use client";

import { useEffect, useRef, useState } from "react";
import { Backdrop } from "./backdrop";
import { VENUE } from "./content";
import { EmailForm } from "./email-form";
import { TicketPhone, quotesOf, type HoldPhase, type VenueQuote } from "./ticket-phone";
import { formatRate } from "./rates";
import type { TwinRow } from "./twins";
import { Arrow, VenueLogo } from "./ui";

// The hold the hero plays, in ms: rest, fill the button, show the long open.
const REST_MS = 1800;
const HOLD_MS = 1400;
const OPEN_MS = 2600;

// Plays the product on a loop while the hero is on screen: the hold button fills,
// then the long opens on the picked venue. Still for reduced motion.
function useHoldLoop(watch: React.RefObject<HTMLElement | null>) {
  const [phase, setPhase] = useState<HoldPhase>("idle");
  useEffect(() => {
    const el = watch.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let running = false;
    const step = (next: HoldPhase, wait: number, then: () => void) => {
      setPhase(next);
      timer = window.setTimeout(then, wait);
    };
    const rest = () => step("idle", REST_MS, hold);
    const hold = () => step("holding", HOLD_MS, open);
    const open = () => step("open", OPEN_MS, rest);
    const sync = (visible: boolean) => {
      if (visible === running) return;
      running = visible;
      window.clearTimeout(timer);
      if (visible) rest();
      else setPhase("idle");
    };
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync(onScreen && !document.hidden);
    });
    io.observe(el);
    const onVisibility = () => sync(onScreen && !document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [watch]);
  return phase;
}

// The venue rows, lifted out of the phone at a readable size, on alternate sides.
// Each card sits level with its own row and overlaps the phone's edge, so it reads
// as that row magnified, not as something floating near it.
function VenueCallouts({ quotes, box }: { quotes: VenueQuote[]; box: React.RefObject<HTMLDivElement | null> }) {
  const cards = useRef<(HTMLDivElement | null)[]>([]);

  // Positions are measured, then written as plain `top` values: no transform, so
  // the text stays sharp. An effect, not a layout effect: the box is an ancestor,
  // and its ref is not attached yet when a child's layout effect runs. The cards
  // stay hidden until placed.
  useEffect(() => {
    const place = () => {
      const el = box.current;
      if (!el) return;
      const rows = el.querySelectorAll<HTMLElement>("[data-venue-row]");
      const b = el.getBoundingClientRect();
      const scale = b.height / el.offsetHeight;
      rows.forEach((row, i) => {
        const card = cards.current[i];
        if (!card) return;
        const r = row.getBoundingClientRect();
        card.style.top = `${Math.round((r.top + r.height / 2 - b.top) / scale - card.offsetHeight / 2)}px`;
        card.style.visibility = "";
      });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [box]);

  return (
    <>
      {quotes.map((q, i) => (
        <div
          key={q.venue}
          data-picked={q.picked || undefined}
          ref={(el) => {
            cards.current[i] = el;
          }}
          aria-hidden
          className={`venue-card ${i % 2 === 0 ? "venue-card-left" : "venue-card-right"}`}
          style={{ "--i": i, visibility: "hidden" } as React.CSSProperties}
        >
          <VenueLogo id={q.venue} className="size-7" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-semibold leading-tight">
              {VENUE[q.venue].name}
              {q.lowest && <span className="font-normal text-accent"> · lowest</span>}
            </span>
            {q.rate !== undefined && (
              <span className="mt-0.5 block whitespace-nowrap font-mono text-[11px] tabular-nums text-muted">
                <span className="font-sans text-muted2">Hold </span>
                {formatRate(q.rate)}
                <span className="text-muted2">/h</span>
              </span>
            )}
          </span>
          <span className="venue-dot" />
        </div>
      ))}
    </>
  );
}

// The hero: the pitch on the left, the ticket on a phone on the right.
export function Hero({ twin }: { twin?: TwinRow }) {
  const [notify, setNotify] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const phase = useHoldLoop(box);
  const quotes = quotesOf(twin);

  return (
    <section id="top" className="relative overflow-hidden border-b border-line">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_75%_40%,rgb(120_130_255/0.1),transparent_70%),radial-gradient(60%_50%_at_20%_0%,rgb(255_255_255/0.05),transparent_70%)]"
      />
      <div aria-hidden className="grid-lines pointer-events-none absolute inset-0 opacity-50" />

      <div className="relative grid items-center gap-6 px-6 pb-16 pt-32 sm:px-14 sm:pt-36 lg:grid-cols-[1fr_1.05fr] lg:pb-20">
        {/* ---------------- copy ---------------- */}
        <div className="relative z-10 max-lg:text-center">
          <p
            data-intro
            className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted max-lg:justify-center"
          >
            <span className="flex items-center gap-2 text-fg">
              <span className="live-dot" aria-hidden /> Launching soon
            </span>
            <span className="h-3 w-px bg-white/15" />
            iPhone &amp; Android
            <span className="h-3 w-px bg-white/15" />
            On testnet today
          </p>

          {/* Sized so each clause holds one line in the copy column: the break falls
              on the comma, never inside the highlighted phrase. */}
          <h1 data-intro data-hero-title className="display mt-7 text-[clamp(2.1rem,4.3vw,3.7rem)]">
            Trade the market,
            <br />
            <span className="marker">not the venue.</span>
          </h1>

          <p data-intro className="mt-7 max-w-[30rem] text-[17px] leading-relaxed text-muted max-lg:mx-auto">
            Trade stock, gold and crypto perps across venues from your phone. See what each one charges to hold, and
            when two venues disagree, open both sides with one button.
          </p>

          <div data-intro className="mt-9 flex min-h-[78px] flex-wrap items-start gap-3 max-lg:justify-center">
            {notify ? (
              <div className="w-full max-w-[440px] animate-[verdict-in_0.45s_var(--ease-out-expo)]">
                <EmailForm id="hero-email" cta="Notify me" autoFocus hint="One email when the app ships. Nothing else." />
              </div>
            ) : (
              <>
                <button type="button" onClick={() => setNotify(true)} data-magnetic className="btn btn-primary px-6 py-3">
                  <span className="relative">Get notified at launch</span>
                  <Arrow className="relative" />
                </button>
                <a href="#twins" data-magnetic className="btn btn-ghost px-6 py-3">
                  <span className="relative">See live twins</span>
                  <Arrow className="relative" />
                </a>
              </>
            )}
          </div>

          <ul
            data-intro
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-muted max-lg:justify-center"
          >
            {["Your phone signs every order", "Kaash servers never hold a key", "Quote before you sign"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
                  <path d="M3.5 8.5l3 3 6-7" stroke="var(--color-muted)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* The phone holds small text, so nothing here may transform it: a
            transform, even a resting one, makes the browser draw it as a scaled
            picture. It is laid out at one size and scaled with zoom, which re-lays
            the text out sharp: down on small screens, and back to true size on
            wide ones, where the page itself renders at 80%. */}
        <div data-intro className="relative flex justify-center max-lg:pt-6">
          <Backdrop compact />
          <div
            ref={box}
            data-phase={phase}
            style={{ "--hold": `${HOLD_MS}ms` } as React.CSSProperties}
            className="relative aspect-[954/2005] w-[272px] max-sm:[zoom:0.8] lg:[zoom:1.25]"
          >
            <TicketPhone twin={twin} phase={phase} />
            <VenueCallouts quotes={quotes} box={box} />
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { FEATURES } from "./content";
import { SectionHeader, sectionClass } from "./ui";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Feature = (typeof FEATURES)[number];

// Bento layout: One button leads wide, the rest share the grid.
const SPAN: Record<Feature["id"], string> = {
  button: "md:col-span-4",
  twins: "md:col-span-2",
  hold: "md:col-span-3",
  carry: "md:col-span-3",
  health: "md:col-span-3",
  receipt: "md:col-span-3",
};

const node = { fill: "var(--color-bg)", stroke: "var(--color-muted2)", strokeWidth: 1.5 };
const rowClass = "flex items-center justify-between rounded-lg border border-line bg-bg/60 px-3 py-2 text-xs";

// Each card carries a small illustration that plays when it scrolls in and again
// on hover/focus. They hold shapes and the product's own words only, never a rate
// or a price: a number beside a venue has to be a real one.
function FeatureArt({ id }: { id: Feature["id"] }) {
  if (id === "button") {
    return (
      <svg viewBox="0 0 400 120" className="h-full w-full" fill="none" aria-hidden>
        <path data-link d="M150 60 C 220 60, 230 26, 300 26" stroke="var(--color-line-strong)" strokeWidth="1.5" />
        <path data-link d="M150 60 C 220 60, 230 94, 300 94" stroke="var(--color-line-strong)" strokeWidth="1.5" />
        <rect x="22" y="40" width="128" height="40" rx="20" fill="var(--color-fg)" />
        <text x="86" y="64.5" textAnchor="middle" fontSize="12" fontWeight="500" fill="var(--color-bg)">
          Open both legs
        </text>
        <circle cx="320" cy="26" r="20" {...node} />
        <text x="320" y="30" textAnchor="middle" fontSize="11" fill="var(--color-muted)" fontFamily="var(--font-mono)">
          L
        </text>
        <circle cx="320" cy="94" r="20" {...node} />
        <text x="320" y="98" textAnchor="middle" fontSize="11" fill="var(--color-muted)" fontFamily="var(--font-mono)">
          S
        </text>
        <circle data-leg="26" r="3.5" fill="var(--color-fg)" cx="150" cy="60" />
        <circle data-leg="94" r="3.5" fill="var(--color-fg)" cx="150" cy="60" />
      </svg>
    );
  }
  if (id === "twins") {
    return (
      <svg viewBox="0 0 220 100" className="h-full w-full" fill="none" aria-hidden>
        <path data-link d="M30 50 H90" stroke="var(--color-line-strong)" strokeWidth="1.5" />
        <circle cx="30" cy="50" r="16" {...node} />
        <circle cx="90" cy="50" r="16" {...node} />
        <circle data-travel r="3.5" fill="var(--color-fg)" cx="30" cy="50" />
        <path d="M108 50 H172" stroke="var(--color-line-strong)" strokeWidth="1.5" strokeDasharray="3 6" />
        <circle cx="190" cy="50" r="16" {...node} strokeDasharray="3 5" />
        <path data-check d="M134 44l12 12m0-12l-12 12" stroke="var(--color-down)" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "carry") {
    return (
      <svg viewBox="0 0 180 100" className="h-full w-full" fill="none" aria-hidden>
        <path data-link d="M30 50 C 70 10, 110 90, 150 50" stroke="var(--color-line-strong)" strokeWidth="1.5" />
        <circle cx="30" cy="50" r="14" {...node} />
        <text x="30" y="54" textAnchor="middle" fontSize="10" fill="var(--color-muted)" fontFamily="var(--font-mono)">
          L
        </text>
        <circle cx="150" cy="50" r="14" {...node} />
        <text x="150" y="54" textAnchor="middle" fontSize="10" fill="var(--color-muted)" fontFamily="var(--font-mono)">
          S
        </text>
        <circle data-travel r="3.5" fill="var(--color-fg)" cx="30" cy="50" />
      </svg>
    );
  }
  if (id === "hold") {
    return (
      <ul className="flex h-full flex-col justify-center gap-2">
        {["Now", "7-day average", "30-day average"].map((t) => (
          <li key={t} data-row className={rowClass}>
            <span className="text-fg">{t}</span>
            <span className="text-muted2">long and short</span>
          </li>
        ))}
      </ul>
    );
  }
  if (id === "health") {
    const states = [
      { t: "Live", live: true },
      { t: "Empty", live: false },
      { t: "Stale", live: false },
      { t: "Unavailable", live: false },
    ];
    return (
      <ul className="grid h-full grid-cols-2 content-center gap-2">
        {states.map((s) => (
          <li key={s.t} data-row className={`${rowClass} justify-start gap-2`}>
            <span className={`size-1.5 rounded-full ${s.live ? "bg-accent" : "bg-muted2"}`} />
            <span className={s.live ? "text-fg" : "text-muted2"}>{s.t}</span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="flex h-full flex-col justify-center gap-2 font-mono text-[11px]">
      {["Size", "Average price", "Worst price", "Fee", "Fills full size"].map((k) => (
        <li key={k} data-row className="flex items-baseline gap-2">
          <span className="text-muted">{k}</span>
          <span className="flex-1 border-b border-dotted border-line-strong" />
          <span className="size-1.5 self-center bg-muted2" />
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------------------
// Hover reveal: a slate panel engraved like a banknote floods the card from the
// cursor. The engraving is a guilloche — bundles of interfering sine waves —
// generated per card so each has its own pattern; pixel squares pop in on top.
// ---------------------------------------------------------------------------
function seeded(seed: number) {
  let t = seed * 9301 + 49297;
  return () => {
    t = (t * 9301 + 49297) % 233280;
    return t / 233280;
  };
}

function guilloche(seed: number) {
  const r = seeded(seed);
  const f1 = 0.012 + r() * 0.012;
  const f2 = 0.03 + r() * 0.025;
  const a1 = 22 + r() * 18;
  const a2 = 8 + r() * 10;
  const lines: string[] = [];
  for (let k = 0; k < 46; k++) {
    let d = "";
    for (let x = -10; x <= 610; x += 6) {
      const y =
        30 + k * 7.4 + a1 * Math.sin(x * f1 + k * 0.21 + seed) + a2 * Math.sin(x * f2 - k * 0.17 + seed * 1.7);
      d += `${x === -10 ? "M" : "L"}${x} ${y.toFixed(1)}`;
    }
    lines.push(d);
  }
  return lines;
}

const SEEDS: Record<Feature["id"], number> = { button: 5, twins: 3, hold: 11, carry: 7, health: 19, receipt: 23 };
const PATTERNS = Object.fromEntries(Object.entries(SEEDS).map(([id, s]) => [id, guilloche(s)]));

function squaresFor(seed: number) {
  const r = seeded(seed + 101);
  return Array.from({ length: 6 }, (_, i) => ({
    left: `${8 + r() * 84}%`,
    top: `${6 + r() * 40}%`,
    olive: i % 3 !== 2,
    delay: 80 + i * 60,
  }));
}
const SQUARES = Object.fromEntries(Object.entries(SEEDS).map(([id, s]) => [id, squaresFor(s)]));

function Reveal({ id }: { id: Feature["id"] }) {
  return (
    <div aria-hidden className="card-reveal pointer-events-none absolute inset-0 z-0 bg-[#3b4262]">
      <svg viewBox="0 0 600 380" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <g fill="none" stroke="#151a2b" strokeOpacity="0.55" strokeWidth="0.8">
          {PATTERNS[id].map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      </svg>
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_100%_100%,transparent_40%,rgb(20_24_40/0.55))]" />
      {SQUARES[id].map((q, i) => (
        <span
          key={i}
          className={`card-square absolute size-3.5 ${q.olive ? "bg-[#7e8a4a]" : "bg-[#6c7080]"}`}
          style={{ left: q.left, top: q.top, transitionDelay: `${q.delay}ms` }}
        />
      ))}
    </div>
  );
}

function FeatureCard({ feature }: { feature: Feature }) {
  const card = useRef<HTMLElement>(null);
  const reduce = useRef(false);

  function play() {
    if (reduce.current) return;
    const q = gsap.utils.selector(card);
    const link = () =>
      gsap.fromTo(
        q("[data-link]"),
        { stroke: "var(--color-line-strong)" },
        { stroke: "var(--color-muted)", duration: 0.4, yoyo: true, repeat: 1 },
      );
    switch (feature.id) {
      case "button":
        q("[data-leg]").forEach((dot) =>
          gsap.fromTo(
            dot,
            { attr: { cx: 150, cy: 60 } },
            { attr: { cx: 300, cy: Number((dot as HTMLElement).dataset.leg) }, duration: 0.9, ease: "power2.inOut" },
          ),
        );
        link();
        break;
      case "twins":
        gsap.fromTo(q("[data-travel]"), { attr: { cx: 30 } }, { attr: { cx: 90 }, duration: 0.9, ease: "power2.inOut" });
        gsap.fromTo(
          q("[data-check]"),
          { opacity: 0, scale: 0, transformOrigin: "center" },
          { opacity: 1, scale: 1, duration: 0.4, delay: 0.8, ease: "back.out(3)" },
        );
        link();
        break;
      case "carry":
        gsap.fromTo(
          q("[data-travel]"),
          { attr: { cx: 30, cy: 50 } },
          {
            keyframes: [
              { attr: { cx: 70, cy: 30 }, duration: 0.3 },
              { attr: { cx: 110, cy: 70 }, duration: 0.4 },
              { attr: { cx: 150, cy: 50 }, duration: 0.3 },
            ],
            ease: "power1.inOut",
          },
        );
        link();
        break;
      default:
        gsap.fromTo(q("[data-row]"), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.6, ease: "expo.out", stagger: 0.1 });
    }
  }

  useGSAP(
    () => {
      reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce.current) return;
      ScrollTrigger.create({ trigger: card.current, start: "top 75%", once: true, onEnter: play });
    },
    { scope: card },
  );

  const wide = feature.id === "button";
  return (
    <article
      ref={card}
      onMouseEnter={play}
      onFocus={play}
      tabIndex={0}
      data-reveal
      data-spotlight
      className={`feature-card ring-hairline group relative flex min-h-[18rem] flex-col justify-between gap-8 overflow-hidden rounded-3xl bg-panel p-7 outline-none md:min-h-[22rem] ${SPAN[feature.id]}`}
    >
      <Reveal id={feature.id} />
      <div className={`relative z-10 ${wide ? "h-36" : "h-28"}`}>
        <FeatureArt id={feature.id} />
      </div>
      <div className="relative z-10">
        <p className="label transition-colors duration-500 group-hover:text-fg/80 group-focus-visible:text-fg/80">{feature.label}</p>
        <h3 className={`mt-3 font-medium leading-tight tracking-tight ${wide ? "text-3xl" : "text-2xl"}`}>{feature.title}</h3>
        <p
          className={`mt-3 text-sm leading-relaxed text-muted transition-colors duration-500 group-hover:text-fg/85 group-focus-visible:text-fg/85 ${wide ? "max-w-lg" : ""}`}
        >
          {feature.body}
        </p>
      </div>
    </article>
  );
}

export function Features() {
  return (
    <section id="how" className={sectionClass}>
      <SectionHeader
        index="02"
        label="How it works"
        title={
          <>
            Find the twin. Compare the cost. <span className="marker">Open both legs.</span>
          </>
        }
      />
      <div className="mt-16 grid gap-4 md:grid-cols-6">
        {FEATURES.map((f) => (
          <FeatureCard key={f.id} feature={f} />
        ))}
      </div>
    </section>
  );
}

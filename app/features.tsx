"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { FEATURES } from "./content";
import { Chapter, ChapterHeader } from "./ui";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Feature = (typeof FEATURES)[number];

// Bento layout: Guard leads wide, the rest share the grid.
const SPAN: Record<string, string> = {
  guard: "md:col-span-4",
  funding: "md:col-span-2",
  venues: "md:col-span-2",
  custody: "md:col-span-2",
  receipt: "md:col-span-2",
};

// Each card carries a small illustration that plays when it scrolls in and again
// on hover — a scan for Guard, growing bars for Funding, a pulse across two
// legs for Venues, permission toggles for Custody, line items for Receipt.
function FeatureArt({ id }: { id: string }) {
  if (id === "guard") {
    return (
      <svg viewBox="0 0 400 120" className="h-full w-full" fill="none" aria-hidden preserveAspectRatio="none">
        <defs>
          <linearGradient id="fa-guard" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#eef0f2" stopOpacity="0.08" />
            <stop offset="1" stopColor="#eef0f2" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="fa-scan" x1="0" x2="1">
            <stop offset="0" stopColor="#eef0f2" stopOpacity="0" />
            <stop offset="1" stopColor="#eef0f2" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <path
          d="M0 70 L30 64 L60 68 L90 56 L120 60 L150 50 L180 54 L200 46 L212 112 L224 52 L250 44 L280 48 L310 38 L340 42 L370 32 L400 36 L400 120 L0 120Z"
          fill="url(#fa-guard)"
        />
        <path
          d="M0 70 L30 64 L60 68 L90 56 L120 60 L150 50 L180 54 L200 46 L212 112 L224 52 L250 44 L280 48 L310 38 L340 42 L370 32 L400 36"
          stroke="var(--color-fg)"
          strokeOpacity="0.85"
          strokeWidth="1.6"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <path d="M0 66 L400 34" stroke="var(--color-muted2)" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
        <rect data-scan x="-60" y="0" width="60" height="120" fill="url(#fa-scan)" />
        <circle data-check cx="212" cy="112" r="6" fill="var(--color-down)" opacity="0" />
      </svg>
    );
  }
  if (id === "funding") {
    const bars = [-3, 5, 2, 9, 6, 12, 8, 15, 11];
    return (
      <svg viewBox="0 0 180 100" className="h-full w-full" fill="none" aria-hidden>
        <line x1="0" y1="62" x2="180" y2="62" stroke="var(--color-line-strong)" />
        {bars.map((v, i) => {
          const h = Math.abs(v) * 3.4;
          const x = 6 + i * 19.5;
          return (
            <rect
              key={i}
              data-bar
              x={x}
              y={v >= 0 ? 62 - h : 62}
              width="11"
              height={h}
              rx="2"
              fill={v >= 0 ? "var(--color-fg)" : "var(--color-down)"}
              opacity={v >= 0 ? 0.18 + i * 0.07 : 0.7}
              style={{ transformOrigin: `${x + 5.5}px 62px` }}
            />
          );
        })}
      </svg>
    );
  }
  if (id === "venues") {
    return (
      <svg viewBox="0 0 180 100" className="h-full w-full" fill="none" aria-hidden>
        <path data-link d="M30 50 C 70 10, 110 90, 150 50" stroke="var(--color-line-strong)" strokeWidth="1.5" />
        <circle cx="30" cy="50" r="14" fill="var(--color-bg)" stroke="var(--color-muted2)" strokeWidth="1.5" />
        <text x="30" y="54" textAnchor="middle" fontSize="10" fill="var(--color-muted)" fontFamily="var(--font-mono)">
          L
        </text>
        <circle cx="150" cy="50" r="14" fill="var(--color-bg)" stroke="var(--color-muted2)" strokeWidth="1.5" />
        <text x="150" y="54" textAnchor="middle" fontSize="10" fill="var(--color-muted)" fontFamily="var(--font-mono)">
          S
        </text>
        <circle data-travel r="3.5" fill="var(--color-fg)" cx="30" cy="50" />
      </svg>
    );
  }
  if (id === "custody") {
    const rows = [
      { t: "Place orders", ok: true },
      { t: "Cancel orders", ok: true },
      { t: "Withdraw funds", ok: false },
    ];
    return (
      <ul className="flex h-full flex-col justify-center gap-2">
        {rows.map((r) => (
          <li
            key={r.t}
            data-row
            className="flex items-center justify-between rounded-lg border border-line bg-bg/60 px-3 py-2 text-xs"
          >
            <span className={r.ok ? "text-fg" : "text-muted"}>{r.t}</span>
            <span
              data-deny={r.ok ? undefined : ""}
              className={`relative h-4 w-7 rounded-full ${r.ok ? "bg-fg/85" : "bg-white/10"}`}
            >
              <span className={`absolute top-0.5 size-3 rounded-full ${r.ok ? "right-0.5 bg-accent-ink" : "left-0.5 bg-muted2"}`} />
            </span>
          </li>
        ))}
      </ul>
    );
  }
  // receipt
  const lines = [
    ["Requested", "$150.00"],
    ["Filled", "$149.82"],
    ["Fees + slippage", "$0.18"],
  ];
  return (
    <dl className="flex h-full flex-col justify-center gap-2 font-mono text-[11px]">
      {lines.map(([k, v], i) => (
        <div key={k} data-row className={`flex items-baseline gap-2 ${i === 2 ? "border-t border-dashed border-line-strong pt-2" : ""}`}>
          <dt className="text-muted">{k}</dt>
          <span className="flex-1 border-b border-dotted border-line-strong" />
          <dd className="text-fg">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function FeatureCard({ feature }: { feature: Feature }) {
  const card = useRef<HTMLElement>(null);
  const reduce = useRef(false);

  function play() {
    if (reduce.current) return;
    const q = gsap.utils.selector(card);
    switch (feature.id) {
      case "guard":
        gsap.fromTo(q("[data-scan]"), { attr: { x: -60 } }, { attr: { x: 460 }, duration: 1.6, ease: "power2.inOut" });
        gsap.fromTo(
          q("[data-check]"),
          { opacity: 0, scale: 0, transformOrigin: "center" },
          { opacity: 1, scale: 1, duration: 0.4, delay: 0.8, ease: "back.out(3)" },
        );
        break;
      case "funding":
        gsap.fromTo(q("[data-bar]"), { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "expo.out", stagger: 0.05 });
        break;
      case "venues":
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
        gsap.fromTo(
          q("[data-link]"),
          { stroke: "var(--color-line-strong)" },
          { stroke: "var(--color-muted)", duration: 0.4, yoyo: true, repeat: 1 },
        );
        break;
      default:
        gsap.fromTo(q("[data-row]"), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.6, ease: "expo.out", stagger: 0.1 });
        if (feature.id === "custody")
          gsap.fromTo(q("[data-deny]"), { x: 0 }, { keyframes: { x: [0, -3, 3, -2, 0] }, duration: 0.45, delay: 0.45 });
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

  const wide = feature.id === "guard";
  return (
    <article
      ref={card}
      onMouseEnter={play}
      data-reveal
      className={`ring-hairline group relative flex min-h-[19rem] flex-col justify-between gap-8 overflow-hidden rounded-[28px] bg-panel p-7 transition-colors duration-500 hover:bg-raised sm:p-8 md:min-h-[23rem] ${SPAN[feature.id]}`}
    >
      <div className={`relative z-10 ${wide ? "h-36" : "h-28"}`}>
        <FeatureArt id={feature.id} />
      </div>
      <div className="relative z-10">
        <p className="eyebrow">{feature.label}</p>
        <h3 className={`mt-4 font-serif leading-[1.05] tracking-[-0.02em] ${wide ? "text-[2.25rem]" : "text-[1.875rem]"}`}>
          {feature.title}
        </h3>
        <p className={`mt-3 text-[15px] leading-relaxed text-muted ${wide ? "max-w-lg" : ""}`}>
          {feature.body}
        </p>
      </div>
    </article>
  );
}

export function Features() {
  return (
    <Chapter id="product" rule={false}>
      <ChapterHeader
        index="03"
        label="The product"
        title={
          <>
            A perps app that checks the market <em>before you trade it.</em>
          </>
        }
        lede="Five things Kaash does on every trade, so you don't need five tabs, a spreadsheet and a bot."
      />
      <div className="mt-16 grid gap-4 md:mt-20 md:grid-cols-6">
        {FEATURES.map((f) => (
          <FeatureCard key={f.id} feature={f} />
        ))}
      </div>
    </Chapter>
  );
}

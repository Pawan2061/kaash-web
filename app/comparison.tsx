"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { useGSAP } from "@gsap/react";
import { VENUES } from "./content";
import { HeartbeatMark } from "./logo";
import { SectionHeader, sectionClass } from "./ui";

gsap.registerPlugin(useGSAP, MotionPathPlugin);

// Diagram geometry (viewBox 1000 x 520).
const LX = 250; // right edge of the left (venue) column
const RX = 750; // left edge of the right (outcome) column
const HUB = { x: 500, y: 250 };

const LEFT = VENUES.slice(0, 5).map((v, i) => ({ name: v.name, slug: v.slug, accent: v.accent, y: 70 + i * 92 }));
const RIGHT = [
  { t: "Guard", s: "check · oracle" },
  { t: "Funding", s: "scan · collect" },
  { t: "Hedge", s: "two legs · one tap" },
  { t: "Receipt", s: "what it cost" },
].map((o, i) => ({ ...o, y: 100 + i * 100 }));

const todayLines = LEFT.flatMap((l) => RIGHT.map((r) => ({ l, r })));

type Mode = "today" | "kaash";

export function Comparison() {
  const [mode, setMode] = useState<Mode>("today");
  const [hover, setHover] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const dur = reduce ? 0 : 0.5;
      const q = gsap.utils.selector(root);
      if (mode === "today") {
        gsap.to(q("[data-g=kaash]"), { autoAlpha: 0, duration: dur });
        gsap.to(q("[data-g=today]"), { autoAlpha: 1, duration: dur, delay: reduce ? 0 : 0.1 });
      } else {
        gsap.to(q("[data-g=today]"), { autoAlpha: 0, duration: dur });
        gsap.to(q("[data-g=kaash]"), { autoAlpha: 1, duration: dur, delay: reduce ? 0 : 0.1 });
        if (!reduce) {
          gsap.fromTo(q("[data-hub]"), { scale: 0.85, transformOrigin: "center" }, { scale: 1, duration: 0.5, ease: "back.out(1.6)" });
          gsap.fromTo(q("[data-draw]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: "power2.out", stagger: 0.04 });
          // Orders flow venue → hub → outcome once the wiring has drawn in.
          q<SVGCircleElement>("[data-packet]").forEach((dot, i) => {
            const path = q<SVGPathElement>(`#${dot.dataset.packet}`)[0];
            if (!path) return;
            gsap.fromTo(
              dot,
              { opacity: 0 },
              {
                motionPath: { path, align: path, alignOrigin: [0.5, 0.5] },
                keyframes: { opacity: [0, 1, 1, 0] },
                duration: 1.6,
                ease: "power1.inOut",
                repeat: -1,
                repeatDelay: 0.6,
                delay: 0.8 + (i % 5) * 0.35,
              },
            );
          });
        }
      }
    },
    { scope: root, dependencies: [mode], revertOnUpdate: true },
  );

  const tab = (m: Mode, label: string) => (
    <button
      type="button"
      onClick={() => setMode(m)}
      aria-pressed={mode === m}
      className={`relative z-10 rounded-full px-4 py-1.5 font-mono text-xs tracking-wider transition-colors duration-300 ${
        mode === m ? "text-accent-ink" : "text-muted hover:text-fg"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section className={sectionClass}>
      <SectionHeader
        index="04"
        label="Why one app"
        title={
          <>
            One app instead of ten. <span className="marker">Every venue, one connection.</span>
          </>
        }
        lede="Trading across venues today means an account, a key and a chart per venue. Flip the switch to see what Kaash collapses."
      />

      <div ref={root} className="ring-hairline mt-16 overflow-hidden rounded-2xl bg-panel" data-reveal>
        {/* Header: toggle + legend */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4">
          <div className="relative grid grid-cols-2 rounded-full border border-line bg-bg p-1">
            <span
              aria-hidden
              className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-fg transition-transform duration-500 ease-[var(--ease-out-expo)] ${
                mode === "kaash" ? "translate-x-full" : ""
              }`}
            />
            {tab("today", "today")}
            {tab("kaash", "with kaash")}
          </div>
          <div className="flex items-center gap-2 font-mono text-[0.625rem] text-muted sm:text-xs">
            {mode === "today" ? (
              <>
                <span className="size-2.5 rounded-sm bg-down" /> keys &amp; an account on every venue
              </>
            ) : (
              <>
                <span className="size-2.5 rounded-sm bg-accent" /> one connection · keys on your phone
              </>
            )}
          </div>
        </div>

        {/* Diagram */}
        <div className="relative aspect-[1000/520] w-full">
          <svg
            viewBox="0 0 1000 520"
            className="absolute inset-0 size-full"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {/* TODAY: tangled many-to-many */}
            <g data-g="today">
              {todayLines.map(({ l, r }, i) => {
                const li = LEFT.indexOf(l);
                const dim = hover != null && hover !== li;
                return (
                  <line
                    key={i}
                    x1={LX}
                    y1={l.y}
                    x2={RX}
                    y2={r.y}
                    stroke={dim ? "var(--color-line)" : "var(--color-muted2)"}
                    strokeWidth={hover === li ? 1.5 : 1}
                    strokeOpacity={dim ? 0.3 : 0.7}
                  />
                );
              })}
              {LEFT.map((l, i) =>
                [0, 1, 2].map((k) => (
                  <rect
                    key={`${i}-${k}`}
                    x={LX - 16}
                    y={l.y - 13 + k * 9}
                    width="8"
                    height="8"
                    rx="1.5"
                    fill="var(--color-down)"
                  />
                )),
              )}
            </g>

            {/* WITH KAASH: hub and spoke */}
            <g data-g="kaash">
              {LEFT.map((l, i) => (
                <path
                  key={`lh-${i}`}
                  id={`cmp-l-${i}`}
                  data-draw
                  pathLength={1}
                  d={`M${LX} ${l.y} C ${LX + 110} ${l.y} ${HUB.x - 180} ${HUB.y} ${HUB.x - 90} ${HUB.y}`}
                  fill="none"
                  stroke={hover == null || hover === i ? "var(--color-info)" : "var(--color-line)"}
                  strokeWidth="1.6"
                  strokeOpacity={hover == null || hover === i ? 0.8 : 0.3}
                  strokeDasharray="1"
                />
              ))}
              {RIGHT.map((r, i) => (
                <path
                  key={`hr-${i}`}
                  id={`cmp-r-${i}`}
                  data-draw
                  pathLength={1}
                  d={`M${HUB.x + 90} ${HUB.y} C ${HUB.x + 180} ${HUB.y} ${RX - 110} ${r.y} ${RX} ${r.y}`}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="1.6"
                  strokeOpacity="0.8"
                  strokeDasharray="1"
                />
              ))}
              {LEFT.map((_, i) => (
                <circle key={`pl-${i}`} data-packet={`cmp-l-${i}`} r="3.5" fill="var(--color-info)" opacity="0" />
              ))}
              {RIGHT.map((_, i) => (
                <circle key={`pr-${i}`} data-packet={`cmp-r-${i}`} r="3.5" fill="var(--color-accent)" opacity="0" />
              ))}
              {/* wallet link */}
              <line x1={HUB.x} y1={HUB.y + 42} x2={HUB.x} y2={HUB.y + 110} stroke="var(--color-line)" strokeWidth="1.5" strokeDasharray="3 4" />
              <g data-hub>
                <rect x={HUB.x - 90} y={HUB.y - 42} width="180" height="84" rx="12" fill="var(--color-bg)" stroke="var(--color-accent)" strokeWidth="1.5" />
              </g>
              <rect x={HUB.x - 90} y={HUB.y + 110} width="180" height="58" rx="10" fill="var(--color-raised)" stroke="var(--color-line)" strokeWidth="1" />
              <text x={HUB.x} y={HUB.y + 135} textAnchor="middle" fill="var(--color-fg)" fontSize="15">
                your wallet
              </text>
              <text x={HUB.x} y={HUB.y + 153} textAnchor="middle" fill="var(--color-muted)" fontSize="11">
                keys on device · Privy
              </text>
            </g>

            {/* Left column (venues) */}
            {LEFT.map((l, i) => (
              <g
                key={l.name}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                style={{ cursor: "pointer" }}
              >
                <rect
                  x="40"
                  y={l.y - 28}
                  width="210"
                  height="56"
                  rx="10"
                  fill="var(--color-raised)"
                  stroke={hover === i ? "var(--color-fg)" : "var(--color-line)"}
                  strokeWidth="1"
                />
                <image href={`/logos/${l.slug}.svg`} x="56" y={l.y - 11} width="22" height="22" />
                <text x="90" y={l.y - 2} fill="var(--color-fg)" fontSize="15">
                  {l.name}
                </text>
                <text x="90" y={l.y + 15} fill="var(--color-muted)" fontSize="11">
                  perp venue
                </text>
              </g>
            ))}

            {/* Right column (outcomes) */}
            {RIGHT.map((r) => (
              <g key={r.t}>
                <rect x="750" y={r.y - 28} width="210" height="56" rx="10" fill="var(--color-raised)" stroke="var(--color-line)" strokeWidth="1" />
                <text x="776" y={r.y - 2} fill="var(--color-fg)" fontSize="15">
                  {r.t}
                </text>
                <text x="776" y={r.y + 15} fill="var(--color-muted)" fontSize="11">
                  {r.s}
                </text>
              </g>
            ))}
          </svg>

          {/* Hub label (crisp HTML, brand mark) */}
          {mode === "kaash" && (
            <div
              className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
              style={{ left: "50%", top: `${(HUB.y / 520) * 100}%` }}
            >
              <HeartbeatMark height={14} animated={false} />
              <span className="mt-1 font-brand text-lg font-bold lowercase text-fg">kaash</span>
              <span className="text-[11px] text-muted">one connection · no keys</span>
            </div>
          )}
        </div>

        {/* Caption */}
        <p className="border-t border-line px-5 py-5 text-sm leading-relaxed text-muted">
          {mode === "today"
            ? "Today: an account, keys and an app on every venue. Watch five charts to catch one bad print, and run a bot to hedge across two of them."
            : "With Kaash: one app across every venue. Your keys stay on your phone. One check before each order, one funding scan, one hedge watched as a single position."}
        </p>
      </div>
    </section>
  );
}

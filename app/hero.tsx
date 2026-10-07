"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import marketScreen from "@/public/screens/market.png";
import { VENUES, type Venue } from "./content";
import { EmailForm } from "./email-form";
import type { Price } from "./prices";
import { Arrow } from "./ui";
import { pageZoom } from "./zoom";

// The hero: the Kaash app, with every venue plugged into it.
//
// The phone (the real app screen) sits at the centre of a small field of venue
// nodes. Each node is tethered to a port on the phone's edge; quote packets run
// down the threads, and when one lands the phone's edge glows in that venue's
// colour and a notification slides down the screen. It's physical:
//   - nodes drift around a home on a spring and lean toward the cursor
//   - hover a node to light its thread and read its (demo) quote
//   - drag a node to stretch its thread; let go and it flings home
//   - click empty space for a shockwave
//   - the phone tilts toward the cursor
// One rAF loop writes positions straight to the DOM; React re-renders only on
// hover and for the notification. Reduced motion gets a still scene.

type Node = {
  venue: Venue;
  side: -1 | 1;
  home: [number, number];
  port: number; // where on the phone's edge the thread plugs in (0..1 of height)
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  packets: number[];
};

const HOMES: [number, number][] = [
  [0.09, 0.16],
  [0.04, 0.5],
  [0.11, 0.84],
  [0.91, 0.2],
  [0.96, 0.53],
  [0.89, 0.86],
];
const PORTS = [0.28, 0.5, 0.72, 0.3, 0.52, 0.74];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const qb = (a: number, c: number, b: number, t: number) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * c + t * t * b;

// Demo quote per venue, around the live BTC price.
const quote = (v: Venue, btc: number) => ({
  price: btc * (1 + (hash(`${v.slug}|m`) - 0.5) * 0.0009),
  spread: 0.4 + hash(`${v.slug}|s`) * 4,
  funding: -8 + hash(`${v.slug}|f`) * 40,
});

type Toast = { id: number; venue: Venue };

export function Hero({ prices }: { prices: Price[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const tiltEl = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const nodeEls = useRef<(HTMLButtonElement | null)[]>([]);
  const threadEls = useRef<(SVGPathElement | null)[]>([]);
  const packetEls = useRef<(SVGCircleElement | null)[][]>([]);
  const ripple = useRef<HTMLSpanElement>(null);

  const [hover, setHover] = useState<number | null>(null);
  const hoverRef = useRef<number | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [notify, setNotify] = useState(false);

  const btc = prices.find((p) => p.symbol === "BTC")?.price ?? 85_000;

  useEffect(() => {
    hoverRef.current = hover;
  }, [hover]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = el.clientWidth;
    let H = el.clientHeight;
    let z = pageZoom();
    const nodes: Node[] = VENUES.map((venue, i) => ({
      venue,
      side: i < 3 ? -1 : 1,
      home: HOMES[i],
      port: PORTS[i],
      x: HOMES[i][0] * W,
      y: HOMES[i][1] * H,
      vx: 0,
      vy: 0,
      phase: hash(venue.slug) * Math.PI * 2,
      packets: [hash(`${venue.slug}a`), hash(`${venue.slug}b`)],
    }));

    const pointer = { x: -1e4, y: -1e4, inside: false };
    let drag: { i: number; dx: number; dy: number; lx: number; ly: number; vx: number; vy: number } | null = null;
    let frame = 0;
    let last = performance.now();
    let lastToast = 0;
    let toastId = 0;
    let tilt = { rx: 0, ry: 0 };

    const ro = new ResizeObserver(() => {
      W = el.clientWidth;
      H = el.clientHeight;
      z = pageZoom();
    });
    ro.observe(el);

    const land = (n: Node, now: number) => {
      const g = glow.current;
      if (g) {
        g.style.setProperty("--glow", n.venue.accent);
        g.classList.remove("hero-bar-glow");
        void g.offsetWidth;
        g.classList.add("hero-bar-glow");
      }
      if (now - lastToast > 2600) {
        lastToast = now;
        setToast({ id: ++toastId, venue: n.venue });
      }
    };

    function step(now: number) {
      frame = requestAnimationFrame(step);
      const dt = Math.min(2, (now - last) / 16.67);
      last = now;
      const t = now / 1000;

      const s = el!.getBoundingClientRect();
      const p = phone.current?.getBoundingClientRect();
      // rects are in zoomed pixels; positions below are in the stage's own CSS pixels
      const pl = p ? (p.left - s.left) / z + 4 : W * 0.3;
      const pr = p ? (p.right - s.left) / z - 4 : W * 0.7;
      const pt = p ? (p.top - s.top) / z : H * 0.1;
      const ph = p ? p.height / z : H * 0.8;

      if (pointer.inside && !drag) {
        let near: number | null = null;
        let best = 34;
        nodes.forEach((n, i) => {
          const d = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (d < best) {
            best = d;
            near = i;
          }
        });
        if (near !== hoverRef.current) {
          hoverRef.current = near;
          setHover(near);
        }
      }

      // Phone tilt toward the cursor.
      if (tiltEl.current && !reduce) {
        const target = pointer.inside
          ? { ry: ((pointer.x - (pl + pr) / 2) / W) * 18, rx: -((pointer.y - (pt + ph / 2)) / H) * 12 }
          : { rx: 0, ry: 0 };
        tilt = { rx: tilt.rx + (target.rx - tilt.rx) * 0.08 * dt, ry: tilt.ry + (target.ry - tilt.ry) * 0.08 * dt };
        tiltEl.current.style.transform = `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`;
      }

      nodes.forEach((n, i) => {
        if (drag?.i === i) {
          // follows the pointer
        } else if (reduce) {
          n.x = n.home[0] * W;
          n.y = n.home[1] * H;
        } else if (hoverRef.current === i) {
          n.vx *= 0.6;
          n.vy *= 0.6;
          n.x += n.vx * dt;
          n.y += n.vy * dt;
        } else {
          const tx = n.home[0] * W + Math.sin(t * 0.6 + n.phase) * 10;
          const ty = n.home[1] * H + Math.cos(t * 0.45 + n.phase * 1.3) * 12;
          n.vx += (tx - n.x) * 0.012 * dt;
          n.vy += (ty - n.y) * 0.012 * dt;
          if (pointer.inside) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d < 180 && d > 8) {
              const f = (1 - d / 180) * 0.5 * dt;
              n.vx += (dx / d) * f;
              n.vy += (dy / d) * f;
            }
          }
          n.vx *= Math.pow(0.9, dt);
          n.vy *= Math.pow(0.9, dt);
          n.x += n.vx * dt;
          n.y += n.vy * dt;
        }

        // Thread: from the node into its port on the phone's edge, arriving level.
        const ax = n.side < 0 ? pl : pr;
        const ay = pt + ph * n.port;
        let cx = ax - n.side * Math.max(30, Math.abs(ax - n.x) * 0.55);
        let cy = ay;
        if (pointer.inside && !reduce) {
          const dx = cx - pointer.x;
          const dy = cy - pointer.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 160) {
            const f = (1 - d / 160) * 40;
            cx += (dx / d) * f;
            cy += (dy / d) * f;
          }
        }
        threadEls.current[i]?.setAttribute("d", `M ${n.x} ${n.y} Q ${cx} ${cy} ${ax} ${ay}`);

        const lit = hoverRef.current === i || drag?.i === i;
        n.packets.forEach((pp, k) => {
          const dot = packetEls.current[i]?.[k];
          if (!dot) return;
          if (reduce) {
            dot.style.opacity = "0";
            return;
          }
          let np = pp + 0.005 * dt * (lit ? 3 : 1);
          if (np >= 1) {
            np -= 1;
            land(n, now);
          }
          n.packets[k] = np;
          dot.setAttribute("cx", String(qb(n.x, cx, ax, np)));
          dot.setAttribute("cy", String(qb(n.y, cy, ay, np)));
          dot.style.opacity = String(Math.min(1, np * 6, (1 - np) * 6));
        });

        const node = nodeEls.current[i];
        if (node) node.style.transform = `translate(${n.x}px, ${n.y}px) translate(-50%, -50%)`;
      });
    }
    frame = requestAnimationFrame(step);

    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: (e.clientX - r.left) / z, y: (e.clientY - r.top) / z };
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      pointer.x = p.x;
      pointer.y = p.y;
      pointer.inside = e.pointerType === "mouse";
      if (drag) {
        const n = nodes[drag.i];
        n.x = p.x - drag.dx;
        n.y = p.y - drag.dy;
        drag.vx = (p.x - drag.lx) * 0.6;
        drag.vy = (p.y - drag.ly) * 0.6;
        drag.lx = p.x;
        drag.ly = p.y;
      }
    };
    const onLeave = () => {
      pointer.inside = false;
      hoverRef.current = null;
      setHover(null);
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement;
      const p = local(e);
      const idx = target.closest<HTMLElement>("[data-node]")?.dataset.node;
      if (idx !== undefined) {
        e.preventDefault();
        const i = Number(idx);
        const n = nodes[i];
        drag = { i, dx: p.x - n.x, dy: p.y - n.y, lx: p.x, ly: p.y, vx: 0, vy: 0 };
        el.setPointerCapture(e.pointerId);
        return;
      }
      if (reduce) return;
      nodes.forEach((n) => {
        const dx = n.x - p.x;
        const dy = n.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        const f = Math.max(0, 1 - d / 600) * 24;
        n.vx += (dx / d) * f;
        n.vy += (dy / d) * f;
      });
      const r = ripple.current;
      if (r) {
        r.style.left = `${p.x}px`;
        r.style.top = `${p.y}px`;
        r.classList.remove("hero-ripple");
        void r.offsetWidth;
        r.classList.add("hero-ripple");
      }
    };
    const onUp = () => {
      if (!drag) return;
      const n = nodes[drag.i];
      n.vx = drag.vx;
      n.vy = drag.vy;
      drag = null;
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const tq = toast ? quote(toast.venue, btc) : null;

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
            className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[13px] text-muted backdrop-blur"
          >
            <PhoneGlyph />
            iPhone &amp; Android
            <span className="h-3 w-px bg-white/15" />
            <span className="flex items-center gap-2 text-fg">
              <span className="live-dot" aria-hidden /> Launching soon
            </span>
          </p>

          <h1 data-intro data-hero-title className="display mt-7 text-[clamp(2.75rem,5.4vw,4.6rem)]">
            Every perp venue. One <span className="marker">guarded</span> app.
          </h1>

          <p data-intro className="mt-7 max-w-[30rem] text-[17px] leading-relaxed text-muted max-lg:mx-auto">
            Stock, gold and crypto perps in your pocket. Kaash checks mark, oracle and book before every order,
            finds the funding worth collecting, and never holds your keys.
          </p>

          <div data-intro className="mt-9 flex min-h-[78px] flex-wrap items-start gap-3 max-lg:justify-center">
            {notify ? (
              <div className="w-full max-w-[440px] animate-[verdict-in_0.45s_var(--ease-out-expo)]">
                <EmailForm id="hero-email" cta="Notify me" autoFocus hint="One email when the app ships. Nothing else." />
              </div>
            ) : (
              <>
                <button type="button" onClick={() => setNotify(true)} data-magnetic className="btn btn-primary px-6 py-3">
                  <span className="relative">Notify me at launch</span>
                  <Arrow className="relative" />
                </button>
                <a href="#check" data-magnetic className="btn btn-ghost px-6 py-3">
                  <span className="relative">Try Kaash Check</span>
                  <Arrow className="relative" />
                </a>
              </>
            )}
          </div>

          <ul
            data-intro
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-muted max-lg:justify-center"
          >
            {["Non-custodial", "Keys stay on your phone", "Checks before every order"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
                  <path d="M3.5 8.5l3 3 6-7" stroke="var(--color-muted)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* ---------------- phone + venue field ---------------- */}
        <div data-intro>
          <div ref={stage} className="relative mx-auto h-[34rem] w-full max-w-[34rem] sm:h-[37rem]">
            <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
              {VENUES.map((v, i) => (
                <g key={v.slug}>
                  <path
                    ref={(p) => {
                      threadEls.current[i] = p;
                    }}
                    fill="none"
                    stroke={v.accent}
                    strokeOpacity={hover === i ? 0.8 : 0.25}
                    strokeWidth={hover === i ? 1.6 : 1}
                    strokeDasharray={hover === i ? undefined : "3 5"}
                    className="transition-[stroke-opacity,stroke-width] duration-300"
                  />
                  {[0, 1].map((k) => (
                    <circle
                      key={k}
                      ref={(c) => {
                        (packetEls.current[i] ??= [])[k] = c;
                      }}
                      r={hover === i ? 3.5 : 2.5}
                      fill={v.accent}
                      opacity="0"
                    />
                  ))}
                </g>
              ))}
            </svg>

            <span ref={ripple} aria-hidden className="pointer-events-none absolute size-0 rounded-full border border-white/40" />

            {/* the phone */}
            <div
              ref={phone}
              className="absolute left-1/2 top-1/2 w-[200px] -translate-x-1/2 -translate-y-1/2 sm:w-[240px]"
            >
              <div ref={tiltEl} className="relative [transform-style:preserve-3d]">
                <span
                  ref={glow}
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[16.35%/7.8%] opacity-0"
                />
                <Image
                  src={marketScreen}
                  alt="The Kaash app: a live Bitcoin price, a Healthy market check and venue comparison"
                  priority
                  sizes="240px"
                  className="relative w-full rounded-[16.35%/7.8%] shadow-[0_60px_120px_-30px_rgb(0_0_0/0.95)]"
                />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[16.35%/7.8%] bg-[linear-gradient(115deg,transparent_35%,rgb(255_255_255/0.06)_48%,transparent_60%)]"
                />

                {/* incoming-quote notification */}
                {toast && tq && (
                  <div
                    key={toast.id}
                    aria-hidden
                    className="absolute inset-x-[6%] top-[7.5%] animate-[toast_2.4s_var(--ease-out-expo)_forwards] rounded-[14px] border border-white/10 bg-[#1a1d22]/90 p-2.5 shadow-[0_10px_30px_-10px_rgb(0_0_0/0.9)] backdrop-blur-xl"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="grid size-6 shrink-0 place-items-center rounded-md bg-[#0d0f12]"
                        style={{ boxShadow: `inset 0 0 0 1px ${toast.venue.accent}55` }}
                      >
                        <span
                          className="size-3.5 bg-contain bg-center bg-no-repeat"
                          style={{ backgroundImage: `url(/logos/${toast.venue.slug}.svg)` }}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between text-[10px] text-muted">
                          <span>Kaash · {toast.venue.name}</span>
                          <span>now</span>
                        </span>
                        <span className="mt-0.5 flex items-center justify-between text-[11px] text-fg">
                          <span className="tabular-nums">
                            BTC {usd.format(tq.price)} · {tq.spread.toFixed(1)}bp
                          </span>
                          <span className="text-up">✓ checked</span>
                        </span>
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* venue nodes */}
            {VENUES.map((v, i) => {
              const q = quote(v, btc);
              const left = i < 3;
              return (
                <button
                  key={v.slug}
                  ref={(b) => {
                    nodeEls.current[i] = b;
                  }}
                  type="button"
                  data-node={i}
                  aria-label={`${v.name}: demo BTC quote`}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="absolute left-0 top-0 z-10 cursor-grab touch-none select-none active:cursor-grabbing"
                  style={{ transform: "translate(-200px,-200px)" }}
                >
                  <span
                    className={`grid size-11 place-items-center rounded-full border bg-[#0d0f12]/90 backdrop-blur transition-transform duration-300 ease-[var(--ease-out-expo)] ${
                      hover === i ? "scale-125" : ""
                    }`}
                    style={{
                      borderColor: `color-mix(in srgb, ${v.accent} ${hover === i ? 80 : 40}%, transparent)`,
                      boxShadow: `0 0 ${hover === i ? 36 : 16}px -6px ${v.accent}`,
                    }}
                  >
                    <span
                      className="size-5 bg-contain bg-center bg-no-repeat"
                      style={{ backgroundImage: `url(/logos/${v.slug}.svg)` }}
                    />
                  </span>
                  {hover === i && (
                    <span
                      className={`pointer-events-none absolute top-1/2 z-20 w-48 -translate-y-1/2 animate-[verdict-in_0.35s_var(--ease-out-expo)] rounded-2xl border border-white/10 bg-[#0d0f12]/95 p-3.5 text-left shadow-[0_20px_50px_-20px_rgb(0_0_0/0.9)] backdrop-blur-xl ${
                        left ? "left-[calc(100%+12px)]" : "right-[calc(100%+12px)]"
                      }`}
                    >
                      <span className="flex items-center justify-between">
                        <span className="text-sm font-medium">{v.name}</span>
                        <span className="text-[10px] text-muted2">demo quote</span>
                      </span>
                      <span className="mt-2 grid grid-cols-3 gap-2 text-[11px]">
                        <span>
                          <span className="block text-muted2">BTC</span>
                          <span className="tabular-nums text-fg">{usd.format(q.price)}</span>
                        </span>
                        <span>
                          <span className="block text-muted2">Spread</span>
                          <span className="tabular-nums text-fg">{q.spread.toFixed(1)}bp</span>
                        </span>
                        <span>
                          <span className="block text-muted2">Funding</span>
                          <span className={`tabular-nums ${q.funding < 0 ? "text-down" : "text-up"}`}>
                            {q.funding >= 0 ? "+" : ""}
                            {q.funding.toFixed(1)}%
                          </span>
                        </span>
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-center text-xs text-muted2 max-md:hidden">
            Hover a venue, drag it, or click anywhere around the phone.
          </p>
        </div>
      </div>
    </section>
  );
}

function PhoneGlyph() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden>
      <rect x="4" y="1.5" width="8" height="13" rx="2" stroke="currentColor" strokeWidth="1.3" />
      <path d="M7 12.2h2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

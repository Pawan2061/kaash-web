"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { VENUES } from "./content";
import { pageZoom } from "./zoom";

gsap.registerPlugin(useGSAP, MotionPathPlugin, ScrollTrigger);

// Ambient "wiring" behind the page. The centered column is opaque, so you only see
// this in the side gutters: curves that arc out of the left gutter, pass behind
// the page and re-emerge on the right, carrying venue monograms and data packets.
// It reads as one connected system the page sits on. It reacts to you:
//   - the wiring leans toward the cursor and a faint light follows it in the gutters
//   - scrolling speeds the traffic up with your scroll velocity, then it settles
// Below lg the page has no gutters, so the hero mounts a `compact` copy of the
// wiring behind the phone.

const RIDERS = 3; // venue monograms per curve
const PACKETS = 2; // fast lime dots per curve

const wiring = (
  prefix: string,
  w: number,
  h: number,
  dur: number,
  step: number,
  media: string,
  shapes: { y: number; bend: number }[],
) => ({
  w,
  h,
  media,
  curves: shapes.map(({ y, bend }, i) => ({
    id: `${prefix}-${i}`,
    d: `M -60 ${y} C ${w * 0.3} ${y + bend} ${w * 0.7} ${y - bend} ${w + 60} ${y}`,
    dur: dur + i * step,
    dir: i % 2 === 0 ? 1 : -1,
  })),
});

const WIDE = wiring("bd-curve", 1920, 1200, 16, 2.2, "(min-width: 1024px)", [
  { y: 130, bend: -150 },
  { y: 330, bend: 170 },
  { y: 540, bend: -120 },
  { y: 720, bend: 160 },
  { y: 900, bend: -170 },
  { y: 1080, bend: 130 },
]);
const COMPACT = wiring("bd-mini", 600, 600, 9, 1.5, "(max-width: 1023px)", [
  { y: 150, bend: -90 },
  { y: 300, bend: 100 },
  { y: 450, bend: -80 },
]);

export function Backdrop({ compact = false }: { compact?: boolean }) {
  const { w: VB_W, h: VB_H, media, curves: CURVES } = compact ? COMPACT : WIDE;
  const root = useRef<HTMLDivElement>(null);
  const plane = useRef<SVGGElement>(null);
  const glow = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Each copy animates only at the width where it is visible.
      gsap.matchMedia(root).add(`${media} and (prefers-reduced-motion: no-preference)`, () => {
        const flows: gsap.core.Tween[] = [];

        CURVES.forEach((c) => {
          // The dashed track drifts in the direction of travel.
          flows.push(
            gsap.to(`#${c.id}`, { strokeDashoffset: c.dir * -72, duration: 6, ease: "none", repeat: -1 }),
          );
          const along = (sel: string, dur: number, offset: number) => {
            const t = gsap.to(sel, {
              motionPath: { path: `#${c.id}`, align: `#${c.id}`, alignOrigin: [0.5, 0.5], start: c.dir > 0 ? 0 : 1, end: c.dir > 0 ? 1 : 0 },
              duration: dur,
              ease: "none",
              repeat: -1,
            });
            t.progress(offset);
            flows.push(t);
          };
          for (let k = 0; k < RIDERS; k++) along(`#${c.id}-r${k}`, c.dur, k / RIDERS);
          for (let k = 0; k < PACKETS; k++) along(`#${c.id}-p${k}`, c.dur * 0.42, (k + 0.5) / PACKETS);
        });

        // Monograms "breathe" so the stream doesn't feel mechanical.
        gsap.to("[data-rider]", {
          scale: 1.12,
          transformOrigin: "center",
          duration: 1.8,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          stagger: { each: 0.3, from: "random" },
        });

        // Scroll velocity → traffic speed. A fast flick sends everything rushing,
        // then it eases back to cruising speed.
        const speed = { v: 1 };
        const apply = () => flows.forEach((t) => t.timeScale(speed.v));
        ScrollTrigger.create({
          onUpdate: (self) => {
            const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 450, 7);
            if (boost > speed.v) {
              speed.v = boost;
              apply();
            }
            gsap.to(speed, { v: 1, duration: 1.4, ease: "power2.out", overwrite: true, onUpdate: apply });
          },
        });
      });
    },
    { scope: root },
  );

  // The wiring leans toward the cursor and a soft lime glow follows it.
  useEffect(() => {
    if (compact || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const px = gsap.quickTo(plane.current, "x", { duration: 1.4, ease: "power3.out" });
    const py = gsap.quickTo(plane.current, "y", { duration: 1.4, ease: "power3.out" });
    const gx = gsap.quickTo(glow.current, "x", { duration: 0.8, ease: "power3.out" });
    const gy = gsap.quickTo(glow.current, "y", { duration: 0.8, ease: "power3.out" });
    const onMove = (e: PointerEvent) => {
      px((e.clientX / window.innerWidth - 0.5) * 40);
      py((e.clientY / window.innerHeight - 0.5) * 28);
      const z = pageZoom();
      gx(e.clientX / z);
      gy(e.clientY / z);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [compact]);

  return (
    <div
      ref={root}
      aria-hidden
      className={`pointer-events-none overflow-hidden ${
        compact ? "absolute inset-y-0 -inset-x-6 sm:-inset-x-14 lg:hidden" : "fixed inset-0 z-0 hidden lg:block"
      }`}
    >
      {!compact && (
        <div
          ref={glow}
          className="absolute -left-[260px] -top-[260px] size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.035),transparent)]"
        />
      )}
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full [mask-image:linear-gradient(180deg,transparent,#000_12%,#000_88%,transparent)]"
      >
        <g ref={plane}>
          {CURVES.map((c, i) => (
            <g key={c.id}>
              <path
                id={c.id}
                d={c.d}
                fill="none"
                stroke="rgb(255 255 255 / 0.14)"
                strokeWidth="1.2"
                strokeDasharray="2 16"
                strokeLinecap="round"
              />
              {Array.from({ length: PACKETS }).map((_, k) => (
                <circle key={`p${k}`} id={`${c.id}-p${k}`} r="2" fill="var(--color-accent)" opacity="0.8" />
              ))}
              {Array.from({ length: RIDERS }).map((_, k) => {
                const venue = VENUES[(i + k) % VENUES.length];
                return (
                  <g key={`r${k}`} id={`${c.id}-r${k}`}>
                    <g data-rider>
                      <circle r="16" fill="#0f1115" stroke="rgb(255 255 255 / 0.22)" strokeWidth="1" />
                      <image
                        href={venue.logo.src}
                        x={venue.logo.bleed ? -9 : -8}
                        y={venue.logo.bleed ? -9 : -8}
                        width={venue.logo.bleed ? 18 : 16}
                        height={venue.logo.bleed ? 18 : 16}
                        opacity="0.8"
                        style={{ clipPath: "inset(0 round 26%)" }}
                      />
                    </g>
                  </g>
                );
              })}
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { BUILT_ON, FOOTER_COLUMNS } from "./content";
import { Logo } from "./logo";

gsap.registerPlugin(useGSAP);

export function Footer() {
  const stage = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const dotsX = useRef<((v: number) => void)[]>([]);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const dots = gsap.utils.toArray<HTMLElement>("[data-fdot]");
      dotsX.current = dots.map((d) => gsap.quickTo(d, "x", { duration: 0.9, ease: "power2.out" }));
      if (reduce) return;

      // Objects drift and twinkle so the footer feels alive.
      dots.forEach((d, i) => {
        gsap.to(d, { y: `random(-18, 18)`, duration: 3 + i * 0.4, ease: "sine.inOut", repeat: -1, yoyo: true });
        gsap.to(d, { opacity: `random(0.25, 0.9)`, duration: 1.4 + i * 0.3, ease: "sine.inOut", repeat: -1, yoyo: true });
      });
      gsap.to("[data-foot-beat]", { opacity: 0.5, duration: 1.8, ease: "sine.inOut", repeat: -1, yoyo: true });
    },
    { scope: stage },
  );

  function onMove(e: React.PointerEvent) {
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    dotsX.current.forEach((fn, i) => fn(nx * (16 + i * 9)));
    if (mark.current) {
      const mr = mark.current.getBoundingClientRect();
      mark.current.style.setProperty("--spot-x", `${e.clientX - mr.left}px`);
      mark.current.style.setProperty("--spot-y", `${e.clientY - mr.top}px`);
    }
  }

  return (
    <footer>
      <div ref={stage} onPointerMove={onMove} className="starfield relative overflow-hidden">
        {/* Top band */}
        <div className="flex items-center justify-between border-b border-line px-6 py-6 sm:px-14">
          <a href="#" aria-label="Kaash home">
            <Logo height={16} textClass="text-xl" />
          </a>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="font-mono text-xs tracking-wider text-muted transition-colors hover:text-fg"
          >
            back to top ↑
          </button>
        </div>

        {/* Built on */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line px-6 py-5 sm:px-14">
          <span className="font-mono text-xs tracking-wider text-muted">built on</span>
          {BUILT_ON.map((name) => (
            <span key={name} className="text-sm text-fg/70">
              {name}
            </span>
          ))}
        </div>

        {/* Columns + tagline */}
        <div className="grid gap-10 px-6 py-14 sm:px-14 lg:grid-cols-[1.5fr_1fr]">
          <p className="text-3xl font-light leading-tight tracking-tight sm:text-4xl">
            Check the market.
            <br />
            Then trade it.
          </p>
          <div className="flex gap-16">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="label">{column.title}</p>
                <ul className="mt-4 space-y-3 text-sm text-muted">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className="transition-colors hover:text-fg">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Giant interactive wordmark */}
        <div className="relative flex justify-center px-6 pt-6">
          {/* drifting objects */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <span
              key={i}
              data-fdot
              className="absolute size-1.5 rounded-full bg-accent/60"
              style={{ left: `${8 + i * 11}%`, top: `${18 + (i % 4) * 20}%` }}
            />
          ))}
          {/* heartbeat sweeping behind */}
          <svg
            data-foot-beat
            viewBox="0 0 236 40"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-6 top-1/2 h-24 -translate-y-10 opacity-20 sm:inset-x-14"
            fill="none"
            aria-hidden
          >
            <path
              d="M1 22H80L87 8L96 35L106 13L116 22H235"
              stroke="var(--color-accent)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              className="heartbeat-path"
            />
          </svg>
          {/* base + spotlight layers */}
          <div ref={mark} aria-hidden className="relative" style={{ marginBottom: "-0.08em" }}>
            <div className="footer-mark-base text-[clamp(5rem,27vw,24rem)]">kaash</div>
            <div className="footer-mark-spot text-[clamp(5rem,27vw,24rem)]">kaash</div>
          </div>
        </div>
      </div>
    </footer>
  );
}

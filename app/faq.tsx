"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);

  // Answers render open so they are readable without JavaScript; collapse them once it runs.
  useGSAP(() => {
    gsap.set(panels.current, { height: 0 });
  });

  function toggle(i: number) {
    const next = open === i ? null : i;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panels.current.forEach((panel, j) => {
      gsap.to(panel, { height: j === next ? "auto" : 0, duration: reduced ? 0 : 0.4, ease: "power2.out" });
    });
    setOpen(next);
  }

  return (
    <div className="border-t border-line">
      {items.map((item, i) => (
        <div key={item.q} className="border-b border-line" data-reveal>
          <h3>
            <button
              type="button"
              onClick={() => toggle(i)}
              aria-expanded={open === i}
              aria-controls={`faq-panel-${i}`}
              className="group flex w-full cursor-pointer items-center gap-6 py-7 text-left text-lg tracking-tight transition-colors hover:text-white sm:gap-10 sm:text-xl"
            >
              <span className="font-mono text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex-1">{item.q}</span>
              <span
                aria-hidden
                className={`relative grid size-8 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-[var(--ease-out-expo)] ${
                  open === i ? "rotate-45 border-accent bg-accent text-accent-ink" : "border-line-strong text-muted group-hover:border-white/30"
                }`}
              >
                <svg viewBox="0 0 12 12" width="10" height="10" fill="none">
                  <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </span>
            </button>
          </h3>
          <div
            id={`faq-panel-${i}`}
            ref={(el) => {
              panels.current[i] = el;
            }}
            className="overflow-hidden"
          >
            <p className="max-w-2xl pb-6 pl-10 text-sm leading-relaxed text-muted sm:pl-14 sm:text-base">
              {item.a}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

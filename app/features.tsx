"use client";

import { useRef } from "react";
import gsap from "gsap";
import { FEATURES } from "./content";

// Each feature card carries a small SVG that animates on hover/focus — a scan for
// Guard, growing bars for Funding, a travelling pulse for Venues.
function FeatureArt({ id }: { id: string }) {
  if (id === "guard") {
    return (
      <svg viewBox="0 0 120 56" className="h-14 w-full" fill="none" aria-hidden>
        <path
          d="M2 40 L18 36 L30 38 L42 30 L54 34 L60 12 L66 46 L78 28 L92 32 L104 26 L118 30"
          stroke="var(--color-accent)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect data-scan x="0" y="0" width="22" height="56" fill="var(--color-accent)" opacity="0.1" />
        <circle data-check cx="60" cy="12" r="4" fill="var(--color-accent)" opacity="0" />
      </svg>
    );
  }
  if (id === "funding") {
    return (
      <svg viewBox="0 0 120 56" className="h-14 w-full" fill="none" aria-hidden>
        {[8, 30, 52, 74, 96].map((x, i) => (
          <rect
            key={x}
            data-bar
            x={x}
            y={56 - (12 + i * 9)}
            width="14"
            height={12 + i * 9}
            rx="2"
            fill="var(--color-accent)"
            opacity={0.35 + i * 0.16}
            style={{ transformOrigin: `${x + 7}px 56px` }}
          />
        ))}
      </svg>
    );
  }
  // venues
  return (
    <svg viewBox="0 0 120 56" className="h-14 w-full" fill="none" aria-hidden>
      <path data-link d="M20 28 C50 28 70 28 100 28" stroke="var(--color-line)" strokeWidth="2" />
      <circle cx="20" cy="28" r="8" fill="none" stroke="var(--color-info)" strokeWidth="2" />
      <circle cx="100" cy="28" r="8" fill="none" stroke="var(--color-accent)" strokeWidth="2" />
      <circle data-travel cx="20" cy="28" r="3.5" fill="var(--color-accent)" />
    </svg>
  );
}

function FeatureCard({ feature }: { feature: (typeof FEATURES)[number] }) {
  const card = useRef<HTMLElement>(null);

  function play() {
    const q = gsap.utils.selector(card);
    if (feature.id === "guard") {
      gsap.fromTo(q("[data-scan]"), { attr: { x: -22 } }, { attr: { x: 120 }, duration: 1.1, ease: "power1.inOut" });
      gsap.fromTo(q("[data-check]"), { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 0.3, delay: 0.5, transformOrigin: "center" });
    } else if (feature.id === "funding") {
      gsap.fromTo(q("[data-bar]"), { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: "back.out(1.7)", stagger: 0.08 });
    } else {
      gsap.fromTo(q("[data-travel]"), { attr: { cx: 20 } }, { attr: { cx: 100 }, duration: 0.9, ease: "power1.inOut" });
      gsap.fromTo(q("[data-link]"), { stroke: "var(--color-line)" }, { stroke: "var(--color-accent)", duration: 0.4, yoyo: true, repeat: 1 });
    }
  }

  return (
    <article
      ref={card}
      id={feature.id}
      onMouseEnter={play}
      onFocus={play}
      tabIndex={0}
      data-reveal
      className="group flex min-h-72 flex-col justify-between gap-8 p-8 outline-none transition-colors duration-300 hover:bg-raised focus-visible:bg-raised"
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-2xl font-light leading-tight sm:text-[1.75rem]">{feature.title}</h3>
      </div>
      <FeatureArt id={feature.id} />
      <div>
        <p className="label text-accent">{feature.label}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted">{feature.body}</p>
      </div>
    </article>
  );
}

export function Features() {
  return (
    <section id="product" className="border-b border-line px-6 py-20 sm:px-14 sm:py-28">
      <p className="label" data-reveal>
        The product
      </p>
      <h2
        className="mt-6 max-w-3xl text-[clamp(2rem,4.6vw,3.5rem)] font-light leading-[1.1] tracking-tight"
        data-reveal
      >
        A perps app that checks the market before you trade it.
      </h2>
      <div className="mt-14 grid overflow-hidden rounded-lg border border-line bg-panel md:grid-cols-3 md:divide-x md:divide-line max-md:divide-y max-md:divide-line">
        {FEATURES.map((f) => (
          <FeatureCard key={f.id} feature={f} />
        ))}
      </div>
    </section>
  );
}

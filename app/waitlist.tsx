"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { EmailForm } from "./email-form";

gsap.registerPlugin(useGSAP);

export function Waitlist() {
  const root = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;
      const q = gsap.utils.selector(root);

      // Live pulse ring on the price (the brand heartbeat motif).
      gsap.fromTo(
        q("[data-pulse]"),
        { scale: 1, autoAlpha: 0.6, transformOrigin: "center" },
        { scale: 2.6, autoAlpha: 0, duration: 1.6, ease: "power1.out", repeat: -1 },
      );

      // The verdict cycles: checking → clear, with its three reasons ticking in.
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.4 });
      tl.set(q("[data-reason]"), { autoAlpha: 0, x: -6 })
        .set(q("[data-verdict]"), { autoAlpha: 0 })
        .set(q("[data-checking]"), { autoAlpha: 1 })
        .to(q("[data-checking]"), { autoAlpha: 0, duration: 0.3, delay: 1 })
        .to(q("[data-verdict]"), { autoAlpha: 1, duration: 0.4 }, "<")
        .to(q("[data-reason]"), { autoAlpha: 1, x: 0, duration: 0.3, stagger: 0.18 })
        .to({}, { duration: 1.4 });
    },
    { scope: root },
  );

  function onTilt(e: React.PointerEvent) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = phone.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(el, { rotateY: x * 12, rotateX: -y * 12, duration: 0.5, ease: "power2.out", transformPerspective: 800 });
  }
  function resetTilt() {
    gsap.to(phone.current, { rotateY: 0, rotateX: 0, duration: 0.6, ease: "power2.out" });
  }

  return (
    <section id="waitlist" ref={root} className="frame-cross relative overflow-hidden border-b border-line px-6 py-24 sm:px-14 sm:py-32">
      <div aria-hidden className="grid-lines pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.05),transparent)]"
      />
      <div className="relative grid items-center gap-16 lg:grid-cols-[1.15fr_1fr]">
        {/* Copy + form */}
        <div data-reveal>
          <p className="label inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5">
            <span className="live-dot" aria-hidden /> iPhone &amp; Android · launching soon
          </p>
          <h2 className="display mt-7 text-[clamp(2.75rem,6.4vw,5.25rem)]">
            Be first on
            <br />
            the <span className="serif pr-2">app.</span>
          </h2>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted">
            Early access to the mobile app, the funding scanner and the venue aggregator. Kaash is on testnet
            today — no funds at risk.
          </p>

          <EmailForm id="waitlist-email" className="mt-8 max-w-md" cta="Notify me" hint="One email when Kaash ships on iPhone and Android." />
        </div>

        {/* Animated app demo */}
        <div className="flex justify-center [perspective:1000px]" data-reveal>
          <div
            ref={phone}
            onPointerMove={onTilt}
            onPointerLeave={resetTilt}
            className="ring-hairline relative w-[280px] touch-none rounded-[2.2rem] bg-[#0f1115] p-3 shadow-[0_50px_100px_-30px_rgb(0_0_0/0.95)] [transform-style:preserve-3d]"
          >
            <div className="overflow-hidden rounded-[1.7rem] border border-line bg-bg">
              {/* App header */}
              <div className="flex items-center justify-between px-4 pt-4">
                <span className="font-brand text-sm font-bold lowercase text-fg">kaash</span>
                <span className="text-[11px] text-muted">BTC-PERP</span>
              </div>
              {/* Price + pulse */}
              <div className="flex items-center gap-2 px-4 pt-2">
                <span className="relative flex size-2.5 items-center justify-center">
                  <span data-pulse className="absolute inset-0 rounded-full bg-accent" />
                  <span className="size-2.5 rounded-full bg-accent" />
                </span>
                <span className="font-mono text-xl tabular-nums text-fg">$85,479</span>
                <span className="font-mono text-xs text-up">+0.86%</span>
              </div>
              {/* Sparkline */}
              <svg viewBox="0 0 248 60" className="mt-3 w-full" fill="none" aria-hidden>
                <path
                  d="M0 44 L20 40 L40 46 L60 34 L80 38 L100 28 L120 32 L140 22 L160 30 L180 18 L200 24 L224 14 L248 20"
                  stroke="var(--color-accent)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {/* Verdict card */}
              <div className="relative m-4 rounded-xl border border-line bg-panel p-4">
                <p data-checking className="invisible font-mono text-xs tracking-wider text-muted">
                  KAASH CHECK · RUNNING…
                </p>
                <div data-verdict>
                  <div className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full bg-accent" />
                    <span className="font-mono text-xs tracking-wider text-accent">CLEAR TO TRADE</span>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {["Mark and oracle agree", "Book depth is healthy", "Funding is positive"].map((r) => (
                      <li key={r} data-reason className="flex items-center gap-2 text-[0.6875rem] text-muted">
                        <span className="text-accent">✓</span> {r}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

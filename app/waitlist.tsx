"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Waitlist() {
  const root = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "done">("idle");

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

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL.test(email)) {
      setStatus("error");
      gsap.fromTo(root.current?.querySelector("[data-field]") ?? {}, { x: -6 }, { x: 0, duration: 0.4, ease: "elastic.out(1,0.4)" });
      return;
    }
    setStatus("done");
  }

  return (
    <section id="waitlist" ref={root} className="border-b border-line px-6 py-20 sm:px-14 sm:py-28">
      <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        {/* Copy + form */}
        <div data-reveal>
          <p className="label text-accent">Waitlist</p>
          <h2 className="mt-5 text-[clamp(2rem,4.6vw,3.25rem)] font-light leading-[1.08] tracking-tight">
            Be first to
            <br />
            trade guarded.
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
            Early access to the mobile app, the funding scanner and the venue aggregator. Kaash is on testnet
            today — no funds at risk.
          </p>

          {status === "done" ? (
            <div className="mt-8 flex max-w-md items-center gap-4 rounded-xl border border-accent/40 bg-accent/10 p-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-lg text-[#0a0b0d]">
                ✓
              </span>
              <div>
                <p className="text-sm text-fg">You&apos;re on the list.</p>
                <p className="text-sm text-muted">We&apos;ll email your early access when the next build ships.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-8 max-w-md" noValidate>
              <div
                data-field
                className={`flex items-center gap-2 rounded-full border bg-bg p-1.5 pl-5 transition-colors ${
                  status === "error" ? "border-down" : "border-line focus-within:border-accent/60"
                }`}
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") setStatus("idle");
                  }}
                  placeholder="you@email.com"
                  aria-label="Email address"
                  aria-invalid={status === "error"}
                  className="min-w-0 flex-1 bg-transparent text-sm text-fg outline-none placeholder:text-muted2"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-[#0a0b0d] transition-colors hover:bg-[#d7f588]"
                >
                  Join the waitlist
                </button>
              </div>
              <p className={`mt-2 pl-5 text-xs ${status === "error" ? "text-down" : "text-muted2"}`}>
                {status === "error" ? "Enter a valid email address." : "One email. No spam. Unsubscribe anytime."}
              </p>
            </form>
          )}
        </div>

        {/* Animated app demo */}
        <div className="flex justify-center [perspective:1000px]" data-reveal>
          <div
            ref={phone}
            onPointerMove={onTilt}
            onPointerLeave={resetTilt}
            className="relative w-[280px] touch-none rounded-[2.2rem] border border-line bg-[#0f1115] p-3 shadow-2xl shadow-black/50 [transform-style:preserve-3d]"
          >
            <div className="overflow-hidden rounded-[1.7rem] border border-line bg-bg">
              {/* App header */}
              <div className="flex items-center justify-between px-4 pt-4">
                <span className="font-brand text-sm font-bold lowercase text-fg">kaash</span>
                <span className="label text-[0.5rem]">BTC-PERP</span>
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
                <p data-checking className="font-mono text-xs tracking-wider text-muted">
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

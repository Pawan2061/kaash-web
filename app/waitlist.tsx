"use client";

import { useState } from "react";
import { EmailForm } from "./email-form";

// On a successful signup the section answers, not the field: the headline and the
// lede swap to the confirmation and the form steps aside.
export function Waitlist() {
  const [joined, setJoined] = useState<string | null>(null);
  const done = joined !== null;

  return (
    <section
      id="waitlist"
      data-done={done || undefined}
      className="frame-cross relative overflow-hidden border-b border-line px-6 py-24 sm:px-14 sm:py-32"
    >
      <div aria-hidden className="grid-lines pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.05),transparent)]"
      />
      <div className="relative mx-auto flex max-w-2xl flex-col items-center text-center" data-reveal>
        <p className="label inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5">
          <span className="live-dot" aria-hidden /> Launching soon · on testnet today
        </p>
        <h2 className="display swap-stack mt-7 text-[clamp(2.75rem,6.4vw,5.25rem)]">
          <span className="swap-before" aria-hidden={done}>
            Be first on
            <br />
            the <span className="serif pr-2">app.</span>
          </span>
          <span className="swap-after" aria-hidden={!done}>
            You&apos;re on
            <br />
            the <span className="serif pr-2">list.</span>
          </span>
        </h2>
        <div className="swap-stack mt-6 max-w-md text-[15px] leading-relaxed text-muted">
          <p className="swap-before" aria-hidden={done}>
            One email when Kaash launches on iPhone and Android. On testnet today.
          </p>
          <p className="swap-after" aria-hidden={!done}>
            One email goes to <span className="text-fg">{joined}</span> when Kaash launches. Nothing else.
          </p>
        </div>
        <div className="swap-stack mt-8 w-full max-w-md">
          <div className="swap-before" inert={done}>
            <EmailForm id="waitlist-email" size="lg" cta="Notify me" hint="One email. Nothing else." onDone={setJoined} />
          </div>
          <p className="swap-after swap-late self-center text-sm text-muted2" inert={!done}>
            Wrong address?{" "}
            <button
              type="button"
              onClick={() => setJoined(null)}
              className="text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-current"
            >
              Change it
            </button>
          </p>
        </div>
        <p className="sr-only" role="status">
          {done ? `You're on the list. One email goes to ${joined} when Kaash launches.` : ""}
        </p>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import { EmailForm } from "./email-form";
import { TicketPhone } from "./ticket-phone";
import type { TwinRow } from "./twins";
import { Arrow } from "./ui";

// The hero: the pitch on the left, the ticket on a phone on the right.
export function Hero({ twin }: { twin?: TwinRow }) {
  const [notify, setNotify] = useState(false);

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
            className="inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 whitespace-nowrap rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[13px] text-muted backdrop-blur sm:rounded-full"
          >
            <PhoneGlyph />
            iPhone &amp; Android
            <span className="h-3 w-px bg-white/15" />
            <span className="flex items-center gap-2 text-fg">
              <span className="live-dot" aria-hidden /> Launching soon
            </span>
            <span className="h-3 w-px bg-white/15" />
            On testnet today
          </p>

          <h1 data-intro data-hero-title className="display mt-7 text-[clamp(2.75rem,5.4vw,4.6rem)]">
            Same perp. Two venues. <span className="marker">One button.</span>
          </h1>

          <p data-intro className="mt-7 max-w-[30rem] text-[17px] leading-relaxed text-muted max-lg:mx-auto">
            Kaash finds the same market on two venues, shows what each side costs to hold, and opens both legs at
            once: long the cheaper side, short the dearer side. Delta-neutral, from your phone.
          </p>

          <div data-intro className="mt-9 flex min-h-[78px] flex-wrap items-start gap-3 max-lg:justify-center">
            {notify ? (
              <div className="w-full max-w-[440px] animate-[verdict-in_0.45s_var(--ease-out-expo)]">
                <EmailForm id="hero-email" cta="Notify me" autoFocus hint="One email when the app ships. Nothing else." />
              </div>
            ) : (
              <>
                <button type="button" onClick={() => setNotify(true)} data-magnetic className="btn btn-primary px-6 py-3">
                  <span className="relative">Get notified at launch</span>
                  <Arrow className="relative" />
                </button>
                <a href="#twins" data-magnetic className="btn btn-ghost px-6 py-3">
                  <span className="relative">See live twins</span>
                  <Arrow className="relative" />
                </a>
              </>
            )}
          </div>

          <ul
            data-intro
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-muted max-lg:justify-center"
          >
            {["Your phone signs every order", "Kaash servers never hold a key", "Quote before you sign"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
                  <path d="M3.5 8.5l3 3 6-7" stroke="var(--color-muted)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* The phone holds small text, so nothing here may transform it: a
            transform, even a resting one, makes the browser draw it as a scaled
            picture. It is laid out at one size and scaled with zoom, which re-lays
            the text out sharp: down on small screens, and back to true size on
            wide ones, where the page itself renders at 80%. */}
        <div data-intro className="flex justify-center max-lg:pt-6">
          <div className="relative aspect-[954/2005] w-[272px] max-sm:[zoom:0.8] lg:[zoom:1.25]">
            <TicketPhone twin={twin} />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[16.35%/7.8%] bg-[linear-gradient(115deg,transparent_35%,rgb(255_255_255/0.06)_48%,transparent_60%)]"
            />
          </div>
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

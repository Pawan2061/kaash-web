import { EmailForm } from "./email-form";

export function Waitlist() {
  return (
    <section id="waitlist" className="frame-cross relative overflow-hidden border-b border-line px-6 py-24 sm:px-14 sm:py-32">
      <div aria-hidden className="grid-lines pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.05),transparent)]"
      />
      <div className="relative mx-auto flex max-w-2xl flex-col items-center text-center" data-reveal>
        <p className="label inline-flex items-center gap-2 rounded-full border border-line-strong px-3 py-1.5">
          <span className="live-dot" aria-hidden /> Launching soon · on testnet today
        </p>
        <h2 className="display mt-7 text-[clamp(2.75rem,6.4vw,5.25rem)]">
          Be first on
          <br />
          the <span className="serif pr-2">app.</span>
        </h2>
        <p className="mt-6 max-w-md text-[15px] leading-relaxed text-muted">
          One email when Kaash launches on iPhone and Android. On testnet today.
        </p>
        <EmailForm id="waitlist-email" size="lg" className="mt-8 w-full max-w-md" cta="Notify me" hint="One email. Nothing else." />
      </div>
    </section>
  );
}

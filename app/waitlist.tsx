import { EmailForm } from "./email-form";
import { HeartbeatRule, container } from "./ui";

// The closing chapter: one statement, one field, on paper, signed off with the
// brand heartbeat drawn large in ink.
export function Waitlist() {
  return (
    <section id="waitlist" className="theme-paper relative overflow-hidden">
      <div className={`${container} flex flex-col items-center pb-10 pt-[clamp(6rem,13vw,11rem)] text-center`}>
        <p className="eyebrow flex items-center gap-2.5" data-reveal>
          <span className="live-dot" aria-hidden /> iPhone &amp; Android · launching soon
        </p>
        <h2 className="display-xl mt-8 max-w-4xl" data-split>
          Check the market. <em>Then trade it.</em>
        </h2>
        <p className="lede mt-7 max-w-[32rem]" data-reveal>
          Early access to the mobile app, the funding scanner and the venue aggregator. Kaash is on testnet today — no
          funds at risk.
        </p>
        <div className="mt-10 w-full max-w-[460px]" data-reveal>
          <EmailForm id="waitlist-email" cta="Notify me" hint="One email when Kaash ships on iPhone and Android." />
        </div>
      </div>

      <div className={`${container} pb-[clamp(3rem,6vw,5rem)] pt-6`}>
        <HeartbeatRule size="lg" />
      </div>
    </section>
  );
}

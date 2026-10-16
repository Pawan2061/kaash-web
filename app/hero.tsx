import Image from "next/image";
import checkScreen from "@/public/screens/check.png";
import marketScreen from "@/public/screens/market.png";
import { HeroHorizon } from "./hero-horizon";
import { PhoneNotice } from "./phone-notice";
import type { Price } from "./prices";
import { VENUES } from "./content";
import { LogoMark } from "./logo";
import { container } from "./ui";

// The hero, built around the app:
//   1. a two-tone statement, the store badges, and what makes it safe
//   2. a framed scene: the Kaash app front and centre, bleeding off the frame,
//      with the live BTC tape — a dithered landscape — running into it. When a
//      bad print tears through, the app raises a notification and "guarded"
//      flashes.
export function Hero({ prices }: { prices: Price[] }) {
  const btc = prices.find((p) => p.symbol === "BTC")?.price ?? 85_000;

  return (
    <section id="top" className="relative pb-16 pt-28 sm:pb-20 sm:pt-36">
      <div className={container}>
        {/* The sentence carries the product: the venues, then the app itself. */}
        <h1 data-intro className="display-lead">
          <span className="block">
            Every perp venue
            <VenueStack />
            <span className="sr-only">.</span>
          </span>
          <span className="block">
            One <span data-guard-word>guarded</span>{" "}
            <span aria-hidden className="hero-icon">
              <LogoMark size={64} className="size-full" />
            </span>{" "}
            app.
          </span>
        </h1>

        <div className="mt-10 grid items-end gap-10 lg:grid-cols-[1fr_auto]">
          <div data-intro style={{ "--d": 1 } as React.CSSProperties}>
            <p className="max-w-[30rem] text-[18px] leading-relaxed text-muted">
              Stock, gold and crypto perps across six venues, from your phone.{" "}
              <span className="text-fg">Every order is checked first, so one bad print can&apos;t liquidate you.</span>
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <StoreBadge store="App Store" />
              <StoreBadge store="Google Play" />
            </div>
          </div>

          <ul data-intro style={{ "--d": 2 } as React.CSSProperties} className="flex flex-col gap-2.5 text-[14px] text-muted lg:items-end lg:pb-2">
            {["Non-custodial", "Keys stay on your phone", "Can't withdraw your funds"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
                  <path d="M3.5 8.5l3 3 6-7" stroke="var(--color-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* the frame: the app, and the market running into it */}
        <div
          data-intro
          style={{ "--d": 3 } as React.CSSProperties}
          className="relative mt-12 h-[clamp(30rem,64vh,42rem)] overflow-hidden rounded-[28px] border border-line bg-[#060708] sm:mt-14"
        >
          <HeroHorizon price={btc} />

          <p className="absolute left-5 top-5 z-10 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] tabular-nums text-muted sm:left-7 sm:top-6">
            <span className="flex items-center gap-2 text-fg">
              <span className="live-dot" aria-hidden /> BTC-PERP
            </span>
            <span>
              Mark <span data-readout="mark" className="text-fg">—</span>
            </span>
            <span className="max-sm:hidden">
              Gap <span data-readout="gap" className="text-fg">—</span>
            </span>
            <span data-readout="guard" data-state="calm" className="readout-guard">
              Guard armed
            </span>
          </p>
          <p className="absolute right-5 top-5 z-10 font-mono text-[11px] text-muted2 max-sm:hidden sm:right-7 sm:top-6">
            Live price · simulated feed
          </p>

          {/* Kaash Check, behind */}
          <div className="absolute left-[calc(50%+6rem)] top-[22%] w-[250px] max-md:hidden">
            <Image
              src={checkScreen}
              alt="Kaash Check: an order ticket with a Clear to trade verdict and its three reasons"
              sizes="250px"
              loading="eager"
              className="w-full rounded-[16.35%/7.8%] opacity-90 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)]"
            />
          </div>

          {/* The app, front and centre. Centred with calc(), not a transform:
              the horizon measures layout offsets to aim its line at the phone. */}
          <div
            data-horizon-target
            className="absolute left-[calc(50%-min(145px,34vw))] top-[11%] w-[min(290px,68vw)] md:left-[calc(50%-11.5rem)]"
          >
            <Image
              src={marketScreen}
              alt="The Kaash app: a live Bitcoin price, a Healthy market check and the venues compared"
              preload
              sizes="(min-width: 768px) 290px, 68vw"
              className="w-full rounded-[16.35%/7.8%] shadow-[0_50px_100px_-30px_rgb(0_0_0/0.95),0_0_0_1px_rgb(255_255_255/0.07)]"
            />
            <PhoneNotice />
          </div>
        </div>
      </div>
    </section>
  );
}

// The six venues as an overlapping stack, set inline in the headline at the
// type's size. They pop in one by one, fan out on hover, and take their colour
// back on hover.
function VenueStack() {
  return (
    <span aria-hidden className="inline-venues">
      {VENUES.map((v, i) => (
        <span key={v.slug} style={{ "--i": i } as React.CSSProperties}>
          <span style={{ backgroundImage: `url(/logos/${v.slug}.svg)` }} />
        </span>
      ))}
    </span>
  );
}

function StoreBadge({ store }: { store: "App Store" | "Google Play" }) {
  return (
    <span className="flex h-14 items-center gap-3 rounded-2xl border border-line-strong bg-raised/40 px-5">
      {store === "App Store" ? (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden className="text-fg">
          <path d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.86-.76-1.47.02-2.83.86-3.59 2.17-1.53 2.66-.39 6.6 1.1 8.75.73 1.05 1.6 2.24 2.73 2.2 1.1-.05 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.83-1.22 1.17-2.4 1.19-2.46-.03-.01-2.28-.87-2.3-3.47ZM14.2 6.13c.6-.73 1-1.74.9-2.75-.86.04-1.91.58-2.53 1.3-.55.64-1.04 1.67-.91 2.66.96.07 1.94-.49 2.54-1.21Z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden>
          <path d="M4.3 2.6 13.6 12l-9.3 9.4a1.6 1.6 0 0 1-.6-1.3V3.9c0-.5.2-1 .6-1.3Z" fill="#7cb7ff" />
          <path d="m16.8 8.8-3.2 3.2-9.3-9.4c.4-.3 1-.3 1.5 0l11 6.2Z" fill="#c8f169" />
          <path d="m16.8 15.2-11 6.2c-.5.3-1.1.3-1.5 0l9.3-9.4 3.2 3.2Z" fill="#ff6b5b" />
          <path d="M20.2 13.1 16.8 15.2 13.6 12l3.2-3.2 3.4 2c.8.5.8 1.8 0 2.3Z" fill="#f5b84b" />
        </svg>
      )}
      <span className="leading-none">
        <span className="block text-[11px] uppercase tracking-[0.06em] text-muted2">Coming soon</span>
        <span className="mt-1 block text-[16px] font-medium tracking-tight text-fg">{store}</span>
      </span>
    </span>
  );
}

import Image from "next/image";
import checkScreen from "@/public/screens/check.png";
import { Animations } from "./animations";
import { Backdrop } from "./backdrop";
import { FAQ, HOLD_LABEL, ORDER_CHECKS, SITE, STATS, VENUES } from "./content";
import { Faq } from "./faq";
import { Features } from "./features";
import { Footer } from "./footer";
import { Hero } from "./hero";
import { Nav } from "./nav";
import { getPrices } from "./prices";
import { TwinBoard } from "./twin-board";
import { getTwinBoard, type TwinBoard as Board } from "./twins";
import { SectionHeader, VenueChip, sectionClass } from "./ui";
import { Waitlist } from "./waitlist";

// Structured data: who we are, the site, and the FAQ (eligible for rich results).
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE.url}/#org`,
      name: SITE.name,
      url: SITE.url,
      logo: `${SITE.url}/icon.svg`,
      description: SITE.description,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      description: SITE.description,
      publisher: { "@id": `${SITE.url}/#org` },
      inLanguage: "en",
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export default async function Home() {
  const [prices, board] = await Promise.all([getPrices(), getTwinBoard()]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-accent-ink"
      >
        Skip to content
      </a>
      <span className="scroll-progress" aria-hidden />
      <span className="grain" aria-hidden />
      <Backdrop />
      <Animations />
      <Nav prices={prices} />
      <div className="relative z-10 mx-auto max-w-[1100px] border-x border-line bg-bg">
        <main id="main">
          <Hero prices={prices} />
          <VenueBand />
          <Twins board={board} />
          <Features />
          <OrderPath />
          <VenueMatrix />
          <Waitlist />
          <section id="faq" className={`${sectionClass} grid gap-12 lg:grid-cols-[1fr_1.4fr]`}>
            <div>
              <p className="label flex items-baseline gap-3" data-reveal>
                <span className="tabular-nums text-muted2">05</span>
                FAQ
              </p>
              <h2 className="h-section mt-6" data-split>
                Questions, <span className="marker">answered.</span>
              </h2>
            </div>
            <Faq items={FAQ} />
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}

function VenueBand() {
  return (
    <div className="flex flex-col gap-5 border-b border-line px-6 py-8 sm:px-14 lg:flex-row lg:items-center lg:gap-10">
      <p className="shrink-0 text-[13px] leading-relaxed text-muted lg:w-64">
        Four venues. One app. Market data and orders on each.
      </p>
      <ul className="grid flex-1 grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4">
        {VENUES.map((v) => (
          <li key={v.id} className="flex items-center gap-3">
            <VenueChip mono={v.mono} />
            <span className="text-[15px] font-medium tracking-tight text-fg/90">{v.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Twins({ board }: { board: Board }) {
  return (
    <section id="twins" className={sectionClass}>
      <SectionHeader
        index="01"
        label="Live twins"
        title={
          <>
            One asset. Two venues. <span className="marker">Two funding rates.</span>
          </>
        }
        lede="These are the rates right now on Hyperliquid and Pacifica, read from mainnet. Kaash shows the same view for every twin across all four venues, with the 7-day and 30-day averages and the hours it takes for the gap to pay back the fees."
      />
      <div className="mt-16">
        <TwinBoard board={board} />
      </div>
      <div className="mt-6 grid gap-x-10 gap-y-3 md:grid-cols-[1.4fr_1fr]" data-reveal>
        <p className="text-[15px] leading-relaxed text-fg/90">
          Pick a twin, press one button, and Kaash opens both legs.
        </p>
        <p className="text-[13px] leading-relaxed text-muted2">
          A rate can change sign next hour, so Kaash shows the averages beside it.
        </p>
      </div>
    </section>
  );
}

function OrderPath() {
  return (
    <section id="order-path" className={sectionClass}>
      <SectionHeader
        index="03"
        label="The order path"
        title={
          <>
            Your phone signs. The server checks. <span className="marker">The venue fills.</span>
          </>
        }
        lede="Kaash servers never hold a private key and never sign. Each order is signed on your phone, checked, then forwarded."
      />

      <div className="mt-16 grid gap-5 md:grid-cols-[1.25fr_1fr]">
        <div className="ring-hairline flex flex-col rounded-3xl bg-panel p-7 sm:p-8" data-reveal>
          <p className="label">Checked on every order</p>
          <ul className="mt-5 grid flex-1 auto-rows-fr">
            {ORDER_CHECKS.map((check) => (
              <li key={check} className="flex items-center gap-4 border-t border-line py-4 text-[15px] leading-snug">
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden className="shrink-0">
                  <path d="M3.5 8.5l3 3 6-7" stroke="var(--color-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {check}
              </li>
            ))}
          </ul>
        </div>

        <div
          data-spotlight
          data-reveal
          className="spotlight ring-hairline group relative h-[34rem] overflow-hidden rounded-3xl bg-panel md:h-auto"
        >
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(60%_70%_at_50%_100%,rgb(255_255_255/0.05),transparent_70%)]"
          />
          <div data-parallax="-6" className="relative z-10 pt-10">
            <Image
              src={checkScreen}
              alt="Kaash order ticket: a $150 long on Hyperliquid with average price, worst price and the fee line Fees incl. Kaash 0.05%"
              sizes="(min-width: 768px) 300px, 76vw"
              className="mx-auto w-[min(300px,76%)] rounded-[16.35%/7.8%] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9)] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-2"
            />
          </div>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 overflow-hidden rounded-3xl border border-line md:grid-cols-4" data-reveal>
        {STATS.map((s, i) => (
          <div
            key={s.label}
            className={`flex flex-col gap-2 p-7 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "max-md:border-t max-md:border-line" : ""} ${i === 2 ? "md:border-l md:border-line" : ""}`}
          >
            <dt className="order-2 text-[13px] leading-snug text-muted">{s.label}</dt>
            <dd className="order-1 text-5xl font-medium tabular-nums tracking-tight">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function VenueMatrix() {
  const cell = "px-5 py-2 max-md:flex max-md:items-baseline max-md:justify-between max-md:gap-6 md:whitespace-nowrap md:px-5 md:py-5";
  const mobileLabel = "text-[13px] text-muted2 md:hidden";
  return (
    <section id="venues" className={sectionClass}>
      <SectionHeader
        index="04"
        label="Venues"
        title={
          <>
            Four venues. <span className="marker">Data and orders on each.</span>
          </>
        }
        lede="Hyperliquid, Pacifica, Phoenix and GMTrade. The same asset, priced and charged four different ways."
      />
      <div className="ring-hairline mt-16 overflow-hidden rounded-3xl bg-panel" data-reveal>
        <table className="w-full border-collapse text-left text-[15px] max-md:block">
          <thead className="max-md:sr-only">
            <tr className="border-b border-line text-[13px] text-muted">
              {["Venue", "Wallet", "Hold cost"].map((h) => (
                <th key={h} scope="col" className="px-5 py-3.5 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="max-md:block">
            {VENUES.map((v) => (
              <tr key={v.id} className="border-b border-line last:border-b-0 max-md:block max-md:py-3">
                <th scope="row" className="px-5 py-2 font-medium max-md:block md:py-5">
                  <span className="flex items-center gap-3">
                    <VenueChip mono={v.mono} />
                    {v.name}
                  </span>
                </th>
                <td className={cell}>
                  <span className={mobileLabel}>Wallet</span>
                  <span className="text-muted">{v.wallet}</span>
                </td>
                <td className={cell}>
                  <span className={mobileLabel}>Hold cost</span>
                  <span className="text-muted">{HOLD_LABEL[v.hold]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

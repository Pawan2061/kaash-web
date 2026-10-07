import { Animations } from "./animations";
import { Backdrop } from "./backdrop";
import { FAQ, HOLD_LABEL, PRICING_LABEL, SITE, VENUES } from "./content";
import { Faq } from "./faq";
import { Features } from "./features";
import { Footer } from "./footer";
import { Hero } from "./hero";
import { Nav } from "./nav";
import { OrderSteps } from "./order-steps";
import { getPrices } from "./prices";
import { TwinBoard } from "./twin-board";
import { getTwinBoard, type TwinBoard as Board } from "./twins";
import { SectionHeader, VenueLogo, sectionClass } from "./ui";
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
          <Hero twin={board.state === "live" ? board.rows[0] : undefined} />
          <VenueBand />
          <Twins board={board} />
          <Features />
          <OrderPath />
          <Waitlist />
          <section id="faq" className={`${sectionClass} grid gap-12 lg:grid-cols-[1fr_1.4fr]`}>
            <div>
              <p className="label flex items-baseline gap-3" data-reveal>
                <span className="tabular-nums text-muted2">04</span>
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

// The four venues and how each one differs: wallet, pricing, hold cost.
function VenueBand() {
  return (
    <div
      id="venues"
      className="flex flex-col gap-6 border-b border-line px-6 py-8 sm:px-14 lg:flex-row lg:items-start lg:gap-10"
    >
      <p className="shrink-0 text-[13px] leading-relaxed text-muted lg:w-64">
        Four venues today, more on the way. Market data and orders on each.
      </p>
      <ul className="grid flex-1 grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4">
        {VENUES.map((v) => (
          <li key={v.id}>
            <span className="flex items-center gap-3">
              <VenueLogo id={v.id} />
              <span className="text-[15px] font-medium tracking-tight text-fg/90">{v.name}</span>
            </span>
            <ul className="mt-3 space-y-1 text-[12px] leading-snug text-muted2">
              <li>{v.wallet}</li>
              <li>{PRICING_LABEL[v.pricing]}</li>
              <li>{HOLD_LABEL[v.hold]}</li>
            </ul>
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
            Long where it&apos;s cheap. <span className="marker">Short where it&apos;s dear.</span>
          </>
        }
        lede="When the same asset trades on two venues, each one charges its own rate to hold it. These are the rates right now on Hyperliquid and Pacifica, read from mainnet. Kaash shows this for every twin, with the 7-day and 30-day averages and the hours it takes for the gap to pay back the fees."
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

      <OrderSteps />
    </section>
  );
}

import Image from "next/image";
import checkScreen from "@/public/screens/check.png";
import marketScreen from "@/public/screens/market.png";
import { Aggregator } from "./aggregator";
import { Animations } from "./animations";
import { Comparison } from "./comparison";
import { FAQ, SITE, VENUES } from "./content";
import { Faq } from "./faq";
import { Features } from "./features";
import { Footer } from "./footer";
import { CheckPlayground } from "./check-playground";
import { Hero } from "./hero";
import { Nav } from "./nav";
import { getPrices } from "./prices";
import { Chapter, ChapterHeader, container } from "./ui";
import { Waitlist } from "./waitlist";
import { Wick } from "./wick";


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
  const prices = await getPrices();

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
      <Animations />
      <Nav />
      <main id="main">
        <Hero prices={prices} />
        <VenueBand />
        <CheckPlayground prices={prices} />
        <Wick />
        <Features />
        <Comparison />
        <Aggregator prices={prices} />
        <Showcase marketCount={prices.length} />
        <Chapter id="faq" innerClassName="grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <ChapterHeader
            index="07"
            label="FAQ"
            align="start"
            title={
              <>
                Questions, <em>answered.</em>
              </>
            }
            lede="Custody, yield, markets and risk — the four things people ask before they trust a trading app."
          />
          <Faq items={FAQ} />
        </Chapter>
        <Waitlist />
      </main>
      <Footer />
    </>
  );
}

// The venues Kaash connects, as a quiet band under the hero: greyscale marks
// that take their colour back on hover.
function VenueBand() {
  return (
    <div className={`${container} pb-20 sm:pb-24`}>
      <p className="text-center text-[13px] text-muted2">One app across every major perp venue</p>
      <ul className="mt-8 grid grid-cols-3 gap-y-7 sm:grid-cols-6">
        {VENUES.map((v) => (
          <li key={v.slug} className="logo-mono-host group flex items-center justify-center gap-2.5">
            <span
              aria-hidden
              className="logo-mono size-5 shrink-0 bg-contain bg-center bg-no-repeat"
              style={{ backgroundImage: `url(/logos/${v.slug}.svg)` }}
            />
            <span className="text-[15px] font-medium tracking-tight text-muted transition-colors duration-300 group-hover:text-fg">
              {v.name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Showcase({ marketCount }: { marketCount: number }) {
  const cards = [
    {
      label: "Kaash for mobile",
      title: "Every venue, one price you can trust.",
      body: "Live prices across venues, with the healthiest book recommended and stale quotes greyed out.",
      image: marketScreen,
      alt: "Kaash market screen showing a live Bitcoin price, chart and venue list",
    },
    {
      label: "Kaash Check",
      title: "A verdict before every order.",
      body: "Clear to trade, or not, with the three reasons why. Fill size, price impact and oracle checked in one look.",
      image: checkScreen,
      alt: "Kaash order ticket showing a Clear to trade verdict with three reasons",
    },
  ];
  const stats = [
    { value: VENUES.length, label: "perp venues compared" },
    { value: marketCount, label: "live stock, gold & crypto markets" },
    { value: 1, label: "tap to close both legs of a hedge" },
    { value: 0, label: "withdrawal rights on your trading key", static: true },
  ];

  return (
    <Chapter id="app">
      <ChapterHeader
        index="06"
        label="The app"
        title={
          <>
            A phone to trade from. <em>Calm until it matters.</em>
          </>
        }
        lede="Quiet by default, loud only when something is wrong. Two screens do most of the work."
      />

      <div className="mt-16 grid gap-4 md:mt-20 md:grid-cols-2">
        {cards.map((card) => (
          <article
            key={card.label}
            data-reveal
            className="ring-hairline group relative flex h-[36rem] flex-col overflow-hidden rounded-[28px] bg-panel sm:h-[40rem]"
          >
            <div className="relative z-10 p-8 sm:p-10">
              <p className="eyebrow">{card.label}</p>
              <h3 className="display-md mt-5 max-w-sm">{card.title}</h3>
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-muted">{card.body}</p>
            </div>
            <Image
              src={card.image}
              alt={card.alt}
              sizes="(min-width: 768px) 320px, 80vw"
              className="relative z-10 mx-auto mt-auto w-[min(300px,78%)] translate-y-10 rounded-t-[16.35%_7.8%] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9)] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-y-6"
            />
          </article>
        ))}
      </div>

      <dl className="mt-4 grid grid-cols-2 overflow-hidden rounded-[28px] border border-line md:grid-cols-4" data-reveal>
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`flex flex-col gap-3 p-7 sm:p-8 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "max-md:border-t max-md:border-line" : ""} ${i === 2 ? "md:border-l md:border-line" : ""}`}
          >
            <dt className="order-2 text-[13px] leading-snug text-muted">{s.label}</dt>
            <dd className="order-1 font-serif text-6xl leading-none tracking-tight tabular-nums">
              <span data-count={s.static ? undefined : s.value}>{s.value}</span>
            </dd>
          </div>
        ))}
      </dl>
    </Chapter>
  );
}

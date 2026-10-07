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
import { Backdrop } from "./backdrop";
import { CheckPlayground } from "./check-playground";
import { Hero } from "./hero";
import { Nav } from "./nav";
import { getPrices } from "./prices";
import { SectionHeader, sectionClass } from "./ui";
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
      <span className="scroll-progress" aria-hidden />
      <span className="grain" aria-hidden />
      <Backdrop />
      <Animations />
      <Nav prices={prices} />
      <div className="relative z-10 mx-auto max-w-[1220px] border-x border-line bg-bg">
        <main id="main">
          <Hero prices={prices} />
          <VenueMarquee />
          <CheckPlayground prices={prices} />
          <Wick />
          <Features />
          <Comparison />
          <Aggregator prices={prices} />
          <Showcase marketCount={prices.length} />
          <Waitlist />
          <section id="faq" className={`${sectionClass} grid gap-12 lg:grid-cols-[1fr_1.4fr]`}>
            <div>
              <p className="label flex items-baseline gap-3" data-reveal>
                <span className="tabular-nums text-muted2">08</span>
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

// Kimia-style ecosystem band: every venue's logo, in colour, on a slow loop that
// eases to a stop while hovered.
function VenueMarquee() {
  const row = (hidden: boolean) =>
    VENUES.map((v) => (
      <li key={v.slug} aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-3 pr-16">
        <span
          aria-hidden
          className="grid size-9 place-items-center rounded-full border border-white/10 bg-[#0d0f12]"
          style={{ boxShadow: `0 0 24px -6px ${v.accent}` }}
        >
          <span
            className="size-5 bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage: `url(/logos/${v.slug}.svg)` }}
          />
        </span>
        <span className="text-lg font-medium tracking-tight text-fg/80">{v.name}</span>
      </li>
    ));
  return (
    <div className="flex flex-col gap-5 border-b border-line py-8 lg:flex-row lg:items-center">
      <p className="shrink-0 px-6 text-[13px] text-muted sm:px-14 lg:w-72 lg:pr-0">
        One app across every
        <br className="max-lg:hidden" /> major perp venue
      </p>
      <div className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <ul data-marquee="34" data-marquee-hover className="flex w-max items-center">
          {row(false)}
          {row(true)}
        </ul>
      </div>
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
    <section id="app" className={sectionClass}>
      <SectionHeader
        index="07"
        label="The app"
        title={
          <>
            A phone to trade from. <span className="marker">A verdict before every order.</span>
          </>
        }
      />

      <div className="mt-16 grid gap-5 md:grid-cols-2">
        {cards.map((card, i) => (
          <article
            key={card.label}
            data-spotlight
            data-reveal
            className="spotlight ring-hairline group relative h-[38rem] overflow-hidden rounded-3xl bg-panel"
          >
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(60%_70%_at_50%_100%,rgb(255_255_255/0.05),transparent_70%)]"
            />
            <div className="relative z-10 p-8">
              <p className="label">{card.label}</p>
              <h3 className="mt-4 max-w-xs text-2xl font-medium leading-tight tracking-tight">{card.title}</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">{card.body}</p>
            </div>
            <div data-parallax={i ? "-10" : "-6"} className="relative z-10">
              <Image
                src={card.image}
                alt={card.alt}
                sizes="(min-width: 768px) 320px, 80vw"
                className="mx-auto mt-2 w-[min(320px,80%)] rounded-[16.35%/7.8%] shadow-[0_30px_80px_-20px_rgb(0_0_0/0.9)] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-2"
              />
            </div>
          </article>
        ))}
      </div>

      <dl className="mt-5 grid grid-cols-2 overflow-hidden rounded-3xl border border-line md:grid-cols-4" data-reveal>
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`flex flex-col gap-2 p-7 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "max-md:border-t max-md:border-line" : ""} ${i === 2 ? "md:border-l md:border-line" : ""}`}
          >
            <dt className="order-2 text-[13px] leading-snug text-muted">{s.label}</dt>
            <dd className="order-1 text-5xl font-medium tabular-nums tracking-tight">
              <span data-count={s.static ? undefined : s.value}>{s.value}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

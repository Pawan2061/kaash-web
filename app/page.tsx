import Image from "next/image";
import checkScreen from "@/public/screens/check.png";
import marketScreen from "@/public/screens/market.png";
import { Animations } from "./animations";
import {
  ARTICLES,
  BUILT_ON,
  FAQ,
  FEATURES,
  FOOTER_COLUMNS,
  MOCK_CONTENT,
  NAV_LINKS,
  TWEETS,
  WAITLIST_URL,
  type Tweet,
} from "./content";
import { Faq } from "./faq";
import { getPrices, type Price } from "./prices";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const pct = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 2, signDisplay: "always" });

const h2 = "text-[clamp(2rem,4.6vw,3.5rem)] font-light leading-[1.1] tracking-tight";
const section = "border-b border-line px-6 py-20 sm:px-14 sm:py-28";

export default async function Home() {
  const prices = await getPrices();

  return (
    <div className="mx-auto max-w-[1220px] border-x border-line">
      <Animations />
      <Nav />
      <main>
        <Hero prices={prices} />
        <Features />
        <Showcase />
        <Spotlight />
        <Articles />
        <section id="faq" className={`${section} grid gap-12 lg:grid-cols-[1fr_1.4fr]`}>
          <h2 className={h2} data-reveal>
            Got questions?
            <br />
            Find answers.
          </h2>
          <Faq items={FAQ} />
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Wordmark() {
  return (
    <a href="#" aria-label="Kaash home" className="text-2xl font-medium tracking-tight">
      Kaash
    </a>
  );
}

function WaitlistButton({ children }: { children: React.ReactNode }) {
  return (
    <a
      href={WAITLIST_URL}
      className="inline-flex items-center gap-2 rounded-full border border-line bg-white/5 px-5 py-2.5 text-sm transition-colors hover:bg-white/10"
    >
      {children}
      <span aria-hidden>↗</span>
    </a>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/80 backdrop-blur-md">
      <nav className="flex items-center justify-between px-6 py-5">
        <Wordmark />
        <div className="flex items-center gap-8">
          <ul className="hidden items-center gap-8 text-sm text-muted sm:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="transition-colors hover:text-fg">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <WaitlistButton>Get early access</WaitlistButton>
        </div>
      </nav>
    </header>
  );
}

function Ticker({ prices }: { prices: Price[] }) {
  const items = (hidden: boolean) =>
    prices.map((p) => (
      <li key={p.symbol} aria-hidden={hidden || undefined} className="flex shrink-0 gap-3 pr-12">
        <span className="text-fg">{p.symbol}</span>
        <span>{usd.format(p.price)}</span>
        <span className={p.change < 0 ? "text-down" : "text-up"}>{pct.format(p.change)}</span>
      </li>
    ));
  return (
    <div className="overflow-hidden py-2.5 font-mono text-[11px] tracking-wider text-muted">
      <ul data-marquee="40" className="flex w-max">
        {items(false)}
        {items(true)}
      </ul>
    </div>
  );
}

// Chart geometry, in a 1200 x 420 box. The mark wicks down at WICK; the oracle does not.
const WICK = 70;
const CHART = Array.from({ length: 100 }, (_, i) => {
  const oracle = 215 - i * 0.55 + 14 * Math.sin(i * 0.31) + 8 * Math.sin(i * 0.83 + 1.3);
  const mark = oracle + 4 * Math.sin(i * 2.1) + (i === WICK ? 170 : i === WICK + 1 ? 55 : 0);
  return { x: i * 12, oracle, mark };
});
const path = (key: "oracle" | "mark", from = 0, to = CHART.length) =>
  CHART.slice(from, to)
    .map((p, i) => `${i ? "L" : "M"}${p.x} ${p[key].toFixed(1)}`)
    .join(" ");
const LAST = CHART[CHART.length - 1];
const SQUARES = [
  [2, 3], [6, 8], [8, 10], [3, 14], [12, 17], [36, 5], [44, 9], [41, 14], [45, 17], [47, 3],
];

function Hero({ prices }: { prices: Price[] }) {
  return (
    <section className="border-b border-line">
      <Ticker prices={prices} />
      <div
        role="img"
        aria-label="A price chart where the mark price wicks sharply down while the oracle price stays level"
        className="hero-grid relative aspect-[1200/420] min-h-64 w-full overflow-hidden"
      >
        {SQUARES.map(([col, row]) => (
          <span
            key={`${col}-${row}`}
            data-hero-square
            className="absolute size-6 bg-[#26252d]/80"
            style={{ left: col * 24, top: row * 24 }}
          />
        ))}
        <svg viewBox="0 0 1200 420" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <defs>
            <clipPath id="hero-clip">
              <rect data-hero-clip width="1200" height="420" />
            </clipPath>
            <linearGradient id="hero-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2a2f8f" stopOpacity="0.35" />
              <stop offset="1" stopColor="#2a2f8f" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g clipPath="url(#hero-clip)" fill="none" vectorEffect="non-scaling-stroke">
            <path d={`${path("mark")} L${LAST.x} 420 L0 420 Z`} fill="url(#hero-fill)" />
            <path
              d={path("oracle")}
              stroke="#2a2f8f"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              vectorEffect="non-scaling-stroke"
            />
            <path d={path("mark")} stroke="#2a2f8f" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            <path
              d={path("mark", WICK - 1, WICK + 3)}
              stroke="#e0452f"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        </svg>

        <p
          data-hero-check
          className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-bg/90 px-4 py-2 font-mono text-[10px] tracking-wider text-fg sm:left-8 sm:top-8 sm:text-xs"
        >
          <span className="size-2 rounded-full bg-down" />
          KAASH CHECK · MARK AND ORACLE DISAGREE
        </p>
        <p
          data-hero-wick
          className="absolute -translate-x-1/2 rounded bg-bg/90 px-3 py-1.5 font-mono text-[10px] tracking-wider text-fg sm:text-xs"
          style={{ left: `${(CHART[WICK].x / 1200) * 100}%`, top: `${(CHART[WICK].mark / 420) * 100 + 3}%` }}
        >
          ONE BAD PRINT
        </p>
        <span
          className="absolute size-3 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${(LAST.x / 1200) * 100}%`, top: `${(LAST.mark / 420) * 100}%` }}
        >
          <span data-hero-pulse className="absolute inset-0 rounded-full bg-[#2a2f8f] opacity-0" />
          <span data-hero-dot className="absolute inset-0 rounded-full bg-[#2a2f8f]" />
        </span>
      </div>
      <Ticker prices={prices} />

      <div className="grid items-center gap-10 border-t border-line px-6 py-10 sm:px-16 lg:grid-cols-2">
        <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-light leading-[1.1] tracking-tight">
          Trade perps.
          <br />
          Earn the funding.
          <br />
          Stay guarded.
        </h1>
        <div className="min-w-0">
          <p className="text-sm text-muted">Built on</p>
          <div className="mt-5 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
            <ul data-marquee="22" className="flex w-max text-2xl font-medium tracking-tight text-fg/80">
              {[...BUILT_ON, ...BUILT_ON].map((name, i) => (
                <li key={i} aria-hidden={i >= BUILT_ON.length || undefined} className="shrink-0 pr-14">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section id="product" className={section}>
      <p className="label" data-reveal>
        The product
      </p>
      <h2 className={`${h2} mt-6 max-w-3xl`} data-reveal>
        A perps app that checks the market before you trade it.
      </h2>
      <div className="mt-14 grid overflow-hidden rounded-lg border border-line bg-panel md:grid-cols-3 md:divide-x md:divide-line max-md:divide-y max-md:divide-line">
        {FEATURES.map((f) => (
          <article key={f.id} id={f.id} className="flex min-h-72 flex-col justify-between gap-12 p-8" data-reveal>
            <h3 className="text-2xl font-light leading-tight sm:text-[1.75rem]">{f.title}</h3>
            <div>
              <p className="label">{f.label}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{f.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Showcase() {
  const cards = [
    { title: "Kaash for mobile", image: marketScreen, alt: "Kaash market screen showing a live Bitcoin price, chart and venue list" },
    { title: "Kaash Check", image: checkScreen, alt: "Kaash order ticket showing a Clear to trade verdict with three reasons" },
  ];
  return (
    <section id="app" className={section}>
      <h2 className={`${h2} max-w-4xl`} data-reveal>
        One app, every check.{" "}
        <span className="text-muted">A phone to trade from. A verdict before every order.</span>
      </h2>
      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {cards.map((card) => (
          <article
            key={card.title}
            className="h-[30rem] overflow-hidden rounded-lg border border-line bg-panel"
            data-reveal
          >
            <h3 className="p-6 text-lg">{card.title}</h3>
            <Image
              src={card.image}
              alt={card.alt}
              sizes="300px"
              className="mx-auto mt-4 w-[300px] rounded-[16.35%/7.8%]"
            />
          </article>
        ))}
      </div>
    </section>
  );
}

function SampleTag() {
  return MOCK_CONTENT ? (
    <span className="label ml-3 rounded-full border border-line px-2 py-0.5 align-middle">Sample</span>
  ) : null;
}

function TweetCard({ tweet }: { tweet: Tweet }) {
  return (
    <figure className="mb-4 break-inside-avoid rounded-lg border border-line bg-panel p-5" data-reveal>
      <figcaption className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-9 place-items-center rounded-full bg-white/10 text-sm font-medium"
        >
          {tweet.name[0]}
        </span>
        <span className="flex-1 leading-tight">
          <span className="block text-sm">{tweet.name}</span>
          <span className="label block normal-case tracking-normal">{tweet.handle}</span>
        </span>
        <span aria-hidden className="text-muted">
          𝕏
        </span>
      </figcaption>
      <blockquote className="mt-4 text-sm leading-relaxed text-fg/90">{tweet.text}</blockquote>
    </figure>
  );
}

function Spotlight() {
  return (
    <section className={section}>
      <p className="label" data-reveal>
        Spotlight
        <SampleTag />
      </p>
      <h2 className={`${h2} mt-6`} data-reveal>
        What people said.
      </h2>
      <div className="mt-14 columns-1 gap-4 md:columns-2 lg:columns-3">
        {TWEETS.map((tweet) => (
          <TweetCard key={tweet.handle} tweet={tweet} />
        ))}
      </div>
    </section>
  );
}

function Articles() {
  return (
    <section className={section}>
      <h2 className={h2} data-reveal>
        Articles
        <SampleTag />
      </h2>
      <div className="mt-14 grid gap-12 md:grid-cols-2">
        {ARTICLES.map((article) => (
          <article key={article.title} className="flex flex-col items-start" data-reveal>
            <h3 className="text-2xl font-light leading-tight sm:text-[1.75rem]">{article.title}</h3>
            <p className="label mt-4">By: Kaash</p>
            <p className="mt-4 text-sm leading-relaxed text-muted">{article.body}</p>
            <a href={article.href} className="label mt-8 text-fg transition-colors hover:text-white">
              Read more
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="grid lg:grid-cols-[1.5fr_1fr]">
      <div className="px-6 py-14 sm:px-14">
        <Wordmark />
        <p className="mt-6 text-3xl font-light leading-tight tracking-tight sm:text-4xl">
          Check the market.
          <br />
          Then trade it.
        </p>
        <div className="mt-12 flex gap-16">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="label">{column.title}</p>
              <ul className="mt-4 space-y-3 text-sm text-muted">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="transition-colors hover:text-fg">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div id="waitlist" className="border-line px-6 py-14 max-lg:border-t sm:px-14 lg:border-l">
        <p className="label">Waitlist</p>
        <p className="mt-6 text-3xl font-light leading-tight tracking-tight">
          Be first to
          <br />
          trade guarded.
        </p>
        <p className="mb-8 mt-4 max-w-xs text-sm leading-relaxed text-muted">
          Early access to the mobile app, the funding scanner and product updates.
        </p>
        <WaitlistButton>Join the waitlist</WaitlistButton>
      </div>
    </footer>
  );
}

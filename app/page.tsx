import Image from "next/image";
import checkScreen from "@/public/screens/check.png";
import marketScreen from "@/public/screens/market.png";
import { Aggregator } from "./aggregator";
import { Animations } from "./animations";
import { Backdrop } from "./backdrop";
import { Comparison } from "./comparison";
import { BUILT_ON, FAQ, NAV_LINKS, WAITLIST_URL } from "./content";
import { Faq } from "./faq";
import { Features } from "./features";
import { Footer } from "./footer";
import { HeroChart } from "./hero-chart";
import { Logo } from "./logo";
import { getPrices, type Price } from "./prices";
import { Waitlist } from "./waitlist";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const pct = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 2, signDisplay: "always" });

const h2 = "text-[clamp(2rem,4.6vw,3.5rem)] font-light leading-[1.1] tracking-tight";
const section = "border-b border-line px-6 py-20 sm:px-14 sm:py-28";

export default async function Home() {
  const prices = await getPrices();

  return (
    <>
      <span className="scroll-progress" aria-hidden />
      <Backdrop />
      <div className="relative z-10 mx-auto max-w-[1220px] border-x border-line bg-bg">
        <Animations />
        <Nav />
        <main>
          <Hero prices={prices} />
          <Features />
          <Comparison />
          <Aggregator prices={prices} />
          <Showcase />
          <Waitlist />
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
    </>
  );
}

function WaitlistButton({ children }: { children: React.ReactNode }) {
  return (
    <a
      href={WAITLIST_URL}
      className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-[#0a0b0d] transition-colors hover:bg-[#d7f588]"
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
        <a href="#" aria-label="Kaash home">
          <Logo height={18} textClass="text-xl" />
        </a>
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

function Hero({ prices }: { prices: Price[] }) {
  return (
    <section className="border-b border-line">
      <Ticker prices={prices} />
      <HeroChart />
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
            className="h-[30rem] overflow-hidden rounded-lg border border-line bg-panel transition-colors hover:border-white/20"
            data-reveal
          >
            <h3 className="p-6 text-lg">{card.title}</h3>
            <div data-parallax="-8">
              <Image
                src={card.image}
                alt={card.alt}
                sizes="300px"
                className="mx-auto mt-4 w-[300px] rounded-[16.35%/7.8%]"
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

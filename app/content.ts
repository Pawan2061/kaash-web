// All copy and mock data for the landing page lives here.

// Site-wide SEO. `url` is the canonical origin used for OG images, the sitemap and
// canonical links. Set NEXT_PUBLIC_SITE_URL in the deploy env to the real domain.
export const SITE = {
  name: "Kaash",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.kaash.live",
  title: "Kaash — Trade perps. Earn the funding. Stay guarded.",
  shortTitle: "Kaash",
  tagline: "Trade perps. Earn the funding. Stay guarded.",
  description:
    "Kaash is a non-custodial mobile app for stock, gold and crypto perps. It checks mark, oracle and book before every order, scans funding across venues, and never holds your keys.",
  keywords: [
    "perps",
    "perpetual futures",
    "funding rate",
    "funding arbitrage",
    "delta neutral",
    "Hyperliquid",
    "stock perps",
    "gold perps",
    "crypto trading app",
    "non-custodial",
    "perp aggregator",
  ],
};

// The one inbox for legal, privacy and support requests.
export const CONTACT_EMAIL = "kaash2377@gmail.com";

// Shown at the top of /terms and /privacy. Change it with any change to either page.
export const LEGAL_UPDATED = "25 November 2026";

// ponytail: placeholder, points at the footer panel. Swap for the hosted form URL (Tally, Google Forms).
export const WAITLIST_URL = "#waitlist";

// Shows a "Sample" tag on the tweet wall and articles. Set to false once the real posts are in.
export const MOCK_CONTENT = true;

export const NAV_LINKS = [
  { label: "Product", href: "#product" },
  { label: "Venues", href: "#venues" },
  { label: "FAQ", href: "#faq" },
];

export const BUILT_ON = ["Hyperliquid", "Pacifica", "Phoenix", "Privy"];

// Perps venues shown in the aggregator. `slug` maps to a real brand logo in
// /public/logos (sourced from the web3icons set); `accent` is the brand hue used
// for its connection lines, kept clear of the up/down funding colours.
export type Venue = { name: string; slug: string; accent: string };
export const VENUES: Venue[] = [
  { name: "Hyperliquid", slug: "hyperliquid", accent: "#50d2c1" },
  { name: "dYdX", slug: "dydx", accent: "#c3c3cf" },
  { name: "GMX", slug: "gmx", accent: "#3b9df8" },
  { name: "Jupiter", slug: "jupiter", accent: "#22ccb8" },
  { name: "Aevo", slug: "aevo", accent: "#6d4bff" },
  { name: "Paradex", slug: "paradex", accent: "#cc38ff" },
];

export const FEATURES = [
  {
    id: "guard",
    label: "Guard",
    title: "Know before the wick.",
    body: "Kaash checks mark, oracle and book before you trade, and warns you before one bad print liquidates you.",
  },
  {
    id: "funding",
    label: "Funding",
    title: "Get paid to hold.",
    body: "Scan funding across markets and venues, then open a delta-neutral position to collect it. Range and negative hours shown, not just the headline rate.",
  },
  {
    id: "venues",
    label: "Venues",
    title: "Two venues, one position.",
    body: "Kaash watches both legs of a hedge as one position. If one leg fails, you close the other with one tap.",
  },
  {
    id: "custody",
    label: "Custody",
    title: "Your keys never leave.",
    body: "The trading key is created on your phone. It can place and cancel orders, but it cannot withdraw. Revoke it any time.",
  },
  {
    id: "receipt",
    label: "Receipt",
    title: "What it actually cost.",
    body: "Every fill comes with a receipt: what you asked for, what you got, and the fees and slippage in between.",
  },
];

export type Tweet = { name: string; handle: string; text: string };

// Mock posts from invented accounts. Replace with real post data.
export const TWEETS: Tweet[] = [
  {
    name: "Sample Trader",
    handle: "@trader_one",
    text: "Got the alert on my phone before the wick hit. Reduced in one tap. This is what a perps app should do.",
  },
  {
    name: "Placeholder Desk",
    handle: "@desk_two",
    text: "Finally an app that tells me the funding range and how many hours it went negative, instead of a single APR that is gone by the time I open the position.",
  },
  {
    name: "Example Anon",
    handle: "@anon_three",
    text: "Clear to trade. Three reasons. Done.",
  },
  {
    name: "Sample Hedger",
    handle: "@hedger_four",
    text: "Long the stock perp on one venue, short on another. Kaash shows it as one position and watches both legs. I used to run a bot for this.",
  },
  {
    name: "Placeholder Labs",
    handle: "@labs_five",
    text: "Stock and gold perps trade all weekend. Nobody told you how far the mark had drifted from Friday's close until now.",
  },
  {
    name: "Example Trader",
    handle: "@trader_six",
    text: "The receipt shows what I asked for, what I got and what it cost. No rounding in the app's favour.",
  },
  {
    name: "Sample Builder",
    handle: "@builder_seven",
    text: "Trading key lives on the phone and cannot withdraw. That is the right custody model for a mobile perps app.",
  },
  {
    name: "Placeholder Fund",
    handle: "@fund_eight",
    text: "Grey price means don't trust it yet. Small detail, saves real money.",
  },
  {
    name: "Example Carry",
    handle: "@carry_nine",
    text: "Collected funding on gold for two weeks, delta-neutral, from my phone. The scanner filtered out the thin markets that looked great on paper.",
  },
  {
    name: "Sample Anon",
    handle: "@anon_ten",
    text: "Calm app. Loud only when something is wrong.",
  },
];

export const ARTICLES = [
  {
    title: "One bad print, 960 liquidations.",
    body: "A single print on a stock perp wiped out $57.4M of positions. We walk through what the mark, the oracle and the book each said at the time, and what a trader could have seen first.",
    href: "#",
  },
  {
    title: "Funding is not free money.",
    body: "Twenty-one days of hourly funding data: where the baseline rate ends and real demand begins, why the top of the list is noise, and how long a delta-neutral position takes to break even.",
    href: "#",
  },
];

export const FAQ = [
  {
    q: "Does Kaash hold my funds?",
    a: "No. Kaash is non-custodial. Your money stays in your own wallet and your own venue accounts. The trading key is created on your phone; it can place and cancel orders but cannot withdraw. You can revoke it at any time.",
  },
  {
    q: "Where does the funding yield come from?",
    a: "From perp funding payments. When longs pay shorts, a short perp held against the same asset collects that payment without taking price exposure. Rates change every hour and can turn negative, so Kaash shows the range and the negative hours alongside the average.",
  },
  {
    q: "Which markets and venues can I trade?",
    a: "Perps on Hyperliquid, Pacifica, Phoenix and GMTrade, including stock and gold markets such as TSLA, NVDA and gold on Hyperliquid. You sign every order yourself, and more venues follow.",
  },
  {
    q: "What are the risks?",
    a: "Perps can be liquidated, funding can flip against you, and a venue or its oracle can fail. Kaash checks for these and warns you, but it cannot remove them. Perp trading is not offered in the US, UK, EU or Canada.",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Kaash for mobile", href: "#app" },
      { label: "Kaash Check", href: "#check" },
      { label: "Waitlist", href: WAITLIST_URL },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Guard", href: "#guard" },
      { label: "Funding", href: "#venues" },
      { label: "FAQ", href: "#faq" },
    ],
  },
];

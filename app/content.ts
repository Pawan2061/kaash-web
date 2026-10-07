// All copy for the landing page lives here.

// Site-wide SEO. `url` is the canonical origin used for OG images, the sitemap and
// canonical links. Set NEXT_PUBLIC_SITE_URL in the deploy env to the real domain.
export const SITE = {
  name: "Kaash",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.kaash.live",
  title: "Kaash — Trade the market, not the venue.",
  shortTitle: "Kaash",
  tagline: "Trade the market, not the venue.",
  description:
    "Kaash is a mobile app for trading perps across venues. Trade stock, gold and crypto perps on Hyperliquid, Pacifica, Phoenix and GMTrade from one phone, see what each venue charges to hold, and open both sides of a gap with one button. Launching soon, on testnet today.",
  keywords: [
    "perps",
    "perpetual futures",
    "funding rate",
    "funding rate comparison",
    "cross-venue",
    "delta neutral",
    "Hyperliquid",
    "Pacifica",
    "Phoenix",
    "GMTrade",
    "stock perps",
    "gold perps",
    "crypto trading app",
    "non-custodial",
  ],
};

export const WAITLIST_URL = "#waitlist";

export const NAV_LINKS = [
  { label: "Live twins", href: "#twins" },
  { label: "How it works", href: "#how" },
  { label: "Orders", href: "#order-path" },
  { label: "FAQ", href: "#faq" },
];

export type VenueId = "hl" | "pac" | "phx" | "gm";

// The single source for every place a venue appears. `wallet` is the kind of
// account Kaash uses on the venue, `pricing` is how the venue prices a trade, and
// `hold` is how it charges a position.
//
// `logo` is the venue's own icon, copied unchanged from its site on 2026-10-08
// (hyperliquid.xyz, pacifica.fi, phoenix.trade, gmtrade.xyz). `bleed` marks artwork
// that carries its own background and fills its chip; the others are bare marks
// that sit inset on a dark chip.
export type Venue = {
  id: VenueId;
  name: string;
  logo: { src: string; bleed: boolean };
  wallet: "Ethereum" | "Solana";
  pricing: "book" | "pool";
  hold: "funding" | "funding+borrow";
};

export const VENUES: Venue[] = [
  { id: "hl", pricing: "book", name: "Hyperliquid", logo: { src: "/venues/hyperliquid.png", bleed: false }, wallet: "Ethereum", hold: "funding" },
  { id: "pac", pricing: "book", name: "Pacifica", logo: { src: "/venues/pacifica.svg", bleed: true }, wallet: "Solana", hold: "funding" },
  { id: "phx", pricing: "book", name: "Phoenix", logo: { src: "/venues/phoenix.png", bleed: false }, wallet: "Solana", hold: "funding" },
  { id: "gm", pricing: "pool", name: "GMTrade", logo: { src: "/venues/gmtrade.svg", bleed: true }, wallet: "Solana", hold: "funding+borrow" },
];

export const VENUE: Record<VenueId, Venue> = Object.fromEntries(VENUES.map((v) => [v.id, v])) as Record<VenueId, Venue>;

export const PRICING_LABEL: Record<Venue["pricing"], string> = {
  book: "Order book",
  pool: "Pool at the oracle price",
};

export const HOLD_LABEL: Record<Venue["hold"], string> = {
  funding: "Funding",
  "funding+borrow": "Funding + borrowing fee",
};

// In reading order: trading on one venue first, then what each venue charges, then
// the two-venue trade. The bento in features.tsx pairs them two to a row.
export const FEATURES = [
  {
    id: "receipt",
    label: "Receipt",
    title: "What it actually cost.",
    body: "Before you sign: size, average price, worst price, fee, and whether your full size fills. After: the fill, or the partial fill, as the venue reported it.",
  },
  {
    id: "health",
    label: "Health",
    title: "Grey means do not trust it.",
    body: "Every market is live, empty, stale or unavailable. A price that is not live is shown grey and you cannot trade on it.",
  },
  {
    id: "hold",
    label: "Hold cost",
    title: "What each side costs per hour.",
    body: "Funding, and a borrowing fee where the venue charges one, shown for long and short: now, 7-day average and 30-day average.",
  },
  {
    id: "carry",
    label: "Carry",
    title: "How long until the gap pays the fees.",
    body: "Long on one venue, short on the other: delta-neutral. Kaash shows which way round, the net hourly rate, the round-trip fees and the breakeven hours.",
  },
  {
    id: "button",
    label: "One button",
    title: "Both legs at once.",
    body: "One button opens the long and the short together and holds them as one position. Use the leverage each venue allows.",
  },
  {
    id: "twins",
    label: "Twins",
    title: "Same name is not the same asset.",
    body: "Kaash pairs two markets only after a person confirms their oracle prices agree. A lookalike with a different price is not a twin.",
  },
] as const;

// The order path, with each check under the actor that performs it. `stat` is the
// one number that step is remembered by.
export const ORDER_STAGES = [
  {
    id: "phone",
    n: "01",
    title: "Your phone signs",
    summary: "You see the quote, then sign.",
    items: [
      "Quote first: size, average price, worst price, fee",
      "You sign with a key your account approved",
      "Kaash servers never see a private key",
    ],
    stat: { value: "0", label: "private keys on Kaash servers" },
  },
  {
    id: "server",
    n: "02",
    title: "The server checks",
    summary: "Six rules, then it forwards the order.",
    items: [
      "The signature belongs to a key your account approved",
      "Price within 3% of the live mid",
      "Slippage capped at 1.5%",
      "Immediate-or-cancel only, expires in 20 seconds",
      "Leverage within the venue's limit for that market",
      "Transfers only to your own account",
    ],
    stat: { value: "20s", label: "before an unsent order expires" },
  },
  {
    id: "venue",
    n: "03",
    title: "The venue fills",
    summary: "Kaash reports what the venue did.",
    items: [
      "The fill, or the partial fill, as the venue reported it",
      "If the venue goes silent, Kaash asks it what happened instead of guessing",
      "A receipt for what it actually cost",
    ],
    stat: { value: "4", label: "venues today, more on the way" },
  },
];

export const FAQ = [
  {
    q: "Does Kaash hold my funds?",
    a: "No. Your money stays in your own wallet and your own venue accounts. The wallet is created by Privy and only you control it. Kaash servers never hold a private key: your phone signs each order, and the server checks it and forwards it. Kaash refuses a transfer to any account but your own.",
  },
  {
    q: "What is a twin?",
    a: "The same asset listed as a perp on two or more venues, for example gold on Hyperliquid and on Pacifica. Each venue charges its own rate to hold a position, so the same exposure can cost different amounts. Kaash pairs markets only after their prices are confirmed to agree.",
  },
  {
    q: "Does Kaash open both legs for me?",
    a: "Yes. Pick a twin and press one button: Kaash opens the long on one venue and the short on the other together, and shows them as one position. You can also open each leg yourself. A rate can change sign, and a position on one venue can be liquidated while the other is fine, so watch both.",
  },
  {
    q: "Which venues and markets?",
    a: "Hyperliquid, Pacifica, Phoenix and GMTrade today, for market data and orders, with more venues to follow. Markets include crypto perps and stock and commodity perps such as TSLA, NVDA, gold and oil.",
  },
  {
    q: "Can I use leverage?",
    a: "Yes, up to what each venue allows for that market. Leverage brings liquidation risk on each leg separately.",
  },
  {
    q: "Is it live?",
    a: "Not yet. Kaash is launching soon and runs on testnet today, with test funds.",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Live twins", href: "#twins" },
      { label: "How it works", href: "#how" },
      { label: "Waitlist", href: WAITLIST_URL },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "The order path", href: "#order-path" },
      { label: "Venues", href: "#venues" },
      { label: "FAQ", href: "#faq" },
    ],
  },
];

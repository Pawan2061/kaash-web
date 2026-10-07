import { fetchedAt, getHyperliquid, num } from "./prices";

type LegVenue = "hl" | "pac";
export type Leg = { venue: LegVenue; market: string; fundingHourly: number };
// `phx` is the same asset's hourly rate on Phoenix, read only for the hero's row.
export type TwinRow = { asset: string; legs: [Leg, Leg]; gapHourly: number; long: LegVenue; short: LegVenue; phx?: number };
export type TwinBoard = { state: "live"; rows: TwinRow[]; asOf: number } | { state: "unavailable" };

// Pairs Kaash itself makes: a Hyperliquid core market twins the same symbol, and an
// `xyz:` market twins only through the reviewed table in the product's catalog.
const TWINS = [
  { asset: "BTC", hl: "BTC", pac: "BTC", phx: "BTC" },
  { asset: "ETH", hl: "ETH", pac: "ETH", phx: "ETH" },
  { asset: "SOL", hl: "SOL", pac: "SOL", phx: "SOL" },
  { asset: "HYPE", hl: "HYPE", pac: "HYPE", phx: "HYPE" },
  { asset: "GOLD", hl: "xyz:GOLD", pac: "XAU", phx: "GOLD" },
  { asset: "OIL", hl: "xyz:CL", pac: "CL", phx: "WTIOIL" },
  { asset: "COPPER", hl: "xyz:COPPER", pac: "COPPER", phx: "COPPER" },
];

const PHOENIX_FUNDING = "https://perp-api.phoenix.trade/v1/funding";
const HOUR_MS = 3_600_000;

// Returns the funding rate of the last settled hour on Phoenix as a fraction.
// Phoenix sends a percent. It publishes the rate for the hour in progress only on
// its websocket, so this rate is up to an hour older than the other two. Returns
// undefined when Phoenix is unreachable, and the hero then lists the other venues.
// Do not read `/funding/overview` instead. The product found its rates 100 times
// too large for some markets.
async function fetchPhoenix(symbol: string) {
  try {
    // Round to whole hours so the URL and its 60s cache entry stay the same within an hour.
    const end = Math.ceil(Date.now() / HOUR_MS) * HOUR_MS;
    const res = await fetch(`${PHOENIX_FUNDING}/${symbol}/rates?startTime=${end - 4 * HOUR_MS}&endTime=${end}&limit=10`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return undefined;
    const body = (await res.json()) as { rates?: { fundingRatePercentage?: string }[] };
    const rate = num(body.rates?.at(-1)?.fundingRatePercentage) / 100;
    return Number.isFinite(rate) ? rate : undefined;
  } catch {
    return undefined;
  }
}

const PACIFICA_PRICES = "https://api.pacifica.fi/api/v1/info/prices";

// Hourly rate per symbol. `next_funding` is the predicted rate of the hour in
// progress, the same meaning as Hyperliquid's `funding`.
async function fetchPacifica() {
  const res = await fetch(PACIFICA_PRICES, { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`Pacifica prices ${res.status}`);
  const body = (await res.json()) as { success?: boolean; data?: { symbol?: string; next_funding?: string }[] };
  if (!body.success || !Array.isArray(body.data)) throw new Error("Pacifica prices: bad body");
  return {
    rates: new Map(body.data.map((r) => [r.symbol, num(r.next_funding)])),
    fetchedAt: fetchedAt(res),
  };
}

// Rates are fractions of notional per hour. Long the lower rate, short the higher.
export function pair(asset: string, hl: Leg, pac: Leg): TwinRow {
  const [long, short] = hl.fundingHourly <= pac.fundingHourly ? [hl, pac] : [pac, hl];
  return { asset, legs: [hl, pac], gapHourly: short.fundingHourly - long.fundingHourly, long: long.venue, short: short.venue };
}

export async function getTwinBoard(): Promise<TwinBoard> {
  try {
    const [hl, pac] = await Promise.all([getHyperliquid(), fetchPacifica()]);
    const rows = TWINS.flatMap((t) => {
      const h = hl.rows.find((r) => r.symbol === t.hl)?.funding;
      const p = pac.rates.get(t.pac);
      if (h === undefined || p === undefined || !Number.isFinite(h) || !Number.isFinite(p)) return [];
      return [pair(t.asset, { venue: "hl", market: t.hl, fundingHourly: h }, { venue: "pac", market: t.pac, fundingHourly: p })];
    }).sort((a, b) => b.gapHourly - a.gapHourly);
    // The hero shows the widest row on every venue it has a rate for.
    const phx = TWINS.find((t) => t.asset === rows[0]?.asset)?.phx;
    if (phx) rows[0].phx = await fetchPhoenix(phx);
    return rows.length ? { state: "live", rows, asOf: Math.min(hl.fetchedAt, pac.fetchedAt) } : { state: "unavailable" };
  } catch {
    return { state: "unavailable" };
  }
}

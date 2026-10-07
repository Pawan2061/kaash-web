import { fetchedAt, getHyperliquid, num } from "./prices";

type LegVenue = "hl" | "pac";
export type Leg = { venue: LegVenue; market: string; fundingHourly: number };
export type TwinRow = { asset: string; legs: [Leg, Leg]; gapHourly: number; long: LegVenue; short: LegVenue };
export type TwinBoard = { state: "live"; rows: TwinRow[]; asOf: number } | { state: "unavailable" };

// Pairs Kaash itself makes: a Hyperliquid core market twins the same symbol, and an
// `xyz:` market twins only through the reviewed table in the product's catalog.
const TWINS = [
  { asset: "BTC", hl: "BTC", pac: "BTC" },
  { asset: "ETH", hl: "ETH", pac: "ETH" },
  { asset: "SOL", hl: "SOL", pac: "SOL" },
  { asset: "HYPE", hl: "HYPE", pac: "HYPE" },
  { asset: "GOLD", hl: "xyz:GOLD", pac: "XAU" },
  { asset: "OIL", hl: "xyz:CL", pac: "CL" },
  { asset: "COPPER", hl: "xyz:COPPER", pac: "COPPER" },
];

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
    return rows.length ? { state: "live", rows, asOf: Math.min(hl.fetchedAt, pac.fetchedAt) } : { state: "unavailable" };
  } catch {
    return { state: "unavailable" };
  }
}

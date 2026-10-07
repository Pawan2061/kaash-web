import { cache } from "react";

export type Price = { symbol: string; price: number; change: number };

// `xyz:` markets are the HIP-3 stock and commodity perps; the rest are on Hyperliquid's own dex.
const MARKETS = ["xyz:TSLA", "xyz:NVDA", "xyz:AAPL", "xyz:GOLD", "xyz:SILVER", "BTC", "ETH", "SOL", "HYPE"];

export type HlMarket = { symbol: string; markPx: number; prevDayPx: number; funding: number };
export type Snapshot<T> = { rows: T[]; fetchedAt: number };

// The venue's own `Date` header is cached with the body, so a response served from
// the 60s cache still reports when it was read, not when the page rendered.
export function fetchedAt(res: Response) {
  return Date.parse(res.headers.get("date") ?? "") || Date.now();
}

// `Number("")` is 0, which would read as a real rate or price.
export function num(s: unknown) {
  return typeof s === "string" && s.trim() !== "" ? Number(s) : NaN;
}

async function fetchDex(dex?: string): Promise<Snapshot<HlMarket>> {
  const res = await fetch("https://api.hyperliquid.xyz/info", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "metaAndAssetCtxs", ...(dex && { dex }) }),
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Hyperliquid info ${res.status}`);
  const [meta, ctxs] = (await res.json()) as [
    { universe: { name: string }[] },
    { markPx?: string; prevDayPx?: string; funding?: string }[],
  ];
  return {
    rows: meta.universe.map(({ name }, i) => ({
      symbol: name,
      markPx: num(ctxs[i]?.markPx),
      prevDayPx: num(ctxs[i]?.prevDayPx),
      funding: num(ctxs[i]?.funding),
    })),
    fetchedAt: fetchedAt(res),
  };
}

// Both dexes, read once per render and shared by the prices and the twin board.
// Rejects when either request fails.
export const getHyperliquid = cache(async (): Promise<Snapshot<HlMarket>> => {
  const [core, xyz] = await Promise.all([fetchDex(), fetchDex("xyz")]);
  return { rows: [...core.rows, ...xyz.rows], fetchedAt: Math.min(core.fetchedAt, xyz.fetchedAt) };
});

// Empty when Hyperliquid is unreachable: consumers hide the price, never substitute one.
export async function getPrices(): Promise<Price[]> {
  try {
    const { rows } = await getHyperliquid();
    return MARKETS.flatMap((m) => {
      const r = rows.find((x) => x.symbol === m);
      if (!r) return [];
      const change = r.markPx / r.prevDayPx - 1;
      return Number.isFinite(r.markPx) && Number.isFinite(change)
        ? [{ symbol: m.replace("xyz:", ""), price: r.markPx, change }]
        : [];
    });
  } catch {
    return [];
  }
}

export type Price = { symbol: string; price: number; change: number };

// `xyz:` markets are the HIP-3 stock and commodity perps; the rest are on Hyperliquid's own dex.
const MARKETS = ["xyz:TSLA", "xyz:NVDA", "xyz:AAPL", "xyz:GOLD", "xyz:SILVER", "BTC", "ETH", "SOL", "HYPE"];

// Shown when the API is unreachable. Values from 2026-10-05.
const FALLBACK: Price[] = [
  { symbol: "TSLA", price: 372.88, change: 0.0053 },
  { symbol: "NVDA", price: 234.9, change: 0.0017 },
  { symbol: "AAPL", price: 333.61, change: -0.0001 },
  { symbol: "GOLD", price: 4140.9, change: 0.0001 },
  { symbol: "SILVER", price: 60.49, change: 0.0007 },
  { symbol: "BTC", price: 85479, change: 0.0086 },
  { symbol: "ETH", price: 2703, change: 0.0078 },
  { symbol: "SOL", price: 121.46, change: 0.0154 },
  { symbol: "HYPE", price: 90.38, change: 0.0166 },
];

async function fetchDex(dex?: string): Promise<Price[]> {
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
    { markPx?: string; prevDayPx?: string }[],
  ];
  return meta.universe.map(({ name }, i) => {
    const price = Number(ctxs[i]?.markPx);
    const prev = Number(ctxs[i]?.prevDayPx);
    return { symbol: name, price, change: price / prev - 1 };
  });
}

export async function getPrices(): Promise<Price[]> {
  try {
    const all = (await Promise.all([fetchDex(), fetchDex("xyz")])).flat();
    const prices = MARKETS.flatMap((m) => {
      const p = all.find((x) => x.symbol === m);
      return p && Number.isFinite(p.price) && Number.isFinite(p.change)
        ? [{ ...p, symbol: m.replace("xyz:", "") }]
        : [];
    });
    return prices.length ? prices : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

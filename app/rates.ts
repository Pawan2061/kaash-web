// Funding rates are fractions of notional per hour. The page shows them in basis
// points: 0.0000125 reads as +0.125. Three decimals, so a gap matches the two rates
// printed beside it to within rounding. Sign always shown.
export function formatBp(fraction: number) {
  if (!Number.isFinite(fraction)) return "--";
  const v = fraction * 1e4;
  return `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(3)}`;
}

// The same, with its unit, for places with no column heading to carry it.
export const formatRate = (fraction: number) => `${formatBp(fraction)} bp`;

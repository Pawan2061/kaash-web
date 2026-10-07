import { VENUE } from "./content";
import type { Leg, TwinBoard as Board, TwinRow } from "./twins";
import { VenueChip } from "./ui";

const SOURCE = "Mainnet market data, read directly from Hyperliquid and Pacifica";

// Percent per hour, sign always shown. Five decimals: the common baseline rate is
// 0.00125%, and at four it rounds to look different from a neighbour it equals.
// Widened only when a non-zero rate would otherwise print as zero.
export function formatRate(fraction: number) {
  if (!Number.isFinite(fraction)) return "--";
  const pct = Math.abs(fraction) * 100;
  const digits = [5, 6, 7].find((d) => Number(pct.toFixed(d)) !== 0);
  if (!digits) return "0.00000%";
  return `${fraction < 0 ? "−" : "+"}${pct.toFixed(digits)}%`;
}

function Side({ side }: { side: "long" | "short" }) {
  return (
    <span
      className={`rounded-full border px-2 py-0.5 text-[11px] leading-none ${
        side === "long" ? "border-up/40 text-up" : "border-down/40 text-down"
      }`}
    >
      {side === "long" ? "Long" : "Short"}
    </span>
  );
}

function LegCell({ leg, row }: { leg: Leg; row: TwinRow }) {
  const venue = VENUE[leg.venue];
  return (
    <td className="px-5 py-2.5 max-lg:col-span-2 max-lg:block lg:px-6 lg:py-5">
      <span className="flex items-center gap-2.5">
        <VenueChip mono={venue.mono} className="lg:hidden" />
        <span className="sr-only">{venue.name}: </span>
        <span className="font-mono text-base tabular-nums text-fg lg:text-lg">
          {formatRate(leg.fundingHourly)}
          <span className="text-muted2">/h</span>
        </span>
        {row.gapHourly !== 0 && <Side side={row.long === leg.venue ? "long" : "short"} />}
      </span>
      <span className="mt-1.5 block font-mono text-[11px] text-muted2 max-lg:pl-[46px]">{leg.market}</span>
    </td>
  );
}

export function TwinBoard({ board }: { board: Board }) {
  if (board.state === "unavailable") {
    return (
      <div className="ring-hairline rounded-3xl bg-panel px-6 py-14 text-center sm:px-10" data-reveal role="status">
        <p className="text-xl font-medium tracking-tight">Live rates unavailable right now</p>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          Hyperliquid or Pacifica did not answer. The board stays empty until both do, because an old rate looks
          the same as a live one.
        </p>
      </div>
    );
  }

  const asOf = new Date(board.asOf);
  const widest = Math.max(...board.rows.map((r) => r.gapHourly));

  return (
    <div className="ring-hairline overflow-hidden rounded-3xl bg-panel" data-reveal>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line px-5 py-4 lg:px-6">
        <p className="flex items-center gap-2.5 text-[13px] text-muted">
          <span className="live-dot shrink-0" aria-hidden />
          {SOURCE}
        </p>
        <p className="font-mono text-xs tabular-nums text-muted">
          as of <time dateTime={asOf.toISOString()}>{asOf.toISOString().slice(11, 16)} UTC</time>
        </p>
      </div>

      <table className="w-full border-collapse text-left max-lg:block">
        <caption className="sr-only">Hourly funding rate of each twin on Hyperliquid and Pacifica</caption>
        <thead className="max-lg:sr-only">
          <tr className="border-b border-line text-[13px] text-muted">
            <th scope="col" className="px-6 py-3.5 font-normal">
              Asset
            </th>
            {(["hl", "pac"] as const).map((id) => (
              <th key={id} scope="col" className="px-6 py-3.5 font-normal">
                <span className="flex items-center gap-2.5">
                  <VenueChip mono={VENUE[id].mono} />
                  {VENUE[id].name}
                </span>
              </th>
            ))}
            <th scope="col" className="w-[24%] px-6 py-3.5 text-right font-normal">
              Gap per hour
            </th>
          </tr>
        </thead>
        <tbody className="max-lg:block">
          {board.rows.map((row) => (
            <tr
              key={row.asset}
              className="border-b border-line transition-colors last:border-b-0 hover:bg-white/[0.02] max-lg:grid max-lg:grid-cols-2 max-lg:py-2"
            >
              <th scope="row" className="px-5 py-3 text-xl font-medium tracking-tight max-lg:block lg:px-6 lg:py-5">
                {row.asset}
              </th>
              <LegCell leg={row.legs[0]} row={row} />
              <LegCell leg={row.legs[1]} row={row} />
              <td className="px-5 py-3 text-right max-lg:col-start-2 max-lg:row-start-1 max-lg:block lg:px-6 lg:py-5">
                {row.gapHourly === 0 ? (
                  <span className="text-sm text-muted2">no gap</span>
                ) : (
                  <>
                    <span className="font-mono text-base tabular-nums text-accent lg:text-lg">
                      {formatRate(row.gapHourly)}
                      <span className="text-muted2">/h</span>
                    </span>
                    <span aria-hidden className="mt-2 block h-px bg-line-strong max-lg:hidden">
                      <span
                        className="ml-auto block h-px bg-accent"
                        style={{ width: `${Math.max(2, (row.gapHourly / widest) * 100)}%` }}
                      />
                    </span>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

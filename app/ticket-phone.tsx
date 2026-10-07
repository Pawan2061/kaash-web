import { VENUE, type VenueId } from "./content";
import { formatRate } from "./twin-board";
import type { TwinRow } from "./twins";
import { VenueLogo } from "./ui";

const AMOUNTS = ["$25", "$150", "$500", "$5k", "$50k"];
const SELECTED = "$150";

export type Leg = { venue: VenueId; side: "Long" | "Short"; rate?: number };

// The hold the hero plays on a loop: waiting, the button filling, both legs open.
export type HoldPhase = "idle" | "holding" | "open";

// With live rates the ticket follows the board's widest twin: long the cheaper
// venue, short the dearer one. Without them it shows the two legs and no rate.
export function legsOf(twin?: TwinRow): Leg[] {
  if (!twin) return [{ venue: "hl", side: "Long" }, { venue: "pac", side: "Short" }];
  const rate = (id: VenueId) => twin.legs.find((l) => l.venue === id)?.fundingHourly;
  return [
    { venue: twin.long, side: "Long", rate: rate(twin.long) },
    { venue: twin.short, side: "Short", rate: rate(twin.short) },
  ];
}

// The hero's phone, drawn in code so it follows the copy instead of going stale
// like a screenshot. It lays the app's order ticket out for two legs: a sheet over
// the market screen, amount, quick sizes, fill meter, check, legs, hold button.
// The amount is an input, the rates are the board's live ones, and the fee is the
// builder fee the server is configured with.
export function TicketPhone({ twin, phase = "idle" }: { twin?: TwinRow; phase?: HoldPhase }) {
  const asset = twin?.asset ?? "GOLD";
  const legs = legsOf(twin);
  return (
    <div
      className="phone-frame"
      role="img"
      aria-label={`The Kaash ticket: a delta-neutral ${asset} position, ${legs
        .map((l) => `${l.side.toLowerCase()} on ${VENUE[l.venue].name}`)
        .join(" and ")}, opened with one hold button`}
    >
      <div className="phone-screen" aria-hidden>
        <div className="flex items-center justify-between px-5 pt-3 text-[10px] font-semibold text-fg">
          <span>9:41</span>
          <span className="h-4 w-16 rounded-full bg-black" />
          <StatusGlyphs />
        </div>

        {/* The market screen the sheet slid over, dimmed. */}
        <div className="px-4 pt-3 opacity-40">
          <p className="mx-auto w-fit rounded-full bg-warn/15 px-2 py-0.5 font-mono text-[7px] tracking-[0.12em] text-warn">
            TESTNET · ALL VENUES
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold">
            <span className="text-muted">‹</span> {asset}
          </p>
        </div>

        <div className="phone-sheet">
          <span className="mx-auto h-1 w-8 shrink-0 rounded-full bg-white/15" />

          <div className="flex items-center gap-2">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent/15 text-[10px] font-bold text-accent">
              {asset[0]}
            </span>
            <span className="text-[12.5px] font-bold tracking-tight">Delta-neutral {asset}</span>
            <span className="ml-auto flex -space-x-1">
              {legs.map((l) => (
                <VenueLogo key={l.venue} id={l.venue} className="size-[18px]" />
              ))}
            </span>
            <span className="text-[11px] text-muted">✕</span>
          </div>

          <div className="py-1 text-center">
            <p className="text-[32px] font-bold leading-none tracking-tight tabular-nums">$150</p>
            <p className="mt-1.5 text-[9px] text-muted">on each leg</p>
          </div>

          <ul className="flex justify-center gap-1">
            {AMOUNTS.map((a) => (
              <li
                key={a}
                className={`rounded-full px-2 py-1 text-[8.5px] font-semibold ${a === SELECTED ? "bg-fg text-accent-ink" : "bg-raised text-muted"}`}
              >
                {a}
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <span className="flex gap-[2px]">
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} className={`h-2.5 w-[3px] rounded-full ${i === 0 ? "bg-accent" : "bg-raised"}`} />
              ))}
            </span>
            <span className="text-[8.5px] text-muted">Fills in full on both venues</span>
          </div>

          <div className="rounded-xl border border-line bg-bg px-2.5 py-2">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold">
              <span className="text-up">✓</span> Clear to trade
            </p>
            <ul className="mt-1 space-y-0.5 pl-[15px] text-[8.5px] text-muted">
              <li>Both legs fill your full size</li>
              <li>Both markets are live</li>
              <li>Sent together</li>
            </ul>
          </div>

          <ul className="space-y-1">
            {legs.map((l) => (
              <li key={l.venue} data-leg-row className="flex items-center gap-2 rounded-lg bg-raised px-2 py-1.5 text-[9.5px]">
                <VenueLogo id={l.venue} className="size-4" />
                <span className="font-semibold">{l.side}</span>
                <span className="text-muted2">{VENUE[l.venue].name}</span>
                {l.rate !== undefined && (
                  <span className="ml-auto font-mono text-[8.5px] tabular-nums text-muted">{formatRate(l.rate)}/h</span>
                )}
              </li>
            ))}
          </ul>

          <dl className="space-y-1 px-0.5 text-[9px]">
            {twin && (
              <Row label="Gap per hour">
                {twin.gapHourly === 0 ? (
                  "no gap"
                ) : (
                  <span className="font-mono tabular-nums text-accent">{formatRate(twin.gapHourly)}/h</span>
                )}
              </Row>
            )}
            <Row label="Kaash fee">0.05% · in signed order</Row>
            <Row label="Leverage">Venue setting</Row>
          </dl>

          <span className="hero-hold mt-auto flex items-center justify-center gap-2 rounded-2xl py-3 text-[11px] font-semibold shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]">
            <span className="hero-hold-fill" />
            <span className="relative size-2.5 rounded-full border-[1.5px] border-current" />
            <span className="relative">{phase === "open" ? "Both legs open" : "Hold to open both legs"}</span>
          </span>
          <span className="mx-auto h-1 w-20 shrink-0 rounded-full bg-white/25" />
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted2">{label}</dt>
      <dd className="text-fg/90">{children}</dd>
    </div>
  );
}

function StatusGlyphs() {
  return (
    <svg viewBox="0 0 44 12" width="38" height="10" fill="currentColor" aria-hidden>
      <rect x="0" y="7" width="2.4" height="4" rx="0.6" />
      <rect x="3.6" y="5" width="2.4" height="6" rx="0.6" />
      <rect x="7.2" y="3" width="2.4" height="8" rx="0.6" />
      <rect x="10.8" y="1" width="2.4" height="10" rx="0.6" />
      <path d="M17 4.6a6.2 6.2 0 0 1 8.6 0l-1 1.1a4.7 4.7 0 0 0-6.6 0zm2 2.1a3.4 3.4 0 0 1 4.6 0l-2.3 2.5z" />
      <rect x="29.5" y="1.5" width="11" height="9" rx="2.6" fill="none" stroke="currentColor" strokeOpacity="0.5" />
      <rect x="31" y="3" width="8" height="6" rx="1.4" />
      <rect x="41.4" y="4.2" width="1.4" height="3.6" rx="0.7" fillOpacity="0.5" />
    </svg>
  );
}

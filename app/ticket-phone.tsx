import { VENUE, type VenueId } from "./content";
import { formatRate } from "./rates";
import type { TwinRow } from "./twins";
import { VenueLogo } from "./ui";

const AMOUNTS = ["$25", "$150", "$500", "$5k", "$50k"];
const SELECTED = "$150";

// One venue the market trades on. `rate` is what a long pays to hold there per
// hour, `picked` is the venue the ticket sends to, and `lowest` says the pick was
// made on the rate.
export type VenueQuote = { venue: VenueId; rate?: number; picked: boolean; lowest: boolean };

// The hold the hero plays on a loop: waiting, the button filling, the long open.
export type HoldPhase = "idle" | "holding" | "open";

// With live rates the ticket shows the board's widest twin, where the choice of
// venue matters most. It lists every venue that has a rate, lowest first, and picks
// the lowest. Without live rates it lists the venues with no rate.
export function quotesOf(twin?: TwinRow): VenueQuote[] {
  if (!twin) return (["hl", "pac", "phx"] as const).map((venue, i) => ({ venue, picked: i === 0, lowest: false }));
  const rated: { venue: VenueId; rate: number }[] = twin.legs.map((l) => ({ venue: l.venue, rate: l.fundingHourly }));
  if (twin.phx !== undefined) rated.push({ venue: "phx", rate: twin.phx });
  rated.sort((a, b) => a.rate - b.rate);
  return rated.map((q, i) => ({ ...q, picked: i === 0, lowest: i === 0 && q.rate < rated[1].rate }));
}

// The hero's phone, drawn in code so it follows the copy instead of going stale
// like a screenshot. It shows the app's order ticket for one market: a sheet over
// the market screen, amount, quick sizes, check, the venues with what each charges
// to hold, and the hold button.
// The amount is an input, the rates are the board's live ones, and the fee is the
// builder fee the server is configured with.
export function TicketPhone({ twin, phase = "idle" }: { twin?: TwinRow; phase?: HoldPhase }) {
  const asset = twin?.asset ?? "GOLD";
  const quotes = quotesOf(twin);
  const picked = VENUE[quotes[0].venue].name;
  return (
    <div
      className="phone-frame"
      role="img"
      aria-label={`The Kaash ticket: a long ${asset} position, with ${quotes
        .map((q) => VENUE[q.venue].name)
        .join(", ")} listed by what each charges to hold it, opened on ${picked} with one hold button`}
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
            <span className="text-[12.5px] font-bold tracking-tight">Long {asset}</span>
            <span className="ml-auto text-[11px] text-muted">✕</span>
          </div>

          <div className="py-1 text-center">
            <p className="text-[32px] font-bold leading-none tracking-tight tabular-nums">$150</p>
            <p className="mt-1.5 text-[9px] text-muted">on {picked}</p>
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

          {/* The app shows a full checklist here. One line leaves room for the venue list. */}
          <p className="flex items-center gap-1.5 rounded-xl border border-line bg-bg px-2.5 py-2 text-[10px] font-semibold">
            <span className="text-up">✓</span> Clear to trade
            <span className="ml-auto text-[8.5px] font-normal text-muted">Fills in full · market live</span>
          </p>

          <div>
            <p className="px-0.5 pb-1 text-[8.5px] text-muted2">Venue · cost to hold a long</p>
            <ul className="space-y-1">
              {quotes.map((q) => (
                <li
                  key={q.venue}
                  data-venue-row
                  className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[9.5px] ${q.picked ? "bg-raised" : "bg-raised/40"}`}
                >
                  <VenueLogo id={q.venue} className="size-4" />
                  <span className={q.picked ? "font-semibold" : "text-muted"}>{VENUE[q.venue].name}</span>
                  {q.lowest && (
                    <span className="rounded-full bg-accent/15 px-1.5 py-px text-[7.5px] font-semibold text-accent">Lowest</span>
                  )}
                  <span className="ml-auto flex items-center gap-2">
                    {q.rate !== undefined && (
                      <span className="font-mono text-[8.5px] tabular-nums text-muted">{formatRate(q.rate)}/h</span>
                    )}
                    <span
                      className={`size-2.5 rounded-full border-[1.5px] ${q.picked ? "border-accent bg-accent shadow-[inset_0_0_0_1.5px_var(--color-raised)]" : "border-white/25"}`}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <dl className="space-y-1 px-0.5 text-[9px]">
            <Row label="Kaash fee">0.05% · in signed order</Row>
            <Row label="Leverage">Venue setting</Row>
          </dl>

          <span className="hero-hold mt-auto flex items-center justify-center gap-2 rounded-2xl py-3 text-[11px] font-semibold shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]">
            <span className="hero-hold-fill" />
            <span className="relative size-2.5 rounded-full border-[1.5px] border-current" />
            <span className="relative">{phase === "open" ? `Long open on ${picked}` : "Hold to open long"}</span>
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

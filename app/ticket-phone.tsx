const LEGS = [
  { mono: "HL", side: "Long", venue: "Hyperliquid" },
  { mono: "PAC", side: "Short", venue: "Pacifica" },
];

// The hero's phone, drawn in code so it cannot go stale the way a screenshot does.
// It shows the ticket: one size, two legs, one hold button. The size is an input;
// nothing here is a price, a rate or a fee.
export function TicketPhone() {
  return (
    <div
      className="phone-frame"
      role="img"
      aria-label="The Kaash ticket: a delta-neutral gold position, long on Hyperliquid and short on Pacifica, opened with one hold button"
    >
      <div className="phone-screen" aria-hidden>
        <div className="flex items-center justify-between px-4 pt-2.5 text-[9px] font-medium text-fg">
          <span>9:41</span>
          <span className="h-3.5 w-14 rounded-full bg-black" />
          <span className="rounded-full bg-warn/15 px-1.5 py-0.5 font-mono text-[7px] tracking-wider text-warn">TESTNET</span>
        </div>

        <div className="flex flex-1 flex-col px-3.5 pb-4 pt-4">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-full bg-[#e9b44c] text-[9px] font-bold text-accent-ink">G</span>
            <span className="text-[13px] font-semibold">GOLD</span>
            <span className="ml-auto rounded-full border border-line-strong px-2 py-0.5 text-[8px] text-muted">Delta-neutral</span>
          </div>

          <p className="mt-5 text-center text-[34px] font-semibold leading-none tracking-tight">
            <span className="align-top text-[16px] text-muted">$</span>150
          </p>
          <p className="mt-1.5 text-center text-[9px] text-muted">on each leg</p>

          <ul className="mt-5 flex flex-col gap-1.5">
            {LEGS.map((leg) => (
              <li key={leg.mono} className="flex items-center gap-2 rounded-xl bg-panel px-2.5 py-2 text-[10px]">
                <span className="grid h-5 min-w-6 shrink-0 place-items-center rounded-md bg-[#0d0f12] px-1 font-mono text-[7px] font-medium tracking-wider text-fg shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)]">
                  {leg.mono}
                </span>
                <span className="font-medium">{leg.side}</span>
                <span className="text-muted2">{leg.venue}</span>
                <span className="ml-auto size-1.5 rounded-full bg-up" />
              </li>
            ))}
          </ul>

          <div className="mt-2.5 rounded-xl border border-line bg-bg px-3 py-2.5">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold">
              <span className="text-up">✓</span> Clear to trade
            </p>
            <ul className="mt-1.5 space-y-0.5 pl-4 text-[9px] text-muted">
              <li>Both legs fill your full size</li>
              <li>Sent together</li>
            </ul>
          </div>

          <span className="mt-auto rounded-2xl bg-[#3b4a2c] py-3 text-center text-[11px] font-semibold text-fg">Hold to open both legs</span>
          <span className="mx-auto mt-3 h-1 w-20 rounded-full bg-white/25" />
        </div>
      </div>
    </div>
  );
}

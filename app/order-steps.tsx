"use client";

import { useState } from "react";
import { ORDER_STAGES } from "./content";
import { Tick } from "./ui";

// One step of the order path at a time: pick a step, read its checks and its number.
export function OrderSteps() {
  const [active, setActive] = useState(0);
  const stage = ORDER_STAGES[active];
  return (
    <div className="mt-16 grid gap-4 lg:grid-cols-[minmax(0,21rem)_1fr]" data-reveal>
      <div className="steps" style={{ "--active": active } as React.CSSProperties}>
        <span aria-hidden className="steps-highlight" />
        {ORDER_STAGES.map((s, i) => (
          <button key={s.id} type="button" aria-pressed={i === active} onClick={() => setActive(i)} className="steps-item">
            <span className="font-mono text-xs text-muted2">{s.n}</span>
            <span>
              <span className="block text-lg font-medium tracking-tight">{s.title}</span>
              <span className="mt-1 block text-[13px] text-muted">{s.summary}</span>
            </span>
          </button>
        ))}
      </div>

      <div key={stage.id} className="steps-panel ring-hairline rounded-3xl bg-panel p-7 sm:p-8" aria-live="polite">
        <div className="flex items-end justify-between gap-6 border-b border-line pb-6">
          <h3 className="text-2xl font-medium tracking-tight">{stage.title}</h3>
          <p className="text-right">
            <span className="block text-5xl font-medium tabular-nums leading-none tracking-tight">{stage.stat.value}</span>
            <span className="mt-2 block text-[13px] text-muted">{stage.stat.label}</span>
          </p>
        </div>
        <ul className="mt-6 space-y-4 text-[15px] leading-snug">
          {stage.items.map((item) => (
            <li key={item} className="flex gap-3.5">
              <Tick className="mt-[3px]" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import type { TapeSignal } from "./hero-horizon";
import { LogoMark } from "./logo";

// An iOS-style notification on the hero phone's screen: the app reporting the
// hero tape's story in its own voice. Listens for the horizon's "kaash:tape"
// events; keeps its last message while it fades out.
export function PhoneNotice() {
  const [notice, setNotice] = useState<{ signal: TapeSignal; open: boolean } | null>(null);

  useEffect(() => {
    const on = (e: Event) => {
      const signal = (e as CustomEvent<TapeSignal>).detail;
      setNotice((prev) => (signal.state === "calm" ? prev && { ...prev, open: false } : { signal, open: true }));
    };
    window.addEventListener("kaash:tape", on);
    return () => window.removeEventListener("kaash:tape", on);
  }, []);

  const print = notice?.signal.state === "print";
  const pct = notice?.signal.pct ?? 0;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`absolute inset-x-[4.5%] top-[6.5%] z-10 rounded-[18px] border border-white/10 bg-[#1b1e23]/90 p-3 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.85)] backdrop-blur-xl transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] ${
        notice?.open ? "opacity-100" : "pointer-events-none -translate-y-3 scale-[0.97] opacity-0"
      }`}
    >
      {notice && (
        <div className="flex gap-2.5">
          <LogoMark size={26} className="mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center justify-between text-[11px] text-white/50">
              <span>Kaash Check</span>
              <span>now</span>
            </p>
            <p className="mt-0.5 text-[13px] font-semibold leading-snug text-white">
              {print ? "Bad print blocked" : "Mark drifting from oracle"}
            </p>
            <p className="text-[12px] leading-snug text-white/65">
              {print
                ? `BTC mark ${pct < 0 ? "−" : "+"}${Math.abs(pct).toFixed(1)}% vs oracle. Order not sent.`
                : "BTC-PERP · review before you trade"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

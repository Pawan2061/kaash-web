"use client";

import { AsciiMark } from "./ascii-mark";
import { BUILT_ON, FOOTER_COLUMNS } from "./content";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer>
      <div className="relative overflow-hidden">
        {/* Top band */}
        <div className="flex items-center justify-between border-b border-line px-6 py-6 sm:px-14">
          <a href="#top" aria-label="Kaash home">
            <Logo height={16} textClass="text-xl" />
          </a>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="font-mono text-xs tracking-wider text-muted transition-colors hover:text-fg"
          >
            back to top ↑
          </button>
        </div>

        {/* Built on */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line px-6 py-5 sm:px-14">
          <span className="font-mono text-xs tracking-wider text-muted">built on</span>
          {BUILT_ON.map((name) => (
            <span key={name} className="text-sm text-fg/70">
              {name}
            </span>
          ))}
        </div>

        {/* Columns + tagline */}
        <div className="grid gap-10 px-6 py-14 sm:px-14 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
              Check the market.
              <br />
              <span className="serif text-muted">Then trade it.</span>
            </p>
            <p className="mt-6 max-w-sm text-xs leading-relaxed text-muted2">
              Kaash is on testnet. Perps carry liquidation and funding risk. Perp trading is not offered in the
              US, UK, EU or Canada.
            </p>
          </div>
          <nav aria-label="Footer" className="flex gap-16">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="label">{column.title}</p>
                <ul className="mt-4 space-y-3 text-sm text-muted">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className="transition-colors hover:text-fg">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-6 py-5 font-mono text-[11px] tracking-wider text-muted2 sm:px-14">
          <span>© {new Date().getFullYear()} Kaash</span>
          <span className="flex items-center gap-2">
            <span className="live-dot" aria-hidden /> On testnet · no funds at risk
          </span>
        </div>

        {/* ASCII wordmark */}
        <div className="px-4 pt-4 sm:px-8">
          <AsciiMark />
        </div>
      </div>
    </footer>
  );
}

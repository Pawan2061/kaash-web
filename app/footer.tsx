import Link from "next/link";
import { AsciiMark } from "./ascii-mark";
import { BUILT_ON, FOOTER_COLUMNS, SITE } from "./content";
import { Logo } from "./logo";
import { container } from "./ui";

export function Footer() {
  return (
    <footer className="relative overflow-hidden">
      <div className={`${container} grid gap-14 pb-14 pt-20 lg:grid-cols-[1.4fr_1fr]`}>
        <div>
          <a href="#top" aria-label="Kaash home" className="inline-block">
            <Logo size={26} />
          </a>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-muted">{SITE.tagline}</p>
          <p className="mt-6 max-w-sm text-[13px] leading-relaxed text-muted2">
            Kaash is non-custodial: you sign every order. Perps carry liquidation and funding risk. Perp trading is not
            offered in the US, UK, EU or Canada.
          </p>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-3 gap-8">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="eyebrow">{column.title}</p>
              <ul className="mt-5 space-y-3 text-[15px]">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="text-muted transition-colors hover:text-fg">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="eyebrow">Built on</p>
            <ul className="mt-5 space-y-3 text-[15px] text-muted">
              {BUILT_ON.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      <div className={`${container}`}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line py-6 font-mono text-[12px] tracking-wide text-muted2">
          <span className="flex items-center gap-6">
            <span>© {new Date().getFullYear()} Kaash</span>
            <Link href="/terms" className="transition-colors hover:text-fg">
              Terms
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-fg">
              Privacy
            </Link>
          </span>
          <span className="flex items-center gap-2">
            <span className="live-dot" aria-hidden /> Live on mainnet · you sign every order
          </span>
          <a href="#top" className="transition-colors hover:text-fg">
            Back to top ↑
          </a>
        </div>
      </div>

      <div className="px-4 sm:px-8">
        <AsciiMark />
      </div>
    </footer>
  );
}

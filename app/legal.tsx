import Link from "next/link";
import { CONTACT_EMAIL } from "./content";
import { Logo } from "./logo";
import { container } from "./ui";

// The frame for /terms and /privacy: a plain reading column, no landing-page motion.
export function LegalDoc({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="min-h-full">
      <header className={`${container} flex h-16 items-center justify-between`}>
        <Link href="/" aria-label="Kaash home">
          <Logo size={22} />
        </Link>
        <Link href="/" className="text-[14px] text-muted transition-colors hover:text-fg">
          Back to kaash.live
        </Link>
      </header>

      <main className={`${container} pb-24 pt-16`}>
        <article className="max-w-[44rem]">
          <p className="eyebrow">Legal</p>
          <h1 className="display-lg mt-6">{title}</h1>
          <p className="mt-5 font-mono text-[12px] tracking-wide text-muted2">Last updated {updated}</p>
          <div className="mt-14 space-y-12 text-[16px] leading-relaxed text-muted">{children}</div>
        </article>
      </main>

      <footer className={`${container}`}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line py-6 font-mono text-[12px] tracking-wide text-muted2">
          <span>© {new Date().getFullYear()} Kaash</span>
          <Link href="/terms" className="transition-colors hover:text-fg">
            Terms
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-fg">
            Privacy
          </Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className="transition-colors hover:text-fg">
            {CONTACT_EMAIL}
          </a>
        </div>
      </footer>
    </div>
  );
}

// One numbered clause: a heading and its paragraphs or lists.
export function Clause({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-[19px] font-medium text-fg">{title}</h2>
      {children}
    </section>
  );
}

// A bulleted list inside a clause.
export function List({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc space-y-2 pl-5 marker:text-muted2">{children}</ul>;
}

// The contact address as a link, for use inside clause text.
export function ContactLink() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className="text-fg underline underline-offset-4">
      {CONTACT_EMAIL}
    </a>
  );
}

// Shared building blocks for the landing page sections.

import { VENUE, type VenueId } from "./content";

export const sectionClass = "frame-cross border-b border-line px-6 py-24 sm:px-14 sm:py-32";

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden className={`btn-arrow ${className}`}>
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  magnetic = false,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  size?: "sm" | "md";
  magnetic?: boolean;
}) {
  const pad = size === "sm" ? "px-4 py-2" : "px-6 py-3";
  return (
    <a href={href} data-magnetic={magnetic || undefined} className={`btn btn-${variant} ${pad}`}>
      <span className="relative">{children}</span>
      <Arrow className="relative" />
    </a>
  );
}

// "01 — The problem" style eyebrow plus a split-line headline and optional lede.
export function SectionHeader({
  index,
  label,
  title,
  lede,
  className = "",
}: {
  index: string;
  label: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={`grid gap-8 lg:grid-cols-[1fr_minmax(0,22rem)] lg:items-end ${className}`}>
      <div>
        <p className="label flex items-baseline gap-3" data-reveal>
          <span className="tabular-nums text-muted2">{index}</span>
          {label}
        </p>
        <h2 className="h-section mt-6 max-w-4xl" data-split>
          {title}
        </h2>
      </div>
      {lede && (
        <p className="text-[15px] leading-relaxed text-muted lg:pb-2" data-reveal>
          {lede}
        </p>
      )}
    </header>
  );
}

// Venue mark. Monograms for all four, as in the mobile app, so the set is consistent.
// A venue's own logo in a small chip. Decorative: the venue's name sits beside it
// wherever it is used. Size it with a `size-*` class.
export function VenueLogo({ id, className = "size-7" }: { id: VenueId; className?: string }) {
  const { src, bleed } = VENUE[id].logo;
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 rounded-[28%] border border-line-strong bg-[#0d0f12] bg-center bg-no-repeat ${className}`}
      style={{ backgroundImage: `url(${src})`, backgroundSize: bleed ? "cover" : "62%" }}
    />
  );
}

// A lime check mark. Decorative unless `label` says what it stands for.
export function Tick({ label, className = "" }: { label?: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`shrink-0 ${className}`}
    >
      <path d="M3.5 8.5l3 3 6-7" stroke="var(--color-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

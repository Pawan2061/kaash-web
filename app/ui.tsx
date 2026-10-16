// Shared building blocks for the landing page sections. See DESIGN_SYSTEM.md.

// The page column: one max width and one gutter scale for every section.
export const container = "mx-auto w-full max-w-[1200px] px-5 sm:px-10 lg:px-16";

// Vertical rhythm between chapters.
const chapterPad = "py-[clamp(5rem,9.5vw,8.5rem)]";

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
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  size?: "sm" | "md";
}) {
  const pad = size === "sm" ? "h-9 px-4 text-[13px]" : "h-12 px-6";
  return (
    <a href={href} className={`btn btn-${variant} ${pad}`}>
      {children}
      <Arrow />
    </a>
  );
}

// The brand heartbeat as a divider: two hairlines meeting at the blip. Draws in
// once on scroll (Animations adds .is-in to [data-rule]). `lg` is the closing
// sign-off: a taller blip, ink lines.
export function HeartbeatRule({ size = "md", className = "" }: { size?: "md" | "lg"; className?: string }) {
  const lg = size === "lg";
  return (
    <div data-rule aria-hidden className={`hb-rule flex items-center ${className}`}>
      <span className={`hb-line h-px flex-1 ${lg ? "bg-fg" : "bg-line"}`} />
      <svg
        viewBox="0 0 120 28"
        width={lg ? 240 : 120}
        height={lg ? 56 : 28}
        fill="none"
        className="shrink-0 overflow-visible"
      >
        <path d="M0 14H36M84 14H120" stroke={lg ? "var(--color-fg)" : "var(--color-line)"} vectorEffect="non-scaling-stroke" />
        <path
          className="hb-blip"
          pathLength={1}
          d="M36 14H46L52 3L60 23L68 7L74 14H84"
          stroke={lg ? "var(--color-fg)" : "var(--color-accent)"}
          strokeWidth={lg ? 0.75 : 1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`hb-line h-px flex-1 ${lg ? "bg-fg" : "bg-line"}`} />
    </div>
  );
}

// A chapter of the page: full-bleed band (dark by default, or paper), an
// optional heartbeat rule on top, and the page column inside.
export function Chapter({
  id,
  ref,
  tone = "dark",
  rule = true,
  className = "",
  innerClassName = "",
  children,
}: {
  id?: string;
  ref?: React.Ref<HTMLElement>;
  tone?: "dark" | "paper";
  rule?: boolean;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} ref={ref} className={`relative ${tone === "paper" ? "theme-paper" : ""} ${className}`}>
      {rule && tone === "dark" && (
        <div className={container}>
          <HeartbeatRule />
        </div>
      )}
      <div className={`${container} ${chapterPad} ${innerClassName}`}>{children}</div>
    </section>
  );
}

// Chapter opener: mono eyebrow, a serif statement, an optional lede.
// `center` is the default — one idea, stated plainly, then the proof below it.
export function ChapterHeader({
  index,
  label,
  title,
  lede,
  align = "center",
  className = "",
}: {
  index: string;
  label: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  align?: "center" | "start";
  className?: string;
}) {
  const center = align === "center";
  return (
    <header className={`${center ? "mx-auto max-w-4xl text-center" : "max-w-3xl"} ${className}`}>
      <p className="eyebrow" data-reveal>
        <span className="text-muted2">{index}</span>
        <span className="mx-2.5 text-muted2">/</span>
        {label}
      </p>
      <h2 className="display-lg mt-6" data-split>
        {title}
      </h2>
      {lede && (
        <p className={`lede mt-6 max-w-[38rem] ${center ? "mx-auto" : ""}`} data-reveal>
          {lede}
        </p>
      )}
    </header>
  );
}

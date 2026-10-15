// The Kaash brand lockup: the app icon (lime tile, ink heartbeat) and the
// lowercase wordmark. The heartbeat re-traces when the lockup is hovered.

// The heartbeat as drawn in the app icon (viewBox 0 0 64 64).
const ICON_BEAT = "M7 35H21L25.5 17L33.5 48L39.5 25L43 35H57";

// The long heartbeat line from the mobile app (viewBox 0 0 236 40), used as a
// diagram motif rather than in the lockup.
const HEARTBEAT = "M1 22H80L87 8L96 35L106 13L116 22H235";
const RATIO = 236 / 40;

export function HeartbeatMark({ height = 16 }: { height?: number }) {
  return (
    <svg viewBox="0 0 236 40" height={height} width={height * RATIO} fill="none" aria-hidden className="overflow-visible">
      <path d={HEARTBEAT} stroke="var(--color-accent)" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// The app icon on its own.
export function LogoMark({ size = 22, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden className={`shrink-0 ${className}`}>
      <rect width="64" height="64" rx="15" fill="#c8f169" />
      <path
        className="logo-beat"
        pathLength={1}
        d={ICON_BEAT}
        fill="none"
        stroke="#0a0b0d"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ size = 22, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`logo-lockup inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={size} />
      <span className="font-brand font-bold lowercase tracking-[-0.03em] text-fg" style={{ fontSize: size * 0.86 }}>
        kaash
      </span>
    </span>
  );
}

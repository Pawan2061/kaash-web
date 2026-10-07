import { ImageResponse } from "next/og";
import { SITE } from "./content";

export const alt = SITE.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Pull a TTF subset from Google Fonts for just the glyphs we draw. If the fetch
// fails (offline build), the image still renders in the default font.
async function googleFont(family: string, weight: number, text: string) {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`,
    ).then((r) => r.text());
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!src) return null;
    return await fetch(src).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

// A price line that wicks once — the hero chart in miniature.
const CHART = Array.from({ length: 48 }, (_, i) => {
  const y = 150 - i * 1.4 + 14 * Math.sin(i * 0.5) + 6 * Math.sin(i * 1.3 + 1);
  return { x: i * 10, y: i === 33 ? y + 110 : y };
});
const LINE = CHART.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y.toFixed(1)}`).join(" ");

export default async function OpengraphImage() {
  const headline = "Trade perps.Earn the funding.Stay guarded.";
  const small = "CLEAR TO TRADEStock, gold & crypto perps · Non-custodial";
  const [display, brand, mono] = await Promise.all([
    googleFont("Geist", 500, headline),
    googleFont("Space+Grotesk", 700, "kaash"),
    googleFont("Geist+Mono", 400, small),
  ]);
  const fonts = [
    display && { name: "Geist", data: display, weight: 500 as const },
    brand && { name: "Space Grotesk", data: brand, weight: 700 as const },
    mono && { name: "Geist Mono", data: mono, weight: 400 as const },
  ].filter((f) => !!f);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#08090b",
          backgroundImage:
            "radial-gradient(60% 70% at 50% -20%, rgba(255,255,255,0.08), transparent 70%)",
          color: "#eef0f2",
          fontFamily: "Geist",
          position: "relative",
        }}
      >
        {/* chart, bottom right */}
        <svg
          width="560"
          height="300"
          viewBox="0 0 470 280"
          style={{ position: "absolute", right: 40, bottom: 70 }}
          fill="none"
        >
          <path d={LINE} stroke="#c8f169" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={CHART[47].x} cy={CHART[47].y} r="7" fill="#c8f169" />
        </svg>

        {/* wordmark */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span style={{ fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 44, letterSpacing: -1.5 }}>kaash</span>
          <svg width="130" height="22" viewBox="0 0 236 40" fill="none">
            <path
              d="M1 22H80L87 8L96 35L106 13L116 22H235"
              stroke="#c8f169"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* headline */}
        <div style={{ display: "flex", flexDirection: "column", fontSize: 84, fontWeight: 500, letterSpacing: -4, lineHeight: 1 }}>
          <span>Trade perps.</span>
          <span style={{ color: "rgba(238,240,242,0.62)" }}>Earn the funding.</span>
          <span>Stay guarded.</span>
        </div>

        {/* footer row */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: "Geist Mono", fontSize: 20 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 18px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.18)",
              background: "rgba(255,255,255,0.04)",
              color: "#eef0f2",
              letterSpacing: 2,
            }}
          >
            <div style={{ width: 10, height: 10, borderRadius: 99, background: "#c8f169" }} />
            CLEAR TO TRADE
          </div>
          <span style={{ color: "#9aa2ad" }}>Stock, gold & crypto perps · Non-custodial</span>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}

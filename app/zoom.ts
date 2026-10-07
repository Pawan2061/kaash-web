// The page renders under CSS `zoom` on wide screens (see globals.css). Measured
// geometry (pointer clientX/Y, getBoundingClientRect) comes back in zoomed
// pixels, while transforms and inline styles are written in unzoomed CSS pixels,
// so offsets measured from the DOM must be divided by this before use.
export function pageZoom() {
  if (typeof document === "undefined") return 1;
  return parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
}

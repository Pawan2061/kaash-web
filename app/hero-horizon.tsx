"use client";

import { useEffect, useRef } from "react";
import { HOME, createTape, priceAt, step, type Phase, type Sample, type Tape } from "./tape-engine";

// The scene behind the app in the hero frame: the live BTC tape as a 1-bit
// dithered landscape, running from the frame's left edge into the phone.
//
// One luminance field, thresholded through an 8×8 Bayer matrix at a fine cell,
// so every pixel is on or off:
//   - terrain: the mark is a ridge; below it, a body and receding strata fall
//     away into black. Past the live edge it carries on faintly behind the phones
//   - sky: a thin glow hugging the ridge
//   - the live edge: a light just before the phone — lime while healthy, amber
//     while the mark drifts, red as a print lands
//   - the cursor: a flashlight that brightens whatever terrain is under it
//   - a bad print: the ridge tears into a red canyon and a red shock ring
//     dissolves outward; the canyon scrolls away and cools back to bone
//   - on load the scene dithers in, pixels arriving in Bayer order
//
// Wiring, all through the DOM so the hero can stay a server component:
//   [data-horizon-target]   the element the line runs into (the phone)
//   [data-readout="…"]      kept current: mark, gap, guard
//   [data-guard-word]       flashes as each print is blocked
//   window "kaash:tape"     CustomEvent<TapeSignal> on every state change
//
// Rendered per cell into an ImageData, scaled up once with smoothing off. One
// rAF loop, paused offscreen and in hidden tabs; reduced motion gets a still.

export type TapeSignal = { state: "calm" | "drift" | "print"; pct: number };

const TICK_MS = 90;
const STEP = 6; // px between samples
const FIRST_WICK = 34; // ticks until the first live print
const BOOT_MS = 1800;
const SHOCK_MS = 1200;
const HOT_MS = 3400; // how long a canyon stays red, and "blocked" stays up
const SKY = 64; // px of glow above the ridge

// 8×8 Bayer matrix, normalised to (0, 1).
const BAYER = (() => {
  let m = [[0]];
  for (let n = 1; n < 8; n *= 2)
    m = [
      ...m.map((row) => [...row.map((v) => 4 * v), ...row.map((v) => 4 * v + 2)]),
      ...m.map((row) => [...row.map((v) => 4 * v + 3), ...row.map((v) => 4 * v + 1)]),
    ];
  return Float32Array.from(m.flat(), (v) => (v + 0.5) / 64);
})();

// "#rrggbb" → little-endian RGBA uint32 for an ImageData buffer.
function pack(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  return ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0;
}

const hash = (a: number, b: number, c: number) => {
  let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// Layout position of `el` inside `ancestor`, ignoring transforms (intro
// animations move things; the line aims at where they settle).
function offsetWithin(el: HTMLElement, ancestor: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== ancestor) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

const stateOf = (phase: Phase, hot: boolean): TapeSignal["state"] =>
  phase === "drift" ? "drift" : hot || phase === "print" ? "print" : "calm";

// Render inside a positioned element sized to the scene.
export function HeroHorizon({ price }: { price: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cvs = canvas.current;
    const host = cvs?.parentElement;
    const ctx = cvs?.getContext("2d");
    if (!cvs || !host || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const css = getComputedStyle(host);
    const v = (name: string) => css.getPropertyValue(name).trim();
    const INK = {
      bone: pack("#b9bdc4"),
      ridge: pack(v("--color-fg")),
      lime: pack(v("--color-accent")),
      amber: pack(v("--color-warn")),
      red: pack(v("--color-down")),
    };

    const off = document.createElement("canvas");
    const octx = off.getContext("2d")!;
    let img = octx.createImageData(1, 1);
    let buf = new Uint32Array(img.data.buffer);

    // ---- geometry -----------------------------------------------------------
    let W = 0;
    let H = 0;
    let cell = 2;
    let cols = 0;
    let rows = 0;
    let headX = 0;
    let base = 0; // ridge baseline (px)
    let amp = 0; // px per unit of tape y
    let depthT = new Float32Array(0); // luminance by depth below the ridge
    let skyT = new Float32Array(0); // luminance by height above the ridge
    let ridge = new Float32Array(0);
    let colInk = new Uint32Array(0);
    let colFade = new Float32Array(0); // 1 for the live past, dimmer for the projected future
    let tape: Tape = createTape(2);

    function layout() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = host!.clientWidth;
      H = host!.clientHeight;
      cvs!.width = Math.round(W * dpr);
      cvs!.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.imageSmoothingEnabled = false;

      cell = W < 640 ? 2 : 2.5;
      cols = Math.ceil(W / cell);
      rows = Math.ceil(H / cell);
      off.width = cols;
      off.height = rows;
      img = octx.createImageData(cols, rows);
      buf = new Uint32Array(img.data.buffer);
      ridge = new Float32Array(cols);
      colInk = new Uint32Array(cols);
      colFade = new Float32Array(cols);

      const target = host!.querySelector<HTMLElement>("[data-horizon-target]");
      if (target) {
        const t = offsetWithin(target, host!);
        headX = Math.max(W * 0.3, t.x - 30);
        base = t.y + target.offsetHeight * 0.36;
      } else {
        headX = W * 0.8;
        base = H * 0.45;
      }
      amp = Math.min(H * 0.55, 340);

      depthT = new Float32Array(H + 1);
      for (let d = 0; d <= H; d++) {
        if (d < 2.5) {
          depthT[d] = 1;
          continue;
        }
        const body = 0.5 * Math.exp(-d / (H * 0.16));
        const gap = 10 + d * 0.2; // strata spread out as they recede
        const strata = d % gap < 1.6 ? 0.6 * Math.exp(-d / (H * 0.5)) : 0;
        depthT[d] = Math.max(body, strata);
      }
      skyT = new Float32Array(H + 1);
      for (let d = 0; d <= H; d++) skyT[d] = d < SKY ? 0.16 * Math.exp(-d / 20) : 0;

      const capacity = Math.max(8, Math.ceil(headX / STEP) + 3);
      if (capacity !== tape.capacity) {
        tape = createTape(capacity, 7);
        tape.untilWick = FIRST_WICK;
      }
    }
    const yOf = (t: number) => base + (t - HOME) * amp;

    // ---- state & wiring -----------------------------------------------------
    const pointer = { x: 0, y: 0, on: false };
    let shock: { y: number; at: number; tick: number } | null = null;
    let ticks = 0;
    let signal: TapeSignal["state"] | null = null;

    const readout: Record<string, HTMLElement | undefined> = Object.fromEntries(
      Array.from(document.querySelectorAll<HTMLElement>("[data-readout]")).map((el) => [el.dataset.readout, el]),
    );
    const fmt = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    // Display gap in %: scaled so a wick reads like a real bad print (~−8%).
    const gapOf = (s: Sample) => (s.oracle - s.mark) * 18;

    function publish(now: number) {
      const s = tape.samples[tape.samples.length - 1];
      const gap = gapOf(s);
      if (readout.mark) readout.mark.textContent = fmt.format(priceAt(s.oracle, price) * (1 + gap / 100));
      if (readout.gap) readout.gap.textContent = `${gap >= 0 ? "+" : "−"}${Math.abs(gap).toFixed(2)}%`;

      // From the newest sample, not the engine's phase: the engine switches to
      // "print" a tick before the print sample exists.
      const next = stateOf(s.phase, shock !== null && now - shock.at < HOT_MS);
      if (next === signal) return;
      signal = next;
      if (readout.guard) {
        readout.guard.textContent = next === "drift" ? "Guard · review" : next === "print" ? "Guard · blocked" : "Guard armed";
        readout.guard.dataset.state = next;
      }
      const blocked = tape.samples.findLast((x) => x.blocked);
      window.dispatchEvent(
        new CustomEvent<TapeSignal>("kaash:tape", { detail: { state: next, pct: blocked ? gapOf(blocked) : 0 } }),
      );
    }

    function onEvent(e: ReturnType<typeof step>, now: number) {
      if (e !== "print") return;
      shock = { y: yOf(tape.samples[tape.samples.length - 1].mark), at: now, tick: ticks };
      const word = document.querySelector<HTMLElement>("[data-guard-word]");
      if (word) {
        word.classList.add("guard-pulse");
        window.setTimeout(() => word.classList.remove("guard-pulse"), 700);
      }
    }

    // ---- render -------------------------------------------------------------
    function render(now: number, frac: number) {
      const n = tape.samples.length;
      const latestId = tape.samples[n - 1].id;
      const boot = reduce ? 1 : Math.min(1, (now - start) / BOOT_MS);
      const bootL = boot * boot * (3 - 2 * boot); // smoothstep: pixels arrive in Bayer order

      // Per column: ridge height and the ink the terrain takes there.
      const shift = (1 - frac) * STEP;
      for (let c = 0; c < cols; c++) {
        const x = c * cell + cell / 2;
        // Past the live edge the land carries on behind the phones, faintly: the
        // history mirrored, so the app stands in a landscape rather than at a cliff.
        const future = x > headX;
        colFade[c] = future ? 0.38 : 1;
        const fi = future ? n - 1 - (x - headX + shift) / STEP : n - 1 - (headX + shift - x) / STEP;
        const i0 = Math.min(n - 1, Math.max(0, Math.floor(fi)));
        const i1 = Math.min(n - 1, i0 + 1);
        const t = Math.min(1, Math.max(0, fi - i0));
        const s0 = tape.samples[i0];
        const s1 = tape.samples[i1];
        ridge[c] = yOf(s0.mark + (s1.mark - s0.mark) * t);
        const s = t < 0.5 ? s0 : s1;
        const hot = !future && (latestId - s.id) * TICK_MS < HOT_MS;
        colInk[c] = hot && s.phase === "print" ? INK.red : hot && s.phase === "drift" ? INK.amber : INK.bone;
      }

      // The live edge, interpolated along the newest segment.
      const a = tape.samples[n - 2];
      const b = tape.samples[n - 1];
      const hy = yOf(a.mark + (b.mark - a.mark) * frac);
      const headInk = b.phase === "drift" ? INK.amber : b.phase === "print" ? INK.red : INK.lime;

      const shockAge = shock ? (now - shock.at) / SHOCK_MS : 2;
      const sx = shock ? headX - (ticks - shock.tick + frac) * STEP : 0;
      const sr = shockAge * 320;
      const seed = Math.floor(now / 70);

      for (let r = 0; r < rows; r++) {
        const y = r * cell + cell / 2;
        const rowOff = r * cols;
        const by = (r & 7) * 8;
        for (let c = 0; c < cols; c++) {
          const x = c * cell + cell / 2;
          const ry = ridge[c];
          let L = 0;
          let ink = INK.bone;

          if (y >= ry) {
            L = depthT[Math.min(H, (y - ry) | 0)] * colFade[c];
            ink = y - ry < 2.5 && colInk[c] === INK.bone ? INK.ridge : colInk[c];
          } else if (ry - y < SKY) {
            L = skyT[(ry - y) | 0] * colFade[c];
          }

          // The live edge: a light with a dithered halo.
          const hdx = x - headX;
          const hdy = y - hy;
          const hd2 = hdx * hdx + hdy * hdy;
          if (hd2 < 140 * 140) {
            const hd = Math.sqrt(hd2);
            const Ll = hd < 4 ? 1 : 0.8 * Math.exp(-hd / 30);
            if (Ll > L * 0.7) ink = headInk;
            if (Ll > L) L = Ll;
          }

          // Cursor flashlight: brightens what's there, never sprays into black.
          if (pointer.on && L > 0.02) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 140 * 140) L += 0.45 * Math.exp(-Math.sqrt(d2) / 50);
          }

          let threshold = BAYER[by + (c & 7)];

          // Shock ring from a bad print: red, dissolving into noise.
          if (shockAge < 1) {
            const dx = x - sx;
            const dy = y - shock!.y;
            const k = (Math.sqrt(dx * dx + dy * dy) - sr) / 14;
            if (k > -3 && k < 3) {
              const Ls = (1 - shockAge) * 0.9 * Math.exp(-k * k);
              if (Ls > L) {
                L = Ls;
                ink = INK.red;
                threshold = hash(c, r, seed);
              }
            }
          }

          buf[rowOff + c] = L * bootL > threshold ? ink : 0;
        }
      }

      octx.putImageData(img, 0, 0);
      ctx!.clearRect(0, 0, W, H);
      ctx!.drawImage(off, 0, 0, cols * cell, rows * cell);
    }

    // ---- loop ---------------------------------------------------------------
    let start = performance.now();
    let lastTick = start;
    let frame = 0;
    let visible = true;

    function loop(now: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      let k = 0;
      while (now - lastTick >= TICK_MS && k++ < 4) {
        lastTick += TICK_MS;
        ticks++;
        onEvent(step(tape), now);
        publish(now);
      }
      if (now - lastTick > TICK_MS * 4) lastTick = now; // after a stall, don't fast-forward
      // Clamp: after a stall the tick catch-up is capped, so the raw fraction can
      // exceed 1 and would index past the newest sample.
      render(now, Math.min(1, (now - lastTick) / TICK_MS));
      frame = requestAnimationFrame(loop);
    }
    const resume = () => {
      if (reduce || frame || !visible || document.hidden) return;
      lastTick = performance.now();
      frame = requestAnimationFrame(loop);
    };
    const still = () => {
      publish(performance.now());
      render(performance.now(), 1);
    };

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.on = e.pointerType === "mouse" && !reduce;
    };
    const onLeave = () => {
      pointer.on = false;
    };

    layout();
    if (reduce) still();
    const ro = new ResizeObserver(() => {
      layout();
      if (reduce) still();
    });
    ro.observe(host);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    io.observe(host);
    const onVisibility = () => resume();
    document.addEventListener("visibilitychange", onVisibility);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    start = performance.now();
    resume();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [price]);

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label="A dithered landscape drawn from a live BTC chart, running into the Kaash app. Every few seconds a bad print tears through it and the app reports it blocked."
      className="pointer-events-none absolute inset-0 size-full"
    />
  );
}

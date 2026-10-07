"use client";

import { useEffect, useRef } from "react";
import { pageZoom } from "./zoom";

// The footer signature: "kaash" drawn in market characters on a canvas. Glyphs
// flicker like a live order book; near the cursor they scramble fast and light
// up in the brand lime. Static (no flicker, no cursor) under reduced motion.

const GLYPHS = "0123456789$%+-.";
const CELL_W = 9;
const CELL_H = 14;
const RADIUS = 110;

export function AsciiMark() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const mono = css.getPropertyValue("--font-geist-mono").trim() || "monospace";
    const brand = css.getPropertyValue("--font-space-grotesk").trim() || "sans-serif";

    let cols = 0;
    let rows = 0;
    let mask: Uint8Array = new Uint8Array(0);
    let chars: string[] = [];
    let heat: Float32Array = new Float32Array(0);
    let dpr = 1;
    const pointer = { x: -9999, y: -9999 };
    let frame = 0;
    let visible = false;
    let last = 0;

    const pick = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

    function layout() {
      if (!el || !ctx) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = w * dpr;
      el.height = h * dpr;
      cols = Math.floor(w / CELL_W);
      rows = Math.floor(h / CELL_H);
      if (cols < 1 || rows < 1) return; // not laid out yet; the ResizeObserver retries

      // Rasterise the wordmark at cell resolution and keep the inked cells.
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d")!;
      o.fillStyle = "#fff";
      o.textAlign = "center";
      o.textBaseline = "alphabetic";
      // cells are taller than wide, so draw the word squashed vertically
      o.setTransform(1, 0, 0, CELL_W / CELL_H, 0, 0);
      let size = rows * (CELL_H / CELL_W) * 1.18;
      o.font = `700 ${size}px ${brand}`;
      const textW = o.measureText("kaash").width;
      if (textW > cols * 0.96) {
        size *= (cols * 0.96) / textW;
        o.font = `700 ${size}px ${brand}`;
      }
      o.fillText("kaash", cols / 2, (rows * (CELL_H / CELL_W)) * 0.86);
      const data = o.getImageData(0, 0, cols, rows).data;
      mask = new Uint8Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) mask[i] = data[i * 4 + 3] > 110 ? 1 : 0;
      chars = Array.from({ length: cols * rows }, pick);
      heat = new Float32Array(cols * rows);
      draw();
    }

    function draw() {
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cols * CELL_W, rows * CELL_H);
      ctx.font = `11px ${mono}`;
      ctx.textBaseline = "top";
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const h = heat[i];
          if (mask[i]) {
            ctx.fillStyle = h > 0.02 ? `rgba(200,241,105,${0.35 + h * 0.65})` : "rgba(238,240,242,0.42)";
            ctx.fillText(chars[i], c * CELL_W, r * CELL_H);
          } else if (h > 0.05) {
            ctx.fillStyle = `rgba(238,240,242,${h * 0.22})`;
            ctx.fillText(chars[i], c * CELL_W, r * CELL_H);
          } else if ((c + r * 3) % 7 === 0) {
            ctx.fillStyle = "rgba(238,240,242,0.05)";
            ctx.fillText("·", c * CELL_W, r * CELL_H);
          }
        }
      }
    }

    function tick(t: number) {
      frame = requestAnimationFrame(tick);
      if (!visible || t - last < 33) return;
      last = t;
      const pc = pointer.x / CELL_W;
      const pr = pointer.y / CELL_H;
      const rc = RADIUS / CELL_W;
      for (let i = 0; i < chars.length; i++) {
        const c = i % cols;
        const r = (i / cols) | 0;
        const dx = (c - pc) / rc;
        const dy = ((r - pr) * CELL_H) / CELL_W / rc;
        const near = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
        heat[i] = Math.max(near, heat[i] * 0.9);
        if (Math.random() < (mask[i] ? 0.015 : 0) + heat[i] * 0.5) chars[i] = pick();
      }
      draw();
    }

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const z = pageZoom();
      pointer.x = (e.clientX - r.left) / z;
      pointer.y = (e.clientY - r.top) / z;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
    };

    const ro = new ResizeObserver(layout);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    document.fonts.ready.then(() => {
      layout();
      ro.observe(el);
      if (reduce) return;
      io.observe(el);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      frame = requestAnimationFrame(tick);
    });

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden className="block h-[clamp(9rem,24vw,19rem)] w-full" />;
}

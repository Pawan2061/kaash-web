"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { pageZoom } from "./zoom";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Drives the page-wide animations from data attributes, so the sections stay server
// components and the page is fully visible if this never runs.
//
//   [data-intro]        hero entrance, played once on load in document order
//   [data-hero-title]   the h1; its lines rise out of a mask
//   [data-split]        section headlines; lines rise out of a mask on scroll
//   [data-reveal]       fade + lift on scroll
//   [data-spotlight]    gets --mx/--my from the pointer for the .spotlight glow
//   [data-parallax]     drifts by value (yPercent) while scrolling through
//   [data-magnetic]     leans toward the cursor while hovered
export function Animations() {
  useGSAP(() => {
    const root = document.documentElement;

    // The scroll-progress bar is a position indicator, not decoration, so it runs
    // even with reduced motion.
    gsap.to(".scroll-progress", {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
    });

    // Cursor spotlight on cards.
    const spots = gsap.utils.toArray<HTMLElement>("[data-spotlight]");
    const onSpot = (e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      const r = el.getBoundingClientRect();
      const z = pageZoom();
      el.style.setProperty("--mx", `${(e.clientX - r.left) / z}px`);
      el.style.setProperty("--my", `${(e.clientY - r.top) / z}px`);
    };
    spots.forEach((el) => el.addEventListener("pointermove", onSpot));

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set("[data-intro]", { autoAlpha: 1 });
      root.classList.add("anim-done");
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // ---- Hero intro -------------------------------------------------------
      const intro = gsap.timeline({
        defaults: { ease: "expo.out" },
        onComplete: () => root.classList.add("anim-done"),
      });
      const title = document.querySelector<HTMLElement>("[data-hero-title]");
      const rest = gsap.utils.toArray<HTMLElement>("[data-intro]").filter((el) => el !== title);
      gsap.set(rest, { autoAlpha: 0, y: 24 });
      if (title) {
        gsap.set(title, { autoAlpha: 1 });
        SplitText.create(title, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            intro.from(self.lines, { yPercent: 110, duration: 1.3, stagger: 0.11 }, 0.15),
        });
      }
      // Drop the finished transform: left in place it blurs small text inside and
      // makes fixed children size to the element instead of the screen.
      intro.to(rest, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.07, clearProps: "transform" }, 0.45);
      if (title) intro.call(() => title.classList.add("is-in"), [], 1.1);
      // The phone has finished its entrance by now, so the venue cards can appear.
      intro.call(() => root.classList.add("cards-in"), [], 1.25);

      // ---- Section headlines ------------------------------------------------
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }),
        });
      });

      // ---- Marker highlights in section headlines ---------------------------
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        if (!el.querySelector(".marker")) return;
        ScrollTrigger.create({ trigger: el, start: "top 70%", once: true, onEnter: () => el.classList.add("is-in") });
      });

      // ---- Scroll reveals ---------------------------------------------------
      gsap.set("[data-reveal]", { autoAlpha: 0, y: 32 });
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 90%",
        once: true,
        onEnter: (els) =>
          gsap.to(els, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08 }),
      });

      // ---- Magnetic buttons -------------------------------------------------
      gsap.utils.toArray<HTMLElement>("[data-magnetic]").forEach((el) => {
        const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
        const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
        el.addEventListener("pointermove", (e) => {
          const r = el.getBoundingClientRect();
          const z = pageZoom();
          x(((e.clientX - (r.left + r.width / 2)) / z) * 0.3);
          y(((e.clientY - (r.top + r.height / 2)) / z) * 0.4);
        });
        el.addEventListener("pointerleave", () => {
          x(0);
          y(0);
        });
      });

      // ---- Parallax ---------------------------------------------------------
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.to(el, {
          yPercent: Number(el.dataset.parallax),
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    });

    return () => spots.forEach((el) => el.removeEventListener("pointermove", onSpot));
  });

  return null;
}

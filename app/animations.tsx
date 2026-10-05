"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Drives the page-wide animations from data attributes, so the sections stay server
// components and the page is fully visible if this never runs.
export function Animations() {
  useGSAP(() => {
    // The scroll-progress bar tracks the whole document and should run even with
    // reduced motion (it is a position indicator, not decoration).
    gsap.to(".scroll-progress", {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
    });

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Marquees: the track holds two copies of its content, so -50% loops without a seam.
      gsap.utils.toArray<HTMLElement>("[data-marquee]").forEach((track) => {
        gsap.to(track, {
          xPercent: -50,
          duration: Number(track.dataset.marquee),
          ease: "none",
          repeat: -1,
        });
      });

      // Scroll reveals.
      gsap.set("[data-reveal]", { autoAlpha: 0, y: 28 });
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 90%",
        once: true,
        onEnter: (els) =>
          gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.08 }),
      });

      // Generic scroll parallax: [data-parallax="<yPercent>"] drifts as it scrolls through.
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        gsap.to(el, {
          yPercent: Number(el.dataset.parallax),
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    });
  });

  return null;
}

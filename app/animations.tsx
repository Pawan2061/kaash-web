"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Drives every animation on the page from data attributes, so the sections stay server
// components and the page is fully visible if this never runs.
export function Animations() {
  useGSAP(() => {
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

      // Hero chart: draw the line left to right, then flag the wick.
      gsap
        .timeline({ delay: 0.2 })
        .from("[data-hero-clip]", { attr: { width: 0 }, duration: 2.6, ease: "none" })
        .from("[data-hero-wick]", { autoAlpha: 0, y: 8, duration: 0.4 }, 1.95)
        .from("[data-hero-check]", { autoAlpha: 0, y: -8, duration: 0.5 }, 2.2)
        .from("[data-hero-dot]", { autoAlpha: 0, scale: 0, duration: 0.3 }, 2.6)
        .fromTo(
          "[data-hero-pulse]",
          { scale: 1, autoAlpha: 0.7 },
          { scale: 3.2, autoAlpha: 0, duration: 1.4, ease: "power1.out", repeat: -1 },
          2.7,
        );
      gsap.to("[data-hero-square]", {
        autoAlpha: 0.25,
        duration: 1.6,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        stagger: { each: 0.35, from: "random" },
      });
    });
  });

  return null;
}

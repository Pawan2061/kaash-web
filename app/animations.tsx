"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Drives the page-wide animations from data attributes, so the sections stay server
// components and the page is fully visible if this never runs. The vocabulary is
// deliberately small — see DESIGN_SYSTEM.md › Motion before adding to it.
//
// (The hero entrance, [data-intro], is pure CSS — see globals.css.)
//   [data-split]        chapter statements; lines rise out of a mask on scroll
//   [data-reveal]       fade + lift on scroll
//   [data-rule]         heartbeat rule draws in on scroll (CSS, via .is-in)
//   [data-count]        number counts up from 0 on scroll (data-count = target)
export function Animations() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: reduce)", () => {
      document.querySelectorAll("[data-rule]").forEach((el) => el.classList.add("is-in"));
    });

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // ---- Chapter statements -----------------------------------------------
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

      // ---- Heartbeat rules --------------------------------------------------
      gsap.utils.toArray<HTMLElement>("[data-rule]").forEach((el) => {
        ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: () => el.classList.add("is-in") });
      });

      // ---- Scroll reveals ---------------------------------------------------
      gsap.set("[data-reveal]", { autoAlpha: 0, y: 24 });
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 92%",
        once: true,
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08 }),
      });

      // ---- Count-ups --------------------------------------------------------
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        const o = { v: 0 };
        el.textContent = "0";
        gsap.to(o, {
          v: target,
          duration: 1.6,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: () => {
            el.textContent = String(Math.round(o.v));
          },
        });
      });
    });
  });

  return null;
}

"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { NAV_LINKS, WAITLIST_URL } from "./content";
import { Logo } from "./logo";
import type { Price } from "./prices";
import { Arrow } from "./ui";
import { pageZoom } from "./zoom";

gsap.registerPlugin(useGSAP);

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const pct = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 2, signDisplay: "always" });

// Floating pill nav.
//   - transparent at the top; tightens into frosted glass once you scroll
//   - slides away while you scroll down, comes back the moment you scroll up
//   - a pill glides under whichever link you hover, resting on the section in view
//   - a live price chip cycles through the markets; no prices, no chip
//   - the CTA is magnetic; on phones the links fold into an animated sheet
export function Nav({ prices }: { prices: Price[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const list = useRef<HTMLUListElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const cta = useRef<HTMLAnchorElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  // Scroll state: compact after 24px, hide on the way down, show on the way up.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 480);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const sections = NAV_LINKS.map((l) => document.querySelector(l.href)).filter((el): el is Element => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(`#${e.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  // Cycle the live price chip.
  useEffect(() => {
    if (prices.length < 2) return;
    const id = setInterval(() => setTick((t) => (t + 1) % prices.length), 3200);
    return () => clearInterval(id);
  }, [prices.length]);

  // Glide the indicator pill to the hovered link, else the active one.
  const target = hover ?? current;
  useGSAP(
    () => {
      const ul = list.current;
      const el = target ? ul?.querySelector<HTMLElement>(`a[href="${target}"]`) : null;
      if (!ul || !el || !pill.current) {
        if (pill.current && gsap.getProperty(pill.current, "opacity") !== 0) gsap.to(pill.current, { autoAlpha: 0, duration: 0.25 });
        return;
      }
      // Measure against the list itself: each link's offsetParent is its <li>, so
      // offsetLeft would always be ~0 and park the pill on the first link.
      const left = (el.getBoundingClientRect().left - ul.getBoundingClientRect().left) / pageZoom();
      gsap.to(pill.current, {
        x: left,
        width: el.offsetWidth,
        autoAlpha: 1,
        duration: 0.5,
        ease: "expo.out",
      });
    },
    { dependencies: [target, scrolled] },
  );

  // Magnetic CTA.
  useEffect(() => {
    const el = cta.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const z = pageZoom();
      x(((e.clientX - (r.left + r.width / 2)) / z) * 0.25);
      y(((e.clientY - (r.top + r.height / 2)) / z) * 0.35);
    };
    const leave = () => {
      x(0);
      y(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  // Mobile sheet: stagger the links in, lock scroll, close on Escape.
  useGSAP(
    () => {
      if (!open) return;
      gsap.from("[data-sheet-item]", { y: 24, autoAlpha: 0, duration: 0.6, ease: "expo.out", stagger: 0.05 });
    },
    { scope: sheet, dependencies: [open] },
  );
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const live = prices[tick];

  return (
    <header
      data-intro
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 transition-transform duration-500 ease-[var(--ease-out-expo)] ${
        hidden && !open ? "-translate-y-[120%]" : ""
      }`}
    >
      <nav
        aria-label="Primary"
        className={`pointer-events-auto relative flex w-full items-center justify-between gap-4 rounded-full border transition-[max-width,background-color,border-color,padding,box-shadow] duration-500 ease-[var(--ease-out-expo)] ${
          scrolled || open
            ? "max-w-[900px] border-white/10 bg-[#0d0f12]/70 py-2 pl-5 pr-2 shadow-[0_16px_50px_-16px_rgb(0_0_0/0.9),inset_0_1px_0_rgb(255_255_255/0.06)] backdrop-blur-xl backdrop-saturate-150"
            : "max-w-[1100px] border-transparent py-3 pl-4 pr-3"
        }`}
      >
        <a href="#top" aria-label="Kaash home" className="shrink-0">
          <Logo height={15} textClass="text-[1.35rem]" />
        </a>

        <ul ref={list} onMouseLeave={() => setHover(null)} className="relative hidden items-center text-[13px] md:flex">
          <span
            ref={pill}
            aria-hidden
            className="invisible absolute left-0 top-0 h-full w-0 rounded-full border border-white/[0.06] bg-white/[0.07] opacity-0"
          />
          {NAV_LINKS.map((link) => (
            <li key={link.href} className="relative">
              <a
                href={link.href}
                onMouseEnter={() => setHover(link.href)}
                onFocus={() => setHover(link.href)}
                onBlur={() => setHover(null)}
                aria-current={current === link.href ? "true" : undefined}
                className={`block whitespace-nowrap px-3.5 py-1.5 transition-colors duration-300 ${
                  target === link.href ? "text-fg" : "text-muted hover:text-fg"
                }`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {live && (
            <a
              href="#venues"
              aria-label="Hyperliquid mainnet prices"
              className="hidden h-9 items-center gap-2 overflow-hidden rounded-full border border-line bg-bg/50 px-3 font-mono text-[11px] tabular-nums lg:flex"
            >
              <span className="live-dot shrink-0" aria-hidden />
              <span key={live.symbol} className="flex animate-[nav-tick_0.5s_var(--ease-out-expo)] items-center gap-2 leading-none">
                <span className="text-fg">{live.symbol}</span>
                <span className="text-muted">{usd.format(live.price)}</span>
                <span className={live.change < 0 ? "text-down" : "text-up"}>{pct.format(live.change)}</span>
              </span>
            </a>
          )}
          <a ref={cta} href={WAITLIST_URL} className="btn btn-primary px-4 py-2 text-[13px]">
            <span className="relative">
              <span className="sm:hidden">Notify me</span>
              <span className="max-sm:hidden">Get notified at launch</span>
            </span>
            <Arrow className="relative" />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-9 place-items-center rounded-full border border-line-strong md:hidden"
          >
            <span className="relative block h-2.5 w-4">
              <span
                className={`absolute left-0 h-px w-4 bg-fg transition-all duration-300 ${open ? "top-1/2 rotate-45" : "top-0"}`}
              />
              <span
                className={`absolute left-0 h-px w-4 bg-fg transition-all duration-300 ${open ? "top-1/2 -rotate-45" : "top-full"}`}
              />
            </span>
          </button>
        </div>
      </nav>

      {open && (
        <div
          ref={sheet}
          id="mobile-menu"
          className="pointer-events-auto fixed inset-0 -z-10 flex flex-col justify-between bg-bg/95 px-6 pb-10 pt-28 backdrop-blur-2xl md:hidden"
        >
          <ul>
            {NAV_LINKS.map((link, i) => (
              <li key={link.href} data-sheet-item className="border-b border-line">
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline gap-4 py-5 text-4xl font-medium tracking-tight text-fg"
                >
                  <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div data-sheet-item className="flex flex-col gap-4">
            {live && (
              <p className="flex items-center gap-2 font-mono text-xs tabular-nums text-muted">
                <span className="live-dot" aria-hidden /> {live.symbol} {usd.format(live.price)}{" "}
                <span className={live.change < 0 ? "text-down" : "text-up"}>{pct.format(live.change)}</span>
              </p>
            )}
            <a href={WAITLIST_URL} onClick={() => setOpen(false)} className="btn btn-primary justify-center py-4 text-base">
              <span className="relative">Get notified at launch</span>
              <Arrow className="relative" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

"use client";

import { useEffect, useState } from "react";
import { NAV_LINKS, WAITLIST_URL } from "./content";
import { Logo } from "./logo";
import { Arrow, container } from "./ui";

// The top bar: logo, three links, one call to action.
//   - transparent over the hero; a hairline and blur once the page scrolls
//   - tucks away while scrolling down, returns the moment you scroll up
//   - the link for the section in view is lit
//   - on phones the links fold into a full-screen sheet
export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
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

  // Mobile sheet: lock scroll, close on Escape.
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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 ease-[var(--ease-out-expo)] ${
        hidden && !open ? "-translate-y-full" : ""
      } border-b ${
        // No blur while the sheet is open: backdrop-filter would make the header
        // the containing block for the sheet's position: fixed.
        open ? "border-line bg-bg" : scrolled ? "border-line bg-bg/75 backdrop-blur-xl" : "border-transparent"
      }`}
    >
      <nav aria-label="Primary" className={`${container} flex h-16 items-center justify-between gap-6`}>
        <a href="#top" aria-label="Kaash home" className="shrink-0">
          <Logo />
        </a>

        <ul className="hidden items-center gap-8 text-[14px] md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                aria-current={current === link.href ? "true" : undefined}
                className={`transition-colors duration-300 ${current === link.href ? "text-fg" : "text-muted hover:text-fg"}`}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a href={WAITLIST_URL} className="btn btn-primary h-9 px-4 text-[14px]">
            Get early access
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
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-16 flex animate-[verdict-in_0.4s_var(--ease-out-expo)] flex-col justify-between bg-bg px-5 pb-10 pt-6 md:hidden"
        >
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.href} className="border-b border-line">
                <a href={link.href} onClick={() => setOpen(false)} className="block py-5 font-serif text-4xl tracking-[-0.02em]">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <a href={WAITLIST_URL} onClick={() => setOpen(false)} className="btn btn-primary h-14 text-base">
            Get early access
            <Arrow />
          </a>
        </div>
      )}
    </header>
  );
}

"use client";

import { forwardRef, useRef, useState } from "react";
import gsap from "gsap";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The waitlist email capture, shared by the hero and the closing CTA.
// ponytail: not wired to a backend yet — it validates and shows the success state.
type Props = { id: string; className?: string; size?: "md" | "lg"; cta?: string; autoFocus?: boolean; hint?: string };

export const EmailForm = forwardRef<HTMLDivElement, Props>(
  function EmailForm(
    { id, className = "", size = "md", cta = "Get early access", autoFocus = false, hint = "Invites go out in small batches. No spam." },
    ref,
  ) {
    const field = useRef<HTMLDivElement>(null);
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<"idle" | "error" | "done">("idle");
    const lg = size === "lg";

    function onSubmit(e: React.FormEvent) {
      e.preventDefault();
      if (!EMAIL.test(email)) {
        setStatus("error");
        gsap.fromTo(field.current, { x: -8 }, { x: 0, duration: 0.5, ease: "elastic.out(1,0.35)" });
        return;
      }
      setStatus("done");
    }

    if (status === "done") {
      return (
        <div
          ref={ref}
          role="status"
          className={`flex items-center gap-4 rounded-full border border-line-strong bg-panel/90 p-2 pr-6 backdrop-blur ${className}`}
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-fg text-accent-ink" aria-hidden>
            ✓
          </span>
          <p className="text-sm">
            You&apos;re on the list. <span className="text-muted">We&apos;ll email you when the next build ships.</span>
          </p>
        </div>
      );
    }

    return (
      <form onSubmit={onSubmit} noValidate className={className}>
        <div
          ref={(el) => {
            field.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          className={`relative flex items-center gap-2 rounded-full border bg-[#0c0e11]/90 p-1.5 backdrop-blur-xl transition-colors ${
            lg ? "pl-6" : "pl-5"
          } ${status === "error" ? "border-down" : "border-line-strong focus-within:border-white/35"}`}
        >
          <label htmlFor={id} className="sr-only">
            Email address
          </label>
          <input
            id={id}
            type="email"
            autoComplete="email"
            autoFocus={autoFocus}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === "error") setStatus("idle");
            }}
            placeholder="you@email.com"
            aria-invalid={status === "error"}
            aria-describedby={`${id}-hint`}
            className={`min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-muted2 focus-visible:outline-none ${lg ? "text-base" : "text-sm"}`}
          />
          <button type="submit" className={`btn btn-primary shrink-0 ${lg ? "px-6 py-3" : "px-5 py-2.5"}`}>
            <span className="relative">{cta}</span>
          </button>
        </div>
        <p id={`${id}-hint`} className={`mt-2.5 text-xs ${lg ? "text-center" : "pl-5"} ${status === "error" ? "text-down" : "text-muted2"}`}>
          {status === "error" ? "Enter a valid email address." : hint}
        </p>
      </form>
    );
  },
);

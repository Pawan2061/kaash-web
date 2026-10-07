"use client";

import { forwardRef, useRef, useState } from "react";
import gsap from "gsap";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The waitlist email capture, shared by the hero and the closing CTA. Posts
// `{email}` as JSON to the site's own route (app/api/waitlist), or to
// NEXT_PUBLIC_WAITLIST_ENDPOINT when one is set. The route answers 503 while the
// waitlist is closed, and the form says so instead of pretending to subscribe.
const ENDPOINT = process.env.NEXT_PUBLIC_WAITLIST_ENDPOINT ?? "/api/waitlist";

type Status = "idle" | "invalid" | "sending" | "done" | "failed" | "closed";
const MESSAGE: Partial<Record<Status, string>> = {
  invalid: "Enter a valid email address.",
  sending: "Sending…",
  failed: "That did not go through. Try again.",
  closed: "The waitlist is not open yet.",
};

type Props = {
  id: string;
  className?: string;
  size?: "md" | "lg";
  cta?: string;
  autoFocus?: boolean;
  hint?: string;
  /** Called with the email after a successful signup. The caller then shows the confirmation, and the form stays as it is. */
  onDone?: (email: string) => void;
};

export const EmailForm = forwardRef<HTMLDivElement, Props>(
  function EmailForm(
    { id, className = "", size = "md", cta = "Notify me", autoFocus = false, hint = "One email when the app ships.", onDone },
    ref,
  ) {
    const field = useRef<HTMLDivElement>(null);
    const [email, setEmail] = useState("");
    const [status, setStatus] = useState<Status>("idle");
    const problem = status === "invalid" || status === "failed" || status === "closed";
    const lg = size === "lg";

    async function onSubmit(e: React.FormEvent) {
      e.preventDefault();
      if (status === "sending") return;
      if (!EMAIL.test(email)) {
        setStatus("invalid");
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
          gsap.fromTo(field.current, { x: -8 }, { x: 0, duration: 0.5, ease: "elastic.out(1,0.35)" });
        return;
      }
      setStatus("sending");
      try {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        if (res.ok && onDone) {
          setStatus("idle");
          onDone(email);
        } else setStatus(res.ok ? "done" : res.status === 503 ? "closed" : "failed");
      } catch {
        setStatus("failed");
      }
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
            You&apos;re on the list. <span className="text-muted">One email when the app ships.</span>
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
          } ${problem ? "border-down" : "border-line-strong focus-within:border-white/35"}`}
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
              if (status !== "sending") setStatus("idle");
            }}
            placeholder="you@email.com"
            aria-invalid={status === "invalid"}
            aria-describedby={`${id}-hint`}
            className={`min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-muted2 focus-visible:outline-none ${lg ? "text-base" : "text-sm"}`}
          />
          <button type="submit" disabled={status === "sending"} className={`btn btn-primary shrink-0 ${lg ? "px-6 py-3" : "px-5 py-2.5"}`}>
            <span className="relative">{cta}</span>
          </button>
        </div>
        <p
          id={`${id}-hint`}
          aria-live="polite"
          className={`mt-2.5 text-xs ${lg ? "text-center" : "pl-5"} ${problem ? "text-down" : "text-muted2"}`}
        >
          {MESSAGE[status] ?? hint}
        </p>
      </form>
    );
  },
);

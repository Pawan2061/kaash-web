# Kaash web — design system

The landing page follows one idea, taken from the product itself:

> **Calm app. Loud only when something is wrong.**

The page is quiet: near-black, monochrome, lots of space. Colour shows up only
as a signal, and motion only when it explains something. Every rule below
serves that idea. Read this before adding a colour, a size, a component or an
animation.

Tokens live in `app/globals.css`. Shared building blocks live in `app/ui.tsx`.

---

## 1. Colour

Roles come from the mobile app's "signal" theme, so web and app read as one
product.

| Token | Dark | Paper | Use |
|---|---|---|---|
| `bg` | `#08090b` | `#ecebe6` | Page and chapter background |
| `panel` | `#101216` | `#e4e3dd` | Cards, demos |
| `raised` | `#171a1f` | `#f4f3ef` | Inputs, nested surfaces, card hover |
| `line` / `line-strong` | `#1f2329` / `#2e333c` | `#d4d2ca` / `#b9b7ae` | Hairlines, borders |
| `fg` | `#eef0f2` | `#0b0c0e` | Text, primary button |
| `muted` / `muted2` | `#9aa2ad` / `#7a828e` | `#50535a` / `#686b72` | Body copy, captions (both pass 4.5:1) |
| `accent` = `up` | `#c8f169` lime | `#4a7300` | **Signal: live, clear, healthy** |
| `warn` | `#f5b84b` | `#9a6200` | **Signal: review, drifting** |
| `down` | `#ff6b5b` | `#c23a2b` | **Signal: danger, blocked, liquidated** |

Rules:
- **Lime, amber and red are signals, never decoration.** No lime buttons, lime
  borders "for brand", or coloured section backgrounds. If you can't say what
  the colour is telling the user, use `fg`/`muted`.
- Venue logos are shown in greyscale (`.logo-mono`) and get their colour back
  on hover.
- Light is allowed, colour washes are not. A hero can have one soft white
  radial from above (≤ 6% alpha), and that's it.
- Never hardcode hex or `white/…` in components. Use the tokens (`bg-fg/[0.08]`,
  `border-line`, `var(--color-fg)` in SVG/canvas) so a component works on paper too.

### Paper chapters

`<Chapter tone="paper">` (or the `.theme-paper` class) re-points every token to
bone stock and ink. The page uses exactly **two**: the Wick story (02) and the
closing CTA. That gives the page a rhythm: dark, paper, dark, paper. Don't add a
third without removing one.

## 2. Typography

| Role | Class | Face | Size |
|---|---|---|---|
| Hero statement | `.display-xl` | Newsreader 400 | `clamp(3rem, 7.4vw, 6.75rem)` |
| Chapter statement | `.display-lg` | Newsreader 400 | `clamp(2.5rem, 5.4vw, 4.75rem)` |
| Card / sub-statement | `.display-md` | Newsreader 400 | `clamp(1.875rem, 3.2vw, 2.75rem)` |
| Eyebrow | `.eyebrow` | Geist Mono, uppercase, +0.08em | 12px |
| Lede | `.lede` | Geist | 17–19px, `muted` |
| Body | — | Geist | 15–16px |
| Data, tickers, labels | `font-mono` | Geist Mono, `tabular-nums` | 11–13px |
| Wordmark | `font-brand` | Space Grotesk 700 | — |

Rules:
- **Serif states, sans explains, mono measures.** Headlines and big figures
  (equity, funding %, stats) use the serif. Paragraphs use Geist. Prices and
  labels use mono.
- **One italic phrase per headline**, via `<em>`: the turn of the sentence
  (`One bad print can liquidate you. <em>Kaash sees it coming.</em>`).
- **The hero's one living word**: "guarded" (`<em data-guard-word>`) warms to
  lime each time the hero horizon catches a bad print. Nothing else on the page
  reacts like that.
- **The smallest text is 11px.** There is no page `zoom`, so sizes are real
  pixels.
- Use `text-wrap: balance` on statements (built into the display classes).

## 3. Layout and spacing

- **Column:** `container` from `ui.tsx` (`max-w-[1200px]`, gutters 20/40/64px).
  Every section uses it.
- **Chapters:** `<Chapter>` gives full-bleed bands, vertical rhythm of
  `clamp(5rem, 9.5vw, 8.5rem)`, and a heartbeat rule on top. Pass
  `rule={false}` when the chapter follows a paper chapter, because the tone change
  already divides it.
- **Chapter opener:** `<ChapterHeader index label title lede />`. It's centred by
  default: one idea, stated plainly, then the proof below. Use `align="start"` only
  in split layouts (FAQ).
- Header to demo: `mt-16 md:mt-20`. Between stacked cards: `gap-4`.
- **Radii:** 28px for major panels, 16px (`rounded-2xl`) for anything nested inside
  them, `rounded-full` for buttons, chips and inputs. No other radii.
- **Numbering:** chapters are `01`–`07` in page order. Renumber if you insert one.

## 4. Components

| Component | Where | Notes |
|---|---|---|
| `Chapter`, `ChapterHeader`, `container` | `ui.tsx` | The page skeleton. Use them. |
| `HeartbeatRule` | `ui.tsx` | The brand blip as a divider. `size="lg"` is the closing sign-off. Draws in on scroll. |
| `ButtonLink`, `.btn-primary`, `.btn-ghost` | `ui.tsx`, CSS | Heights: 36px (nav), 48px (page), 56px (mobile sheet). One primary per view. |
| `.ring-hairline` | CSS | The panel edge: 1px, brighter at the top. Works on both tones. |
| `Logo`, `LogoMark` | `logo.tsx` | The app icon (lime tile, ink heartbeat) plus the Space Grotesk wordmark. The tile is always `#c8f169`, in any theme. The beat re-traces on hover. |
| `Nav` | `nav.tsx` | A 64px bar: logo, three links, one CTA. Transparent at the top; hairline and blur once scrolled. Keep it to three links. |
| `HeroHorizon` | `hero-horizon.tsx` + `tape-engine.ts` | See §6. |
| `EmailForm` | `email-form.tsx` | Theme-aware pill field. Shared by the hero and the closing CTA. |

Avoid: glassmorphism beyond the nav pill, gradient borders, glow shadows,
cursor spotlights, magnetic buttons, decorative grids and gutter animations. They
were all removed on purpose.

## 5. Motion

One easing everywhere: `--ease-out-expo` (`cubic-bezier(0.16, 1, 0.3, 1)`).

The page-wide vocabulary is declared as data attributes and run by
`animations.tsx`, so sections stay server components:

| Attribute | Effect |
|---|---|
| `data-intro` | Hero entrance: **pure CSS** (`intro-in`), staggered with `--d`. It plays at first paint and never waits on hydration. |
| `data-split` | Chapter statement lines rise out of a mask on scroll |
| `data-reveal` | Fade + 24px lift on scroll |
| `data-rule` | Heartbeat rule draws in (`.is-in`) |
| `data-count` | Number counts up |

Rules:
- **Motion must explain something.** Allowed: entrances, a demo responding to
  input, and the hero tape telling its story. Not allowed: ambient drifting,
  parallax for its own sake, or anything that loops without meaning. The live dot
  and the ticker rails are the only always-on loops; they mean "live".
- **Drama is earned.** The hero's red canyon and shock ring happen once per bad
  print, because the bad print is the story.
- Every animation has a `prefers-reduced-motion` path that shows the final
  state. Canvas pieces render a still frame and still respond to their buttons.
- Content must be fully visible if JS never runs. Nothing above the fold may wait
  on JS to appear; a JS-gated intro once left the hero blank for seconds on a
  cold load.

## 6. The hero

**The app is the subject.** Kaash is a mobile app, and the hero exists to make
people want it:
1. A two-tone statement, left-aligned (`.display-lead`; the second sentence is
   muted and holds the living word *guarded*), then the lede, the App Store and
   Google Play "coming soon" badges as the call to action, and three trust points.
   There's no email field in the hero, because the store badges are the CTA. The
   statement carries the product inline: the six venue logos as an overlapping
   stack after "Every perp venue" (they pop in, then fan out and colour on hover),
   and the app icon before "app" (it snaps upright when a print is blocked).
2. A rounded frame holding the real app: the market screen front and centre and
   Kaash Check behind it, both bleeding off the bottom edge. Behind them is the
   dithered horizon (`hero-horizon.tsx`): the live tape as a landscape whose
   line runs into the phone.
3. The story plays on the phone. `phone-notice.tsx` listens for the horizon's
   `kaash:tape` events and shows a native-style notification ("Mark drifting
   from oracle" → "Bad print blocked"). One mono readout line sits at the
   frame's top-left, and the frame says "simulated feed".

### The horizon

- **The model** is `tape-engine.ts`: a pure, seeded mark/oracle walk. Every 5–10s
  it stages a bad print in three phases: drift (amber), print (red, flagged
  `blocked`) and recover.
- **The look:** every pixel comes from one luminance field thresholded through an
  8×8 Bayer matrix at a 2.5px cell (2px on phones), so every pixel is either on or off.
  - Ridge: the mark line, solid.
  - Terrain: a body that darkens fast, plus strata that spread out and fade.
  - Sky: a thin glow hugging the ridge, cut off before the copy.
  - Live edge: a lime light with a dithered halo; amber or red while a print is staged.
  - Cursor: a flashlight that raises density.
  - Bad print: a red canyon and a red shock ring that dissolves in noise. The
    canyon cools back to bone after ~3s.
- **Tuning it:** change the `depthT`/`skyT` tables, not the loop. Past the live
  edge the land continues at 38% (`colFade`), so the phones stand in it.
- **Performance:** it renders per cell into an `ImageData`, then one scaled
  `drawImage` with smoothing off. It pauses offscreen and in hidden tabs. Reduced
  motion gets a still frame.
- **Wiring:** the horizon aims at `[data-horizon-target]` (the phone). Centre
  that element with `calc()`, not a transform, because offsets are measured
  without transforms. It writes `[data-readout]` fields and flashes
  `[data-guard-word]`. Don't add more overlays to the frame.
- **Budget:** it holds 60fps at 1440px (16.7ms median frame interval in headless
  Chrome). Re-measure after changing the cell size.

## 7. Next.js conventions

- **Server components by default.** Client islands are limited to what needs
  state or the DOM: the hero CTA and tape, the demos, the nav, the FAQ, and the
  page animations.
- **Fonts:** load them through `next/font` in `layout.tsx` only. Newsreader is
  variable with the `opsz` axis. Don't add a family without removing one.
- **Images:** `next/image` with real `sizes`. Use `preload` (not the deprecated
  `priority`) only for above-the-fold images.
- **No new runtime dependencies** for visual effects. GSAP and canvas cover
  everything here.
- Before merging, run `pnpm lint && pnpm build` and check 390px, 768px and 1440px
  widths with reduced motion both on and off.

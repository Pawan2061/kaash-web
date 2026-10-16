// The hero tape's market model, kept pure so the renderer only draws.
//
// A mark/oracle pair walks along in normalised screen space (y: 0 = top,
// 1 = bottom). Every so often a bad print is staged in three phases:
//   drift   — the mark slides away from the oracle (what Kaash catches first)
//   print   — one bad print wicks the mark far below an unmoved oracle
//   recover — the mark snaps back to the oracle
// The print's first sample is flagged `blocked`: that is the order Kaash refused.

export type Phase = "calm" | "drift" | "print" | "recover";

export type Sample = {
  id: number;
  mark: number;
  oracle: number;
  phase: Phase;
  blocked: boolean;
};

export type TapeEvent = "drift" | "print" | null;

export type Tape = {
  samples: Sample[]; // oldest first
  capacity: number;
  oracle: number;
  phase: Phase;
  phaseTick: number;
  untilWick: number;
  nextId: number;
  rand: () => number;
};

const DRIFT_STEP = 0.012; // how far the mark slides per drift tick
const DRIFT_TICKS = 7;
const PRINT = [0.42, 0.18]; // the wick, then its tail
const RECOVER = [0.05, 0.012];
export const HOME = 0.42; // where the oracle likes to sit

// Small, fast, seedable PRNG so a given seed always tells the same story.
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const nextGap = (rand: () => number) => 60 + Math.floor(rand() * 60);

export function createTape(capacity: number, seed = 7): Tape {
  const rand = mulberry32(seed);
  const tape: Tape = {
    samples: [],
    capacity,
    oracle: HOME,
    phase: "calm",
    phaseTick: 0,
    // Stage the first wick so it sits mid-tape once the history is filled.
    untilWick: Math.max(1, Math.floor(capacity * 0.45)),
    nextId: 0,
    rand,
  };
  for (let i = 0; i < capacity; i++) step(tape);
  return tape;
}

// Ask for a bad print now (the next tick starts drifting). Ignored mid-wick.
export function trigger(tape: Tape) {
  if (tape.phase === "calm") tape.untilWick = 0;
}

// Advance one tick: push a sample and report the phase it started, if any.
export function step(tape: Tape): TapeEvent {
  const { rand } = tape;
  tape.oracle = clamp(tape.oracle + (rand() - 0.5) * 0.03 + (HOME - tape.oracle) * 0.04, 0.2, 0.6);
  const oracle = tape.oracle;

  let event: TapeEvent = null;
  if (tape.phase === "calm" && tape.untilWick <= 0) {
    tape.phase = "drift";
    tape.phaseTick = 0;
    event = "drift";
  }

  let mark = oracle + (rand() - 0.5) * 0.008;
  let blocked = false;
  const { phase, phaseTick: t } = tape;

  switch (phase) {
    case "calm":
      tape.untilWick--;
      break;
    case "drift":
      mark = oracle + (t + 1) * DRIFT_STEP;
      if (t + 1 >= DRIFT_TICKS) advance(tape, "print");
      break;
    case "print":
      mark = Math.min(0.97, oracle + PRINT[t]);
      blocked = t === 0;
      if (t === 0) event = "print";
      if (t + 1 >= PRINT.length) advance(tape, "recover");
      break;
    case "recover":
      mark = oracle + RECOVER[t];
      if (t + 1 >= RECOVER.length) {
        advance(tape, "calm");
        tape.untilWick = nextGap(rand);
      }
      break;
  }
  if (tape.phase === phase) tape.phaseTick++;

  tape.samples.push({ id: tape.nextId++, mark, oracle, phase, blocked });
  if (tape.samples.length > tape.capacity) tape.samples.shift();
  return event;
}

function advance(tape: Tape, phase: Phase) {
  tape.phase = phase;
  tape.phaseTick = 0; // step() only increments while the phase is unchanged
}

// Map a normalised y back to a price around `base`, so the HUD reads like a
// real BTC tape: higher on screen, higher price.
export const priceAt = (y: number, base: number) => base * (1 + (HOME - y) * 0.03);

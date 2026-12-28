/**
 * How long each part of one Work with me answer took.
 *
 * The first real answers on a laptop took 6.3 and 7.4 seconds, against a target
 * of under 3 to the first spoken word, and nothing in the code could say which
 * part of that was slow. Guessing which stage to optimise is how you speed up
 * the fast one.
 *
 * Every number here is measured on the clock that matters: the learner's, from
 * the moment they stop talking to the moment they hear a word.
 */
export interface StageTimes {
  /** Grabbing and encoding the screen frame in the browser. */
  readonly frame: number;
  /** The request on the wire, both ways, minus what the server spent working. */
  readonly upload: number;
  /** The model reading the screen and writing the answer. */
  readonly model: number;
  /** Clef checking that answer against the same picture. */
  readonly check: number;
  /** Bulbul speaking it, up to the first audible word. */
  readonly speak: number;
  /** End to end, from the question ending to the first spoken word. */
  readonly total: number;
}

export interface StageMarks {
  mark(stage: "frame" | "upload" | "speak", ms: number): void;
  fromServer(stages: { readonly model: number; readonly check: number }, roundTripMs: number): void;
  done(): StageTimes;
}

/** Starts a clock for one answer. */
export function startStageTimer(): StageMarks {
  const startedAt = Date.now();
  let frame = 0;
  let upload = 0;
  let model = 0;
  let check = 0;
  let speak = 0;

  return {
    mark(stage, ms) {
      if (stage === "frame") frame = ms;
      if (stage === "upload") upload = ms;
      if (stage === "speak") speak = ms;
    },
    fromServer(stages, roundTripMs) {
      model = stages.model;
      check = stages.check;
      // What is left after the server's own work is the wire and our own
      // JSON handling. Clamped at zero: clocks are not that precise.
      upload = Math.max(0, roundTripMs - stages.model - stages.check);
    },
    done() {
      return { frame, upload, model, check, speak, total: Date.now() - startedAt };
    },
  };
}

/** One line for the console, so a slow answer can be read at a glance. */
export function stageLine(times: StageTimes): string {
  const ms = (n: number): string => `${(n / 1000).toFixed(2)}s`;
  return [
    `frame ${ms(times.frame)}`,
    `upload ${ms(times.upload)}`,
    `model ${ms(times.model)}`,
    `clef ${ms(times.check)}`,
    `speak ${ms(times.speak)}`,
    `total ${ms(times.total)}`,
  ].join("  ");
}

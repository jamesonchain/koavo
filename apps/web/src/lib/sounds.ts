/**
 * Two sounds, and only two.
 *
 * One for a step passing, one for look again. They have to be different enough
 * to tell apart without looking, because a learner folding paper is looking at
 * the paper, not at the screen.
 *
 * Synthesised rather than loaded, for three reasons: they are a few hundred
 * bytes of code instead of two files to fetch, they still work with no network,
 * and they start with no delay, which matters when the whole point is that a
 * correction arrives the moment a check returns.
 *
 * Deliberately soft. A learner who has just got something wrong does not need
 * to be buzzed at.
 */

type Shape = { readonly hz: number; readonly startAt: number; readonly seconds: number };

/** Rising, two notes, like a small bell. Clearly "yes". */
const passShape: readonly Shape[] = [
  { hz: 659.25, startAt: 0, seconds: 0.16 }, // E5
  { hz: 987.77, startAt: 0.11, seconds: 0.26 }, // B5
];

/**
 * Falling, two notes, lower and rounder. Clearly not "yes", and clearly not an
 * error buzzer either: it means look again, not you have broken something.
 */
const lookAgainShape: readonly Shape[] = [
  { hz: 392.0, startAt: 0, seconds: 0.14 }, // G4
  { hz: 311.13, startAt: 0.12, seconds: 0.28 }, // E flat 4
];

let context: AudioContext | undefined;

function audioContext(): AudioContext | undefined {
  if (typeof window === "undefined") return undefined;
  const Ctor = window.AudioContext ?? (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return undefined;
  context ??= new Ctor();
  return context;
}

function play(shape: readonly Shape[], volume: number): void {
  const ctx = audioContext();
  if (!ctx) return;
  // A browser suspends the context until the page has been tapped. Resuming is
  // harmless when it is already running.
  void ctx.resume().catch(() => undefined);

  const now = ctx.currentTime;
  for (const note of shape) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    // A sine has no harsh edge, which is what makes this a chime and not a beep.
    osc.type = "sine";
    osc.frequency.value = note.hz;
    const start = now + note.startAt;
    const end = start + note.seconds;
    // Fade in and out, because a square edge on a sine still clicks.
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(end + 0.02);
  }
}

export type CoachSound = "pass" | "look_again";

/** Plays one of the two sounds. Silent when muted, and silent if the browser has no audio. */
export function playSound(sound: CoachSound, muted = false): void {
  if (muted) return;
  if (sound === "pass") play(passShape, 0.16);
  else play(lookAgainShape, 0.13);
}

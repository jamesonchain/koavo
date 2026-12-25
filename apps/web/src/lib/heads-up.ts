"use client";

import { grabFrame } from "./watcher";
import { screenFrameOptions } from "./frames";

/**
 * Heads up mode. Off by default. It watches quietly and, when the screen has
 * settled and actually changed, asks one cheap question: is there a clear
 * error here?
 *
 * Three rules it must never break. It does not speak while the learner is
 * speaking. It does not say the same thing twice. And it asks at most once
 * about any one screen, however long they stare at it.
 */
export interface HeadsUpOptions {
  readonly video: HTMLVideoElement;
  readonly sessionId: string;
  /** True while the learner is talking or the coach is. */
  readonly isBusy: () => boolean;
  readonly onError: () => void;
  /** How sure Clef must be before we say anything at all. */
  readonly threshold?: number;
}

/** Long enough that a glance never lands mid keystroke. */
const settleMs = 2_500;
/** Nothing is asked more often than this, whatever the screen does. */
const gapMs = 20_000;
const sampleWidth = 64;
const sampleHeight = 48;
/** Below this, the screen has not really changed. */
const changeThreshold = 2.5;

export class HeadsUp {
  private timer: number | undefined;
  private stopped = false;
  private lastAsked = 0;
  private asking = false;
  private lastSample: Uint8ClampedArray | undefined;
  private stillSince = 0;
  /** The screen we have already asked about, so we never ask twice. */
  private askedAbout: string | undefined;
  private readonly canvas = document.createElement("canvas");

  constructor(private readonly options: HeadsUpOptions) {
    this.canvas.width = sampleWidth;
    this.canvas.height = sampleHeight;
  }

  start(): void {
    this.stopped = false;
    this.tick();
  }

  stop(): void {
    this.stopped = true;
    if (this.timer !== undefined) window.clearTimeout(this.timer);
    this.timer = undefined;
  }

  private tick(): void {
    if (this.stopped) return;
    // Runs on a timer rather than a frame loop, because this tab is hidden
    // behind the learner's editor and must stay cheap.
    this.timer = window.setTimeout(() => {
      void this.look().finally(() => this.tick());
    }, 1_000);
  }

  private sample(): Uint8ClampedArray | undefined {
    const context = this.canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return undefined;
    const video = this.options.video;
    if (video.videoWidth === 0) return undefined;
    context.drawImage(video, 0, 0, sampleWidth, sampleHeight);
    return context.getImageData(0, 0, sampleWidth, sampleHeight).data;
  }

  private async look(): Promise<void> {
    if (this.stopped || this.asking) return;

    const sample = this.sample();
    if (!sample) return;
    const previous = this.lastSample;
    this.lastSample = sample;
    if (!previous) return;

    let total = 0;
    for (let i = 0; i < sample.length; i += 4) {
      total += Math.abs((sample[i] ?? 0) - (previous[i] ?? 0));
    }
    const change = total / (sample.length / 4);
    const key = this.fingerprint(sample);

    if (change > changeThreshold) {
      // Still moving. Wait for it to settle.
      this.stillSince = 0;
      return;
    }

    const now = Date.now();
    if (this.stillSince === 0) {
      this.stillSince = now;
      return;
    }
    if (now - this.stillSince < settleMs) return;
    if (now - this.lastAsked < gapMs) return;
    // Nobody is interrupted, and nothing is asked twice about one screen.
    if (this.options.isBusy()) return;
    if (this.askedAbout === key) return;

    this.asking = true;
    this.lastAsked = now;
    this.askedAbout = key;
    try {
      const frame = grabFrame(this.options.video, screenFrameOptions);
      if (this.stopped || frame === undefined) return;
      const response = await fetch("/api/work/glance", {
        method: "POST",
        headers: { "content-type": "application/json", "x-koavo-session": this.options.sessionId },
        body: JSON.stringify({ frame: frame.dataUrl }),
      });
      if (!response.ok) return;
      const data = (await response.json()) as { errorVisible?: number };
      const seen = data.errorVisible ?? 0;
      // Checked again, because they may have started talking while we asked.
      if (seen >= (this.options.threshold ?? 0.7) && !this.options.isBusy() && !this.stopped) {
        this.options.onError();
      }
    } catch {
      // A failed glance is not worth telling anyone about.
    } finally {
      this.asking = false;
    }
  }

  /** A coarse signature of the screen, enough to tell one from the next. */
  private fingerprint(sample: Uint8ClampedArray): string {
    let out = "";
    for (let i = 0; i < sample.length; i += 4 * 64) {
      out += String.fromCharCode(65 + Math.floor((sample[i] ?? 0) / 16));
    }
    return out;
  }
}

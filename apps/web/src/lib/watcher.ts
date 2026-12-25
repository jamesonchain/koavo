import { captureFrame, captureSharpest, type Frame, type FrameOptions } from "./frames";

/**
 * Watches the camera and works out when the learner has stopped to look at
 * their work, so nothing has to be pressed.
 *
 * Movement is measured between small copies of the frames. When movement was
 * high and then stays low, hands have settled and the work is worth a look.
 */
export interface WatcherOptions {
  readonly video: HTMLVideoElement;
  readonly frameOptions: FrameOptions;
  /** Called with a frame when the work looks ready to be judged. */
  readonly onReady: (frame: Frame) => void;
  /** Movement below this counts as still. Tuned against real video. */
  readonly stillThreshold?: number;
  /** How long it must stay still before we look. */
  readonly settleMs?: number;
  /** Never check more often than this, whatever the hands do. */
  readonly minGapMs?: number;
}

export type { Frame };

/** Mean absolute difference between two small greyscale frames, 0 to 255. */
export function movementBetween(a: ImageData, b: ImageData): number {
  if (a.width !== b.width || a.height !== b.height) return 255;
  let total = 0;
  const count = a.width * a.height;
  for (let i = 0; i < count; i += 1) {
    const ar = a.data[i * 4] ?? 0;
    const ag = a.data[i * 4 + 1] ?? 0;
    const ab = a.data[i * 4 + 2] ?? 0;
    const br = b.data[i * 4] ?? 0;
    const bg = b.data[i * 4 + 1] ?? 0;
    const bb = b.data[i * 4 + 2] ?? 0;
    const greyA = 0.299 * ar + 0.587 * ag + 0.114 * ab;
    const greyB = 0.299 * br + 0.587 * bg + 0.114 * bb;
    total += Math.abs(greyA - greyB);
  }
  return total / count;
}

export class Watcher {
  private timer: number | undefined;
  private previous: ImageData | undefined;
  private stillSince: number | undefined;
  private sawMovement = false;
  private lastCheckAt = 0;
  private busy = false;
  private readonly small: HTMLCanvasElement;

  private readonly stillThreshold: number;
  private readonly settleMs: number;
  private readonly minGapMs: number;

  constructor(private readonly options: WatcherOptions) {
    this.stillThreshold = options.stillThreshold ?? 2.2;
    this.settleMs = options.settleMs ?? 1200;
    this.minGapMs = options.minGapMs ?? 3000;
    this.small = document.createElement("canvas");
    this.small.width = 96;
    this.small.height = 72;
  }

  start(): void {
    if (this.timer !== undefined) return;
    // setInterval rather than requestAnimationFrame: the Koavo tab is often
    // hidden while the learner works, and animation frames stop when it is.
    this.timer = window.setInterval(() => void this.tick(), 160);
  }

  stop(): void {
    if (this.timer !== undefined) window.clearInterval(this.timer);
    this.timer = undefined;
    this.previous = undefined;
    this.stillSince = undefined;
    this.sawMovement = false;
  }

  /** Marks the outstanding check as finished, so the next one may run. */
  done(): void {
    this.busy = false;
  }

  /** The learner said "check it" or pressed the button. */
  async checkNow(): Promise<void> {
    if (this.busy) return;
    await this.take();
  }

  private sample(): ImageData | undefined {
    const context = this.small.getContext("2d", { willReadFrequently: true });
    if (!context) return undefined;
    const video = this.options.video;
    if (video.videoWidth === 0) return undefined;
    context.drawImage(video, 0, 0, this.small.width, this.small.height);
    return context.getImageData(0, 0, this.small.width, this.small.height);
  }

  private async take(): Promise<void> {
    this.busy = true;
    this.lastCheckAt = Date.now();
    this.stillSince = undefined;
    this.sawMovement = false;
    const frame = await captureSharpest(this.options.video, this.options.frameOptions);
    if (!frame) {
      this.busy = false;
      return;
    }
    this.options.onReady(frame);
  }

  private async tick(): Promise<void> {
    const current = this.sample();
    if (!current) return;
    const previous = this.previous;
    this.previous = current;
    if (!previous) return;

    const movement = movementBetween(previous, current);
    const now = Date.now();

    if (movement > this.stillThreshold) {
      this.sawMovement = true;
      this.stillSince = undefined;
      return;
    }

    this.stillSince ??= now;

    // Only look after movement, so a camera resting on an untouched table does
    // not ask the same question forever.
    if (!this.sawMovement) return;
    if (this.busy) return;
    if (now - this.stillSince < this.settleMs) return;
    if (now - this.lastCheckAt < this.minGapMs) return;

    await this.take();
  }
}

/** A single frame on demand, for the photo upload fallback and the studio. */
export function grabFrame(video: HTMLVideoElement, options: FrameOptions): Frame | undefined {
  return captureFrame(video, options);
}

import manifest from "./audio-manifest.json" with { type: "json" };

/**
 * Plays the coach's voice.
 *
 * Lines are spoken ahead of time and stored, so a correction starts the moment
 * a check returns. The next step's clips are fetched early. If a clip is
 * missing, the caption still shows, because a learner who cannot hear the
 * coach can still read it.
 */
export interface Clip {
  readonly text: string;
  readonly languageId: string;
  readonly speaker: string;
  readonly key?: string;
  readonly stepId?: string;
  /** Every lesson that says this line, so a per lesson voice check is honest. */
  readonly lessonIds?: readonly string[];
}

const clips = manifest.clips as Readonly<Record<string, Clip>>;

/**
 * Text and language to clip id. Built once.
 *
 * It used to be a scan over every clip on each lookup, which is 267 string
 * comparisons to play one sentence, on every correction, on a cheap phone.
 */
const byText = new Map<string, string>(
  Object.entries(clips).map(([id, clip]) => [`${clip.languageId}\u0000${clip.text}`, id]),
);

/** Finds the stored clip for a line, by what it says in that language. */
export function clipIdFor(text: string, languageId: string): string | undefined {
  return byText.get(`${languageId}\u0000${text}`);
}

/** How many lines we can speak in a language. Used by the page to be honest. */
export function storedLineCount(languageId: string, lessonId?: string): number {
  return Object.values(clips).filter((clip) => {
    if (clip.languageId !== languageId) return false;
    if (lessonId === undefined) return true;
    // A clip recorded before lesson ids were stored counts for every lesson,
    // because the alternative is calling a recorded lesson silent.
    return clip.lessonIds === undefined || clip.lessonIds.includes(lessonId);
  }).length;
}

export function clipUrl(id: string): string {
  return `/audio/${id}.mp3`;
}

export type SpeechState = "idle" | "speaking";

export interface SpeakerOptions {
  /** Called when speech starts and stops, so the screen can show it. */
  readonly onState?: (state: SpeechState) => void;
  /** Shown on screen while a line plays, so sound is never the only channel. */
  readonly onCaption?: (text: string) => void;
}

export class Speaker {
  private audio: HTMLAudioElement | undefined;
  private readonly preloaded = new Map<string, HTMLAudioElement>();
  private muted = false;
  // A plain field, not a constructor parameter property, so node can strip the
  // types off this file and run its unit test without a build step.
  private readonly options: SpeakerOptions;

  constructor(options: SpeakerOptions = {}) {
    this.options = options;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) this.stop();
  }

  isMuted(): boolean {
    return this.muted;
  }

  /** Fetch a line's audio before it is needed, so it starts without a wait. */
  preload(text: string, languageId: string): void {
    const id = clipIdFor(text, languageId);
    if (id === undefined || this.preloaded.has(id)) return;
    const audio = new Audio(clipUrl(id));
    audio.preload = "auto";
    this.preloaded.set(id, audio);
  }

  /**
   * Says one line. Anything already playing stops first: when the coach has
   * something new to say, the old sentence is no longer the right one.
   */
  async say(text: string, languageId: string): Promise<void> {
    this.stop();
    this.options.onCaption?.(text);
    if (this.muted) return;

    const id = clipIdFor(text, languageId);
    if (id === undefined) {
      // No stored clip. The caption carries the line instead of saying nothing.
      return;
    }

    const audio = this.preloaded.get(id) ?? new Audio(clipUrl(id));
    audio.currentTime = 0;
    this.audio = audio;
    this.options.onState?.("speaking");
    try {
      await audio.play();
      await new Promise<void>((resolve) => {
        const done = (): void => {
          audio.removeEventListener("ended", done);
          audio.removeEventListener("error", done);
          resolve();
        };
        audio.addEventListener("ended", done);
        audio.addEventListener("error", done);
      });
    } catch {
      // A browser that refuses to play without a tap is not an error the
      // learner needs to read. The caption is already on screen.
    } finally {
      if (this.audio === audio) {
        this.audio = undefined;
        this.options.onState?.("idle");
      }
    }
  }

  /** Stops at once, for when the learner starts talking. */
  stop(): void {
    const audio = this.audio;
    if (!audio) return;
    audio.pause();
    this.audio = undefined;
    this.options.onState?.("idle");
  }

  isSpeaking(): boolean {
    return this.audio !== undefined;
  }
}

import manifest from "./audio-manifest.json";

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
  readonly lesson?: string;
}

const clips = manifest.clips as Readonly<Record<string, Clip>>;

/** Finds the stored clip for a line, by what it says in that language. */
export function clipIdFor(text: string, languageId: string): string | undefined {
  for (const [id, clip] of Object.entries(clips)) {
    if (clip.languageId === languageId && clip.text === text) return id;
  }
  return undefined;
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

  constructor(private readonly options: SpeakerOptions = {}) {}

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

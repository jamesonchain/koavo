import { createHash } from "node:crypto";

/**
 * Every spoken line is stored under a hash of exactly what was said and who
 * said it, so the same sentence is never paid for twice. Changing a word
 * changes the hash, which is the point: the old clip stays, the new line is
 * generated once.
 */
export interface ClipKey {
  readonly text: string;
  readonly languageId: string;
  readonly speaker: string;
  readonly model: string;
}

export function clipId(key: ClipKey): string {
  const digest = createHash("sha256")
    .update(`${key.model}\n${key.speaker}\n${key.languageId}\n${key.text.trim()}`)
    .digest("hex");
  return `${key.languageId}-${digest.slice(0, 20)}`;
}

export function clipFileName(key: ClipKey, extension = "mp3"): string {
  return `${clipId(key)}.${extension}`;
}

/** What the web app reads to find a clip without asking the server. */
export interface AudioManifest {
  readonly generatedAt: string;
  readonly model: string;
  /** clip id to what it says, used for captions and for finding a clip by line. */
  readonly clips: Readonly<
    Record<
      string,
      {
        readonly text: string;
        readonly languageId: string;
        readonly speaker: string;
        readonly key?: string;
        /** The step the line belongs to, so the next step's clips load early. */
        readonly stepId?: string;
        /**
         * Every lesson that says this line. A shared line, such as the one for
         * finishing, belongs to more than one, and a lesson recorded in only
         * some languages needs this to say honestly whether it has a voice.
         */
        readonly lessonIds?: readonly string[];
      }
    >
  >;
}

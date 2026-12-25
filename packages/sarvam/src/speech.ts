import { z } from "zod";
import { SarvamAIClient } from "sarvamai";
import { sttCostRupees, ttsCostRupees } from "./cost.js";
import { callSarvam, type CallResult } from "./transport.js";

/**
 * Bulbul for speaking and Saaras for listening, both through the official
 * package. Step lines, fixes and hints are spoken ahead of time and stored, so
 * a correction plays the moment a check returns.
 */

function client(apiKey: string): SarvamAIClient {
  // The package defaults to https://api.sarvam.ai, which is where we want it.
  return new SarvamAIClient({ apiSubscriptionKey: apiKey });
}

export const ttsResponse = z.object({
  /** One base64 wav per chunk of text. */
  audios: z.array(z.string()).min(1),
  request_id: z.string().nullable().optional(),
});
export type TtsResponse = z.infer<typeof ttsResponse>;

export interface SpeakInput {
  readonly text: string;
  /** The code text to speech wants. Odia is od-IN here, not or-IN. */
  readonly languageCode: string;
  readonly speaker: string;
  readonly purpose: string;
  readonly pace?: number;
  /**
   * wav is the default and is large. Stored lesson audio uses mp3, because it
   * is committed and served from Vercel on every lesson.
   */
  readonly codec?: "wav" | "mp3";
}

/** Always set the model. Leaving it out silently falls back to bulbul:v3. */
export const ttsModel = "bulbul:v4-flash";

export async function speak(input: SpeakInput): Promise<CallResult<TtsResponse>> {
  if (input.text.length > 2500) throw new Error("Bulbul takes at most 2,500 characters at a time.");
  const body = {
    text: input.text,
    language_code: input.languageCode,
    speaker: input.speaker,
    model: ttsModel,
    ...(input.pace === undefined ? {} : { pace: input.pace }),
    ...(input.codec === undefined ? {} : { output_audio_codec: input.codec }),
  };
  return callSarvam({
    endpoint: "text-to-speech",
    model: ttsModel,
    body,
    purpose: input.purpose,
    schema: ttsResponse,
    note: `${input.languageCode}, ${input.text.length} characters, speaker ${input.speaker}`,
    live: async (config) =>
      client(config.apiKey).textToSpeech.convert({
        text: input.text,
        language_code: input.languageCode as never,
        speaker: input.speaker as never,
        model: ttsModel as never,
        ...(input.pace === undefined ? {} : { pace: input.pace }),
        ...(input.codec === undefined ? {} : { output_audio_codec: input.codec as never }),
      }),
    usageOf: () => ({ characters: input.text.length }),
    costOf: (usage) => ttsCostRupees(usage.characters ?? 0),
  });
}

export const sttResponse = z.object({
  transcript: z.string(),
  language_code: z.string().nullable().optional(),
  request_id: z.string().nullable().optional(),
});
export type SttResponse = z.infer<typeof sttResponse>;

export const sttModel = "saaras:v4";

export interface ListenInput {
  /** A wav or mp3 file. */
  readonly audio: Blob;
  readonly seconds: number;
  readonly purpose: string;
  /** Leave undefined for auto, so mixed Hindi and English works. */
  readonly languageCode?: string | undefined;
}

/**
 * The one shot transcriber, used for recorded answers and for tests. Live
 * speech goes through the realtime socket instead, which the API proxies so
 * the key stays off the browser.
 */
export async function listen(input: ListenInput): Promise<CallResult<SttResponse>> {
  const body = {
    model: sttModel,
    language_code: input.languageCode ?? "auto",
    bytes: input.audio.size,
    seconds: Math.round(input.seconds * 100) / 100,
  };
  return callSarvam({
    endpoint: "speech-to-text",
    model: sttModel,
    body,
    purpose: input.purpose,
    schema: sttResponse,
    note: `${input.seconds.toFixed(1)} seconds, ${input.languageCode ?? "auto"}`,
    live: async (config) =>
      client(config.apiKey).speechToText.transcribe({
        file: input.audio,
        model: sttModel,
        ...(input.languageCode === undefined ? {} : { language_code: input.languageCode as never }),
      }),
    usageOf: () => ({ audioSeconds: input.seconds }),
    costOf: (usage) => sttCostRupees(usage.audioSeconds ?? 0),
  });
}

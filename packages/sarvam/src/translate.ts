import { z } from "zod";
import { SarvamAIClient } from "sarvamai";
import { translateCostRupees } from "./cost.js";
import { callSarvam, type CallResult } from "./transport.js";

/**
 * Lessons are written in English and translated once, ahead of time, into the
 * learner's language. Nothing is translated live: a correction has to play at
 * once, so the words are already there and already spoken.
 */

export const translateResponse = z.object({
  translated_text: z.string(),
  source_language_code: z.string().nullable().optional(),
  request_id: z.string().nullable().optional(),
});
export type TranslateResponse = z.infer<typeof translateResponse>;

/** Sarvam Translate handles longer, more formal text than Mayura. */
export type TranslateModel = "mayura:v1" | "sarvam-translate:v1";

/**
 * The modes each model will actually accept, which is not what we assumed.
 *
 * sarvam-translate:v1 refuses anything but `formal`: asking it for
 * `modern-colloquial` comes back 400 with "Supported modes are: formal only".
 * Mayura takes the colloquial modes.
 *
 * We compared the two on four real lesson lines on 26 December 2026 and chose
 * Sarvam Translate. Mayura leaves English words in Latin script, which Bulbul
 * reads badly, and in those four lines it mistranslated one outright. See
 * docs/DECISIONS.md.
 */
export function defaultModeFor(model: TranslateModel): "formal" | "modern-colloquial" {
  return model === "sarvam-translate:v1" ? "formal" : "modern-colloquial";
}

export interface TranslateInput {
  readonly text: string;
  /** The code translate wants. Odia is od-IN here. */
  readonly targetLanguageCode: string;
  readonly sourceLanguageCode?: string;
  readonly model?: TranslateModel;
  /**
   * Left out, each model gets the mode it accepts. Sarvam Translate takes only
   * `formal`; the colloquial modes are Mayura's.
   */
  readonly mode?: "formal" | "modern-colloquial" | "classic-colloquial" | "code-mixed";
  readonly purpose: string;
}

export async function translate(input: TranslateInput): Promise<CallResult<TranslateResponse>> {
  const model = input.model ?? "sarvam-translate:v1";
  const source = input.sourceLanguageCode ?? "en-IN";
  const mode = input.mode ?? defaultModeFor(model);
  const body = {
    input: input.text,
    source_language_code: source,
    target_language_code: input.targetLanguageCode,
    model,
    mode,
  };

  return callSarvam({
    endpoint: "translate",
    model,
    body,
    purpose: input.purpose,
    schema: translateResponse,
    note: `${source} to ${input.targetLanguageCode}, ${input.text.length} characters`,
    live: async (config) =>
      new SarvamAIClient({ apiSubscriptionKey: config.apiKey }).text.translate({
        input: input.text,
        source_language_code: source as never,
        target_language_code: input.targetLanguageCode as never,
        model: model as never,
        mode: mode as never,
      }),
    usageOf: () => ({ characters: input.text.length }),
    costOf: (usage) => translateCostRupees(usage.characters ?? 0),
  });
}

/**
 * Translate obeys 60 requests a minute, so a whole lesson has to be paced.
 * This keeps a gap between calls rather than failing a run half way through.
 */
export async function translateMany(
  texts: readonly string[],
  input: Omit<TranslateInput, "text">,
  onProgress?: (done: number, total: number) => void,
): Promise<{ translations: string[]; rupees: number }> {
  const translations: string[] = [];
  let rupees = 0;
  const gapMs = 1100; // a little over one second, so 60 a minute is never hit
  for (let i = 0; i < texts.length; i += 1) {
    const text = texts[i];
    if (text === undefined) continue;
    const result = await translate({ ...input, text });
    translations.push(result.value.translated_text);
    rupees += result.rupees;
    onProgress?.(i + 1, texts.length);
    if (i < texts.length - 1 && !result.fromReplay) {
      await new Promise((resolve) => setTimeout(resolve, gapMs));
    }
  }
  return { translations, rupees };
}

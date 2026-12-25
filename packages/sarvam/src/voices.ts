/**
 * Which Bulbul voice speaks each language.
 *
 * The v3 short names such as `ishita` return 400 on `bulbul:v4-flash`. The live
 * list came from that error body on 25 December 2026; the docs page renders the
 * catalogue in a web component, so it cannot be read as text.
 *
 * Every voice here is an edtech, conversational or narration persona, because
 * the coach is a teacher sitting beside you, not an advertisement.
 */
export interface Voice {
  /** Our language id, from packages/shared/src/languages.ts */
  readonly languageId: string;
  /** The `speaker` value, lower case exactly as the API spells it. */
  readonly speaker: string;
  /** The `language_code` text to speech wants. Odia is od-IN here. */
  readonly languageCode: string;
}

export const teachingVoices: readonly Voice[] = [
  { languageId: "en", speaker: "ritu_en_edtech", languageCode: "en-IN" },
  { languageId: "hi", speaker: "ritu_hi_edtech", languageCode: "hi-IN" },
  { languageId: "bn", speaker: "roopa_bn_conversational", languageCode: "bn-IN" },
  { languageId: "gu", speaker: "pooja_gu_conversational", languageCode: "gu-IN" },
  { languageId: "kn", speaker: "chaitra_kn_conversation", languageCode: "kn-IN" },
  { languageId: "ml", speaker: "anagha_ml_companion", languageCode: "ml-IN" },
  { languageId: "mr", speaker: "ishita_mr_conversational", languageCode: "mr-IN" },
  { languageId: "od", speaker: "jyotirmayee_or_edtech", languageCode: "od-IN" },
  { languageId: "pa", speaker: "anand_pa_conversation", languageCode: "pa-IN" },
  { languageId: "ta", speaker: "meenakshi_ta_narration", languageCode: "ta-IN" },
  { languageId: "te", speaker: "kavitha_te_conversation", languageCode: "te-IN" },
];

/**
 * For a learner who mixes Hindi and English in one sentence, which is most of
 * our first users. Used when the chosen language is Hindi and the text holds
 * English words such as tag names or commands.
 */
export const codeMixedVoice: Voice = {
  languageId: "hi",
  speaker: "ishita_enhi_companion",
  languageCode: "hi-IN",
};

export function voiceFor(languageId: string): Voice {
  const found = teachingVoices.find((v) => v.languageId === languageId);
  if (!found) throw new Error(`No Bulbul voice is set for the language ${languageId}.`);
  return found;
}

/** True when a Hindi line carries Latin words, so the code mixed voice reads better. */
export function hasLatinWords(text: string): boolean {
  return /[A-Za-z]{2,}/.test(text);
}

export function voiceForLine(languageId: string, text: string): Voice {
  if (languageId === "hi" && hasLatinWords(text)) return codeMixedVoice;
  return voiceFor(languageId);
}

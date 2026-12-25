/**
 * Rupee cost of every Sarvam call we make. Rates are the public list prices
 * read from https://docs.sarvam.ai/api/getting-started/pricing on 25 December
 * 2026, free plan column, GST not included. Check them again before launch.
 */
export const tokenRatesPerMillion = {
  "clef": { input: 20, output: 0 },
  "sarvam-prism": { input: 4, output: 0 },
  "sarvam-105b": { input: 10, output: 25 },
  "sarvam-105b-conversations": { input: 10, output: 25 },
  "gemma4": { input: 35, output: 90 },
  "deepseekv4.1-flash-1214": { input: 14, output: 55 },
  "qwen38-27b": { input: 18, output: 230 },
  "glm5.3-flash": { input: 13.5, output: 45 },
} as const;

export type TokenModel = keyof typeof tokenRatesPerMillion;

/** Speech to text, rupees per minute of audio. */
export const sttRupeesPerMinute = 0.49;
/** Bulbul v4 Flash, rupees per 1,000 characters. */
export const ttsRupeesPerThousandChars = 2;
/** Translate, rupees per 1,000 characters. */
export const translateRupeesPerThousandChars = 2;

export interface Usage {
  readonly inputTokens?: number;
  readonly outputTokens?: number;
  readonly audioSeconds?: number;
  readonly characters?: number;
}

export function tokenCostRupees(model: TokenModel, usage: Usage): number {
  const rate = tokenRatesPerMillion[model];
  const input = (usage.inputTokens ?? 0) * rate.input;
  const output = (usage.outputTokens ?? 0) * rate.output;
  return (input + output) / 1_000_000;
}

export function sttCostRupees(audioSeconds: number): number {
  return (audioSeconds / 60) * sttRupeesPerMinute;
}

export function ttsCostRupees(characters: number): number {
  return (characters / 1000) * ttsRupeesPerThousandChars;
}

export function translateCostRupees(characters: number): number {
  return (characters / 1000) * translateRupeesPerThousandChars;
}

/** Sarvam bills in credits; 1 credit is 1 rupee of usage. */
export function rupeesToCredits(rupees: number): number {
  return rupees;
}

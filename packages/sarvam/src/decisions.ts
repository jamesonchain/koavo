import { z } from "zod";
import { tokenCostRupees, type TokenModel } from "./cost.js";
import { callSarvam, type CallResult } from "./transport.js";

/**
 * Clef and Sarvam Prism, both on POST /v2/systemone.
 *
 * We call this endpoint over HTTP rather than through the sarvamai package,
 * because its SystemOneRequest type has no `images` field in 1.1.25 and Clef
 * cannot look at a photo without one. See docs/DECISIONS.md.
 */

export const noulQuestion = z.object({
  type: z.literal("noul"),
  instructions: z.string().min(1),
  criteria: z.object({ true: z.string(), false: z.string() }).partial().optional(),
});

export const choiceQuestion = z.object({
  type: z.literal("choice"),
  instructions: z.string().min(1),
  /** Option id to the condition under which it applies. 1 to 255 options on Clef. */
  criteria: z.record(z.string()),
});

export const scoreQuestion = z.object({
  type: z.literal("score"),
  instructions: z.string().min(1),
  /** Clef wants an array, lowest level first. An object returns 422. */
  criteria: z.array(z.string()).min(1).max(10),
});

export const decisionQuestion = z.discriminatedUnion("type", [noulQuestion, choiceQuestion, scoreQuestion]);
export type DecisionQuestion = z.infer<typeof decisionQuestion>;

const noulAnswer = z.object({ type: z.literal("noul"), noul: z.number() });
const choiceAnswer = z.object({
  type: z.literal("choice"),
  choice: z.string(),
  confidence: z.number(),
  probabilities: z.record(z.number()),
});
const scoreAnswer = z.object({
  type: z.literal("score"),
  score: z.number(),
  confidence: z.number(),
  legend: z.record(z.string()),
  probabilities: z.record(z.number()),
});

export const decisionAnswer = z.discriminatedUnion("type", [noulAnswer, choiceAnswer, scoreAnswer]);
export type DecisionAnswer = z.infer<typeof decisionAnswer>;

export const decisionResponse = z.object({
  model: z.string(),
  answers: z.record(decisionAnswer),
  usage: z.object({ input_tokens: z.number(), output_tokens: z.number() }),
});
export type DecisionResponse = z.infer<typeof decisionResponse>;

export interface DecideInput {
  readonly model: Extract<TokenModel, "clef" | "sarvam-prism">;
  readonly state: string | Record<string, unknown> | unknown[];
  readonly questions: Record<string, DecisionQuestion>;
  /** Base64 data URIs only. A remote http link returns 400. Clef alone reads these. */
  readonly images?: readonly string[];
  readonly purpose: string;
  readonly timeoutMs?: number;
}

export async function decide(input: DecideInput): Promise<CallResult<DecisionResponse>> {
  if (input.images && input.images.length > 0 && input.model !== "clef") {
    throw new Error("Only Clef reads images. Sarvam Prism takes text alone.");
  }
  for (const image of input.images ?? []) {
    if (!image.startsWith("data:image/")) {
      throw new Error("Clef images must be base64 data URIs. A remote link returns 400.");
    }
  }

  const body = {
    model: input.model,
    state: input.state,
    questions: input.questions,
    ...(input.images && input.images.length > 0 ? { images: input.images } : {}),
  };

  return callSarvam({
    endpoint: "v2/systemone",
    model: input.model,
    body,
    purpose: input.purpose,
    schema: decisionResponse,
    ...(input.timeoutMs === undefined ? {} : { timeoutMs: input.timeoutMs }),
    note: `${input.model}, ${Object.keys(input.questions).length} questions, ${input.images?.length ?? 0} images`,
    live: async (config, signal) => {
      const response = await fetch(`${config.baseUrl}/v2/systemone`, {
        method: "POST",
        headers: { "api-subscription-key": config.apiKey, "content-type": "application/json" },
        body: JSON.stringify(body),
        signal,
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Sarvam /v2/systemone returned ${response.status}: ${text.slice(0, 400)}`);
      }
      return response.json();
    },
    usageOf: (r) => ({ inputTokens: r.usage.input_tokens, outputTokens: r.usage.output_tokens }),
    costOf: (usage) => tokenCostRupees(input.model, usage),
  });
}

/** The probability a noul answer is yes, or undefined if that question answered another type. */
export function noulOf(response: DecisionResponse, id: string): number | undefined {
  const answer = response.answers[id];
  return answer?.type === "noul" ? answer.noul : undefined;
}

import { z, type ZodType, type ZodTypeDef } from "zod";
import { tokenCostRupees, type TokenModel } from "./cost.js";
import { callSarvam, type CallResult } from "./transport.js";

/**
 * The chat models, on the OpenAI shaped /v2/chat/completions. Used for live
 * answers about the user's own screen, and for drafting new lessons.
 * `content` can come back empty, so every reply is checked with zod.
 */

export const chatResponse = z.object({
  id: z.string().optional(),
  model: z.string().optional(),
  choices: z
    .array(
      z.object({
        message: z.object({ role: z.string(), content: z.string().nullable() }),
        finish_reason: z.string().nullable().optional(),
      }),
    )
    .min(1),
  usage: z
    .object({ prompt_tokens: z.number(), completion_tokens: z.number() })
    .optional(),
});
export type ChatResponse = z.infer<typeof chatResponse>;

export interface ChatImage {
  /** Base64 data URI. Remote links are refused for the same reason as Clef. */
  readonly dataUrl: string;
}

export interface ChatTurn {
  readonly role: "system" | "user" | "assistant";
  readonly content: string;
  readonly images?: readonly ChatImage[];
}

export interface ChatInput {
  readonly model: TokenModel;
  readonly messages: readonly ChatTurn[];
  readonly purpose: string;
  readonly maxTokens?: number;
  readonly temperature?: number;
  readonly timeoutMs?: number;
  /** Ask for strict JSON. Needed for the answer shape in Work with me. */
  readonly json?: boolean;
}

function toApiMessages(messages: readonly ChatTurn[]): unknown[] {
  return messages.map((turn) => {
    if (!turn.images || turn.images.length === 0) {
      return { role: turn.role, content: turn.content };
    }
    return {
      role: turn.role,
      content: [
        { type: "text", text: turn.content },
        ...turn.images.map((image) => ({ type: "image_url", image_url: { url: image.dataUrl } })),
      ],
    };
  });
}

export async function chat(input: ChatInput): Promise<CallResult<ChatResponse>> {
  const body = {
    model: input.model,
    messages: toApiMessages(input.messages),
    ...(input.maxTokens === undefined ? {} : { max_tokens: input.maxTokens }),
    ...(input.temperature === undefined ? {} : { temperature: input.temperature }),
    ...(input.json === true ? { response_format: { type: "json_object" } } : {}),
  };

  return callSarvam({
    endpoint: "v2/chat/completions",
    model: input.model,
    body,
    purpose: input.purpose,
    schema: chatResponse,
    ...(input.timeoutMs === undefined ? {} : { timeoutMs: input.timeoutMs }),
    note: `${input.model}, ${input.messages.length} turns`,
    live: async (config, signal) => {
      const response = await fetch(`${config.baseUrl}/v2/chat/completions`, {
        method: "POST",
        headers: { "api-subscription-key": config.apiKey, "content-type": "application/json" },
        body: JSON.stringify(body),
        signal,
      });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Sarvam chat returned ${response.status}: ${text.slice(0, 400)}`);
      }
      return response.json();
    },
    usageOf: (r) => ({
      inputTokens: r.usage?.prompt_tokens ?? 0,
      outputTokens: r.usage?.completion_tokens ?? 0,
    }),
    costOf: (usage) => tokenCostRupees(input.model, usage),
  });
}

export function textOf(response: ChatResponse): string {
  return response.choices[0]?.message.content ?? "";
}

/**
 * Ask for JSON and check it against a schema. Retries once, because an empty
 * `content` is a documented outcome rather than a bug.
 */
export async function chatJson<T>(input: ChatInput, schema: ZodType<T, ZodTypeDef, unknown>): Promise<T> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const result = await chat({ ...input, json: true, purpose: `${input.purpose} (try ${attempt + 1})` });
    const text = textOf(result.value);
    if (text.trim() === "") continue;
    const parsed = schema.safeParse(JSON.parse(text));
    if (parsed.success) return parsed.data;
  }
  throw new Error(`${input.model} did not return the JSON shape asked for, after two tries.`);
}

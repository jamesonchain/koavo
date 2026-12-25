import type { ZodType } from "zod";
import { sarvamConfig, type SarvamConfig } from "./config.js";
import { DailyCapReachedError, MemoryLedger, type Ledger } from "./ledger.js";
import { MissingFixtureError, fixtureKey, readFixture, writeFixture } from "./replay.js";
import type { Usage } from "./cost.js";

/**
 * One seam for every Sarvam call. It picks live or replay, puts a time limit
 * on the call, checks the response with zod, works out the rupees and writes
 * them to the ledger. No other file may call Sarvam directly.
 */
export interface CallOptions<T> {
  /** A short stable name, used in the fixture file name and the ledger. */
  readonly endpoint: string;
  readonly model?: string | undefined;
  /** The exact request, which is also what the fixture is keyed by. */
  readonly body: unknown;
  /** Which part of the product is spending, for the cost report. */
  readonly purpose: string;
  readonly schema: ZodType<T>;
  readonly timeoutMs?: number;
  /** A human note saved beside the fixture, because image bodies are unreadable. */
  readonly note?: string;
  /** Does the real call. Only run in live mode. */
  readonly live: (config: SarvamConfig, signal: AbortSignal) => Promise<unknown>;
  readonly usageOf: (response: T) => Usage;
  readonly costOf: (usage: Usage) => number;
}

export interface CallResult<T> {
  readonly value: T;
  readonly usage: Usage;
  readonly rupees: number;
  readonly milliseconds: number;
  readonly fromReplay: boolean;
}

let defaultLedger: Ledger = new MemoryLedger();

export function setLedger(ledger: Ledger): void {
  defaultLedger = ledger;
}

export function getLedger(): Ledger {
  return defaultLedger;
}

export class SarvamTimeoutError extends Error {
  constructor(endpoint: string, ms: number) {
    super(`${endpoint} did not answer within ${ms} ms.`);
    this.name = "SarvamTimeoutError";
  }
}

export async function callSarvam<T>(options: CallOptions<T>): Promise<CallResult<T>> {
  const config = sarvamConfig();
  const key = fixtureKey(options.endpoint, options.body);
  const timeoutMs = options.timeoutMs ?? 20_000;
  const started = Date.now();

  if (config.mode === "replay") {
    const fixture = await readFixture<unknown>(config.fixtureDir, key);
    if (!fixture) throw new MissingFixtureError(key, options.endpoint);
    const value = options.schema.parse(fixture.response);
    const usage = options.usageOf(value);
    return { value, usage, rupees: options.costOf(usage), milliseconds: 0, fromReplay: true };
  }

  const spent = await defaultLedger.spentToday();
  if (spent >= config.dailyRupeeCap) throw new DailyCapReachedError(spent, config.dailyRupeeCap);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let raw: unknown;
  try {
    raw = await options.live(config, controller.signal);
  } catch (error) {
    if (controller.signal.aborted) throw new SarvamTimeoutError(options.endpoint, timeoutMs);
    throw error;
  } finally {
    clearTimeout(timer);
  }

  const milliseconds = Date.now() - started;
  const value = options.schema.parse(raw);
  const usage = options.usageOf(value);
  const rupees = options.costOf(usage);

  await defaultLedger.record({
    at: new Date(),
    endpoint: options.endpoint,
    model: options.model,
    inputTokens: usage.inputTokens ?? 0,
    outputTokens: usage.outputTokens ?? 0,
    audioSeconds: usage.audioSeconds ?? 0,
    characters: usage.characters ?? 0,
    rupees,
    milliseconds,
    purpose: options.purpose,
    ok: true,
  });

  await writeFixture(config.fixtureDir, key, {
    endpoint: options.endpoint,
    model: options.model,
    recordedAt: new Date().toISOString(),
    note: options.note ?? "",
    response: value,
  });

  return { value, usage, rupees, milliseconds, fromReplay: false };
}

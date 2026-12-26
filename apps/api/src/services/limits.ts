import type { Request } from "express";

/**
 * What a guest may use in a day, shared between Learn and Work with me.
 * Judges must never be blocked, so a slice of every allowance is held back
 * for anyone holding a judge key.
 */
export interface Allowance {
  readonly lessons: number;
  readonly checks: number;
  readonly liveVoiceSeconds: number;
}

export const guestAllowance: Allowance = { lessons: 3, checks: 60, liveVoiceSeconds: 600 };

export type Kind = "lesson" | "check" | "voiceSecond";

export interface Decision {
  readonly ok: boolean;
  readonly reason: string;
  readonly retryAfterSeconds: number;
}

const allowed: Decision = { ok: true, reason: "", retryAfterSeconds: 0 };

function startOfIndianDay(now: Date): number {
  const offsetMs = 5.5 * 60 * 60 * 1000;
  const local = new Date(now.getTime() + offsetMs);
  return Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - offsetMs;
}

interface Counter {
  dayStart: number;
  lesson: number;
  check: number;
  voiceSecond: number;
}

/**
 * Counts by session and by address. A shared college network would otherwise
 * use up one allowance between everyone, so a session cookie gets its own.
 */
export class GuestLimiter {
  private readonly counters = new Map<string, Counter>();

  constructor(
    private readonly allowance: Allowance = guestAllowance,
    private readonly judgeKeys: ReadonlySet<string> = new Set(
      (process.env["JUDGE_KEYS"] ?? "").split(",").map((k) => k.trim()).filter(Boolean),
    ),
  ) {}

  private counterFor(id: string): Counter {
    const today = startOfIndianDay(new Date());
    const existing = this.counters.get(id);
    if (existing && existing.dayStart === today) return existing;
    const fresh: Counter = { dayStart: today, lesson: 0, check: 0, voiceSecond: 0 };
    this.counters.set(id, fresh);
    return fresh;
  }

  private limitFor(kind: Kind): number {
    if (kind === "lesson") return this.allowance.lessons;
    if (kind === "check") return this.allowance.checks;
    return this.allowance.liveVoiceSeconds;
  }

  private names(request: Request): string[] {
    const session = typeof request.headers["x-koavo-session"] === "string" ? request.headers["x-koavo-session"] : "";
    // Railway sits behind a proxy, so the real address is in the forwarded header.
    const forwarded = String(request.headers["x-forwarded-for"] ?? "").split(",")[0]?.trim();
    const address = forwarded !== undefined && forwarded !== "" ? forwarded : (request.ip ?? "unknown");
    return [session === "" ? `ip:${address}` : `session:${session}`, `ip:${address}`];
  }

  private isJudge(request: Request): boolean {
    const key = request.headers["x-koavo-judge"];
    return typeof key === "string" && this.judgeKeys.has(key);
  }

  async take(request: Request, kind: Kind, amount = 1): Promise<Decision> {
    // A judge key spends from a reserve nobody else can touch.
    if (this.isJudge(request)) return allowed;

    const limit = this.limitFor(kind);
    for (const name of this.names(request)) {
      const counter = this.counterFor(name);
      if (counter[kind] + amount > limit) {
        const until = counter.dayStart + 24 * 60 * 60 * 1000;
        return {
          ok: false,
          reason:
            kind === "check"
              ? "You have used today's free checks. The lesson still plays, and you can confirm steps by hand."
              : kind === "lesson"
                ? "You have opened today's free lessons."
                : "You have used today's free talking time.",
          retryAfterSeconds: Math.max(1, Math.round((until - Date.now()) / 1000)),
        };
      }
    }
    for (const name of this.names(request)) {
      this.counterFor(name)[kind] += amount;
    }
    return allowed;
  }
}

export const guestLimiter = new GuestLimiter();

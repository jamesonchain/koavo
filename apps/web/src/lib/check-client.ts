import type { Evidence } from "@koavo/coach";

/**
 * Asks the server to look at a frame. The key lives there, not here.
 *
 * An answer about a step the learner has already left is thrown away by the
 * caller, and a request still in flight is cancelled when they move on, so
 * stale work never piles up.
 */
export interface CheckOutcome {
  readonly kind: "evidence";
  readonly evidence: Evidence;
  readonly milliseconds: number;
}

export interface SpokenOutcome {
  readonly kind: "evidence";
  readonly evidence: Evidence;
  readonly milliseconds: number;
  /** There was not enough speech to judge, so nothing was asked of a model. */
  readonly tooShort: boolean;
}

export interface CheckProblem {
  readonly kind: "paused" | "limit" | "offline" | "error";
  readonly message: string;
}

export type CheckResponse = CheckOutcome | CheckProblem;
export type SpokenResponse = SpokenOutcome | CheckProblem;

export async function requestCheck(
  body: { lessonId: string; stepId: string; frame: string; viewCount: number },
  signal: AbortSignal,
  sessionId: string,
): Promise<CheckResponse> {
  try {
    const response = await fetch("/api/coach/check", {
      method: "POST",
      headers: { "content-type": "application/json", "x-koavo-session": sessionId },
      body: JSON.stringify(body),
      signal,
    });

    if (response.status === 429) {
      const data = (await response.json()) as { error?: string };
      return { kind: "limit", message: data.error ?? "You have used today's free checks." };
    }
    if (response.status === 503) {
      return { kind: "paused", message: "Checking is paused for today. The lesson still plays." };
    }
    if (!response.ok) {
      return { kind: "error", message: "I could not look at that just now." };
    }

    const data = (await response.json()) as { ok: boolean; evidence?: Evidence; milliseconds?: number };
    if (!data.ok || !data.evidence) return { kind: "error", message: "I could not look at that just now." };
    return { kind: "evidence", evidence: data.evidence, milliseconds: data.milliseconds ?? 0 };
  } catch (error) {
    if (signal.aborted) return { kind: "error", message: "" };
    return {
      kind: "offline",
      message: "I have lost the connection, so I cannot check this step. The lesson will keep playing.",
      ...(error instanceof Error ? {} : {}),
    };
  }
}

/** The same, for a spoken step. The transcript goes up instead of a picture. */
export async function requestSpokenCheck(
  body: { lessonId: string; stepId: string; transcript: string; viewCount: number },
  signal: AbortSignal,
  sessionId: string,
): Promise<SpokenResponse> {
  try {
    const response = await fetch("/api/coach/check-spoken", {
      method: "POST",
      headers: { "content-type": "application/json", "x-koavo-session": sessionId },
      body: JSON.stringify(body),
      signal,
    });

    if (response.status === 429) {
      const data = (await response.json()) as { error?: string };
      return { kind: "limit", message: data.error ?? "You have used today's free checks." };
    }
    if (response.status === 503) {
      return { kind: "paused", message: "Checking is paused for today. The lesson still plays." };
    }
    if (!response.ok) return { kind: "error", message: "I could not check that just now." };

    const data = (await response.json()) as {
      ok: boolean;
      evidence?: Evidence;
      milliseconds?: number;
      tooShort?: boolean;
    };
    if (!data.ok || !data.evidence) return { kind: "error", message: "I could not check that just now." };
    return {
      kind: "evidence",
      evidence: data.evidence,
      milliseconds: data.milliseconds ?? 0,
      tooShort: data.tooShort === true,
    };
  } catch {
    if (signal.aborted) return { kind: "error", message: "" };
    return {
      kind: "offline",
      message: "I have lost the connection, so I cannot check this answer.",
    };
  }
}

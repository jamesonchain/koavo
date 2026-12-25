import { Router } from "express";
import { z } from "zod";
import { DailyCapReachedError } from "@koavo/sarvam";
import { checkStep, UnknownStepError } from "../services/check.js";
import { checkSpokenStep } from "../services/check-voice.js";
import { getLesson } from "../services/lessons.js";
import { guestLimiter } from "../services/limits.js";

/** A base64 data URI, which is the only image form Clef takes. */
const dataUri = z
  .string()
  .max(9_000_000, "That frame is too large to send.")
  .refine((v) => v.startsWith("data:image/"), "Frames must be base64 data URIs.");

const checkBody = z.object({
  lessonId: z.string().min(1).max(64),
  stepId: z.string().min(1).max(64),
  frame: dataUri,
  viewCount: z.number().int().min(1).max(5),
});

const spokenBody = z.object({
  lessonId: z.string().min(1).max(64),
  stepId: z.string().min(1).max(64),
  /** What Saaras wrote down. Long enough for a two minute answer. */
  transcript: z.string().min(1).max(8_000),
  viewCount: z.number().int().min(1).max(5),
});

export function coachRouter(): Router {
  const router = Router();

  router.get("/lessons/:id", async (request, response) => {
    const lesson = await getLesson(request.params.id ?? "");
    if (!lesson) {
      response.status(404).json({ ok: false, error: "No such lesson." });
      return;
    }
    response.json({ ok: true, lesson });
  });

  router.post("/coach/check", async (request, response) => {
    const parsed = checkBody.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? "That request is not valid." });
      return;
    }

    const allowed = await guestLimiter.take(request, "check");
    if (!allowed.ok) {
      response.status(429).json({ ok: false, error: allowed.reason, retryAfterSeconds: allowed.retryAfterSeconds });
      return;
    }

    try {
      const result = await checkStep(parsed.data);
      response.json({
        ok: true,
        evidence: result.evidence,
        milliseconds: result.milliseconds,
      });
    } catch (error) {
      if (error instanceof UnknownStepError) {
        response.status(404).json({ ok: false, error: error.message });
        return;
      }
      if (error instanceof DailyCapReachedError) {
        // Stored lessons keep working; only the live check is paused.
        response.status(503).json({ ok: false, error: "Checking is paused for today.", paused: true });
        return;
      }
      console.error("check failed", error instanceof Error ? error.message : "unknown");
      response.status(502).json({ ok: false, error: "I could not look at that just now." });
    }
  });

  router.post("/coach/check-spoken", async (request, response) => {
    const parsed = spokenBody.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? "That request is not valid." });
      return;
    }

    const allowed = await guestLimiter.take(request, "check");
    if (!allowed.ok) {
      response.status(429).json({ ok: false, error: allowed.reason, retryAfterSeconds: allowed.retryAfterSeconds });
      return;
    }

    try {
      const result = await checkSpokenStep(parsed.data);
      response.json({
        ok: true,
        evidence: result.evidence,
        milliseconds: result.milliseconds,
        tooShort: result.tooShort,
      });
    } catch (error) {
      if (error instanceof UnknownStepError) {
        response.status(404).json({ ok: false, error: error.message });
        return;
      }
      if (error instanceof DailyCapReachedError) {
        response.status(503).json({ ok: false, error: "Checking is paused for today.", paused: true });
        return;
      }
      console.error("spoken check failed", error instanceof Error ? error.message : "unknown");
      response.status(502).json({ ok: false, error: "I could not check that just now." });
    }
  });

  return router;
}

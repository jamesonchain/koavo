import { Router } from "express";
import { z } from "zod";
import { DailyCapReachedError } from "@koavo/sarvam";
import { draftLesson } from "../services/draft-lesson.js";
import { guestLimiter } from "../services/limits.js";

const draftBody = z.object({
  /** A few plain words. Long enough for a real skill, short enough to be one. */
  request: z.string().min(3).max(200),
});

export function draftRouter(): Router {
  const router = Router();

  router.post("/learn-anything/draft", async (request, response) => {
    const parsed = draftBody.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ ok: false, error: "Name the skill in a few plain words." });
      return;
    }

    // A draft costs about as much as a lesson, so it comes out of the same
    // allowance rather than being free and unlimited.
    const allowed = await guestLimiter.take(request, "lesson");
    if (!allowed.ok) {
      response.status(429).json({ ok: false, error: allowed.reason, retryAfterSeconds: allowed.retryAfterSeconds });
      return;
    }

    try {
      const outcome = await draftLesson(parsed.data.request);
      if (outcome.kind === "refused") {
        response.json({ ok: true, refused: true, reason: outcome.reason });
        return;
      }
      response.json({
        ok: true,
        refused: false,
        lesson: outcome.lesson,
        needsTests: outcome.needsTests,
      });
    } catch (error) {
      if (error instanceof DailyCapReachedError) {
        response.status(503).json({
          ok: false,
          error: "Writing new lessons is paused for today. The lessons already here still work.",
          paused: true,
        });
        return;
      }
      console.error("draft failed", error instanceof Error ? error.message : "unknown");
      response.status(502).json({ ok: false, error: "I could not write a lesson just now." });
    }
  });

  return router;
}

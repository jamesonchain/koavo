import { Router } from "express";
import { z } from "zod";
import { DailyCapReachedError } from "@koavo/sarvam";
import { makeRecap } from "../services/recap.js";
import { guestLimiter } from "../services/limits.js";

const recapBody = z.object({
  languageId: z.string().min(2).max(8),
  turns: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4_000),
        // Both default to false, so a client that does not send them gets no
        // recap rather than an invented one.
        trustworthy: z.boolean().optional(),
        confirmed: z.boolean().optional(),
      }),
    )
    .min(1)
    .max(40),
});

export function recapRouter(): Router {
  const router = Router();

  router.post("/work/recap", async (request, response) => {
    const parsed = recapBody.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ ok: false, error: "That request is not valid." });
      return;
    }

    const allowed = await guestLimiter.take(request, "check");
    if (!allowed.ok) {
      response.status(429).json({ ok: false, error: allowed.reason });
      return;
    }

    try {
      const recap = await makeRecap(parsed.data.turns, parsed.data.languageId);
      if (!recap) {
        response.json({ ok: true, recap: null });
        return;
      }
      response.json({ ok: true, recap });
    } catch (error) {
      if (error instanceof DailyCapReachedError) {
        response.status(503).json({ ok: false, error: "Recaps are paused for today.", paused: true });
        return;
      }
      console.error("recap failed", error instanceof Error ? error.message : "unknown");
      response.status(502).json({ ok: false, error: "I could not write the recap." });
    }
  });

  return router;
}

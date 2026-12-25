import { Router } from "express";
import { z } from "zod";
import { DailyCapReachedError, speak, voiceForLine } from "@koavo/sarvam";
import { languageById } from "@koavo/shared";
import { guestLimiter } from "../services/limits.js";

/**
 * Live speech, for answers that could not be written ahead of time.
 * Everything a lesson says is stored, so this is only ever used for a reply
 * to an open question.
 */
const sayBody = z.object({
  // Bulbul takes 2,500 characters. An answer is two or three sentences, so
  // this is far more than it should ever need.
  text: z.string().min(1).max(1200),
  languageId: z.string().min(2).max(5),
});

export function speechRouter(): Router {
  const router = Router();

  router.post("/speech/say", async (request, response) => {
    const parsed = sayBody.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ ok: false, error: "That request is not valid." });
      return;
    }
    const language = languageById(parsed.data.languageId);
    if (!language) {
      response.status(400).json({ ok: false, error: "I do not speak that language." });
      return;
    }

    const allowed = await guestLimiter.take(request, "check");
    if (!allowed.ok) {
      response.status(429).json({ ok: false, error: allowed.reason });
      return;
    }

    try {
      const voice = voiceForLine(language.id, parsed.data.text);
      const result = await speak({
        text: parsed.data.text,
        languageCode: voice.languageCode,
        speaker: voice.speaker,
        codec: "mp3",
        purpose: "live answer",
      });
      response.json({ ok: true, audio: result.value.audios[0] ?? "" });
    } catch (error) {
      if (error instanceof DailyCapReachedError) {
        response.status(503).json({ ok: false, error: "Speaking is paused for today." });
        return;
      }
      console.error("say failed", error instanceof Error ? error.message : "unknown");
      response.status(502).json({ ok: false, error: "I could not say that just now." });
    }
  });

  return router;
}

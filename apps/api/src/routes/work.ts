import { Router } from "express";
import { z } from "zod";
import { DailyCapReachedError } from "@koavo/sarvam";
import { askAboutScreen, spokenForm } from "../services/answer.js";
import { glanceForError } from "../services/check.js";
import { guestLimiter } from "../services/limits.js";
import { issueTicket } from "../services/tickets.js";

const glanceBody = z.object({
  frame: z
    .string()
    .max(9_000_000)
    .refine((v) => v.startsWith("data:image/"), "Frames must be base64 data URIs."),
});

const askBody = z.object({
  question: z.string().min(1).max(1000),
  frame: z.string().max(9_000_000).refine((v) => v.startsWith("data:image/"), "Frames must be base64 data URIs."),
  context: z.string().max(500).default(""),
  style: z.enum(["teach", "tell"]).default("teach"),
  languageId: z.string().min(2).max(5).default("en"),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) }))
    .max(8)
    .default([]),
  files: z
    .array(z.object({ path: z.string().max(300), text: z.string().max(40_000) }))
    .max(12)
    .default([]),
});

export function workRouter(): Router {
  const router = Router();

  /** A short lived ticket for the voice socket, which cannot carry a cookie. */
  router.post("/work/ticket", (request, response) => {
    const session = request.headers["x-koavo-session"];
    if (typeof session !== "string" || session.length < 8) {
      response.status(400).json({ ok: false, error: "A session id is needed." });
      return;
    }
    try {
      response.json({ ok: true, ...issueTicket(session) });
    } catch {
      response.status(503).json({ ok: false, error: "Live listening is not set up on this server." });
    }
  });

  router.post("/work/ask", async (request, response) => {
    const parsed = askBody.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ ok: false, error: parsed.error.issues[0]?.message ?? "That request is not valid." });
      return;
    }

    const allowed = await guestLimiter.take(request, "check");
    if (!allowed.ok) {
      response.status(429).json({ ok: false, error: allowed.reason });
      return;
    }

    try {
      // Speech is made on the server, beside the check, so the browser does not
      // have to come back for it.
      const result = await askAboutScreen({ ...parsed.data, speakIt: true });
      response.json({
        ok: true,
        say: spokenForm(result, parsed.data.languageId ?? "en"),
        answer: result.answer,
        audio: result.audio,
        restText: result.restText,
        trustworthy: result.trustworthy,
        needsFormulaBar: result.needsFormulaBar,
        grounded: result.grounded,
        contradicted: result.contradicted,
        model: result.model,
        milliseconds: result.milliseconds,
        stages: result.stages,
        lineConfirmed: result.lineConfirmed,
      });
    } catch (error) {
      if (error instanceof DailyCapReachedError) {
        response.status(503).json({ ok: false, error: "Answering is paused for today.", paused: true });
        return;
      }
      console.error("ask failed", error instanceof Error ? error.message : "unknown");
      response.status(502).json({ ok: false, error: "I could not work that out just now." });
    }
  });

  router.post("/work/glance", async (request, response) => {
    const parsed = glanceBody.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ ok: false, error: "That request is not valid." });
      return;
    }

    const allowed = await guestLimiter.take(request, "check");
    if (!allowed.ok) {
      // A glance is never worth an error on screen. It just stops glancing.
      response.json({ ok: true, errorVisible: 0, quiet: true });
      return;
    }

    try {
      const result = await glanceForError(parsed.data.frame);
      response.json({ ok: true, errorVisible: result.errorVisible, quiet: false });
    } catch (error) {
      if (error instanceof DailyCapReachedError) {
        response.json({ ok: true, errorVisible: 0, quiet: true });
        return;
      }
      console.error("glance failed", error instanceof Error ? error.message : "unknown");
      response.json({ ok: true, errorVisible: 0, quiet: true });
    }
  });

  return router;
}

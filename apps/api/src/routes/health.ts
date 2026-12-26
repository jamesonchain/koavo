import { Router } from "express";
import { sarvamConfig } from "@koavo/sarvam";
import type { ApiConfig } from "../config.js";

/**
 * A cold container takes a moment to answer, so the web app calls this as soon as the home
 * page loads. It must answer without touching the database or Sarvam, so a
 * cold start is the only delay.
 */
export function healthRouter(config: ApiConfig): Router {
  const router = Router();
  const startedAt = Date.now();

  router.get("/health", (_request, response) => {
    response.json({
      ok: true,
      service: "koavo-api",
      commit: config.commit,
      env: config.nodeEnv,
      sarvamMode: sarvamConfig().mode,
      upSeconds: Math.round((Date.now() - startedAt) / 1000),
      at: new Date().toISOString(),
    });
  });

  return router;
}

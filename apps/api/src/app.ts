import cors from "cors";
import express, { type Express } from "express";
import type { ApiConfig } from "./config.js";
import { healthRouter } from "./routes/health.js";
import { coachRouter } from "./routes/coach.js";
import { workRouter } from "./routes/work.js";
import { speechRouter } from "./routes/speech.js";
import { draftRouter } from "./routes/draft.js";
import { recapRouter } from "./routes/recap.js";

export function createApp(config: ApiConfig): Express {
  const app = express();

  app.disable("x-powered-by");
  app.use(express.json({ limit: "12mb" }));
  app.use(
    cors({
      origin: (origin, callback) => {
        // No origin means a server to server call or a health check.
        if (origin === undefined || config.allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error("This origin may not call the Koavo API."));
      },
      credentials: true,
    }),
  );

  app.use(healthRouter(config));
  app.use(coachRouter());
  app.use(workRouter());
  app.use(speechRouter());
  app.use(draftRouter());
  app.use(recapRouter());

  app.use((_request, response) => {
    response.status(404).json({ ok: false, error: "No such route." });
  });

  return app;
}

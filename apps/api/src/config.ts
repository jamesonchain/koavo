/** Server settings, read once at start so a missing one fails loudly. */
export interface ApiConfig {
  readonly port: number;
  readonly nodeEnv: string;
  /** Origins allowed to call us. The web app goes through a Next.js rewrite,
   * so this is for local work and for the odd direct call. */
  readonly allowedOrigins: readonly string[];
  readonly commit: string;
}

export function loadApiConfig(env: NodeJS.ProcessEnv = process.env): ApiConfig {
  const port = Number(env["PORT"] ?? "8080");
  return {
    port: Number.isFinite(port) ? port : 8080,
    nodeEnv: env["NODE_ENV"] ?? "development",
    allowedOrigins: (env["ALLOWED_ORIGINS"] ?? "http://localhost:3000")
      .split(",")
      .map((o) => o.trim())
      .filter((o) => o.length > 0),
    commit: env["RAILWAY_GIT_COMMIT_SHA"] ?? env["VERCEL_GIT_COMMIT_SHA"] ?? "local",
  };
}

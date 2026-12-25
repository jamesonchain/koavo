/**
 * Every Sarvam setting is read here, once. The key never leaves the server:
 * nothing in this package may be imported from browser code.
 */
export type SarvamMode = "live" | "replay";

export interface SarvamConfig {
  readonly apiKey: string;
  readonly baseUrl: string;
  readonly mode: SarvamMode;
  /** Hard stop in rupees for one day of live calls. */
  readonly dailyRupeeCap: number;
  /** Where replay fixtures are read from and written to. */
  readonly fixtureDir: string;
}

function readMode(raw: string | undefined, nodeEnv: string | undefined): SarvamMode {
  if (raw === "live") return "live";
  if (raw === "replay") return "replay";
  // Production is always live. Replay data must never be served to a user.
  return nodeEnv === "production" ? "live" : "replay";
}

let cached: SarvamConfig | undefined;

export function loadSarvamConfig(env: NodeJS.ProcessEnv = process.env): SarvamConfig {
  const mode = readMode(env["SARVAM_MODE"], env["NODE_ENV"]);
  const apiKey = env["SARVAM_API_KEY"] ?? "";
  if (mode === "live" && apiKey === "") {
    throw new Error("SARVAM_API_KEY is not set, so live mode cannot run. Set SARVAM_MODE=replay for local work.");
  }
  if (env["NODE_ENV"] === "production" && env["SARVAM_MODE"] === "replay") {
    throw new Error("Replay mode is refused in production. Real users must never be served saved responses.");
  }
  const cap = Number(env["DAILY_RUPEE_CAP"] ?? "120");
  return {
    apiKey,
    baseUrl: env["SARVAM_BASE_URL"] ?? "https://api.sarvam.ai",
    mode,
    dailyRupeeCap: Number.isFinite(cap) && cap > 0 ? cap : 120,
    fixtureDir: env["SARVAM_FIXTURE_DIR"] ?? new URL("../fixtures/", import.meta.url).pathname,
  };
}

export function sarvamConfig(): SarvamConfig {
  cached ??= loadSarvamConfig();
  return cached;
}

/** For tests, so one process can check both modes. */
export function resetSarvamConfig(): void {
  cached = undefined;
}

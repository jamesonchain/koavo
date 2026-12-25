import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Saved real Sarvam responses, so tests and local work cost nothing.
 * A fixture is keyed by a hash of the exact request, so a changed request
 * misses the cache instead of quietly returning the wrong saved answer.
 */
export interface Fixture<T> {
  /** What was called, for a human reading the file. */
  readonly endpoint: string;
  readonly model: string | undefined;
  /** When this real response was recorded. */
  readonly recordedAt: string;
  /** A short human note, because request bodies with images are unreadable. */
  readonly note: string;
  readonly response: T;
}

/** Stable JSON: object keys sorted, so key order never changes the hash. */
function stable(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stable(v)}`).join(",")}}`;
}

export function fixtureKey(endpoint: string, body: unknown): string {
  const digest = createHash("sha256").update(`${endpoint}\n${stable(body)}`).digest("hex");
  return `${endpoint.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "")}-${digest.slice(0, 16)}`;
}

export async function readFixture<T>(dir: string, key: string): Promise<Fixture<T> | undefined> {
  try {
    const raw = await readFile(join(dir, `${key}.json`), "utf8");
    return JSON.parse(raw) as Fixture<T>;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

export async function writeFixture<T>(dir: string, key: string, fixture: Fixture<T>): Promise<void> {
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, `${key}.json`), `${JSON.stringify(fixture, null, 2)}\n`, "utf8");
}

export class MissingFixtureError extends Error {
  constructor(
    readonly key: string,
    readonly endpoint: string,
  ) {
    super(
      `No saved response for ${endpoint} (${key}). Record it once with SARVAM_MODE=live, ` +
        `or check whether the request changed.`,
    );
    this.name = "MissingFixtureError";
  }
}

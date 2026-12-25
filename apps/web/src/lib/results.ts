import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

/**
 * Reads what the eval runs actually produced. Nothing here is estimated or
 * filled in: a skill with no run says it has no run.
 */
export interface SkillNumbers {
  readonly lessonId: string;
  readonly split: string;
  readonly rightSamples: number;
  readonly mistakeSamples: number;
  readonly falsePasses: number;
  readonly falsePassRate: number;
  readonly passedWithinTwoViews: number;
  readonly passWithinTwoViewsRate: number;
  readonly falseFails: number;
  readonly falseFailRate: number;
  readonly cannotTell: number;
  readonly cannotTellRate: number;
  readonly mistakeNamingRate: number;
  readonly medianSeconds: number;
  readonly p95Seconds: number;
  readonly rupees: number;
  readonly rupeesPerCheck: number;
  readonly at: string;
  readonly mode: string;
  readonly gate: { readonly passed: boolean; readonly reasons: readonly string[] };
}

export interface AnswerRun {
  readonly at: string;
  readonly rows: readonly {
    readonly id: string;
    readonly kind: string;
    readonly language: string;
    readonly trustworthy: boolean;
    readonly grounded: number;
    readonly contradicted: number;
    readonly seconds: number;
    readonly model: string;
    readonly grade: string;
  }[];
}

function resultsDir(): string {
  return join(process.cwd(), "..", "..", "eval", "results");
}

export async function loadSkillRuns(): Promise<SkillNumbers[]> {
  try {
    const dir = resultsDir();
    const files = (await readdir(dir)).filter((f) => f.endsWith(".json") && !f.startsWith("answers-"));
    const runs = await Promise.all(files.map(async (f) => JSON.parse(await readFile(join(dir, f), "utf8")) as SkillNumbers));
    // Newest first, and only the latest run per skill and split.
    runs.sort((a, b) => (a.at < b.at ? 1 : -1));
    const seen = new Set<string>();
    return runs.filter((run) => {
      const key = `${run.lessonId}/${run.split}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  } catch {
    return [];
  }
}

export async function loadAnswerRuns(): Promise<AnswerRun[]> {
  try {
    const dir = resultsDir();
    const files = (await readdir(dir)).filter((f) => f.startsWith("answers-") && f.endsWith(".json"));
    const runs = await Promise.all(files.map(async (f) => JSON.parse(await readFile(join(dir, f), "utf8")) as AnswerRun));
    runs.sort((a, b) => (a.at < b.at ? 1 : -1));
    return runs;
  } catch {
    return [];
  }
}

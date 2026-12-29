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
    readonly split?: string;
    readonly kind: string;
    readonly language: string;
    readonly trustworthy: boolean;
    readonly grounded: number;
    readonly contradicted: number;
    readonly seconds: number;
    readonly model: string;
    readonly grade: string;
  }[];
  /** Who graded it, shown on the page so nobody has to guess. */
  readonly gradedBy?: string;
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

export interface KindNumbers {
  readonly kind: string;
  readonly asked: number;
  readonly answered: number;
  readonly declined: number;
  readonly right: number;
  readonly wrong: number;
  readonly unsure: number;
}

/**
 * The gate set only. The ten tune cases chose the check wording, so counting
 * them here would be marking our own homework.
 */
export function byKind(run: AnswerRun): KindNumbers[] {
  const gate = run.rows.filter((row) => row.split === "gate");
  const kinds = [...new Set(gate.map((row) => row.kind))].sort();
  return kinds.map((kind) => {
    const rows = gate.filter((row) => row.kind === kind);
    const answered = rows.filter((row) => row.trustworthy).length;
    const graded = (name: string) => rows.filter((row) => row.grade === name).length;
    return {
      kind,
      asked: rows.length,
      answered,
      declined: rows.length - answered,
      right: graded("right"),
      wrong: graded("wrong"),
      unsure: graded("unsure"),
    };
  });
}

export function gateRows(run: AnswerRun): AnswerRun["rows"] {
  return run.rows.filter((row) => row.split === "gate");
}

export interface Grades {
  readonly graded: number;
  readonly right: number;
  readonly wrong: number;
  readonly unsure: number;
  readonly total: number;
  /** Confidently wrong answers as a share of every question asked. */
  readonly wrongRate: number;
}

/**
 * What the hand grading came to.
 *
 * An unsure answer is one Koavo refused to stand behind. It is not counted as
 * wrong, because saying so is the behaviour we want, and not as right either.
 * The rate that matters is the confidently wrong one, measured against every
 * question asked rather than against the ones it chose to answer, because a
 * learner asks all fifty.
 */
export function grades(run: AnswerRun): Grades {
  const rows = gateRows(run);
  const of = (name: string) => rows.filter((row) => row.grade === name).length;
  const wrong = of("wrong");
  return {
    graded: rows.filter((row) => row.grade !== "").length,
    right: of("right"),
    wrong,
    unsure: of("unsure"),
    total: rows.length,
    wrongRate: rows.length === 0 ? 0 : wrong / rows.length,
  };
}

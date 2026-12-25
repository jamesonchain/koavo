"use client";

import {
  type Day, type MistakeMemory, type Plan, type TodayPlan,
  buildPlan, dueToday, isLearned, recallWentWell, rememberMistake, streakFrom, toDay, todayFor,
} from "@koavo/shared";

/**
 * Progress for a guest, kept on their own machine. No sign up, nothing sent to
 * us. Signing in later copies this up rather than starting again.
 */
const storeKey = "koavo.progress.v1";

export interface StepRecord {
  readonly lessonId: string;
  readonly stepId: string;
  /** Confirmed by evidence, or only marked by hand when nothing could see it. */
  readonly outcome: "passed" | "not_confirmed";
  readonly helpUsed: number;
  readonly views: number;
  readonly seconds: number;
  readonly day: Day;
  readonly at: string;
}

export interface ProvenSkill {
  readonly lessonId: string;
  /** From memory means a new task, no help, nothing spoken by the coach. */
  readonly fromMemory: boolean;
  readonly day: Day;
  readonly stepsConfirmed: number;
  readonly stepsTotal: number;
  readonly helpUsed: number;
}

export interface Progress {
  readonly steps: readonly StepRecord[];
  readonly mistakes: readonly MistakeMemory[];
  readonly proven: readonly ProvenSkill[];
  readonly plan?: Plan;
  readonly doneDays: readonly Day[];
  readonly workSkills: readonly { lessonId: string; from: string; day: Day }[];
}

const empty: Progress = { steps: [], mistakes: [], proven: [], doneDays: [], workSkills: [] };

export function readProgress(): Progress {
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(storeKey);
    if (raw === null) return empty;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return empty;
    // Shape loosely rather than strictly: a learner should never lose their
    // progress because we added a field.
    const value = parsed as Partial<Progress>;
    return {
      steps: value.steps ?? [],
      mistakes: value.mistakes ?? [],
      proven: value.proven ?? [],
      doneDays: value.doneDays ?? [],
      workSkills: value.workSkills ?? [],
      ...(value.plan ? { plan: value.plan } : {}),
    };
  } catch {
    return empty;
  }
}

function write(next: Progress): Progress {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(storeKey, JSON.stringify(next));
    } catch {
      // A full or blocked store must not stop the lesson.
    }
  }
  return next;
}

export function today(): Day {
  return toDay(new Date());
}

export function recordStep(record: Omit<StepRecord, "day" | "at">): Progress {
  const current = readProgress();
  const day = today();
  const entry: StepRecord = { ...record, day, at: new Date().toISOString() };
  const doneDays = current.doneDays.includes(day) ? current.doneDays : [...current.doneDays, day];
  return write({ ...current, steps: [...current.steps, entry], doneDays });
}

export function recordMistake(made: { lessonId: string; stepId: string; mistakeId: string }): Progress {
  const current = readProgress();
  const day = today();
  const others = current.mistakes.filter(
    (m) => !(m.lessonId === made.lessonId && m.stepId === made.stepId && m.mistakeId === made.mistakeId),
  );
  return write({ ...current, mistakes: [...others, rememberMistake(made, day)] });
}

/** The learner met a mistake again on review and got it right this time. */
export function recordRecall(made: { lessonId: string; stepId: string; mistakeId: string }): Progress {
  const current = readProgress();
  const day = today();
  const mistakes = current.mistakes.map((m) =>
    m.lessonId === made.lessonId && m.stepId === made.stepId && m.mistakeId === made.mistakeId
      ? recallWentWell(m, day)
      : m,
  );
  return write({ ...current, mistakes });
}

export function recordProven(skill: Omit<ProvenSkill, "day">): Progress {
  const current = readProgress();
  const day = today();
  const others = current.proven.filter(
    (p) => !(p.lessonId === skill.lessonId && p.fromMemory === skill.fromMemory),
  );
  return write({ ...current, proven: [...others, { ...skill, day }] });
}

export function savePlan(options: { goal: string; minutesADay: number; lessonIds: readonly string[] }): Progress {
  const current = readProgress();
  const plan = buildPlan({ ...options, startedOn: today() });
  return write({ ...current, plan });
}

export function clearPlan(): Progress {
  const { steps, mistakes, proven, doneDays, workSkills } = readProgress();
  // Dropping the plan keeps everything already earned.
  return write({ steps, mistakes, proven, doneDays, workSkills });
}

/** A Work with me session found a skill worth practising. It goes into Today. */
export function recordWorkSkill(entry: { lessonId: string; from: string }): Progress {
  const current = readProgress();
  return write({ ...current, workSkills: [...current.workSkills, { ...entry, day: today() }] });
}

export function forgetEverything(): void {
  if (typeof window !== "undefined") window.localStorage.removeItem(storeKey);
}

export interface Summary {
  readonly todayPlan?: TodayPlan;
  readonly review: readonly MistakeMemory[];
  readonly fixed: number;
  readonly stillOpen: number;
  readonly streak: { current: number; longest: number; missesLeft: number };
  readonly stepsConfirmed: number;
  readonly stepsNotConfirmed: number;
}

export function summarise(progress: Progress, day = today()): Summary {
  const fixed = progress.mistakes.filter((m) => isLearned(m)).length;
  const plan = progress.plan ? todayFor(progress.plan, progress.mistakes, day) : undefined;
  return {
    ...(plan ? { todayPlan: plan } : {}),
    review: dueToday(progress.mistakes, day),
    fixed,
    stillOpen: progress.mistakes.length - fixed,
    streak: streakFrom(progress.doneDays, day),
    stepsConfirmed: progress.steps.filter((s) => s.outcome === "passed").length,
    stepsNotConfirmed: progress.steps.filter((s) => s.outcome === "not_confirmed").length,
  };
}

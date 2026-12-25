/**
 * The 30 day resolution: a plan of short sessions, one thing to do today, and
 * mistakes that come back until they stop being mistakes.
 *
 * Pure date arithmetic, so it can be tested without waiting a fortnight.
 */

/** A day as yyyy-mm-dd in the learner's own timezone, not a moment in time. */
export type Day = string;

export function toDay(date: Date, timeZoneOffsetMinutes = 330): Day {
  const shifted = new Date(date.getTime() + timeZoneOffsetMinutes * 60_000);
  return shifted.toISOString().slice(0, 10);
}

export function addDays(day: Day, count: number): Day {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

export function daysBetween(from: Day, to: Day): number {
  const a = new Date(`${from}T00:00:00Z`).getTime();
  const b = new Date(`${to}T00:00:00Z`).getTime();
  return Math.round((b - a) / 86_400_000);
}

/** When a mistake comes back. Each correct recall pushes it further away. */
export const reviewGaps: readonly number[] = [1, 3, 7, 14];

export interface MistakeMemory {
  readonly lessonId: string;
  readonly stepId: string;
  readonly mistakeId: string;
  /** How many times it has come back and been got right. */
  readonly timesRight: number;
  readonly lastSeen: Day;
  readonly dueOn: Day;
}

/**
 * Making a mistake again sends it back to the start, whatever progress it had.
 * The gap measures whether it has stuck, so a repeat says it has not.
 */
export function rememberMistake(
  made: { lessonId: string; stepId: string; mistakeId: string },
  today: Day,
): MistakeMemory {
  return {
    ...made,
    timesRight: 0,
    lastSeen: today,
    dueOn: addDays(today, reviewGaps[0] ?? 1),
  };
}

export function recallWentWell(memory: MistakeMemory, today: Day): MistakeMemory {
  const timesRight = memory.timesRight + 1;
  const gap = reviewGaps[Math.min(timesRight, reviewGaps.length - 1)] ?? 14;
  return { ...memory, timesRight, lastSeen: today, dueOn: addDays(today, gap) };
}

/** A mistake is finished with once it has come back right at the longest gap. */
export function isLearned(memory: MistakeMemory): boolean {
  return memory.timesRight >= reviewGaps.length;
}

export function dueToday(memories: readonly MistakeMemory[], today: Day): MistakeMemory[] {
  return memories.filter((m) => !isLearned(m) && m.dueOn <= today);
}

export interface PlanDay {
  readonly day: Day;
  readonly index: number;
  readonly lessonId: string;
  readonly minutes: number;
  /** The last day of a skill is from memory, with no help. */
  readonly fromMemory: boolean;
}

export interface Plan {
  readonly goal: string;
  readonly minutesADay: number;
  readonly startedOn: Day;
  readonly days: readonly PlanDay[];
}

/**
 * Builds a plan that mixes fields rather than grinding one. Code on Monday and
 * interview practice on Tuesday sticks better than four days of code.
 */
export function buildPlan(options: {
  goal: string;
  minutesADay: number;
  startedOn: Day;
  lessonIds: readonly string[];
  lengthDays?: number;
}): Plan {
  const length = options.lengthDays ?? 30;
  const lessons = options.lessonIds;
  const days: PlanDay[] = [];
  if (lessons.length === 0) return { goal: options.goal, minutesADay: options.minutesADay, startedOn: options.startedOn, days };

  for (let i = 0; i < length; i += 1) {
    const lessonId = lessons[i % lessons.length] ?? lessons[0] ?? "";
    // Every few days, come back to a skill with no help at all.
    const fromMemory = i > 0 && (i + 1) % (lessons.length * 2) === 0;
    days.push({ day: addDays(options.startedOn, i), index: i + 1, lessonId, minutes: options.minutesADay, fromMemory });
  }
  return { goal: options.goal, minutesADay: options.minutesADay, startedOn: options.startedOn, days };
}

export interface TodayPlan {
  readonly day: Day;
  /** The one thing to do. No clutter. */
  readonly lessonId: string;
  readonly minutes: number;
  readonly fromMemory: boolean;
  /** Mistakes to bring back today, if any. */
  readonly review: readonly MistakeMemory[];
}

export function todayFor(plan: Plan, memories: readonly MistakeMemory[], today: Day): TodayPlan | undefined {
  const planned = plan.days.find((d) => d.day === today);
  if (!planned) return undefined;
  return {
    day: today,
    lessonId: planned.lessonId,
    minutes: planned.minutes,
    fromMemory: planned.fromMemory,
    review: dueToday(memories, today),
  };
}

export interface Streak {
  readonly current: number;
  readonly longest: number;
  /** How many allowed misses are left this week. */
  readonly missesLeft: number;
}

/**
 * One missed day a week is allowed and costs nothing. A streak that punishes
 * one bad day is a streak people abandon.
 */
export function streakFrom(doneDays: readonly Day[], today: Day, allowedMissesAWeek = 1): Streak {
  const done = new Set(doneDays);
  const sortedDays = [...done].sort();
  const firstDay = sortedDays[0];
  if (firstDay === undefined) return { current: 0, longest: 0, missesLeft: allowedMissesAWeek };

  const missesInWeekTo = (day: Day): number => {
    let count = 0;
    for (let back = 0; back < 7; back += 1) {
      const d = addDays(day, -back);
      // Today is not a missed day until the day is over, and a day before the
      // learner ever started was never theirs to miss.
      if (d === today || d < firstDay || done.has(d)) continue;
      count += 1;
    }
    return count;
  };

  let current = 0;
  for (let back = 0; back < 400; back += 1) {
    const day = addDays(today, -back);
    if (done.has(day)) {
      current += 1;
      continue;
    }
    if (day === today) continue;
    if (day < firstDay) break;
    // A missed day is forgiven while the week it sits in still has allowance.
    if (missesInWeekTo(day) > allowedMissesAWeek) break;
  }

  let longest = 0;
  let run = 0;
  let previous: Day | undefined;
  for (const day of sortedDays) {
    // A one day gap is forgiven, so the run carries on across it.
    run = previous !== undefined && daysBetween(previous, day) <= 2 ? run + 1 : 1;
    if (run > longest) longest = run;
    previous = day;
  }

  return { current, longest, missesLeft: Math.max(0, allowedMissesAWeek - missesInWeekTo(today)) };
}

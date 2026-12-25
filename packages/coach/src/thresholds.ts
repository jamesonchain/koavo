/**
 * The numbers the decision rule turns on. They start where the plan set them
 * and are tuned against the labelled test set in eval/. Changing one here
 * changes it everywhere, and the test set says whether that was wise.
 */
export interface Thresholds {
  /** Below this the view is too poor to judge the work at all. */
  readonly usable: number;
  /** Every check at or above this passes the step. */
  readonly pass: number;
  /** A check below this is a real failure, not a doubt. */
  readonly fail: number;
  /** A mistake needs at least this to be named out loud. */
  readonly mistake: number;
  /** How many views before we admit we cannot tell. */
  readonly maxViews: number;
}

export const defaultThresholds: Thresholds = {
  usable: 0.6,
  pass: 0.8,
  fail: 0.4,
  mistake: 0.6,
  maxViews: 2,
};

/** Per skill overrides, filled in once the test set says a skill needs them. */
export const thresholdsBySkill: Readonly<Record<string, Partial<Thresholds>>> = {};

export function thresholdsFor(skillId: string): Thresholds {
  return { ...defaultThresholds, ...(thresholdsBySkill[skillId] ?? {}) };
}

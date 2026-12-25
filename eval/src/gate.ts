/** The bars Gate 1 sets. A skill that misses them is cut, not excused. */
export interface Gate {
  /** A wrong step marked right. At most this share. */
  readonly maxFalsePass: number;
  /** Right steps passed within two views. At least this share. */
  readonly minPassWithinTwoViews: number;
  /** Median seconds for one check. */
  readonly maxMedianSeconds: number;
}

export const gateOne: Gate = {
  maxFalsePass: 0.05,
  minPassWithinTwoViews: 0.85,
  maxMedianSeconds: 2,
};

export interface SkillNumbers {
  readonly lessonId: string;
  readonly split: string;
  readonly rightSamples: number;
  readonly mistakeSamples: number;
  /** Wrong work the engine passed. The number that matters most. */
  readonly falsePasses: number;
  readonly falsePassRate: number;
  /** Right work passed within two views. */
  readonly passedWithinTwoViews: number;
  readonly passWithinTwoViewsRate: number;
  /** Right work the engine wrongly corrected. */
  readonly falseFails: number;
  readonly falseFailRate: number;
  /** Times it honestly said it could not tell. */
  readonly cannotTell: number;
  readonly cannotTellRate: number;
  /** Of the mistakes it caught, how often it named the right one. */
  readonly mistakeNamedCorrectly: number;
  readonly mistakeNamingRate: number;
  readonly medianSeconds: number;
  readonly p95Seconds: number;
  readonly rupees: number;
  readonly rupeesPerCheck: number;
}

export function passesGate(numbers: SkillNumbers, gate: Gate = gateOne): { passed: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (numbers.falsePassRate > gate.maxFalsePass) {
    reasons.push(
      `False passes ${(numbers.falsePassRate * 100).toFixed(1)} percent, over the ${gate.maxFalsePass * 100} percent bar.`,
    );
  }
  if (numbers.passWithinTwoViewsRate < gate.minPassWithinTwoViews) {
    reasons.push(
      `Right steps passed ${(numbers.passWithinTwoViewsRate * 100).toFixed(1)} percent, under the ${gate.minPassWithinTwoViews * 100} percent bar.`,
    );
  }
  if (numbers.medianSeconds > gate.maxMedianSeconds) {
    reasons.push(`Median check ${numbers.medianSeconds.toFixed(2)} seconds, over the ${gate.maxMedianSeconds} second bar.`);
  }
  return { passed: reasons.length === 0, reasons };
}

export function quantile(values: readonly number[], q: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = (sorted.length - 1) * q;
  const low = Math.floor(index);
  const high = Math.ceil(index);
  const lowValue = sorted[low] ?? 0;
  if (low === high) return lowValue;
  const highValue = sorted[high] ?? lowValue;
  return lowValue + (highValue - lowValue) * (index - low);
}

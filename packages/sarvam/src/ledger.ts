/**
 * Every live Sarvam call is written here with its units and its rupees,
 * so the cost guard can stop spending and /results can show real numbers.
 */
export interface UsageEntry {
  readonly at: Date;
  readonly endpoint: string;
  readonly model: string | undefined;
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly audioSeconds: number;
  readonly characters: number;
  readonly rupees: number;
  readonly milliseconds: number;
  /** Which part of the product spent this, for the cost report. */
  readonly purpose: string;
  readonly ok: boolean;
}

export interface Ledger {
  record(entry: UsageEntry): Promise<void>;
  /** Rupees spent since the start of today, in Asia/Kolkata. */
  spentToday(): Promise<number>;
}

function startOfIndianDay(now: Date): Date {
  // Asia/Kolkata is UTC+5:30 all year, with no daylight saving.
  const offsetMs = 5.5 * 60 * 60 * 1000;
  const local = new Date(now.getTime() + offsetMs);
  const midnightLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  return new Date(midnightLocal - offsetMs);
}

/** The default ledger. The API swaps in a Postgres one so the cap survives a restart. */
export class MemoryLedger implements Ledger {
  private readonly entries: UsageEntry[] = [];

  async record(entry: UsageEntry): Promise<void> {
    this.entries.push(entry);
  }

  async spentToday(): Promise<number> {
    const since = startOfIndianDay(new Date());
    return this.entries
      .filter((e) => e.at >= since)
      .reduce((sum, e) => sum + e.rupees, 0);
  }

  all(): readonly UsageEntry[] {
    return this.entries;
  }
}

export class DailyCapReachedError extends Error {
  constructor(
    readonly spent: number,
    readonly cap: number,
  ) {
    super(`The daily spend cap of ${cap} rupees is reached (${spent.toFixed(2)} spent). Live calls are paused.`);
    this.name = "DailyCapReachedError";
  }
}

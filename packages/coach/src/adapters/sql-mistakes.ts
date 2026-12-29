import type { MistakeRule } from "./code.js";

/**
 * The mistakes a learner really makes in each SQL step, recognised from the
 * query itself.
 *
 * Each rule is scoped to the step it belongs to, because the same text means
 * different things at different points: no WHERE clause is correct in step one
 * and is the whole mistake in step two.
 */

/** Lower cased, comments gone, whitespace collapsed. Every rule reads this. */
export function tidySql(source: string): string {
  return source
    .replace(/--[^\n]*/g, " ")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function clause(word: string): (source: string) => boolean {
  const pattern = new RegExp(`\\b${word}\\b`);
  return (source) => pattern.test(tidySql(source));
}

function missing(word: string): (source: string) => boolean {
  const present = clause(word);
  return (source) => !present(source);
}

function wrote(source: string): boolean {
  return tidySql(source).length > 0;
}

/**
 * Just the columns being selected, between select and from.
 *
 * Asking whether the whole query mentions a column is useless here: every
 * group by query names the column twice, so "is category selected" came back
 * yes for a query that only grouped by it.
 */
function selectList(source: string): string {
  const match = /\bselect\b(.*?)\bfrom\b/.exec(tidySql(source));
  return match?.[1]?.trim() ?? "";
}

const rulesByStep: Readonly<Record<string, readonly MistakeRule[]>> = {
  select: [
    { mistakeId: "no-from", matches: (s) => wrote(s) && clause("select")(s) && missing("from")(s) },
    { mistakeId: "wrong-table", matches: (s) => /\bfrom\s+(product|item|items|shop)\b/.test(tidySql(s)) },
    { mistakeId: "no-semicolon-needed", matches: (s) => /;\s*select\b/.test(tidySql(s)) },
  ],
  where: [
    { mistakeId: "no-where", matches: (s) => wrote(s) && clause("select")(s) && missing("where")(s) },
    // = 100 is the classic: it asks for exactly a hundred, not under it.
    { mistakeId: "equals-not-less", matches: (s) => /\bwhere\s+price\s*=\s*\d/.test(tidySql(s)) },
    { mistakeId: "quoted-number", matches: (s) => /\bprice\s*[<>=]+\s*['"]\d+['"]/.test(tidySql(s)) },
  ],
  "order-by": [
    { mistakeId: "no-order-by", matches: (s) => wrote(s) && clause("select")(s) && missing("order")(s) },
    { mistakeId: "sorted-backwards", matches: (s) => /\border by\s+price\s+desc\b/.test(tidySql(s)) },
    { mistakeId: "ordered-by-name", matches: (s) => /\border by\s+name\b/.test(tidySql(s)) },
  ],
  count: [
    { mistakeId: "no-count", matches: (s) => wrote(s) && clause("select")(s) && missing("count")(s) },
    { mistakeId: "counted-nothing", matches: (s) => /\bcount\s*\(\s*\)/.test(tidySql(s)) },
    { mistakeId: "counted-with-where", matches: (s) => /\bcount\b/.test(tidySql(s)) && clause("where")(s) },
  ],
  "group-by": [
    { mistakeId: "no-group-by", matches: (s) => wrote(s) && clause("count")(s) && missing("group")(s) },
    { mistakeId: "grouped-by-name", matches: (s) => /\bgroup by\s+name\b/.test(tidySql(s)) },
    {
      mistakeId: "category-not-selected",
      matches: (s) => {
        const list = selectList(s);
        // A bare star selects the category too. A star inside count does not,
        // which is why this cannot just look for a star anywhere.
        const selectsEverything = /(^|,)\s*\*\s*(,|$)/.test(list);
        return clause("group")(s) && !selectsEverything && !/\bcategory\b/.test(list);
      },
    },
  ],
  join: [
    {
      mistakeId: "no-join",
      matches: (s) => wrote(s) && clause("select")(s) && missing("join")(s) && !/\bfrom\s+\w+\s*,\s*\w+/.test(tidySql(s)),
    },
    { mistakeId: "join-with-no-on", matches: (s) => clause("join")(s) && missing("on")(s) },
    {
      mistakeId: "joined-on-the-wrong-column",
      matches: (s) => /\bon\s+products?\.id\s*=\s*sales\.id\b/.test(tidySql(s)) || /\bon\s+sales\.id\s*=\s*products?\.id\b/.test(tidySql(s)),
    },
  ],
};

export function sqlMistakeRules(stepId: string): readonly MistakeRule[] {
  return rulesByStep[stepId] ?? [];
}

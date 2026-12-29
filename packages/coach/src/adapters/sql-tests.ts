import type { TestOutcome } from "./code.js";
import { products, sales } from "./shop-database.js";

/**
 * The real tests behind the SQL lesson.
 *
 * Every one of these reads the rows the learner's query actually returned, not
 * the words they typed. So `SELECT name, price FROM products` and
 * `SELECT * FROM products` both pass the first step, and nobody is marked
 * wrong for writing correct SQL a different way. The only step that looks at
 * the query text at all is the join, and only to tell a join from a query that
 * happened to return the same shape.
 */

export interface QueryResult {
  /** Column names, in the order the database returned them. */
  readonly columns: readonly string[];
  /** Rows, each as an array lined up with `columns`. */
  readonly rows: readonly (readonly (string | number | null)[])[];
  /** The SQL the learner ran, lower cased and whitespace collapsed. */
  readonly sql: string;
  /** Set when the database refused the query. */
  readonly error?: string | undefined;
}

export type SqlTest = (result: QueryResult) => boolean;

/** Which column holds this name, whatever case or alias the learner used. */
function column(result: QueryResult, name: string): number {
  return result.columns.findIndex((c) => c.toLowerCase().replace(/^.*\./, "") === name.toLowerCase());
}

function has(result: QueryResult, name: string): boolean {
  return column(result, name) >= 0;
}

function values(result: QueryResult, name: string): (string | number | null)[] {
  const index = column(result, name);
  if (index < 0) return [];
  return result.rows.map((row) => row[index] ?? null);
}

/** The one numeric column, whatever the learner called it. COUNT(*) names itself. */
function onlyNumber(result: QueryResult): number | undefined {
  if (result.rows.length !== 1) return undefined;
  const row = result.rows[0] ?? [];
  const numbers = row.filter((cell): cell is number => typeof cell === "number");
  return numbers.length === 1 ? numbers[0] : undefined;
}

function sameSet(got: readonly (string | number | null)[], want: readonly (string | number)[]): boolean {
  const left = [...got].map(String).sort();
  const right = [...want].map(String).sort();
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

const under100 = products.filter((p) => p.price < 100).map((p) => p.name);
const byPriceAscending = [...products].sort((a, b) => a.price - b.price).map((p) => p.name);
const soldProductIds = new Set(sales.map((s) => s.product_id));
const soldNames = products.filter((p) => soldProductIds.has(p.id)).map((p) => p.name);
const categoryCounts = new Map<string, number>();
for (const product of products) {
  categoryCounts.set(product.category, (categoryCounts.get(product.category) ?? 0) + 1);
}

const tests: Readonly<Record<string, Readonly<Record<string, SqlTest>>>> = {
  select: {
    // Every product, not a sample of them.
    "every-product": (r) => r.rows.length === products.length,
    "has-name": (r) => has(r, "name") && sameSet(values(r, "name"), products.map((p) => p.name)),
    "has-price": (r) => has(r, "price") && sameSet(values(r, "price"), products.map((p) => p.price)),
  },
  where: {
    "only-cheap": (r) => sameSet(values(r, "name"), under100),
    "has-name": (r) => has(r, "name"),
  },
  "order-by": {
    "every-product": (r) => r.rows.length === products.length,
    // In order, so this one really is about the sequence, not the set.
    "cheapest-first": (r) => {
      const names = values(r, "name").map(String);
      return names.length === byPriceAscending.length && names.every((n, i) => n === byPriceAscending[i]);
    },
  },
  count: {
    "one-row": (r) => r.rows.length === 1,
    "counts-eight": (r) => onlyNumber(r) === products.length,
  },
  "group-by": {
    "one-row-per-category": (r) => r.rows.length === categoryCounts.size,
    "has-category": (r) => sameSet(values(r, "category"), [...categoryCounts.keys()]),
    "right-counts": (r) => {
      const categories = values(r, "category").map(String);
      const counts = r.rows.map((row) => row.find((cell) => typeof cell === "number"));
      return categories.every((category, index) => counts[index] === categoryCounts.get(category));
    },
  },
  join: {
    // A join, not two queries or a guess typed out by hand.
    "is-a-join": (r) => /\bjoin\b/.test(r.sql) || /\bfrom\s+\w+\s*,\s*\w+/.test(r.sql),
    "only-sold-products": (r) => {
      const names = [...new Set(values(r, "name").map(String))];
      return sameSet(names, soldNames);
    },
    "has-quantity": (r) => has(r, "quantity") || r.rows.some((row) => row.some((cell) => typeof cell === "number")),
  },
};

export function sqlTestsForStep(stepId: string): Readonly<Record<string, SqlTest>> {
  return tests[stepId] ?? {};
}

/** Runs every test for a step. The engine decides what the results mean. */
export function runSqlTests(stepId: string, result: QueryResult): TestOutcome[] {
  return Object.entries(sqlTestsForStep(stepId)).map(([checkId, test]) => {
    // A query the database refused never passes anything, whatever the tests
    // would make of an empty result.
    if (result.error !== undefined && result.error !== "") {
      return { checkId, passed: false, detail: result.error };
    }
    try {
      return { checkId, passed: test(result) };
    } catch (error) {
      return { checkId, passed: false, detail: error instanceof Error ? error.message : "the test could not run" };
    }
  });
}

export const sqlTestedStepIds: readonly string[] = Object.keys(tests);

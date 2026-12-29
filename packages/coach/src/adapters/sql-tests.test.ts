import { strict as assert } from "node:assert";
import { test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { runSqlTests, type QueryResult } from "./sql-tests.js";
import { sqlMistakeRules, tidySql } from "./sql-mistakes.js";
import { findCodeMistake, readCodeRun } from "./code.js";
import { shopDatabaseSql } from "./shop-database.js";
import { decide } from "../decide.js";
import type { LessonStep } from "../types.js";
import lessonJson from "../../../../content/lessons/sql-basics.json" with { type: "json" };

/**
 * Real SQLite, not a fixture.
 *
 * The point of a code lesson is that nobody's opinion decides whether an
 * answer is right, so these tests run the learner's SQL through a real
 * database and hand the real rows to the real checks. A fixture would only
 * prove that the checks agree with whatever I imagined SQLite returns.
 *
 * Every step is covered three ways: one correct answer passes, a differently
 * written correct answer also passes, and each mistake the lesson promises a
 * fix for is caught and named.
 */

interface StepJson {
  readonly id: string;
  readonly checks: readonly { readonly id: string; readonly statement: string }[];
  readonly mistakes: readonly { readonly id: string; readonly spokenFix: string }[];
}

const lesson = lessonJson as unknown as { readonly steps: readonly StepJson[] };

function ask(sql: string): QueryResult {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(shopDatabaseSql);
    const statement = db.prepare(sql);
    const rows = statement.all() as Record<string, string | number | null>[];
    const first = rows[0];
    const columns = first === undefined ? [] : Object.keys(first);
    return { columns, rows: rows.map((row) => columns.map((c) => row[c] ?? null)), sql: tidySql(sql) };
  } catch (error) {
    return { columns: [], rows: [], sql: tidySql(sql), error: error instanceof Error ? error.message : "refused" };
  } finally {
    db.close();
  }
}

function passes(stepId: string, sql: string): boolean {
  return runSqlTests(stepId, ask(sql)).every((outcome) => outcome.passed);
}

/** Two different correct answers for every step, written the way people write them. */
const rightAnswers: Readonly<Record<string, readonly [string, string]>> = {
  select: ["SELECT name, price FROM products;", "select * from products"],
  where: [
    "SELECT name, price FROM products WHERE price < 100;",
    "select name from products where price <= 99",
  ],
  "order-by": [
    "SELECT name, price FROM products ORDER BY price;",
    "select * from products order by price asc",
  ],
  count: ["SELECT COUNT(*) FROM products;", "select count(id) as how_many from products"],
  "group-by": [
    "SELECT category, COUNT(*) FROM products GROUP BY category;",
    "select category, count(id) as n from products group by category order by category",
  ],
  join: [
    "SELECT products.name, sales.quantity FROM products JOIN sales ON products.id = sales.product_id;",
    "select p.name, s.quantity from sales s join products p on p.id = s.product_id",
  ],
};

/** A query that makes each promised mistake, written as a learner would. */
const wrongAnswers: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  select: {
    "no-from": "SELECT name, price",
    "wrong-table": "SELECT name, price FROM items",
    "no-semicolon-needed": "SELECT name FROM products; SELECT price FROM products",
  },
  where: {
    "no-where": "SELECT name, price FROM products",
    "equals-not-less": "SELECT name FROM products WHERE price = 100",
    "quoted-number": "SELECT name FROM products WHERE price < '100'",
  },
  "order-by": {
    "no-order-by": "SELECT name, price FROM products",
    "sorted-backwards": "SELECT name, price FROM products ORDER BY price DESC",
    "ordered-by-name": "SELECT name, price FROM products ORDER BY name",
  },
  count: {
    "no-count": "SELECT name FROM products",
    "counted-nothing": "SELECT COUNT() FROM products",
    "counted-with-where": "SELECT COUNT(*) FROM products WHERE price < 100",
  },
  "group-by": {
    "no-group-by": "SELECT COUNT(*) FROM products",
    "grouped-by-name": "SELECT name, COUNT(*) FROM products GROUP BY name",
    "category-not-selected": "SELECT COUNT(*) FROM products GROUP BY category",
  },
  join: {
    "no-join": "SELECT name FROM products",
    "join-with-no-on": "SELECT products.name, sales.quantity FROM products JOIN sales",
    "joined-on-the-wrong-column":
      "SELECT products.name, sales.quantity FROM products JOIN sales ON products.id = sales.id",
  },
};

for (const step of lesson.steps) {
  const answers = rightAnswers[step.id];

  test(`${step.id}: a correct answer passes every check`, () => {
    assert.ok(answers, `no sample answer written for ${step.id}`);
    assert.equal(passes(step.id, answers[0]), true, `failed: ${answers[0]}`);
  });

  test(`${step.id}: a differently written correct answer also passes`, () => {
    assert.ok(answers);
    assert.notEqual(answers[0], answers[1]);
    assert.equal(passes(step.id, answers[1]), true, `failed: ${answers[1]}`);
  });

  test(`${step.id}: every mistake the lesson promises a fix for is caught and named`, () => {
    const rules = sqlMistakeRules(step.id);
    assert.equal(rules.length, step.mistakes.length, `${step.id} has a mistake with no rule or a rule with no mistake`);

    for (const mistake of step.mistakes) {
      const sql = wrongAnswers[step.id]?.[mistake.id];
      assert.ok(sql !== undefined, `no wrong answer written for ${step.id}/${mistake.id}`);

      // Recognised as this mistake and no other.
      assert.equal(findCodeMistake(sql, rules), mistake.id, `${step.id}/${mistake.id} was not recognised from: ${sql}`);

      // And the step does not pass, whatever the rows happen to look like.
      const result = ask(sql);
      const engineStep: LessonStep = {
        id: step.id,
        say: "",
        checks: step.checks.map((check) => ({ id: check.id, statement: check.statement })),
        mistakes: step.mistakes.map((m) => ({ id: m.id, looksLike: "x", spokenFix: m.spokenFix })),
        viewHint: "",
        minSeconds: 0,
        hints: { think: "x", whereToLook: "x", theFix: "x", example: "x" },
      };
      const evidence = readCodeRun(
        engineStep,
        { ran: true, outcomes: runSqlTests(step.id, result), source: sql },
        rules,
      );
      const verdict = decide({ step: engineStep, evidence, secondsOnStep: 30, seenMistakes: [] });
      assert.equal(verdict.kind, "correct", `${step.id}/${mistake.id} was not corrected`);
      if (verdict.kind === "correct") {
        assert.equal(verdict.mistakeId, mistake.id);
      }
    }
  });
}

test("a query the database refuses passes nothing", () => {
  const outcomes = runSqlTests("select", ask("SELECT name FROM nowhere"));
  assert.ok(outcomes.length > 0);
  assert.equal(outcomes.every((o) => !o.passed), true);
});

test("the mistake rules ignore comments, so a comment cannot fake a clause", () => {
  assert.equal(tidySql("select 1 -- from products"), "select 1");
  assert.equal(findCodeMistake("select name, price -- from products", sqlMistakeRules("select")), "no-from");
});

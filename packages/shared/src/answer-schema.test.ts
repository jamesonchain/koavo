import { strict as assert } from "node:assert";
import { test } from "node:test";
import { screenAnswerSchema } from "./answer-schema.js";

const base = { sees: "a file", answer: "do this", confidence: 0.9 };

test("accepts a full answer", () => {
  const parsed = screenAnswerSchema.parse({
    ...base,
    lookAt: "line 2",
    snippet: "await fetch()",
    needs: "",
    risky: false,
  });
  assert.equal(parsed.lookAt, "line 2");
});

test("accepts null for the optional fields, which is what models really send", () => {
  const parsed = screenAnswerSchema.parse({ ...base, lookAt: null, snippet: null, needs: null, risky: null });
  assert.equal(parsed.needs, "");
  assert.equal(parsed.snippet, "");
  assert.equal(parsed.lookAt, "");
  assert.equal(parsed.risky, false);
});

test("accepts the optional fields being left out entirely", () => {
  const parsed = screenAnswerSchema.parse(base);
  assert.equal(parsed.needs, "");
  assert.equal(parsed.risky, false);
});

test("accepts a confidence sent as a string", () => {
  const parsed = screenAnswerSchema.parse({ ...base, confidence: "0.8" });
  assert.equal(parsed.confidence, 0.8);
});

test("refuses an answer with nothing in it, because there is nothing to say", () => {
  assert.equal(screenAnswerSchema.safeParse({ ...base, answer: "" }).success, false);
});

test("refuses a confidence outside nought to one", () => {
  assert.equal(screenAnswerSchema.safeParse({ ...base, confidence: 5 }).success, false);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { brokenHero, checkHero, fixedHero } from "../hero-fix.ts";

// The home page claims this is a real test. If it ever stops being one, these
// fail rather than the claim quietly becoming false.
test("the broken hero does not pass", () => {
  assert.equal(checkHero(brokenHero).fixed, false);
  assert.match(checkHero(brokenHero).hint, /slash/);
});

test("the fixed hero passes", () => {
  assert.equal(checkHero(fixedHero).fixed, true);
});

test("an empty heading does not pass", () => {
  assert.equal(checkHero("<h1></h1>").fixed, false);
});

test("deleting the heading does not pass", () => {
  assert.equal(checkHero("Learn it by doing it.").fixed, false);
});

test("any other correct way of closing it also passes", () => {
  assert.equal(checkHero("<h1>Anything at all</h1>").fixed, true);
  assert.equal(checkHero("  <h1>  spaced  </h1>  ").fixed, true);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { clipIdFor, clipUrl, storedLineCount } from "../speaker.ts";

test("every English lesson line we recorded can be found", () => {
  assert.ok(storedLineCount("en") > 200, `only ${storedLineCount("en")} English clips`);
});

test("a line that was recorded resolves to a clip", () => {
  const id = clipIdFor("Add a heading with your name in it. Use the h1 tag.", "en");
  assert.ok(id !== undefined, "the first step of the web page lesson has no audio");
  assert.match(clipUrl(id), /^\/audio\/en-[0-9a-f]+\.mp3$/);
});

test("a line in a language we have not recorded returns nothing, not a wrong clip", () => {
  assert.equal(clipIdFor("Add a heading with your name in it. Use the h1 tag.", "ta"), undefined);
});

test("text that is not a lesson line returns nothing", () => {
  assert.equal(clipIdFor("something nobody ever said", "en"), undefined);
});

test("a lesson with no recorded Hindi is not called voiced", () => {
  // Hindi was recorded for two lessons only. Saying the other two are voiced
  // would promise a learner speech and then play silence, which is the same
  // lie as the old "text only" label, pointing the other way.
  assert.equal(storedLineCount("hi", "first-web-page") > 0, true);
  assert.equal(storedLineCount("hi", "paper-boat") > 0, true);
  assert.equal(storedLineCount("hi", "monthly-budget"), 0);
  assert.equal(storedLineCount("hi", "tell-me-about-yourself"), 0);
});

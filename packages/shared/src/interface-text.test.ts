import { strict as assert } from "node:assert";
import { test } from "node:test";
import {
  dictionaries,
  textFor,
  uiKeys,
  isUiLanguage,
  uiCoverage,
  interfaceLanguage,
  showsEnglishInstead,
} from "./interface-text.js";

test("Hindi has every key, because the pages are shipped in it", () => {
  const missing = uiKeys.filter((key) => dictionaries.hi[key] === undefined);
  assert.deepEqual(missing, [], `hi is missing: ${missing.join(", ")}`);
  assert.equal(uiCoverage("hi"), 1);
});

test("a half written language shows English rather than half a page", () => {
  // Tamil covers the pages it was written for and not the ones added since.
  // Falling back key by key put a Tamil menu on an English page, which reads
  // worse than English and hides how much is missing.
  assert.ok(uiCoverage("ta") < 1, "this test is about an unfinished language");
  assert.equal(interfaceLanguage("ta"), "en");
  assert.equal(textFor("ta")("nav.skills"), "Skills");
  assert.equal(showsEnglishInstead("ta"), true);
});

test("a finished language is used, and says nothing about English", () => {
  assert.equal(interfaceLanguage("hi"), "hi");
  assert.equal(showsEnglishInstead("hi"), false);
  assert.equal(showsEnglishInstead("en"), false);
});

test("a language with no interface text at all shows English and says so", () => {
  assert.equal(uiCoverage("bn"), 0);
  assert.equal(interfaceLanguage("bn"), "en");
  assert.equal(showsEnglishInstead("bn"), true);
});

test("no Hindi line is left as the English one", () => {
  // A copied English string means a translation was forgotten, which would be
  // invisible otherwise.
  // A filename is the same in every language. Translating index.html would
  // be wrong, not thorough.
  const allowed = new Set<string>(["hero.filename"]);
  for (const language of ["hi"] as const) {
    const copied = uiKeys.filter(
      (key) =>
        !allowed.has(key) &&
        dictionaries[language][key] === dictionaries.en[key] &&
        (dictionaries.en[key] ?? "").length > 3,
    );
    assert.deepEqual(copied, [], `${language} still reads as English for: ${copied.join(", ")}`);
  }
});

test("an unknown language falls back to English rather than showing a key", () => {
  const t = textFor("or");
  assert.equal(t("nav.skills"), "Skills");
});

test("a key we do not have comes back as itself, never as empty", () => {
  assert.equal(textFor("en")("nothing.here"), "nothing.here");
});

test("the language guard only accepts the three we really have", () => {
  assert.equal(isUiLanguage("hi"), true);
  assert.equal(isUiLanguage("ta"), true);
  assert.equal(isUiLanguage("bn"), false);
});

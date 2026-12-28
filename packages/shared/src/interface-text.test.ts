import { strict as assert } from "node:assert";
import { test } from "node:test";
import { dictionaries, textFor, uiKeys, uiLanguages, isUiLanguage } from "./interface-text.js";

test("every language has every key", () => {
  for (const language of uiLanguages) {
    const missing = uiKeys.filter((key) => dictionaries[language][key] === undefined);
    assert.deepEqual(missing, [], `${language} is missing: ${missing.join(", ")}`);
  }
});

test("no Hindi or Tamil line is left as the English one", () => {
  // A copied English string means a translation was forgotten, which would be
  // invisible otherwise.
  // A filename is the same in every language. Translating index.html would
  // be wrong, not thorough.
  const allowed = new Set<string>(["hero.filename"]);
  for (const language of ["hi", "ta"] as const) {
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

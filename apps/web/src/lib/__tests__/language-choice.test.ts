import test from "node:test";
import assert from "node:assert/strict";

/**
 * The bug these cover: every component held its own copy of the language, so
 * clicking Hindi in one place left the rest of the page in English.
 */

class FakeStorage {
  private readonly map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
}

type Handler = (event: { key: string | null; newValue: string | null }) => void;
const handlers = new Set<Handler>();

const fakeWindow = {
  localStorage: new FakeStorage(),
  addEventListener(name: string, handler: Handler) {
    if (name === "storage") handlers.add(handler);
  },
  removeEventListener(name: string, handler: Handler) {
    if (name === "storage") handlers.delete(handler);
  },
};

(globalThis as unknown as { window: typeof fakeWindow }).window = fakeWindow;

const {
  setLanguageChoice,
  subscribeToLanguageChoice,
  languageChoiceSnapshot,
  resetLanguageChoiceForTest,
  readLanguageChoice,
} = await import("../language-choice.ts");

function fresh(): void {
  resetLanguageChoiceForTest();
  handlers.clear();
  fakeWindow.localStorage.setItem("koavo.language.v1", "");
}

test("every reader is told, not just the one that set it", () => {
  fresh();
  let header = 0;
  let footer = 0;
  const stopHeader = subscribeToLanguageChoice(() => (header += 1));
  const stopFooter = subscribeToLanguageChoice(() => (footer += 1));

  setLanguageChoice("hi");

  assert.equal(languageChoiceSnapshot(), "hi");
  assert.equal(header, 1, "the component that set it heard");
  assert.equal(footer, 1, "and so did every other one");
  stopHeader();
  stopFooter();
});

test("the server and the first paint both say English", () => {
  fresh();
  fakeWindow.localStorage.setItem("koavo.language.v1", "hi");
  assert.equal(languageChoiceSnapshot(), "en");
});

test("the remembered choice arrives once something subscribes", () => {
  fresh();
  fakeWindow.localStorage.setItem("koavo.language.v1", "ta");
  const stop = subscribeToLanguageChoice(() => {});
  assert.equal(languageChoiceSnapshot(), "ta");
  stop();
});

test("another tab changing it changes this one, with no reload", () => {
  fresh();
  let told = 0;
  const stop = subscribeToLanguageChoice(() => (told += 1));
  assert.equal(languageChoiceSnapshot(), "en");

  for (const handler of handlers) handler({ key: "koavo.language.v1", newValue: "hi" });

  assert.equal(languageChoiceSnapshot(), "hi");
  assert.equal(told, 1);
  stop();
});

test("a storage event about anything else is ignored", () => {
  fresh();
  let told = 0;
  const stop = subscribeToLanguageChoice(() => (told += 1));
  for (const handler of handlers) handler({ key: "something.else", newValue: "ta" });
  assert.equal(languageChoiceSnapshot(), "en");
  assert.equal(told, 0);
  stop();
});

test("a language we do not have is refused", () => {
  fresh();
  const stop = subscribeToLanguageChoice(() => {});
  setLanguageChoice("klingon");
  assert.equal(languageChoiceSnapshot(), "en");
  stop();
});

test("the choice is written down, so the next visit starts there", () => {
  fresh();
  const stop = subscribeToLanguageChoice(() => {});
  setLanguageChoice("hi");
  assert.equal(readLanguageChoice(), "hi");
  stop();
});

test("setting the language it already is tells nobody", () => {
  fresh();
  const stop = subscribeToLanguageChoice(() => {});
  setLanguageChoice("hi");
  let told = 0;
  const stopTwo = subscribeToLanguageChoice(() => (told += 1));
  setLanguageChoice("hi");
  assert.equal(told, 0);
  stop();
  stopTwo();
});

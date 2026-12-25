import { strict as assert } from "node:assert";
import { test } from "node:test";
import { filesForQuestion, gitignoreMatchers, isForbiddenPath, isReadablePath } from "./file-safety.js";

test("never reads an env file, however it is named", () => {
  for (const path of [".env", ".env.local", ".env.production", "apps/web/.env", "deep/nested/.env.staging"]) {
    assert.equal(isForbiddenPath(path), true, `${path} must never be read`);
    assert.equal(isReadablePath(path), false, `${path} must never be read`);
  }
});

test("reads .env.example, which holds no real key", () => {
  assert.equal(isForbiddenPath(".env.example"), false);
  assert.equal(isReadablePath(".env.example"), true);
});

test("never reads keys, certificates or ssh material", () => {
  for (const path of [
    "server.pem",
    "private.key",
    "cert.p12",
    "id_rsa",
    "id_ed25519.pub",
    ".ssh/config",
    ".aws/credentials",
    ".npmrc",
    "credentials.json",
    "service-account.json",
    "secrets.yaml",
    "terraform.tfstate",
  ]) {
    assert.equal(isForbiddenPath(path), true, `${path} must never be read`);
  }
});

test("never walks into git or node_modules", () => {
  assert.equal(isForbiddenPath(".git/config"), true);
  assert.equal(isForbiddenPath("node_modules/left-pad/index.js"), true);
});

test("reads ordinary source files", () => {
  for (const path of ["src/app.ts", "index.html", "styles/main.css", "query.sql", "main.py", "README.md"]) {
    assert.equal(isReadablePath(path), true, `${path} should be readable`);
  }
});

test("does not read a binary or unknown file", () => {
  for (const path of ["photo.png", "video.mp4", "data.sqlite", "a.out"]) {
    assert.equal(isReadablePath(path), false);
  }
});

test("a gitignore rule skips the file it names", () => {
  const matchers = gitignoreMatchers("dist\n*.log\n# a comment\n\n/build/\nsecrets.txt\n");
  const skipped = (path: string): boolean => matchers.some((m) => m(path));
  assert.equal(skipped("dist/main.js"), true);
  assert.equal(skipped("server.log"), true);
  assert.equal(skipped("build/out.js"), true);
  assert.equal(skipped("secrets.txt"), true);
  assert.equal(skipped("src/app.ts"), false);
});

test("a negated gitignore rule is ignored, so we skip rather than read", () => {
  const matchers = gitignoreMatchers("*.key\n!public.key\n");
  assert.equal(matchers.some((m) => m("public.key")), true, "we would rather skip one file than leak one");
});

test("sends the files the question is about, not the whole folder", () => {
  const files = [
    { path: "src/checkout.ts", text: "export function checkout() {}" },
    { path: "src/unrelated.ts", text: "export const colour = 'red';" },
    { path: "README.md", text: "A project" },
  ];
  const picked = filesForQuestion("why is checkout failing?", files);
  assert.equal(picked[0]?.path, "src/checkout.ts");
  assert.ok(picked.length <= 4);
});

test("with nothing matching, it still sends something rather than nothing", () => {
  const files = [{ path: "a.ts", text: "x" }];
  assert.equal(filesForQuestion("zzzzz", files).length, 1);
});

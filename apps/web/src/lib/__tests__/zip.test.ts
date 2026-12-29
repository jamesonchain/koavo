/**
 * A zip nobody can open is worse than sixty separate downloads, because it
 * looks like it worked. So this does not check the bytes against bytes we
 * wrote: it writes a real file and opens it with the system unzip, which knows
 * nothing about how it was made.
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { buildZip, crc32 } from "../zip.ts";

const bytes = (text: string) => new TextEncoder().encode(text) as Uint8Array<ArrayBuffer>;

test("crc32 matches the known value for a standard input", () => {
  // The check value every CRC-32 implementation is tested against.
  assert.equal(crc32(bytes("123456789")), 0xcbf43926);
});

test("the system unzip opens it, with folders and contents intact", async () => {
  const zip = buildZip([
    { path: "paper-boat/fold-in-half/right-0.jpg", bytes: bytes("first photo") },
    { path: "paper-boat/fold-in-half/right-1.jpg", bytes: bytes("second photo") },
    { path: "monthly-budget/headers/wrong-numbers-as-text-0.jpg", bytes: bytes("a screenshot") },
  ]);

  const dir = mkdtempSync(join(tmpdir(), "koavo-zip-"));
  const file = join(dir, "frames.zip");
  writeFileSync(file, Buffer.from(await zip.arrayBuffer()));

  // -t tests the archive and checks every entry's CRC.
  const tested = execFileSync("unzip", ["-t", file], { encoding: "utf8" });
  assert.match(tested, /No errors detected in compressed data/);

  execFileSync("unzip", ["-q", file, "-d", join(dir, "out")]);
  assert.deepEqual(readdirSync(join(dir, "out")).sort(), ["monthly-budget", "paper-boat"]);
  assert.equal(
    readFileSync(join(dir, "out", "paper-boat", "fold-in-half", "right-1.jpg"), "utf8"),
    "second photo",
  );
  assert.equal(
    readFileSync(join(dir, "out", "monthly-budget", "headers", "wrong-numbers-as-text-0.jpg"), "utf8"),
    "a screenshot",
  );
});

test("an empty zip reads as empty, not as broken", async () => {
  const dir = mkdtempSync(join(tmpdir(), "koavo-zip-"));
  const file = join(dir, "empty.zip");
  writeFileSync(file, Buffer.from(await buildZip([]).arrayBuffer()));
  // unzip exits non zero on an empty archive and says so. What matters is
  // that it reads it as empty rather than as damaged or not a zip at all.
  let said = "";
  try {
    said = execFileSync("unzip", ["-l", file], { encoding: "utf8", stdio: "pipe" });
  } catch (error) {
    said = String((error as { stderr?: string; stdout?: string }).stderr ?? "") +
      String((error as { stdout?: string }).stdout ?? "");
  }
  assert.match(said, /zipfile is empty/);
  assert.doesNotMatch(said, /cannot find|not a zipfile|damaged/i);
});

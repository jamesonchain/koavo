/**
 * The manifest is the only index of the stored clips, so a clip missing from it
 * is a clip the browser will never play, even though we paid for it and it is
 * sitting on disk. Building it for one language used to drop every other
 * language, which silently unvoiced all 267 English clips.
 */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const audioDir = join(repoRoot, "apps", "web", "public", "audio");

function manifestClips(): Record<string, { readonly languageId: string }> {
  const raw: unknown = JSON.parse(
    readFileSync(join(repoRoot, "apps", "web", "src", "lib", "audio-manifest.json"), "utf8"),
  );
  return (raw as { readonly clips: Record<string, { readonly languageId: string }> }).clips;
}

test("every stored clip is in the manifest", () => {
  const onDisk = readdirSync(audioDir).filter((name) => name.endsWith(".mp3"));
  const clips = manifestClips();
  const missing = onDisk.filter((name) => clips[name.replace(/\.mp3$/, "")] === undefined);
  assert.deepEqual(
    missing.slice(0, 5),
    [],
    `${missing.length} of ${onDisk.length} stored clips are not in the manifest, so they can never play`,
  );
});

test("the manifest points at clips that exist", () => {
  const onDisk = new Set(readdirSync(audioDir));
  const dangling = Object.keys(manifestClips()).filter((key) => !onDisk.has(`${key}.mp3`));
  assert.deepEqual(dangling.slice(0, 5), [], `${dangling.length} manifest entries have no file`);
});

test("both recorded languages are in the manifest", () => {
  const clips = manifestClips();
  const languages = new Set(Object.values(clips).map((clip) => clip.languageId));
  for (const id of ["en", "hi"]) {
    assert.ok(languages.has(id), `the manifest has no ${id} clips at all`);
  }
});

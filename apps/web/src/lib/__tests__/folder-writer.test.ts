/**
 * Saving into a folder failed every time with "Cannot close a locked stream",
 * and the photo went nowhere. getWriter() locks the stream; close() on the
 * stream itself then throws. The fake below locks the same way the browser
 * does, so the bug is reproduced rather than described.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { splitPath, writeIntoFolder, type DirectoryHandle } from "../folder-writer.ts";

/** A writable that refuses to close while a writer holds it, as browsers do. */
class FakeWritable {
  locked = false;
  closed = false;
  written: Blob[] = [];

  getWriter() {
    if (this.locked) throw new TypeError("Cannot get a writer for a locked stream");
    this.locked = true;
    return {
      write: async (data: Blob) => {
        this.written.push(data);
      },
      close: async () => {
        this.closed = true;
        this.locked = false;
      },
      releaseLock: () => {
        this.locked = false;
      },
    };
  }

  async write(data: Blob) {
    if (this.locked) throw new TypeError("Cannot write to a locked stream");
    this.written.push(data);
  }

  async close() {
    if (this.locked) throw new TypeError("Cannot close a locked stream");
    this.closed = true;
  }

  async abort() {
    this.locked = false;
  }
}

function fakeFolder() {
  const files = new Map<string, FakeWritable>();
  const made: string[] = [];
  const dir = (prefix: string): DirectoryHandle => ({
    name: prefix === "" ? "root" : prefix,
    async getDirectoryHandle(name: string) {
      made.push(prefix === "" ? name : `${prefix}/${name}`);
      return dir(prefix === "" ? name : `${prefix}/${name}`);
    },
    async getFileHandle(name: string) {
      const full = prefix === "" ? name : `${prefix}/${name}`;
      // One writable per path, so a test can reach the same object the code
      // under test will be handed.
      let writable = files.get(full);
      if (!writable) {
        writable = new FakeWritable();
        files.set(full, writable);
      }
      return { createWritable: async () => writable as FakeWritable };
    },
  });
  return { root: dir(""), files, made };
}

test("a file is written and the stream is closed, not left locked", async () => {
  const { root, files } = fakeFolder();
  await writeIntoFolder(root, "paper-boat/fold-in-half/right-0.jpg", new Blob(["x"]));

  const written = files.get("paper-boat/fold-in-half/right-0.jpg");
  assert.ok(written, "the file was never created");
  assert.equal(written.written.length, 1, "nothing was written to it");
  assert.equal(written.closed, true, "the file was left open, so it is empty on disk");
  assert.equal(written.locked, false, "the stream was left locked");
});

test("every folder on the way is made", async () => {
  const { root, made } = fakeFolder();
  await writeIntoFolder(root, "paper-boat/fold-in-half/right-0.jpg", new Blob(["x"]));
  assert.deepEqual(made, ["paper-boat", "paper-boat/fold-in-half"]);
});

test("a failed write does not leave the stream holding a lock", async () => {
  const { root, files } = fakeFolder();
  await root.getFileHandle("a.jpg", { create: true });
  const writable = files.get("a.jpg");
  assert.ok(writable);
  writable.locked = true;
  writable.write = async () => {
    throw new Error("disk full");
  };

  await assert.rejects(() => writeIntoFolder(root, "a.jpg", new Blob(["x"])), /disk full/);
  assert.equal(writable.locked, false, "the lock was left on, so the next save fails too");
  assert.equal(writable.closed, false, "a half written file was closed as if it were whole");
});

test("a path with no folders still names the file", () => {
  assert.deepEqual(splitPath("one.jpg"), { folders: [], name: "one.jpg" });
  assert.deepEqual(splitPath("a/b/c.jpg"), { folders: ["a", "b"], name: "c.jpg" });
});

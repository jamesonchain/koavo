import assert from "node:assert/strict";
import test from "node:test";
import { freeBands, freeColumns, freeRanges, mergeRanges } from "../free-space.ts";

test("overlapping ranges become one", () => {
  assert.deepEqual(mergeRanges([{ from: 0, to: 10 }, { from: 5, to: 20 }]), [{ from: 0, to: 20 }]);
  assert.deepEqual(mergeRanges([{ from: 0, to: 10 }, { from: 30, to: 40 }]), [
    { from: 0, to: 10 },
    { from: 30, to: 40 },
  ]);
});

test("what is left over is what nothing sits in", () => {
  assert.deepEqual(freeRanges([{ from: 10, to: 20 }], 40), [
    { from: 0, to: 10 },
    { from: 20, to: 40 },
  ]);
  assert.deepEqual(freeRanges([{ from: 0, to: 40 }], 40), []);
});

test("a band has to clear the words above and below it", () => {
  const words = [
    { x: 0, y: 0, width: 100, height: 20 },
    { x: 0, y: 60, width: 100, height: 20 },
  ];
  // Without clearance the gap is 40 high; with eight either side it is 24.
  assert.deepEqual(freeBands(words, 100, 24), [{ from: 28, to: 52 }]);
  assert.deepEqual(freeBands(words, 100, 30), []);
});

test("the widest gap comes first, so the best one is used", () => {
  const words = [
    { x: 0, y: 40, width: 100, height: 10 },
    { x: 0, y: 160, width: 100, height: 10 },
  ];
  const bands = freeBands(words, 300, 10);
  assert.ok((bands[0]?.to ?? 0) - (bands[0]?.from ?? 0) >= (bands[1]?.to ?? 0) - (bands[1]?.from ?? 0));
});

test("the side margins are found the same way", () => {
  const words = [{ x: 120, y: 0, width: 200, height: 50 }];
  const columns = freeColumns(words, 440, 60);
  // Both margins are the same width here, so they keep the order they were
  // found in rather than swapping about between runs.
  assert.deepEqual(columns, [{ from: 0, to: 112 }, { from: 328, to: 440 }]);
});

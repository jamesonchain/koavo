/**
 * The counts the studio shows are derived from the stored frames, never kept
 * alongside them. A tally that drifts above the truth is what makes somebody
 * stop shooting a state at five photos believing they have six.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { countsFrom, nextIndex, type StoredFrame } from "../capture-store.ts";

function frame(stepId: string, label: string, index: number, at = index): StoredFrame {
  return {
    key: `paper-boat/${stepId}/${label}/${index}`,
    lessonId: "paper-boat",
    stepId,
    label,
    index,
    path: `paper-boat/${stepId}/${label}-${index}.jpg`,
    blob: new Blob(["x"]),
    at,
  };
}

test("counts come out per state", () => {
  const counts = countsFrom([
    frame("fold-in-half", "right", 0),
    frame("fold-in-half", "right", 1),
    frame("fold-in-half", "wrong-long-edge", 0),
    frame("centre-line", "right", 0),
  ]);
  assert.deepEqual(counts, {
    "fold-in-half/right": 2,
    "fold-in-half/wrong-long-edge": 1,
    "centre-line/right": 1,
  });
});

test("nothing stored means every count is absent, not zero in the wrong place", () => {
  assert.deepEqual(countsFrom([]), {});
});

test("after a reload the next photo does not overwrite the first", () => {
  const stored = [frame("fold-in-half", "right", 0), frame("fold-in-half", "right", 1)];
  assert.equal(nextIndex(stored, "fold-in-half", "right"), 2);
});

test("a state with nothing stored starts at zero", () => {
  assert.equal(nextIndex([frame("centre-line", "right", 3)], "fold-in-half", "right"), 0);
});

test("a gap in the indexes still lands past the highest", () => {
  // Deleting one frame by hand must not make the next one overwrite another.
  const stored = [frame("fold-in-half", "right", 0), frame("fold-in-half", "right", 4)];
  assert.equal(nextIndex(stored, "fold-in-half", "right"), 5);
});

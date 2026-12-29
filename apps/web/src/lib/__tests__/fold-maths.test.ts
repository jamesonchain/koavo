import assert from "node:assert/strict";
import test from "node:test";
import { creaseAmount, foldAmount, foldTransform, ramp, riseTransform, showsBack } from "../fold-maths.ts";
import { foldAfterSteps, foldFrame } from "../paper-fold.ts";

test("a ramp is flat outside its range", () => {
  assert.equal(ramp(-1, 0, 1), 0);
  assert.equal(ramp(0.5, 0, 1), 0.5);
  assert.equal(ramp(9, 0, 1), 1);
});

test("a fold starts flat, passes through edge on, and ends turned over", () => {
  assert.equal(foldAmount(0, 0, 1), 1);
  assert.equal(foldAmount(0.5, 0, 1), 0);
  assert.equal(foldAmount(1, 0, 1), -1);
});

test("a crease comes back to flat, so it leaves a line and nothing else", () => {
  assert.equal(creaseAmount(0, 0, 1), 1);
  assert.ok(creaseAmount(0.5, 0, 1) < -0.99);
  assert.ok(Math.abs(creaseAmount(1, 0, 1) - 1) < 1e-9);
});

test("a flat flap is given no transform at all", () => {
  assert.equal(foldTransform(200, 200, 0, 1), "");
});

test("a finished fold lands the flap across the hinge", () => {
  // The hinge runs from (200,200) to (110,290), which is the line a top left
  // corner turns over to reach the centre of the sheet.
  const t = foldTransform(200, 200, 135, -1);
  const point = applyMatrix(t, 110, 200);
  assert.ok(Math.abs(point.x - 200) < 1e-6, `x was ${point.x}`);
  assert.ok(Math.abs(point.y - 290) < 1e-6, `y was ${point.y}`);
});

test("a fold never collapses to a matrix a renderer may drop", () => {
  assert.match(foldTransform(200, 200, 0, 0), /scale\(1 0\.002\)/);
  assert.match(riseTransform(290, 0), /scale\(1 0\.002\)/);
});

test("the back of the paper shows once the flap is past edge on", () => {
  assert.equal(showsBack(0.3), false);
  assert.equal(showsBack(-0.3), true);
});

/** The same reading of an SVG transform list a browser does, for the test only. */
function applyMatrix(transform: string, x: number, y: number): { x: number; y: number } {
  const parts = [...transform.matchAll(/(translate|rotate|scale)\(([^)]*)\)/g)];
  let point = { x, y };
  for (const part of parts.reverse()) {
    const kind = part[1];
    const numbers = (part[2] ?? "").trim().split(/[\s,]+/).map(Number);
    if (kind === "translate") {
      point = { x: point.x + (numbers[0] ?? 0), y: point.y + (numbers[1] ?? 0) };
    } else if (kind === "scale") {
      point = { x: point.x * (numbers[0] ?? 1), y: point.y * (numbers[1] ?? numbers[0] ?? 1) };
    } else {
      const a = ((numbers[0] ?? 0) * Math.PI) / 180;
      point = {
        x: point.x * Math.cos(a) - point.y * Math.sin(a),
        y: point.x * Math.sin(a) + point.y * Math.cos(a),
      };
    }
  }
  return point;
}

test("the folding is flat at the start and a boat at the end", () => {
  const start = foldFrame(0);
  assert.equal(start.sheetHidden, false);
  assert.equal(start.boatHidden, true);
  assert.ok(start.pieces.every((piece) => piece.transform === ""));
  // Nothing is outlined on a sheet that has not been folded, or it looks
  // creased before anybody has touched it.
  assert.ok(start.pieces.every((piece) => piece.stroke === piece.fill));

  const end = foldFrame(1);
  assert.equal(end.sheetHidden, true);
  assert.equal(end.boatHidden, false);
  assert.equal(end.waterOpacity, 1);
});

test("every lesson step moves the paper", () => {
  const total = 8;
  const seen = Array.from({ length: total + 1 }, (_, done) => foldAfterSteps(done, total));
  assert.equal(seen[0], 0);
  assert.equal(seen[total], 1);
  for (let i = 1; i <= total; i += 1) {
    assert.ok((seen[i] ?? 0) > (seen[i - 1] ?? 0), `step ${i} folded nothing`);
  }
});

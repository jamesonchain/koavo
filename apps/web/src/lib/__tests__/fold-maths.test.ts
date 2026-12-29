import assert from "node:assert/strict";
import test from "node:test";
import { creaseAmount, foldAmount, foldTransform, ramp, riseTransform, showsBack } from "../fold-maths.ts";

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

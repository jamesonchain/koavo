/**
 * The arithmetic behind folding a sheet of paper, kept out of the component so
 * it can be tested without a browser.
 *
 * A fold is one move: a flap turns over a hinge line until it lies on the
 * other side. Written as a transform that is the identity when the flap is
 * flat, and a reflection in the hinge when the fold is finished, it passes
 * through every angle in between, including the moment the flap is edge on and
 * has no height at all. That is why it reads as paper turning over rather than
 * one picture replacing another: there is only ever one shape.
 */

/** 0 before `from`, 1 after `to`, straight line between. */
export function ramp(value: number, from: number, to: number): number {
  if (to === from) return value >= to ? 1 : 0;
  const t = (value - from) / (to - from);
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

/**
 * How far over a flap has turned: 1 lying flat, 0 edge on, -1 folded right
 * over. Scaling by a negative number across the hinge is a reflection, which
 * is exactly where a folded flap lands.
 */
export function foldAmount(progress: number, from: number, to: number): number {
  return 1 - 2 * ramp(progress, from, to);
}

/** A fold that is made and then opened again, which is how a crease is made. */
export function creaseAmount(progress: number, from: number, to: number): number {
  return 1 - 2 * Math.sin(Math.PI * ramp(progress, from, to));
}

/**
 * The transform for a flap turning over a hinge through (px, py) at `degrees`.
 * Empty while the flap is flat, so a piece that is not moving costs nothing.
 */
export function foldTransform(px: number, py: number, degrees: number, amount: number): string {
  if (amount >= 1) return "";
  // Never exactly zero: a renderer is allowed to drop a singular matrix, and
  // the edge on moment is the one frame that sells the fold.
  const s = Math.abs(amount) < 0.002 ? 0.002 : amount;
  return `translate(${px} ${py}) rotate(${degrees}) scale(1 ${s}) rotate(${-degrees}) translate(${-px} ${-py})`;
}

/** Growing out of a line, the way a boat opens when you pull it apart. */
export function riseTransform(baseY: number, amount: number): string {
  const s = amount < 0.002 ? 0.002 : amount;
  return `translate(0 ${baseY}) scale(1 ${s}) translate(0 ${-baseY})`;
}

/** The side of the paper on show: its back, once the flap has turned past edge on. */
export function showsBack(amount: number): boolean {
  return amount < 0;
}

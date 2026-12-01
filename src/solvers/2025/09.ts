import { chain, combinations, slidingWindow } from "../../lib/iter.ts";
import { makeVec2, type Vec2 } from "../../lib/linalg/vec2.ts";
import { createSolverWithLineArray } from "../../solution.ts";

/**
 * Parses the input into a list of red tiles. The order is preserved, as
 * consecutive tiles (wrapping around) form the edges of a polygon.
 */
function parse(input: Array<string>): Array<Vec2> {
  return input.map((line) => {
    const [x, y] = line.split(",").map((n) => Number.parseInt(n));
    return makeVec2(x, y);
  });
}

function computeArea(a: Vec2, b: Vec2): number {
  return (Math.abs(a.x - b.x) + 1) * (Math.abs(a.y - b.y) + 1);
}

/**
 * Returns all pairs of red tiles, sorted by the area of the rectangle they
 * span in descending order.
 */
function getPairsByArea(tiles: Array<Vec2>) {
  return Array.from(combinations(tiles, 2))
    .map(([a, b]) => [a, b, computeArea(a, b)] as const)
    .sort((a, b) => b[2] - a[2]);
}

/**
 * Returns true if the axis-aligned segment `p`-`q` passes through the strict
 * interior of the rectangle spanned by `a` and `b`.
 */
function segmentCrossesInterior(p: Vec2, q: Vec2, a: Vec2, b: Vec2): boolean {
  const minX = Math.min(a.x, b.x);
  const maxX = Math.max(a.x, b.x);
  const minY = Math.min(a.y, b.y);
  const maxY = Math.max(a.y, b.y);

  return (
    Math.max(p.x, q.x) > minX &&
    Math.min(p.x, q.x) < maxX &&
    Math.max(p.y, q.y) > minY &&
    Math.min(p.y, q.y) < maxY
  );
}

function solveFirst(tiles: Array<Vec2>): number {
  return getPairsByArea(tiles)[0][2];
}

/**
 * The red tiles form a rectilinear polygon whose boundary and interior are
 * red or green. A rectangle lies within it if no polygon edge cuts through
 * the rectangle's interior.
 */
function solveSecond(tiles: Array<Vec2>): number {
  const edges = Array.from(slidingWindow(chain(tiles, [tiles[0]]), 2));

  for (const [a, b, area] of getPairsByArea(tiles)) {
    if (!edges.some(([p, q]) => segmentCrossesInterior(p, q, a, b))) {
      return area;
    }
  }

  return 0;
}

export default createSolverWithLineArray(async (input) => {
  const tiles = parse(input);

  return {
    first: solveFirst(tiles),
    second: solveSecond(tiles),
  };
});

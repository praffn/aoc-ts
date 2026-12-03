import { StructuralSet } from "../../lib/collections/structural-set.ts";
import { combinations } from "../../lib/iter.ts";
import { key, makeVec2, type Vec2 } from "../../lib/linalg/vec2.ts";
import { createSolverWithLineArray } from "../../solution.ts";

function parseTrees(input: Array<string>): StructuralSet<Vec2> {
  const trees = new StructuralSet(key);

  for (let y = 0; y < input.length; y++) {
    for (let x = 0; x < input[y].length; x++) {
      if (input[y][x] === "#") {
        trees.add(makeVec2(x, y));
      }
    }
  }

  return trees;
}

export default createSolverWithLineArray(async (input) => {
  const trees = parseTrees(input);

  // Each square is counted once via its unique edge (p1 -> p2) with dx > 0
  // and dy >= 0; the other two corners are that edge rotated 90°.
  // Axis-aligned squares are those whose edge has dy === 0.
  let axisAligned = 0;
  let all = 0;

  for (const [p1, p2] of combinations(trees, 2)) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    if (dx <= 0 || dy < 0) {
      continue;
    }

    if (
      trees.has(makeVec2(p1.x - dy, p1.y + dx)) &&
      trees.has(makeVec2(p2.x - dy, p2.y + dx))
    ) {
      all++;
      if (dy === 0) {
        axisAligned++;
      }
    }
  }

  return {
    first: axisAligned,
    second: all,
  };
});

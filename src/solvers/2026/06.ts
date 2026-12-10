import { UndirectedGraph } from "../../lib/graph/undirected-graph.ts";
import { cross, makeVec2, sub, type Vec2 } from "../../lib/linalg/vec2.ts";
import { createSolverWithLineArray } from "../../solution.ts";

function parse(lines: Array<string>): UndirectedGraph<number> {
  const graph = new UndirectedGraph<number>();

  for (const line of lines) {
    const [rawSrc, rawDsts] = line.split("-");
    const src = Number.parseInt(rawSrc);
    const dsts = rawDsts.split(",").map((s) => Number.parseInt(s));

    for (const dst of dsts) {
      graph.addEdge(src, dst);
    }
  }

  return graph;
}

/**
 * Returns the corners of the grid aligned graph.
 * The corners are all vertices with exactly 2 edges
 */
function findCorners(graph: UndirectedGraph<number>): Array<number> {
  return Array.from(
    graph.vertices().filter((v) => graph.neighborCount(v) === 2),
  );
}

function distanceMap(graph: UndirectedGraph<number>, vertex: number) {
  const distances = new Map<number, number>([[vertex, 0]]);
  const queue = [vertex];

  for (let head = 0; head < queue.length; head++) {
    const v = queue[head];
    const d = distances.get(v)!;
    for (const u of graph.neighbors(v)) {
      if (!distances.has(u)) {
        distances.set(u, d + 1);
        queue.push(u);
      }
    }
  }

  return distances;
}

function solveFirst(graph: UndirectedGraph<number>) {
  // assumption is that the graph is a n*n grid
  // that means the side lenghth of the square is √vertex_count
  const sideLength = Math.sqrt(graph.vertexCount);

  // Now lets get all corners
  const corners = findCorners(graph);
  // And their distance maps
  const cornerDistances = corners.map((c) => distanceMap(graph, c));

  // The "center" is the vertex that has (side_length-1) distance to all corners
  for (const v of graph.vertices()) {
    if (cornerDistances.every((d) => d.get(v) === sideLength - 1)) {
      return v;
    }
  }

  throw new Error("should not happen for grid aligned graph");
}

/**
 * Gives every light an (x, y) position (as a Vec2) on the unfolded n*n grid.
 *
 * Arbitrary orientation, so solver should work out the real orientation
 */
function gridCoordinates(graph: UndirectedGraph<number>) {
  const n = Math.sqrt(graph.vertexCount);
  const corners = findCorners(graph);

  // c0 is the origin (0, 0)
  const c0 = corners[0];
  // d0 holds every light's step count from c0
  // On a grid that is the manhattan distance: x + y
  const d0 = distanceMap(graph, c0);

  // c1 must be a corner on the same edge as c0, at (n-1, 0)
  const c1 = corners.find((c) => d0.get(c) === n - 1)!;

  // d1 holds every light's step count from c1 ((n-1-x) + y)
  const d1 = distanceMap(graph, c1);

  const coords = new Map<number, Vec2>();
  for (const v of graph.vertices()) {
    const a = d0.get(v)!;
    const b = d1.get(v)!;
    const x = (a - b + n - 1) / 2;
    const y = (a + b - (n - 1)) / 2;
    const coord = makeVec2(x, y);
    coords.set(v, coord);
  }

  return coords;
}

const TARGETS: [Vec2, Vec2, Vec2] = [
  makeVec2(47, 30),
  makeVec2(29, 59),
  makeVec2(56, 35),
];
const TARGET_LIGHT = 2026;

/**
 * Finds where `light` lands once lights 1, 2, 3 are moved to `targets`
 */
function solveSecond(
  graph: UndirectedGraph<number>,
  targets: [Vec2, Vec2, Vec2],
  light: number,
) {
  const q = gridCoordinates(graph);

  // target positions of lights 1, 2 and 3
  const [p1, p2, p3] = targets;

  // We use light 1 as the anchor and measure everything as an offset from it.
  // Offest ignore the "shift" part of the map, only the lenar part is left
  const q1 = q.get(1)!;
  const d1 = sub(q.get(2)!, q1); // light 1 -> light 2 (grid coords)
  const d2 = sub(q.get(3)!, q1); // light 1 -> light 3 (grid coords)
  const e1 = sub(p2, p1); // real l1 -> l2 coords
  const e2 = sub(p3, p1); // real l1 -> l3 coords

  // If d1 and d2 point along the same line they cannot describe every offset
  // and the system has no unique solution.
  const det = cross(d1, d2);

  // Offset of the target light from light 1 (grid coords)
  const w = sub(q.get(light)!, q1);

  // Solve w = s1*d1 + s2*d2 for s1 and s2 (Cramer's rule)
  const s1 = cross(w, d2) / det;
  const s2 = cross(d1, w) / det;

  // Apply the same combination to the real offsets then shift back to light 1's
  // real position
  const x = p1.x + s1 * e1.x + s2 * e2.x;
  const y = p1.y + s1 * e1.y + s2 * e2.y;

  return `${x},${y}`;
}

export default createSolverWithLineArray(
  async (input, _, targets = TARGETS, light = TARGET_LIGHT) => {
    const graph = parse(input);

    return {
      first: solveFirst(graph),
      second: solveSecond(graph, targets, light),
    };
  },
);

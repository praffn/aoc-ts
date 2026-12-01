import { radixKey, type RadixKey } from "../../lib/radix-key.ts";
import { createSolverWithLineArray } from "../../solution.ts";

type Grid = Array<Array<string>>;

// Clockwise from north, so turning right is (dir + 1) % 4
const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];

type CellKey = RadixKey<[number, number]>;
type StateKey = RadixKey<[number, number, 4]>;

// patrol walks the guard from start until it leaves the grid or repeats a
// (position, direction) state. Returns the cells visited, in first-visit
// order, and whether a cycle was found.
function patrol(
  grid: Grid,
  startX: number,
  startY: number,
  cellKey: CellKey,
  stateKey: StateKey
): [visited: Array<number>, cyclic: boolean] {
  const seenStates = new Uint8Array(stateKey.size);
  const seenCells = new Uint8Array(cellKey.size);
  const visited: Array<number> = [];

  let x = startX;
  let y = startY;
  let dir = 0;

  while (true) {
    const state = stateKey.encode(x, y, dir);
    if (seenStates[state]) {
      return [visited, true];
    }
    seenStates[state] = 1;

    const cell = cellKey.encode(x, y);
    if (!seenCells[cell]) {
      seenCells[cell] = 1;
      visited.push(cell);
    }

    const nx = x + DX[dir];
    const ny = y + DY[dir];

    if (!cellKey.contains(nx, ny)) {
      return [visited, false];
    }

    if (grid[ny][nx] === "#") {
      dir = (dir + 1) % 4;
      continue;
    }

    x = nx;
    y = ny;
  }
}

function findStartPosition(grid: Grid): [number, number] {
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      if (grid[y][x] === "^") {
        return [x, y];
      }
    }
  }

  throw new Error("No start position found -- this should not happen");
}

export default createSolverWithLineArray(async (input) => {
  const grid = input.map((line) => line.split(""));
  const width = grid[0].length;
  const height = grid.length;

  const cellKey = radixKey(width, height);
  const stateKey = radixKey(width, height, 4);

  const [startX, startY] = findStartPosition(grid);
  const [path] = patrol(grid, startX, startY, cellKey, stateKey);

  // An obstacle can only change the route if it is placed on the original
  // path, and never on the start position (the first visited cell)
  let cycles = 0;
  for (const cell of path.slice(1)) {
    const [x, y] = cellKey.decode(cell);
    grid[y][x] = "#";
    const [, cyclic] = patrol(grid, startX, startY, cellKey, stateKey);
    grid[y][x] = ".";

    if (cyclic) {
      cycles++;
    }
  }

  return {
    first: path.length,
    second: cycles,
  };
});

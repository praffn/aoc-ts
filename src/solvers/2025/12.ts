import { createSolverWithLineArray } from "../../solution.ts";

type Cell = readonly [row: number, col: number];

interface Orientation {
  /** Normalized (min row/col = 0) and sorted, so `cells[0]` is the top-left-most cell. */
  readonly cells: ReadonlyArray<Cell>;
  readonly height: number;
  readonly width: number;
}

interface Shape {
  readonly id: number;
  readonly area: number;
  readonly orientations: ReadonlyArray<Orientation>;
}

interface Region {
  readonly width: number;
  readonly height: number;
  readonly counts: ReadonlyArray<number>;
}

const rotate = (cells: ReadonlyArray<Cell>): Array<Cell> =>
  cells.map(([r, c]) => [c, -r] as const);

const flip = (cells: ReadonlyArray<Cell>): Array<Cell> =>
  cells.map(([r, c]) => [r, -c] as const);

function normalize(cells: ReadonlyArray<Cell>): Array<Cell> {
  const minR = Math.min(...cells.map(([r]) => r));
  const minC = Math.min(...cells.map(([, c]) => c));
  return cells
    .map(([r, c]) => [r - minR, c - minC] as const)
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

function toOrientation(cells: Array<Cell>): Orientation {
  const height = Math.max(...cells.map(([r]) => r)) + 1;
  const width = Math.max(...cells.map(([, c]) => c)) + 1;
  return { cells, height, width };
}

function distinctOrientations(base: ReadonlyArray<Cell>): Array<Orientation> {
  const seen = new Map<string, Array<Cell>>();
  let current = base;
  for (let i = 0; i < 4; i++) {
    for (const variant of [current, flip(current)]) {
      const n = normalize(variant);
      const key = n.map(([r, c]) => `${r},${c}`).join(";");
      if (!seen.has(key)) {
        seen.set(key, n);
      }
    }
    current = rotate(current);
  }
  return [...seen.values()].map(toOrientation);
}

function parseShape(id: number, grid: ReadonlyArray<string>): Shape {
  const cells: Array<Cell> = [];
  grid.forEach((line, r) => {
    for (let c = 0; c < line.length; c++) {
      if (line[c] === "#") {
        cells.push([r, c]);
      }
    }
  });
  return { id, area: cells.length, orientations: distinctOrientations(cells) };
}

function parseInput(input: ReadonlyArray<string>) {
  const shapes: Array<Shape> = [];
  const regions: Array<Region> = [];
  let currentId = -1;
  let grid: Array<string> = [];

  const flushShape = () => {
    if (currentId >= 0) {
      shapes[currentId] = parseShape(currentId, grid);
    }
    currentId = -1;
    grid = [];
  };

  for (const line of input) {
    // Region headers ("12x5:") also end in a colon, so match them first.
    const region = line.match(/^(\d+)x(\d+):\s*(.*)$/);
    const header = line.match(/^(\d+):$/);
    if (region) {
      flushShape();
      regions.push({
        width: Number(region[1]),
        height: Number(region[2]),
        counts: region[3].trim().split(/\s+/).map(Number),
      });
    } else if (header) {
      flushShape();
      currentId = Number(header[1]);
    } else if (line.trim() !== "") {
      grid.push(line);
    }
  }
  flushShape();

  return { shapes, regions };
}

/**
 * Exhaustive search. Cells are visited in row-major order; each empty cell is
 * either covered by a piece whose top-left-most cell lands on it, or left
 * empty. Leaving cells empty is bounded by the slack (free area minus the area
 * the pieces need). Iterating over shape types rather than individual pieces
 * means identical pieces are never tried in different orders.
 */
function search(
  shapes: ReadonlyArray<Shape>,
  region: Region,
  slack: number,
): boolean {
  const { width: W, height: H } = region;
  const board = new Uint8Array(W * H);
  const remaining = [...region.counts];
  let piecesLeft = remaining.reduce((a, b) => a + b, 0);

  const fits = (o: Orientation, top: number, left: number): boolean => {
    if (left < 0 || left + o.width > W || top + o.height > H) {
      return false;
    }
    for (const [r, c] of o.cells) {
      if (board[(top + r) * W + left + c]) {
        return false;
      }
    }
    return true;
  };

  const mark = (o: Orientation, top: number, left: number, v: 0 | 1) => {
    for (const [r, c] of o.cells) {
      board[(top + r) * W + left + c] = v;
    }
  };

  const go = (pos: number, slackLeft: number): boolean => {
    if (piecesLeft === 0) {
      return true;
    }
    while (pos < board.length && board[pos]) {
      pos++;
    }
    if (pos >= board.length) {
      return false;
    }

    const row = Math.floor(pos / W);
    const col = pos % W;

    for (let s = 0; s < remaining.length; s++) {
      if (remaining[s] === 0) {
        continue;
      }
      for (const o of shapes[s].orientations) {
        const [, anchorCol] = o.cells[0];
        const left = col - anchorCol;
        if (!fits(o, row, left)) {
          continue;
        }
        mark(o, row, left, 1);
        remaining[s]--;
        piecesLeft--;
        const found = go(pos + 1, slackLeft);
        remaining[s]++;
        piecesLeft++;
        mark(o, row, left, 0);
        if (found) {
          return true;
        }
      }
    }

    return slackLeft > 0 && go(pos + 1, slackLeft - 1);
  };

  return go(0, slack);
}

function canFit(shapes: ReadonlyArray<Shape>, region: Region): boolean {
  const { width: W, height: H, counts } = region;
  const needed = counts.reduce((sum, n, i) => sum + n * shapes[i].area, 0);
  if (needed > W * H) {
    return false;
  }

  // Every shape fits in a 3x3 box, so one disjoint box per piece always works.
  const pieces = counts.reduce((a, b) => a + b, 0);
  const boxes = Math.floor(W / 3) * Math.floor(H / 3);
  if (pieces <= boxes) {
    return true;
  }

  return search(shapes, region, W * H - needed);
}

export default createSolverWithLineArray(async (input) => {
  const { shapes, regions } = parseInput(input);
  const first = regions.filter((region) => canFit(shapes, region)).length;

  return {
    first,
    second: "Merry Christmas!",
  };
});

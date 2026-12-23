import { bitClear, bitGet, popcount } from "../../lib/bits.ts";
import { Array2D } from "../../lib/collections/array2d.ts";
import { StructuralSet } from "../../lib/collections/structural-set.ts";
import { count, minBy } from "../../lib/iter.ts";
import {
  add,
  directions,
  equals,
  key,
  makeVec2,
  type Vec2,
} from "../../lib/linalg/vec2.ts";
import { createSolverWithLineArray } from "../../solution.ts";

/** A grid of domains: each cell is a bitmask of the pieces it could be */
type Domains = Array2D<number>;

/** The pipe pieces, in bit order: piece `i` is bit `i` of a domain */
const PIECES = "|-F7LJ";

/** Cost of each piece, indexed like `PIECES` */
const PIECE_COST = [2, 3, 5, 7, 11, 13];

/** Domain of a wall (obstruction): its own bit, after the six pieces */
const WALL = 1 << 6;

/** Domain of an empty cell: it could be any of the six pieces */
const ANY_PIECE = 0b11_1111;

/**
 * The four directions.
 * Openings and neighbor lookups are both indexed by this order,
 * so `DIRECTIONS[k]` and bit `k` of an opening mask agree
 */
const DIRECTIONS = [
  directions.east, // 0
  directions.south, // 1
  directions.west, // 2
  directions.north, // 3
];

/**
 * Which sides each piece opens towards, as a 4-bit mask in `DIRECTIONS` order:
 * bit 0 = east, 1 = south, 2 = west, 3 = north
 */
const OPENINGS = [
  0b1010, // | north + south
  0b0101, // - east + west
  0b0011, // F south + east
  0b0110, // 7 south + west
  0b1001, // L north + east
  0b1100, // J north + west
];

/**
 * The reverse of `OPENINGS`: the domain of all pieces that open towards
 * each direction
 */
const OPENS_TOWARDS = [
  0b010110, // east:  - F L
  0b001101, // south: | F 7
  0b101010, // west:  - 7 J
  0b110001, // north: | L J
];

/** The direction pointing back towards the way `k` came */
function opposite(k: number) {
  return (k + 2) % 4;
}

/** Index of the lowest set bit, e.g. 0b0100 -> 2 */
function lowestBit(mask: number) {
  return 31 - Math.clz32(mask & -mask);
}

/** The indices of all pieces in a domain */
function piecesIn(domain: number) {
  const pieces: Array<number> = [];

  for (let i = 0; i < PIECES.length; i++) {
    if (bitGet(domain, i)) {
      pieces.push(i);
    }
  }

  return pieces;
}

function parseTile(tile: string): number {
  if (tile === ".") {
    return ANY_PIECE;
  }

  if (tile === "#") {
    return WALL;
  }

  const piece = PIECES.indexOf(tile);
  if (piece === -1) {
    throw new Error(`Unknown tile: ${tile}`);
  }

  return 1 << piece;
}

function parse(input: Array<string>): Domains {
  return new Array2D(input.map((line) => line.split("").map(parseTile)));
}

/** The domain at `p`. Everything outside the grid acts as a wall */
function domainAt(domains: Domains, p: Vec2) {
  return domains.getOr(p.x, p.y, WALL);
}

/**
 * Whether `piece` can be placed at `p`. For every side, the neighbor must have
 * at least one piece left that agrees on whether the two are connected
 */
function canPlace(domains: Domains, p: Vec2, piece: number) {
  for (let k = 0; k < 4; k++) {
    const neighbor = domainAt(domains, add(p, DIRECTIONS[k]));
    const opensBack = OPENS_TOWARDS[opposite(k)];

    const candidates = bitGet(OPENINGS[piece], k)
      ? neighbor & opensBack
      : neighbor & ~opensBack;

    if (candidates === 0) {
      return false;
    }
  }

  return true;
}

function pushNeighbors(pending: Array<Vec2>, p: Vec2) {
  for (const direction of DIRECTIONS) {
    pending.push(add(p, direction));
  }
}

/**
 * Removes pieces that cannot be placed until nothing changes, starting from the
 * `pending` cells. When a cell changes its neighbors have to be checked again.
 *
 * Mutates `domains` and empties `pending`. Returns false if a cell has no
 * pieces left
 */
function propagate(domains: Domains, pending: Array<Vec2>): boolean {
  while (pending.length > 0) {
    const p = pending.pop()!;
    const domain = domainAt(domains, p);
    if (domain === WALL) {
      continue;
    }

    let remaining = domain;
    for (const piece of piecesIn(domain)) {
      if (!canPlace(domains, p, piece)) {
        remaining = bitClear(remaining, piece);
      }
    }

    if (remaining === 0) {
      return false;
    }

    if (remaining !== domain) {
      domains.set(p.x, p.y, remaining);
      pushNeighbors(pending, p);
    }
  }

  return true;
}

/**
 * The openings we know a cell has, even if we don't know its piece yet: those
 * shared by all pieces in the domain. E.g. a cell that is either - or F
 * certainly opens east
 */
function certainOpenings(domain: number) {
  if (domain === WALL) {
    return 0;
  }

  let openings = 0b1111;
  for (const piece of piecesIn(domain)) {
    openings &= OPENINGS[piece];
  }

  return openings;
}

/**
 * Follows the certain openings from `start` and returns every cell on the way,
 * `start` included. Stops at the other end of the pipe, or when it is back at
 * `start` if the pipe is a closed loop.
 *
 * Expects fully propagated domains, where an opening is always matched by one
 * in the neighbor, so the pipe never leads into a wall
 */
function followPipe(openings: Array2D<number>, start: Vec2): Array<Vec2> {
  const path = [start];
  let k = lowestBit(openings.get(start.x, start.y));
  let current = add(start, DIRECTIONS[k]);

  while (!equals(current, start)) {
    path.push(current);

    // Ignore the opening we came in through
    const exits = bitClear(openings.get(current.x, current.y), opposite(k));
    if (exits === 0) {
      break;
    }

    k = lowestBit(exits);
    current = add(current, DIRECTIONS[k]);
  }

  return path;
}

/**
 * Enforces that the pipes form one single loop through all open cells, by
 * looking at the pipes we are already certain of:
 *
 * - If the two ends of a pipe are next to each other they must not connect, as
 *   that closes the loop too early (unless the pipe covers all open cells)
 * - If a pipe is already a closed loop, it must cover all open cells
 *
 * Mutates `domains` and adds cells to check again to `pending`. Returns false if
 * there is a closed loop that is too short
 */
function applyLoopRules(domains: Domains, pending: Array<Vec2>): boolean {
  const openCells = count(domains, (domain) => domain !== WALL);
  const openings = domains.map(certainOpenings);
  const seen = new StructuralSet<Vec2>(key);

  // Cells with a single certain opening are the ends of a pipe
  for (const [mask, x, y] of openings.entries()) {
    const start = makeVec2(x, y);
    if (popcount(mask) !== 1 || seen.has(start)) {
      continue;
    }

    const path = followPipe(openings, start);
    for (const p of path) {
      seen.add(p);
    }

    // With only two cells the ends are already connected to each other
    if (path.length === 2 || path.length === openCells) {
      continue;
    }

    const end = path.at(-1)!;
    for (let k = 0; k < 4; k++) {
      if (equals(add(start, DIRECTIONS[k]), end)) {
        const startDomain = domainAt(domains, start);
        const endDomain = domainAt(domains, end);
        domains.set(start.x, start.y, startDomain & ~OPENS_TOWARDS[k]);
        domains.set(end.x, end.y, endDomain & ~OPENS_TOWARDS[opposite(k)]);

        pending.push(start, end);
        pushNeighbors(pending, start);
        pushNeighbors(pending, end);
      }
    }
  }

  // Pipes that were not reached from an end have no ends, i.e. closed loops
  for (const [mask, x, y] of openings.entries()) {
    const start = makeVec2(x, y);
    if (popcount(mask) === 2 && !seen.has(start)) {
      // If the loop covers all open cells there are no others to check
      return followPipe(openings, start).length === openCells;
    }
  }

  return true;
}

/**
 * Finds the pieces that form a single loop through all open cells, or null if
 * there are none. Narrows the domains as far as the rules allow, then guesses a
 * piece for the cell with the fewest left and recurses.
 */
function findLoop(domains: Domains, pending: Array<Vec2>): Domains | null {
  // The loop rules can give propagation more to do and vice versa
  do {
    if (!propagate(domains, pending) || !applyLoopRules(domains, pending)) {
      return null;
    }
  } while (pending.length > 0);

  const undecided = domains.entries().filter(([domain]) => popcount(domain) > 1);
  const cell = minBy(undecided, ([domain]) => popcount(domain));
  if (!cell) {
    return domains;
  }

  const [domain, x, y] = cell;
  for (const piece of piecesIn(domain)) {
    const guess = domains.clone();
    guess.set(x, y, 1 << piece);

    const nextPending = [makeVec2(x, y)];
    pushNeighbors(nextPending, nextPending[0]);

    const solution = findLoop(guess, nextPending);
    if (solution) {
      return solution;
    }
  }

  return null;
}

/** Total cost of all decided cells. Undecided cells and walls are free */
function totalCost(domains: Domains): number {
  let total = 0;

  for (const [domain, x, y] of domains.entries()) {
    if (domain !== WALL && popcount(domain) === 1) {
      total += PIECE_COST[lowestBit(domain)] * (1000 * x + y + 1);
    }
  }

  return total;
}

export default createSolverWithLineArray(async (input) => {
  const domains = parse(input);
  const cells = Array.from(domains.coords(), ([x, y]) => makeVec2(x, y));

  // First only wants the pieces that are forced by their neighbors
  if (!propagate(domains, cells)) {
    throw new Error("No valid placement of pipes");
  }
  const first = totalCost(domains);

  // Second continues from there, everything forced in first still holds
  const loop = findLoop(domains, []);
  if (!loop) {
    throw new Error("No single loop through all open cells");
  }

  return {
    first,
    second: totalCost(loop),
  };
});

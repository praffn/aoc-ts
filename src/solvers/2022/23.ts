import { radixKey } from "../../lib/radix-key.ts";
import { createSolverWithLineArray } from "../../solution.ts";

// Elves spread out without bound, but each moves at most one step per round.
// This range is far beyond what any input reaches; encode throws if exceeded.
const R = 1_000_000;
const pos = radixKey([-R, R], [-R, R]);

// The eight neighbors, in the order N, NE, E, SE, S, SW, W, NW
const DX = [0, 1, 1, 1, 0, -1, -1, -1];
const DY = [-1, -1, 0, 1, 1, 1, 0, -1];
const N = 0;
const NE = 1;
const E = 2;
const SE = 3;
const S = 4;
const SW = 5;
const W = 6;
const NW = 7;

/**
 * Used for the proposal tests.
 * First element in the pair is the direction to move if there are no neighbors
 * in the directions given by the second element.
 */
const PROPOSAL_TESTS: Array<[move: number, test: [number, number, number]]> = [
  [N, [N, NE, NW]],
  [S, [S, SE, SW]],
  [W, [W, NW, SW]],
  [E, [E, NE, SE]],
];

/**
 * Returns a set of positions of the elves.
 */
function parse(input: Array<string>): Set<number> {
  const elves = new Set<number>();

  for (let y = 0; y < input.length; y++) {
    const line = input[y];
    for (let x = 0; x < line.length; x++) {
      if (line[x] === "#") {
        elves.add(pos.encode(x, y));
      }
    }
  }

  return elves;
}

/**
 * Returns a new set of the updated positions of the elves and whether any elf
 * moved in this round.
 */
function update(
  elves: Set<number>,
  round: number
): [newElves: Set<number>, didMove: boolean] {
  const newElves = new Set(elves);
  // proposals is a map of "target position" -> "elves that want to move there"
  const proposals = new Map<number, Array<number>>();
  const occupied = new Array<boolean>(8);

  // First phase of the round: propose moves
  for (const elf of elves) {
    const [x, y] = pos.decode(elf);

    // If the elf has no neighbors it does not move
    let hasNeighbors = false;
    for (let d = 0; d < 8; d++) {
      occupied[d] = elves.has(pos.encode(x + DX[d], y + DY[d]));
      hasNeighbors ||= occupied[d];
    }
    if (!hasNeighbors) {
      continue;
    }

    // Otherwise, propose the first free direction, starting with the
    // proposal at index (round % 4)
    for (let i = 0; i < 4; i++) {
      const [move, [a, b, c]] = PROPOSAL_TESTS[(i + round) % 4];
      if (!occupied[a] && !occupied[b] && !occupied[c]) {
        const target = pos.encode(x + DX[move], y + DY[move]);
        const proposers = proposals.get(target);
        if (proposers) {
          proposers.push(elf);
        } else {
          proposals.set(target, [elf]);
        }
        break;
      }
    }
  }

  // Second phase: move the elves that were the only one proposing a target
  let didMove = false;
  for (const [target, proposers] of proposals) {
    if (proposers.length === 1) {
      didMove = true;
      newElves.delete(proposers[0]);
      newElves.add(target);
    }
  }

  return [newElves, didMove];
}

function countEmptyCoverage(elves: Set<number>): number {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const elf of elves) {
    const [x, y] = pos.decode(elf);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }

  return (maxX - minX + 1) * (maxY - minY + 1) - elves.size;
}

export default createSolverWithLineArray(async (input) => {
  let elves = parse(input);
  let didMove = true;
  let first = -1;
  let round = 0;

  while (didMove) {
    [elves, didMove] = update(elves, round++);
    if (round === 10) {
      first = countEmptyCoverage(elves);
    }
  }

  return {
    first,
    second: round,
  };
});

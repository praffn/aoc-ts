import { createSolverWithNumberArray } from "../../solution";

function findMostAndLeastCommon(
  numbers: Array<number>,
  n: number,
): [Array<number>, Array<number>] {
  const counts = new Map<number, number>();
  for (const number of numbers) {
    counts.set(number, (counts.get(number) ?? 0) + 1);
  }

  const entries = counts.entries().toArray();
  const sorted = entries.sort(([, ac], [, bc]) => {
    return bc - ac;
  });

  const mostCommon = sorted.slice(0, n).map(([n]) => n);
  const leastCommon = sorted.slice(-n).map(([n]) => n);

  return [mostCommon, leastCommon];
}

function product(numbers: Array<number>): number {
  return numbers.reduce((a, b) => a * b, 1);
}

function solveFirst(ids: Array<number>) {}

export default createSolverWithNumberArray(async (input) => {
  const [mostCommon, leastCommon] = findMostAndLeastCommon(input, 3);

  return {
    first: product(mostCommon),
    second: product(leastCommon),
  };
});

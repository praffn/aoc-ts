import { createSolverWithString } from "../../solution.ts";

const colors = "roygbv";
const N = colors.length;

function parseProgram(input: string): Array<number> {
  return input.split("").map((c) => colors.indexOf(c));
}

function travel(program: Array<number>) {
  let steps = 0;
  let cur = 0;
  for (const t of program) {
    steps += ((t - cur - 1 + N) % N) + 1;
    cur = t;
  }

  return steps;
}

function maxTravel(program: Array<number>) {
  const L = program.length;
  let minNonZero = N;
  for (const t of program) {
    if (t !== 0 && t < minNonZero) {
      minNonZero = t;
    }
  }

  if (minNonZero === N) {
    return N * L; // every waypoint is r
  }

  return N * (L - 1) + minNonZero;
}

export default createSolverWithString(async (input) => {
  const program = parseProgram(input);

  return {
    first: travel(program),
    second: maxTravel(program),
  };
});

import { Interval } from "../../lib/interval.ts";
import { createSolverWithString } from "../../solution.ts";

type Input = { seed: Array<string>; start: number; length: number };

function parse(input: string): Input {
  const [seed, start, length] = input
    .split("\n")
    .map((s) => s.split(" ").at(-1)!);

  return {
    seed: seed.split(""),
    start: +start,
    length: +length,
  };
}

function letter(seed: Array<string>, i: number) {
  const size = seed.length;

  while (i >= size) {
    i -= size;

    const n = Math.ceil(Math.floor(Math.sqrt(1 + 8 * i)) / 2);
    const sum = (n * (n - 1)) / 2;

    i = 2 * (n - 1) - (i - sum);
  }

  return seed[i];
}

function password(input: Input, offset: number) {
  const from = input.start + offset - 1;
  const to = from + input.length;
  const indices = Array.from(new Interval(from, to));

  return indices.map((i) => letter(input.seed, i)).join("");
}

export default createSolverWithString(async (rawInput) => {
  const input = parse(rawInput);

  return {
    first: password(input, 0),
    second: password(input, 1e14),
  };
});

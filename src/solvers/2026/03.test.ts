import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./03.ts";

test("2026.03", async (t) => {
  const inputs = [
    [
      `#...#
.....
.....
.....
#...#`,
      1,
      1,
    ],
    [
      `.#...
....#
.....
#....
...#.`,
      0,
      1,
    ],
    [
      `#..#
.##.
.##.
#..#`,
      2,
      2,
    ],
    [
      `.##..
.##.#
.....
#.##.
..##.`,
      2,
      3,
    ],
    [
      `#.###
.##.#
##.##
.#.#.
.##.#`,
      1,
      5,
    ],
    [
      `#######
#######
#######
#######
#######
#######
#######`,
      91,
      196,
    ],
  ] as const;

  for (const [input, expectedFirst, expectedSecond] of inputs) {
    const lineReader = createLineReaderFromString(input);
    const result = await solver(lineReader);
    t.assert.equal(result.first, expectedFirst);
    t.assert.equal(result.second, expectedSecond);
  }
});

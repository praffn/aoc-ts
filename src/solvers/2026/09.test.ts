import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./09.ts";

test("2026.09", async (t) => {
  const inputs = [
    [
      `...#..
......
F...F.
L..7..
......
...#..`,
      290521,
      662985,
    ],
    [
      `F-7
|#|
L-J`,
      50104,
      50104,
    ],
    [
      `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`,
      1853455,
      2663193,
    ],
  ] as const;

  for (const [input, firstExpected, secondExpected] of inputs) {
    const lineReader = createLineReaderFromString(input);
    const result = await solver(lineReader);

    t.assert.equal(result.first, firstExpected);
    t.assert.equal(result.second, secondExpected);
  }
});

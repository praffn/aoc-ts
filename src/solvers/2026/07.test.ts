import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./07.ts";

test("2026.07", async (t) => {
  const inputs = [
    [
      `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`,
      "10185,13797",
      0,
    ],
    [
      `X is between A and B
A is at 10,11
C is at 30,4
C is -3,+7 from B`,
      0,
      "21.5,4",
    ],
    [
      `X is between P and Q
M is between P and Q
M is +2,+4 from N
N is at 0,0`,
      0,
      "2,4",
    ],
  ] as const;

  for (const [input, firstExpected, secondExpected] of inputs) {
    const lineReader = createLineReaderFromString(input);
    const result = await solver(lineReader);

    t.assert.equal(result.first, firstExpected);
    t.assert.equal(result.second, secondExpected);
  }
});

import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./09.ts";

test("2025.09", async (t) => {
  const input = `7,1
11,1
11,7
9,7
9,5
2,5
2,3
7,3`;

  const lineReader = createLineReaderFromString(input);
  const result = await solver(lineReader);

  t.assert.equal(result.first, 50);
  t.assert.equal(result.second, 24);
});

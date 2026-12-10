import test from "node:test";
import { makeVec2 } from "../../lib/linalg/vec2.ts";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./06.ts";

test("2026.06", async (t) => {
  const input = `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`;

  const targets = [makeVec2(11, 20), makeVec2(10, 22), makeVec2(12, 20)];

  const lineReader = createLineReaderFromString(input);
  const result = await solver(lineReader, false, targets, 7);

  t.assert.equal(result.first, 6);
  t.assert.equal(result.second, "12,22");
});

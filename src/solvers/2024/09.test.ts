import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./09.ts";

test("2024.09", async (t) => {
  const input = `2333133121414131402`;

  const lineReader = createLineReaderFromString(input);
  const result = await solver(lineReader);

  t.assert.equal(result.first, 1928);
  t.assert.equal(result.second, 2858);
});

import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./24.ts";

test("2019.24", async (t) => {
  const input = `#.#.#
.#...
...#.
.###.
###.#`;

  const lineReader = createLineReaderFromString(input);
  const result = await solver(lineReader);

  t.assert.equal(result.first, 11042850);
  t.assert.equal(result.second, 1967);
});

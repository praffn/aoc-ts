import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./12.ts";

test("2025.12", async (t) => {
  const input = `0:
###
##.
##.

1:
###
##.
.##

2:
.##
###
##.

3:
##.
###
##.

4:
###
#..
###

5:
###
.#.
###

4x4: 0 0 0 0 2 0
12x5: 1 0 1 0 2 2
3x3: 0 0 0 0 0 2
6x6: 1 1 1 1 0 0`;

  const lineReader = createLineReaderFromString(input);
  const result = await solver(lineReader);

  t.assert.equal(result.first, 3);
});

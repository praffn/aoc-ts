import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./04.ts";

test("2026.04", async (t) => {
  const inputs = [
    [
      `rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???`,
      16,
      29,
    ],
    [
      `rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r`,
      31,
      16,
    ],
  ] as const;

  for (const [input, firstExpected, secondExpected] of inputs) {
    const lineReader = createLineReaderFromString(input);
    const result = await solver(lineReader);

    t.assert.equal(result.first, firstExpected);
    t.assert.equal(result.second, secondExpected);
  }
});

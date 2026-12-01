import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./01.ts";

test("2026.01", async (t) => {
  const input = `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`;

  const lineReader = createLineReaderFromString(input);
  const result = await solver(lineReader);

  t.assert.equal(result.first, 186276);
  t.assert.equal(result.second, 193050);
});

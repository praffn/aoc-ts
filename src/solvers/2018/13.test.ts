import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./13.ts";

test("2018.13", async (t) => {
  const input = `/>-<\  
|   |  
| /<+-\\
| | | v
\\>+</ |
  |   ^
  \\<->/`;

  const lineReader = createLineReaderFromString(input);
  const result = await solver(lineReader);

  t.assert.equal(result.first, "2,0");
  t.assert.equal(result.second, "6,4");
});

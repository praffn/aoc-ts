import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./22.ts";

test("2023.22", async (t) => {
  const input = `1,0,1~1,2,1
0,0,2~2,0,2
0,2,3~2,2,3
0,0,4~0,2,4
2,0,5~2,2,5
0,1,6~2,1,6
1,1,8~1,1,9`;

  const lineReader = createLineReaderFromString(input);
  const result = await solver(lineReader);

  t.assert.equal(result.first, 5);
  t.assert.equal(result.second, 7);
});

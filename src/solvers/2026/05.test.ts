import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./05.ts";

test("2026.05", async (t) => {
  const input = `[9] [*9] [/2] [1->9] [oct] [bksp]`;

  const lineReader = createLineReaderFromString(input);
  const result = await solver(lineReader);

  t.assert.equal(result.first, 4268);
  t.assert.equal(result.second, 35332647);
});

import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./08.ts";

test("2026.08", async (t) => {
  const input = `Seed: abcde
Password start: 60
Password length: 8`;

  const lineReader = createLineReaderFromString(input);
  const result = await solver(lineReader);

  t.assert.equal(result.first, "dceacbed");
  t.assert.equal(result.second, "edebcaac");
});

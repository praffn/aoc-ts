import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./02.ts";

test("2026.02", async (t) => {
  const firstInputs = [
    ["roygbv", 11],
    ["vbgyor", 30],
    ["vvvvvv", 35],
  ] as const;

  const secondInputs = [
    ["vrvbvg", 33],
    ["groovyyoyo", 55],
    ["roygbvroygbvroygbv", 103],
  ] as const;

  for (const [input, expected] of firstInputs) {
    const lineReader = createLineReaderFromString(input);
    const result = await solver(lineReader);

    t.assert.equal(result.first, expected);
  }

  for (const [input, expected] of secondInputs) {
    const lineReader = createLineReaderFromString(input);
    const result = await solver(lineReader);

    t.assert.equal(result.second, expected);
  }
});

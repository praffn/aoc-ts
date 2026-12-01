import test from "node:test";
import { lookAndSay } from "./10.ts";

test("2015.10", async (t) => {
  const tests = [
    ["1", "11"],
    ["11", "21"],
    ["21", "1211"],
    ["1211", "111221"],
    ["111221", "312211"],
  ];

  for (const [input, expected] of tests) {
    const inputBytes = new Uint8Array([...input].map((c) => c.charCodeAt(0)));
    const resultBytes = lookAndSay(inputBytes, 1);
    const resultString = new TextDecoder().decode(resultBytes);

    t.assert.equal(resultString, expected);
  }
});

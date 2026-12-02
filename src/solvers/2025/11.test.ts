import test from "node:test";
import { createLineReaderFromString } from "../../line-reader.ts";
import solver from "./11.ts";

test("2025.11", async (t) => {
  const input = `svr: aaa bbb
aaa: fft
you: aaa
fft: ccc
bbb: tty
tty: ccc
ccc: ddd eee
ddd: hub
hub: fff
eee: dac
dac: fff
fff: ggg hhh
ggg: out
hhh: out`;

  const lineReader = createLineReaderFromString(input);
  const result = await solver(lineReader);

  t.assert.equal(result.first, 4);
  t.assert.equal(result.second, 2);
});

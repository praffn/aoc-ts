import { sum } from "../../lib/iter.ts";
import { createSolverWithLineArray } from "../../solution.ts";

const UNKNOWN = "?".charCodeAt(0);
const EMPTY = 0;

function findMinimumInstructionLength(barcode: string): number {
  const barcodeLen = barcode.length;

  // Known colors as parallel typed arrays: position and char code
  const knownIndices = new Int32Array(barcodeLen);
  const knownColors = new Uint8Array(barcodeLen);
  let knownCount = 0;
  for (let i = 0; i < barcodeLen; i++) {
    const code = barcode.charCodeAt(i);
    if (code !== UNKNOWN) {
      knownIndices[knownCount] = i;
      knownColors[knownCount] = code;
      knownCount++;
    }
  }

  if (knownCount <= 1) {
    return 1;
  }

  const slotColor = new Uint8Array(barcodeLen);

  outer: for (let p = 1; p <= barcodeLen; p++) {
    slotColor.fill(EMPTY, 0, p);

    for (let k = 0; k < knownCount; k++) {
      const slot = knownIndices[k] % p;
      const color = knownColors[k];
      if (slotColor[slot] === EMPTY) {
        slotColor[slot] = color;
      } else if (slotColor[slot] !== color) {
        continue outer;
      }
    }

    return p;
  }

  // unreachable: p = barcodeLen never conflicts
  return barcodeLen;
}

export default createSolverWithLineArray(async (input) => {
  const first = sum(input.map(findMinimumInstructionLength));
  const second = findMinimumInstructionLength(input.join(""));

  return {
    first,
    second,
  };
});

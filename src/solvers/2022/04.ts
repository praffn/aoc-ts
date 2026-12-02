import { count } from "../../lib/iter.ts";
import { Interval } from "../../lib/interval.ts";
import { createSolverWithLineArray } from "../../solution.ts";

function parse(input: Array<string>): Array<[Interval, Interval]> {
  const ranges: Array<[Interval, Interval]> = [];

  for (const line of input) {
    const [a, b] = line.split(",");
    const [aStart, aEnd] = a.split("-");
    const [bStart, bEnd] = b.split("-");

    ranges.push([
      Interval.inclusive(+aStart, +aEnd),
      Interval.inclusive(+bStart, +bEnd),
    ]);
  }

  return ranges;
}

export default createSolverWithLineArray(async (input) => {
  const ranges = parse(input);

  const fullyOverlappingRanges = count(ranges, ([a, b]) => {
    return a.fullyContains(b) || b.fullyContains(a);
  });

  const overlappingRanges = count(ranges, ([a, b]) => {
    return a.overlaps(b);
  });

  return {
    first: fullyOverlappingRanges,
    second: overlappingRanges,
  };
});

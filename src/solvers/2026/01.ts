import { PriorityQueue } from "../../lib/collections/priority-queue.ts";
import { counter, numericProduct } from "../../lib/iter.ts";
import { createSolverWithNumberArray } from "../../solution.ts";

export default createSolverWithNumberArray(async (input) => {
  const counts = counter(input);
  const top = new PriorityQueue<number>();
  const bottom = new PriorityQueue<number>();

  for (const [value, count] of counts) {
    top.enqueue(value, count);
    if (top.size() > 3) {
      top.dequeue();
    }

    bottom.enqueue(value, -count);
    if (bottom.size() > 3) {
      bottom.dequeue();
    }
  }

  const t = [...top.drain()].reverse();
  const b = [...bottom.drain()].reverse();

  return {
    first: numericProduct(t),
    second: numericProduct(b),
  };
});

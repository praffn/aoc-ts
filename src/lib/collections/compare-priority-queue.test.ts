import { describe, it } from "node:test";
import { ComparePriorityQueue } from "./compare-priority-queue.ts";
import { makeVec2, reverseLexicographicalCompare } from "../linalg/vec2.ts";

describe("PriorityQueue", () => {
  describe("dequeue", () => {
    it("should throw if empty", (t) => {
      const pq = new ComparePriorityQueue(reverseLexicographicalCompare);
      t.assert.throws(() => pq.dequeue());
    });

    it("should return lowest priority item", (t) => {
      const pq = new ComparePriorityQueue(reverseLexicographicalCompare);
      pq.enqueueAll([makeVec2(3, 2), makeVec2(1, 2), makeVec2(3, 4)]);

      const result = pq.dequeue();
      t.assert.deepEqual(result, makeVec2(1, 2));
    });
  });

  it("should decrease size when dequeueing", (t) => {
    const pq = new ComparePriorityQueue(reverseLexicographicalCompare);
    pq.enqueueAll([makeVec2(3, 2), makeVec2(1, 2), makeVec2(3, 4)]);

    pq.dequeue();
    t.assert.equal(pq.size(), 2);
  });

  describe("peek", () => {
    it("should throw if empty", (t) => {
      const pq = new ComparePriorityQueue(reverseLexicographicalCompare);
      t.assert.throws(() => pq.peek());
    });

    it("should return lowest priority item", (t) => {
      const pq = new ComparePriorityQueue(reverseLexicographicalCompare);
      pq.enqueueAll([makeVec2(3, 2), makeVec2(1, 2), makeVec2(3, 4)]);

      const result = pq.peek();
      t.assert.deepEqual(result, makeVec2(1, 2));
    });

    it("should not decrease size when peeking", (t) => {
      const pq = new ComparePriorityQueue(reverseLexicographicalCompare);
      pq.enqueueAll([makeVec2(3, 2), makeVec2(1, 2), makeVec2(3, 4)]);

      pq.peek();
      t.assert.equal(pq.size(), 3);
    });
  });

  describe("heap ordering", () => {
    it("should dequeue in comparator order through interleaved operations", (t) => {
      const pq = new ComparePriorityQueue<{ cost: number }>(
        (a, b) => a.cost - b.cost
      );
      const model: Array<number> = [];
      let seed = 1;
      const random = () => (seed = (seed * 48271) % 2147483647) % 1000;

      for (let i = 0; i < 5000; i++) {
        if (i % 3 !== 2 || model.length === 0) {
          const cost = random();
          pq.enqueue({ cost });
          model.push(cost);
        } else {
          model.sort((a, b) => a - b);
          t.assert.equal(pq.dequeue().cost, model.shift());
        }
        t.assert.equal(pq.size(), model.length);
      }

      model.sort((a, b) => a - b);
      while (!pq.isEmpty()) {
        t.assert.equal(pq.dequeue().cost, model.shift());
      }
    });
  });
});

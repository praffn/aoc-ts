import { describe, it } from "node:test";
import { PriorityQueue } from "./priority-queue.ts";

describe("PriorityQueue", () => {
  describe("dequeue", () => {
    it("should throw if empty", (t) => {
      const pq = new PriorityQueue();
      t.assert.throws(() => pq.dequeue());
    });

    it("should return lowest priority item", (t) => {
      const pq = new PriorityQueue<string>();
      pq.enqueueAll([
        ["foo", 8],
        ["bar", 3],
        ["baz", 6],
      ]);

      const result = pq.dequeue();
      t.assert.equal(result, "bar");
    });

    it("should decrease size when dequeueing", (t) => {
      const pq = new PriorityQueue<string>();
      pq.enqueueAll([
        ["foo", 8],
        ["bar", 3],
        ["baz", 6],
      ]);

      pq.dequeue();
      t.assert.equal(pq.size(), 2);
    });
  });

  describe("dequeueWithPriority", () => {
    it("should throw if empty", (t) => {
      const pq = new PriorityQueue();
      t.assert.throws(() => pq.dequeueWithPriority());
    });

    it("should return lowest priority item", (t) => {
      const pq = new PriorityQueue<string>();
      pq.enqueueAll([
        ["foo", 8],
        ["bar", 3],
        ["baz", 6],
      ]);

      const [value, priority] = pq.dequeueWithPriority();
      t.assert.equal(value, "bar");
      t.assert.equal(priority, 3);
    });

    it("should decrease size when dequeueing", (t) => {
      const pq = new PriorityQueue<string>();
      pq.enqueueAll([
        ["foo", 8],
        ["bar", 3],
        ["baz", 6],
      ]);

      pq.dequeueWithPriority();
      t.assert.equal(pq.size(), 2);
    });
  });

  describe("peek", () => {
    it("should throw if empty", (t) => {
      const pq = new PriorityQueue();
      t.assert.throws(() => pq.peek());
    });

    it("should return lowest priority item", (t) => {
      const pq = new PriorityQueue<string>();
      pq.enqueueAll([
        ["foo", 8],
        ["bar", 3],
        ["baz", 6],
      ]);

      const result = pq.peek();
      t.assert.equal(result, "bar");
    });

    it("should not decrease size when peeking", (t) => {
      const pq = new PriorityQueue<string>();
      pq.enqueueAll([
        ["foo", 8],
        ["bar", 3],
        ["baz", 6],
      ]);

      pq.peek();
      t.assert.equal(pq.size(), 3);
    });
  });

  describe("drain", () => {
    it("should dequeue until empty", (t) => {
      const pq = new PriorityQueue<string>();

      pq.enqueue("foo", 2);
      pq.enqueue("bar", -2);
      pq.enqueue("baz", 0);

      const drained = [...pq.drain()];

      t.assert.deepEqual(drained, ["bar", "baz", "foo"]);
      t.assert.equal(pq.isEmpty(), true);
    });
  });

  describe("heap ordering", () => {
    it("should dequeue in priority order through interleaved operations", (t) => {
      const pq = new PriorityQueue<number>();
      const model: Array<number> = [];
      let seed = 1;
      const random = () => (seed = (seed * 48271) % 2147483647) % 1000;

      for (let i = 0; i < 5000; i++) {
        if (i % 3 !== 2 || model.length === 0) {
          const priority = random() - 500;
          pq.enqueue(priority, priority);
          model.push(priority);
        } else {
          model.sort((a, b) => a - b);
          const [value, priority] = pq.dequeueWithPriority();
          t.assert.equal(priority, model.shift());
          t.assert.equal(value, priority);
        }
        t.assert.equal(pq.size(), model.length);
      }

      model.sort((a, b) => a - b);
      t.assert.deepEqual(Array.from(pq.drain()), model);
    });

    it("should support fractional and infinite priorities", (t) => {
      const pq = new PriorityQueue<string>();
      pq.enqueue("inf", Infinity);
      pq.enqueue("half", 0.5);
      pq.enqueue("neg", -Infinity);
      pq.enqueue("quarter", 0.25);

      t.assert.deepEqual(Array.from(pq.drain()), ["neg", "quarter", "half", "inf"]);
    });
  });
});

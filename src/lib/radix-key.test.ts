import { describe, it } from "node:test";
import { radixKey } from "./radix-key.ts";

describe("lib/radix-key", () => {
  describe("bijection", () => {
    it("maps every tuple to a distinct key in 0..size-1 (2 fields)", (t) => {
      const k = radixKey([-3, 4], [10, 14]);
      t.assert.equal(k.size, 8 * 5);

      const seen = new Set<number>();
      for (let x = -3; x <= 4; x++) {
        for (let y = 10; y <= 14; y++) {
          const key = k.encode(x, y);
          t.assert.equal(Number.isInteger(key) && key >= 0 && key < k.size, true);
          t.assert.equal(seen.has(key), false, `collision at ${x},${y}`);
          seen.add(key);
          t.assert.deepEqual(k.decode(key), [x, y]);
        }
      }
      t.assert.equal(seen.size, k.size);
    });

    it("maps every tuple to a distinct key (3 fields)", (t) => {
      const k = radixKey(3, [-1, 1], 4);
      const seen = new Set<number>();
      for (let a = 0; a < 3; a++) {
        for (let b = -1; b <= 1; b++) {
          for (let c = 0; c < 4; c++) {
            const key = k.encode(a, b, c);
            t.assert.equal(seen.has(key), false);
            seen.add(key);
            t.assert.deepEqual(k.decode(key), [a, b, c]);
          }
        }
      }
      t.assert.equal(seen.size, k.size);
    });

    it("maps every tuple to a distinct key (1 and 4 fields)", (t) => {
      const one = radixKey([5, 9]);
      t.assert.deepEqual(
        [5, 6, 7, 8, 9].map((v) => one.encode(v)),
        [0, 1, 2, 3, 4]
      );

      const k = radixKey(2, 3, [-2, 0], 2);
      const seen = new Set<number>();
      for (let a = 0; a < 2; a++)
        for (let b = 0; b < 3; b++)
          for (let c = -2; c <= 0; c++)
            for (let d = 0; d < 2; d++) {
              const key = k.encode(a, b, c, d);
              seen.add(key);
              t.assert.deepEqual(k.decode(key), [a, b, c, d]);
            }
      t.assert.equal(seen.size, k.size);
    });

    it("treats the first field as most significant", (t) => {
      const k = radixKey(10, 10);
      t.assert.equal(k.encode(3, 7), 37);
    });
  });

  describe("bounds", () => {
    it("throws when a value is out of range", (t) => {
      const k = radixKey([0, 9], [-5, 5]);
      t.assert.throws(() => k.encode(10, 0), RangeError);
      t.assert.throws(() => k.encode(-1, 0), RangeError);
      t.assert.throws(() => k.encode(0, 6), RangeError);
      t.assert.throws(() => k.encode(0, -6), RangeError);
    });

    it("throws for non-integer and NaN values", (t) => {
      const k = radixKey(10, 10);
      t.assert.throws(() => k.encode(0.5, 0), RangeError);
      t.assert.throws(() => k.encode(0, Number.NaN), RangeError);
      t.assert.throws(() => radixKey(4, 4, 4).encode(1, 1.5, 1), RangeError);
    });

    it("throws on the wrong number of values", (t) => {
      const k = radixKey(10, 10, 10, 10);
      // @ts-expect-error wrong arity
      t.assert.throws(() => k.encode(1, 2, 3));
    });

    it("contains reports whether encode would succeed", (t) => {
      const k = radixKey([0, 9], [-5, 5]);
      t.assert.equal(k.contains(0, -5), true);
      t.assert.equal(k.contains(9, 5), true);
      t.assert.equal(k.contains(10, 0), false);
      t.assert.equal(k.contains(0, 0.5), false);
    });

    it("decode throws for keys outside 0..size-1", (t) => {
      const k = radixKey(3, 3);
      t.assert.throws(() => k.decode(-1), RangeError);
      t.assert.throws(() => k.decode(9), RangeError);
      t.assert.throws(() => k.decode(1.5), RangeError);
    });
  });

  describe("construction", () => {
    it("accepts a total size of exactly 2^53", (t) => {
      const k = radixKey(2 ** 26, 2 ** 27);
      t.assert.equal(k.size, 2 ** 53);
      const max = k.encode(2 ** 26 - 1, 2 ** 27 - 1);
      t.assert.equal(max, 2 ** 53 - 1);
      t.assert.deepEqual(k.decode(max), [2 ** 26 - 1, 2 ** 27 - 1]);
    });

    it("throws when the total size exceeds 2^53", (t) => {
      t.assert.throws(() => radixKey(2 ** 27, 2 ** 27));
      // 3 * 3_002_399_751_580_331 = 2^53 + 1, which rounds to 2^53 as a float
      t.assert.throws(() => radixKey(3, 3_002_399_751_580_331));
    });

    it("throws on invalid fields", (t) => {
      t.assert.throws(() => radixKey());
      t.assert.throws(() => radixKey(0));
      t.assert.throws(() => radixKey([5, 4]));
      t.assert.throws(() => radixKey(2.5));
      t.assert.throws(() => radixKey([0, Infinity]));
    });

    it("supports large negative coordinate ranges", (t) => {
      const R = 40_000_000;
      const k = radixKey([-R, R], [-R, R]);
      const pairs = [
        [-R, -R],
        [R, R],
        [-R, R],
        [0, 0],
        [-1, 1],
        [1, -1],
      ] as const;
      const keys = new Set(pairs.map(([x, y]) => k.encode(x, y)));
      t.assert.equal(keys.size, pairs.length);
      for (const [x, y] of pairs) {
        t.assert.deepEqual(k.decode(k.encode(x, y)), [x, y]);
      }
    });
  });
});

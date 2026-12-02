import { describe, it } from "node:test";
import { getOrInsert, getOrInsertWith } from "./dicts.ts";

describe("dicts", () => {
  describe("getOrInsert", () => {
    it("returns the existing value", (t) => {
      const map = new Map([["foo", 42]]);
      t.assert.equal(getOrInsert(map, "foo", 99), 42);
      t.assert.equal(map.get("foo"), 42);
    });

    it("inserts and returns the default when missing", (t) => {
      const map = new Map<string, number>();
      t.assert.equal(getOrInsert(map, "foo", 99), 99);
      t.assert.equal(map.get("foo"), 99);
    });

    it("keeps an existing undefined value", (t) => {
      const map = new Map<string, number | undefined>([["foo", undefined]]);
      t.assert.equal(getOrInsert(map, "foo", 99), undefined);
      t.assert.equal(map.get("foo"), undefined);
    });
  });

  describe("getOrInsertWith", () => {
    it("returns the existing value without calling create", (t) => {
      const map = new Map([["foo", 42]]);
      let calls = 0;
      t.assert.equal(
        getOrInsertWith(map, "foo", () => (calls++, 99)),
        42
      );
      t.assert.equal(calls, 0);
    });

    it("inserts and returns the created value when missing", (t) => {
      const map = new Map<string, Set<number>>();
      const set = getOrInsertWith(map, "foo", () => new Set());
      set.add(1);
      t.assert.equal(map.get("foo"), set);
      t.assert.equal(getOrInsertWith(map, "foo", () => new Set()), set);
    });
  });
});

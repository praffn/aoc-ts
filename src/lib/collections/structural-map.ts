type PrimitiveKey = string | number | bigint | symbol;
type KeyFn<T> = (value: T) => PrimitiveKey;

type StructuralMapEntry<K, V> = {
  key: K;
  value: V;
};

export class StructuralMap<K, V> {
  #map: Map<PrimitiveKey, StructuralMapEntry<K, V>>;
  #keyFn: KeyFn<K>;

  constructor(keyFn: KeyFn<K>);
  constructor(keyFn: KeyFn<K>, entries: Iterable<[K, V]>);
  constructor(keyFn: KeyFn<K>, entries?: Iterable<[K, V]>) {
    this.#map = new Map();
    this.#keyFn = keyFn;

    if (entries) {
      for (const [key, value] of entries) {
        this.set(key, value);
      }
    }
  }

  key(value: K) {
    return this.#keyFn(value);
  }

  set(key: K, value: V) {
    this.#map.set(this.key(key), {
      key,
      value,
    });
  }

  get(key: K) {
    return this.#map.get(this.key(key))?.value;
  }

  getOrDefault(key: K, defaultValue: V): V;
  getOrDefault(key: K, defaultFactory: () => V): V;
  getOrDefault(key: K, defaultValueOrFactory: V | (() => V)) {
    const entry = this.#map.get(this.key(key));
    if (entry) {
      return entry.value;
    }

    const value =
      typeof defaultValueOrFactory === "function"
        ? (defaultValueOrFactory as () => V)()
        : defaultValueOrFactory;
    this.set(key, value);
    return value;
  }

  /**
   * Replaces the value for `key` with `updater(value)`. If the key is missing,
   * applies `updater` to `defaultValue` and inserts the result; with no
   * default, a missing key is left unchanged.
   */
  update(key: K, updater: (value: V) => V): void;
  update(key: K, updater: (value: V) => V, defaultValue: V): void;
  update(key: K, updater: (value: V) => V, defaultValue?: V) {
    const entry = this.#map.get(this.key(key));
    if (entry) {
      entry.value = updater(entry.value);
      return;
    }

    if (defaultValue !== undefined) {
      this.set(key, updater(defaultValue));
    }
  }

  delete(key: K) {
    return this.#map.delete(this.key(key));
  }

  clear() {
    this.#map.clear();
  }

  get size() {
    return this.#map.size;
  }

  has(key: K) {
    return this.#map.has(this.key(key));
  }

  keys() {
    return this.#map.values().map((entry) => entry.key);
  }

  values() {
    return this.#map.values().map((entry) => entry.value);
  }

  entries() {
    return this.#map.values().map((entry) => [entry.key, entry.value] as const);
  }

  /**
   * Adds `amount` to the value for `key`, treating a missing key as 0.
   * Returns the new value.
   */
  increment(this: StructuralMap<K, number>, key: K, amount = 1) {
    const k = this.key(key);
    const entry = this.#map.get(k);
    if (entry) {
      return (entry.value += amount);
    }

    this.#map.set(k, { key, value: amount });
    return amount;
  }

  /**
   * Subtracts `amount` from the value for `key`, treating a missing key as 0.
   * Returns the new value.
   */
  decrement(this: StructuralMap<K, number>, key: K, amount = 1) {
    return this.increment(key, -amount);
  }

  forEach(callback: (value: V, key: K) => void) {
    for (const entry of this.#map.values()) {
      callback(entry.value, entry.key);
    }
  }

  filter(predicate: (value: V, key: K) => boolean) {
    const result = new StructuralMap<K, V>(this.#keyFn);
    for (const entry of this.#map.values()) {
      if (predicate(entry.value, entry.key)) {
        result.set(entry.key, entry.value);
      }
    }

    return result;
  }

  [Symbol.iterator]() {
    return this.entries();
  }
}

/**
 * Returns the value for `key`. If the key is missing, inserts `defaultValue`
 * first and returns it.
 */
export function getOrInsert<K, V>(map: Map<K, V>, key: K, defaultValue: V): V {
  const value = map.get(key);
  if (value !== undefined || map.has(key)) {
    return value as V;
  }

  map.set(key, defaultValue);
  return defaultValue;
}

/**
 * Returns the value for `key`. If the key is missing, inserts the result of
 * `create()` first and returns it. `create` is only called when needed.
 */
export function getOrInsertWith<K, V>(
  map: Map<K, V>,
  key: K,
  create: () => V
): V {
  const value = map.get(key);
  if (value !== undefined || map.has(key)) {
    return value as V;
  }

  const newValue = create();
  map.set(key, newValue);
  return newValue;
}

export function mapIncrement<T>(map: Map<T, number>, key: T): Map<T, number>;
export function mapIncrement<T>(
  map: Map<T, number>,
  key: T,
  amount: number
): Map<T, number>;
export function mapIncrement<T>(
  map: Map<T, number>,
  key: T,
  amount = 1
): Map<T, number> {
  return map.set(key, (map.get(key) ?? 0) + amount);
}

export function mapDecrement<T>(map: Map<T, number>, key: T): Map<T, number>;
export function mapDecrement<T>(
  map: Map<T, number>,
  key: T,
  amount: number
): Map<T, number>;
export function mapDecrement<T>(
  map: Map<T, number>,
  key: T,
  amount = 1
): Map<T, number> {
  return mapIncrement(map, key, -amount);
}

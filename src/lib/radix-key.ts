/**
 * A field of a radix key: either a count `n` (values `0..n-1`) or an
 * inclusive `[min, max]` range.
 */
export type RadixField = number | readonly [min: number, max: number];

type Values<F extends ReadonlyArray<RadixField>> = {
  -readonly [I in keyof F]: number;
};

export interface RadixKey<F extends ReadonlyArray<RadixField>> {
  /**
   * Number of distinct keys. Keys are exactly the integers `0..size-1`, so
   * this is the length needed for a flat lookup table (e.g. a Uint8Array).
   */
  readonly size: number;

  /**
   * Encodes the values to a unique integer key.
   * Throws if any value is not an integer within its field's range.
   */
  encode(...values: Values<F>): number;

  /**
   * Decodes a key back to its values. Throws if the key is out of range.
   */
  decode(key: number): Values<F>;

  /**
   * Returns true if every value is an integer within its field's range,
   * i.e. `encode` would succeed.
   */
  contains(...values: Values<F>): boolean;
}

const MAX_SIZE = 2n ** 53n;

/**
 * Creates a collision-free mixed-radix encoding of a fixed number of integer
 * fields into a single number.
 *
 * Every field has a known range, and the product of all ranges must be at most
 * 2^53 so each key is an exact integer. Under those two conditions the
 * encoding is a bijection between valid value tuples and `0..size-1`: distinct
 * tuples never share a key. Both conditions are checked, at construction and
 * on every `encode`, so a violation throws instead of silently colliding.
 *
 * The first field is the most significant.
 *
 * @example
 * // grid position plus facing direction plus step count
 * const k = radixKey([0, width - 1], [0, height - 1], 4, 11);
 * const key = k.encode(x, y, dir, steps);
 * const [x2, y2, dir2, steps2] = k.decode(key);
 * const seen = new Uint8Array(k.size);
 */
export function radixKey<const F extends ReadonlyArray<RadixField>>(
  ...fields: F
): RadixKey<F> {
  if (fields.length === 0) {
    throw new Error("radixKey needs at least one field");
  }

  const count = fields.length;
  const mins = new Array<number>(count);
  const maxs = new Array<number>(count);
  const spans = new Array<number>(count);

  // BigInt so the overflow check is exact rather than subject to rounding
  let exactSize = 1n;
  for (let i = 0; i < count; i++) {
    const field = fields[i];
    const [min, max] = typeof field === "number" ? [0, field - 1] : field;

    if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max)) {
      throw new Error(`Field ${i}: bounds must be safe integers`);
    }
    if (max < min) {
      throw new Error(`Field ${i}: empty range [${min}, ${max}]`);
    }

    mins[i] = min;
    maxs[i] = max;
    spans[i] = max - min + 1;
    exactSize *= BigInt(spans[i]);
  }

  if (exactSize > MAX_SIZE) {
    throw new Error(
      `radixKey size ${exactSize} exceeds 2^53; keys would not be exact integers`
    );
  }
  const size = Number(exactSize);

  function check(values: ReadonlyArray<number>) {
    if (values.length !== count) {
      throw new Error(`Expected ${count} values, got ${values.length}`);
    }
    for (let i = 0; i < count; i++) {
      const v = values[i];
      if (!Number.isInteger(v) || v < mins[i] || v > maxs[i]) {
        throw new RangeError(
          `Field ${i}: ${v} is outside [${mins[i]}, ${maxs[i]}]`
        );
      }
    }
  }

  function contains(...values: Values<F>): boolean {
    if (values.length !== count) {
      return false;
    }
    for (let i = 0; i < count; i++) {
      const v = values[i];
      if (!Number.isInteger(v) || v < mins[i] || v > maxs[i]) {
        return false;
      }
    }
    return true;
  }

  function decode(key: number): Values<F> {
    if (!Number.isInteger(key) || key < 0 || key >= size) {
      throw new RangeError(`Key ${key} is outside [0, ${size - 1}]`);
    }
    const values = new Array<number>(count);
    for (let i = count - 1; i >= 0; i--) {
      const span = spans[i];
      const digit = key % span;
      values[i] = digit + mins[i];
      key = (key - digit) / span;
    }
    return values as unknown as Values<F>;
  }

  // Fixed-arity encoders avoid the generic loop for the common cases
  let encode: (...values: Values<F>) => number;
  if (count === 2) {
    const [min0, min1] = mins;
    const [max0, max1] = maxs;
    const span1 = spans[1];
    encode = ((a: number, b: number) => {
      if (
        !(a >= min0 && a <= max0 && b >= min1 && b <= max1) ||
        !Number.isInteger(a) ||
        !Number.isInteger(b)
      ) {
        check([a, b]);
      }
      return (a - min0) * span1 + (b - min1);
    }) as unknown as typeof encode;
  } else if (count === 3) {
    const [min0, min1, min2] = mins;
    const [max0, max1, max2] = maxs;
    const [, span1, span2] = spans;
    encode = ((a: number, b: number, c: number) => {
      if (
        !(
          a >= min0 &&
          a <= max0 &&
          b >= min1 &&
          b <= max1 &&
          c >= min2 &&
          c <= max2
        ) ||
        !Number.isInteger(a) ||
        !Number.isInteger(b) ||
        !Number.isInteger(c)
      ) {
        check([a, b, c]);
      }
      return ((a - min0) * span1 + (b - min1)) * span2 + (c - min2);
    }) as unknown as typeof encode;
  } else {
    encode = (...values: Values<F>) => {
      check(values);
      let key = 0;
      for (let i = 0; i < count; i++) {
        key = key * spans[i] + (values[i] - mins[i]);
      }
      return key;
    };
  }

  return { size, encode, decode, contains };
}

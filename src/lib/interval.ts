/**
 * A half-open interval [start, end). Iterating yields the integers in it.
 * Not to be confused with `range` in iter.ts, a plain number generator.
 */
export class Interval {
  #start: number;
  #end: number;

  constructor(start: number, end: number) {
    this.#start = start;
    this.#end = end;
  }

  get start(): number {
    return this.#start;
  }

  get end(): number {
    return this.#end;
  }

  /**
   * Returns a new Interval that is inclusive of the end value, i.e. [start, end]
   */
  static inclusive(start: number, end: number): Interval {
    return new Interval(start, end + 1);
  }

  /**
   * Returns the total number of values in the interval
   */
  length(): number {
    return this.#end - this.#start;
  }

  /**
   * Returns true if the given value is within the interval
   */
  contains(value: number): boolean {
    return value >= this.#start && value < this.#end;
  }

  /**
   * Returns true if the given interval overlaps with this interval
   */
  overlaps(other: Interval): boolean {
    return this.#start < other.#end && this.#end > other.#start;
  }

  /**
   * Returns true if the given interval touches but does not overlap with this interval
   */
  touches(other: Interval): boolean {
    return this.#end === other.#start || this.#start === other.#end;
  }

  /**
   * Merges two intervals. It is the caller's responsibility to ensure that intervals
   * either overlap or touch.
   */
  merge(other: Interval): Interval {
    return new Interval(
      Math.min(this.#start, other.#start),
      Math.max(this.#end, other.#end)
    );
  }

  /**
   * Returns true if the given interval is fully contained within this interval
   */
  fullyContains(other: Interval): boolean {
    return this.contains(other.#start) && this.contains(other.#end - 1);
  }

  equals(other: unknown): boolean {
    return (
      other instanceof Interval &&
      this.#start === other.#start &&
      this.#end === other.#end
    );
  }

  *[Symbol.iterator]() {
    for (let i = this.#start; i < this.#end; i++) {
      yield i;
    }
  }
}

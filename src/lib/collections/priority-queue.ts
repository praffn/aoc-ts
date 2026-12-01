/**
 * A binary min-heap keyed by a numeric priority.
 *
 * Values and priorities are stored in parallel arrays, so enqueueing does not
 * allocate a node object. Sifting moves a "hole" and writes the moving entry
 * once at its final slot instead of swapping at every level.
 */
export class PriorityQueue<T> {
  #values: Array<T> = [];
  #priorities: Array<number> = [];

  #siftUp(index: number, value: T, priority: number) {
    const values = this.#values;
    const priorities = this.#priorities;

    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (!(priority < priorities[parent])) {
        break;
      }
      values[index] = values[parent];
      priorities[index] = priorities[parent];
      index = parent;
    }

    values[index] = value;
    priorities[index] = priority;
  }

  #siftDown(index: number, value: T, priority: number) {
    const values = this.#values;
    const priorities = this.#priorities;
    const length = values.length;

    while (true) {
      let child = 2 * index + 1;
      if (child >= length) {
        break;
      }

      const right = child + 1;
      if (right < length && priorities[right] < priorities[child]) {
        child = right;
      }

      if (!(priorities[child] < priority)) {
        break;
      }

      values[index] = values[child];
      priorities[index] = priorities[child];
      index = child;
    }

    values[index] = value;
    priorities[index] = priority;
  }

  /**
   * Removes the root. The caller has already read it and checked the heap
   * is non-empty.
   */
  #removeRoot() {
    const lastValue = this.#values.pop()!;
    const lastPriority = this.#priorities.pop()!;
    if (this.#values.length > 0) {
      this.#siftDown(0, lastValue, lastPriority);
    }
  }

  enqueue(value: T, priority: number) {
    this.#values.push(value);
    this.#priorities.push(priority);
    this.#siftUp(this.#values.length - 1, value, priority);
  }

  enqueueAll(items: Iterable<[T, number]>) {
    for (const [value, priority] of items) {
      this.enqueue(value, priority);
    }
  }

  dequeue(): T {
    if (this.#values.length === 0) {
      throw new Error("PriorityQueue is empty");
    }

    const root = this.#values[0];
    this.#removeRoot();
    return root;
  }

  dequeueWithPriority(): [value: T, priority: number] {
    if (this.#values.length === 0) {
      throw new Error("PriorityQueue is empty");
    }

    const value = this.#values[0];
    const priority = this.#priorities[0];
    this.#removeRoot();
    return [value, priority];
  }

  peek(): T {
    if (this.#values.length === 0) {
      throw new Error("PriorityQueue is empty");
    }

    return this.#values[0];
  }

  isEmpty() {
    return this.#values.length === 0;
  }

  size() {
    return this.#values.length;
  }

  *drain() {
    while (this.#values.length > 0) {
      yield this.dequeue();
    }
  }
}

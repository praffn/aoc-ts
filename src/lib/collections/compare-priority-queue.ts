export type Comparator<T> = (a: T, b: T) => number;

/**
 * A binary min-heap ordered by a comparator.
 *
 * Sifting moves a "hole" and writes the moving element once at its final slot
 * instead of swapping at every level.
 */
export class ComparePriorityQueue<T> {
  #heap: Array<T> = [];
  #compare: Comparator<T>;

  constructor(compare: Comparator<T>) {
    this.#compare = compare;
  }

  #siftUp(index: number, value: T) {
    const heap = this.#heap;
    const compare = this.#compare;

    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (!(compare(value, heap[parent]) < 0)) {
        break;
      }
      heap[index] = heap[parent];
      index = parent;
    }

    heap[index] = value;
  }

  #siftDown(index: number, value: T) {
    const heap = this.#heap;
    const compare = this.#compare;
    const length = heap.length;

    while (true) {
      let child = 2 * index + 1;
      if (child >= length) {
        break;
      }

      const right = child + 1;
      if (right < length && compare(heap[right], heap[child]) < 0) {
        child = right;
      }

      if (!(compare(heap[child], value) < 0)) {
        break;
      }

      heap[index] = heap[child];
      index = child;
    }

    heap[index] = value;
  }

  enqueue(value: T) {
    this.#heap.push(value);
    this.#siftUp(this.#heap.length - 1, value);
  }

  enqueueAll(items: Iterable<T>) {
    for (const value of items) {
      this.enqueue(value);
    }
  }

  dequeue(): T {
    if (this.#heap.length === 0) {
      throw new Error("PriorityQueue is empty");
    }

    const root = this.#heap[0];
    const last = this.#heap.pop()!;
    if (this.#heap.length > 0) {
      this.#siftDown(0, last);
    }
    return root;
  }

  peek(): T {
    if (this.#heap.length === 0) {
      throw new Error("PriorityQueue is empty");
    }

    return this.#heap[0];
  }

  isEmpty() {
    return this.#heap.length === 0;
  }

  size() {
    return this.#heap.length;
  }
}

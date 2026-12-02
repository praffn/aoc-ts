// Neighbor offsets as parallel dx/dy arrays.
// Cardinal order: top, right, bottom, left.
const CARDINAL_DX = [0, 1, 0, -1];
const CARDINAL_DY = [-1, 0, 1, 0];
// Diagonal order: top-left, top-right, bottom-right, bottom-left.
const DIAGONAL_DX = [-1, 1, 1, -1];
const DIAGONAL_DY = [-1, -1, 1, 1];
// Moore order: top, top-right, right, bottom-right, bottom, bottom-left, left,
// top-left.
const MOORE_DX = [0, 1, 1, 1, 0, -1, -1, -1];
const MOORE_DY = [-1, -1, 0, 1, 1, 1, 0, -1];

export class Array2D<T> {
  #data: Array<T>;
  #width: number;
  #height: number;

  constructor(size: number);
  constructor(width: number, height: number);
  constructor(data: Array<Array<T>>);
  constructor(width: number, rawData: Array<T>);
  constructor(
    widthOrData: number | Array<Array<T>>,
    heightOrRawData?: number | Array<T>
  ) {
    // case constructor(size: number);
    if (
      typeof widthOrData === "number" &&
      typeof heightOrRawData === "undefined"
    ) {
      this.#width = widthOrData;
      this.#height = widthOrData;
      this.#data = new Array(widthOrData ** 2);
      return;
    }
    // constructor(width: number, height: number);
    if (
      typeof widthOrData === "number" &&
      typeof heightOrRawData === "number"
    ) {
      this.#width = widthOrData;
      this.#height = heightOrRawData;
      this.#data = new Array(widthOrData * heightOrRawData);
      return;
    }
    // case constructor(data: Array<Array<T>>);
    if (Array.isArray(widthOrData)) {
      this.#height = widthOrData.length;
      this.#width = widthOrData[0].length;
      this.#data = widthOrData.flat();
      return;
    }
    // constructor(width: number, rawData: Array<T>);
    if (typeof widthOrData === "number" && Array.isArray(heightOrRawData)) {
      this.#width = widthOrData;
      this.#height = heightOrRawData.length / widthOrData;
      this.#data = heightOrRawData.slice();
      return;
    }

    throw new Error("Invalid constructor arguments");
  }

  /**
   * Returns the flat array index for the given coordinates
   */
  #index(x: number, y: number) {
    return y * this.#width + x;
  }

  #deindex(i: number): [number, number] {
    return [i % this.#width, Math.floor(i / this.#width)];
  }

  /**
   * Yields the in-bounds neighbors of (x, y) at the given offsets.
   */
  *#neighborsAt(
    x: number,
    y: number,
    dxs: ReadonlyArray<number>,
    dys: ReadonlyArray<number>
  ): Generator<[T, number, number]> {
    const width = this.#width;
    const height = this.#height;
    const data = this.#data;
    for (let i = 0; i < dxs.length; i++) {
      const nx = x + dxs[i];
      const ny = y + dys[i];
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        yield [data[ny * width + nx], nx, ny];
      }
    }
  }

  isInBounds(x: number, y: number) {
    return x >= 0 && x < this.#width && y >= 0 && y < this.#height;
  }

  get(x: number, y: number): T {
    if (!this.isInBounds(x, y)) {
      throw new Error("Out of bounds");
    }
    return this.#data[this.#index(x, y)];
  }

  getOr(x: number, y: number, defaultValue: T): T {
    if (!this.isInBounds(x, y)) {
      return defaultValue;
    }
    return this.#data[this.#index(x, y)];
  }

  set(x: number, y: number, value: T) {
    if (!this.isInBounds(x, y)) {
      throw new Error("Out of bounds");
    }
    this.#data[this.#index(x, y)] = value;
  }

  get height() {
    return this.#height;
  }

  get width() {
    return this.#width;
  }

  get size() {
    return this.#data.length;
  }

  *rows() {
    const width = this.#width;
    for (let y = 0; y < this.#height; y++) {
      yield this.#data.slice(y * width, (y + 1) * width);
    }
  }

  /**
   * Yields the values of row `y`. A negative `y` counts from the bottom.
   */
  *row(y: number) {
    y = y < 0 ? this.#height + y : y;
    if (this.#width > 0 && !this.isInBounds(0, y)) {
      throw new Error("Out of bounds");
    }
    const start = y * this.#width;
    for (let x = 0; x < this.#width; x++) {
      yield this.#data[start + x];
    }
  }

  *columns() {
    for (let x = 0; x < this.#width; x++) {
      yield Array.from(this.column(x));
    }
  }

  /**
   * Yields the values of column `x`. A negative `x` counts from the right.
   */
  *column(x: number) {
    x = x < 0 ? this.#width + x : x;
    if (this.#height > 0 && !this.isInBounds(x, 0)) {
      throw new Error("Out of bounds");
    }
    for (let y = 0; y < this.#height; y++) {
      yield this.#data[y * this.#width + x];
    }
  }

  /**
   * Returns a "flat" regular array of all the values, row-major order.
   */
  flatten() {
    return this.#data.slice();
  }

  /**
   * Returns the sum of all elements in the array by the given function.
   * If the array elements are numbers the function can be omitted.
   */
  sum(this: Array2D<number>): number;
  sum(by: (value: T) => number): number;
  sum(by?: (value: T) => number): number {
    const data = this.#data;
    let sum = 0;
    if (by) {
      for (let i = 0; i < data.length; i++) {
        sum += by(data[i]);
      }
    } else {
      for (let i = 0; i < data.length; i++) {
        sum += data[i] as number;
      }
    }
    return sum;
  }

  /**
   * Returns the total count of items in the array2D. If a predicate function
   * is provided, it will only account for items that passes the predicate
   */
  count(): number;
  count(predicate: (value: T, x: number, y: number) => boolean): number;
  count(predicate?: (value: T, x: number, y: number) => boolean): number {
    if (!predicate) {
      return this.#data.length;
    }

    const data = this.#data;
    const width = this.#width;
    let total = 0;
    for (let y = 0, i = 0; y < this.#height; y++) {
      for (let x = 0; x < width; x++, i++) {
        if (predicate(data[i], x, y)) {
          total++;
        }
      }
    }

    return total;
  }

  /**
   * Transpose the matrix in place.
   * Only square matrices are supported.
   */
  transpose() {
    if (this.#width !== this.#height) {
      throw new Error("Can only transpose square matrices");
    }

    const N = this.#width;
    const data = this.#data;
    const newData = new Array(data.length);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        newData[x * N + y] = data[y * N + x];
      }
    }

    this.#data = newData;
    return this;
  }

  /**
   * Flips the matrix vertically in place,
   * i.e. rows are reversed.
   */
  flipVertical(): this {
    const N = this.#width;
    const aux = new Array(this.#data.length);

    for (let i = 0; i < this.#height; i++) {
      for (let j = 0; j < this.#width; j++) {
        aux[i * N + j] = this.#data[(this.#height - 1 - i) * N + j];
      }
    }

    this.#data = aux;
    return this;
  }

  /**
   * Flips the matrix horizontally in place,
   * i.e. columns are reversed.
   */
  flipHorizontal(): this {
    const N = this.#width;
    const aux = new Array(this.#data.length);

    for (let i = 0; i < this.#height; i++) {
      for (let j = 0; j < this.#width; j++) {
        aux[i * N + j] = this.#data[i * N + this.#width - 1 - j];
      }
    }

    this.#data = aux;
    return this;
  }

  /**
   * Rotates the matrix n * 90 degrees clockwise in place.
   */
  rotateCW(): this;
  rotateCW(times: number): this;
  rotateCW(times = 1): this {
    if (!this.isSquare()) {
      throw new Error("Can only rotate square matrices");
    }

    times %= 4;
    if (times === 0) {
      return this;
    }

    const N = this.#width;
    const aux = new Array(this.#data.length);

    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        let ri: number;
        let rj: number;

        if (times === 1) {
          ri = j;
          rj = N - 1 - i;
        } else if (times === 2) {
          ri = N - 1 - i;
          rj = N - 1 - j;
        } else {
          ri = N - 1 - j;
          rj = i;
        }

        aux[ri * N + rj] = this.#data[i * N + j];
      }
    }
    this.#data = aux;
    return this;
  }

  /**
   * Rotates the matrix n * 90 degrees counter-clockwise in place.
   */
  rotateCCW(): this;
  rotateCCW(times: number): this;
  rotateCCW(times = 1): this {
    return this.rotateCW(4 - (times % 4));
  }

  /**
   * Returns true if the matrix is square, i.e. width === height
   */
  isSquare() {
    return this.#width === this.#height;
  }

  /**
   * Returns true iff the two array2Ds are structurally equavalent.
   */
  equals(other: Array2D<T>) {
    if (this === other) {
      return true;
    }

    if (this.#width !== other.#width || this.#height !== other.#height) {
      return false;
    }

    for (let i = 0; i < this.#data.length; i++) {
      if (this.#data[i] !== other.#data[i]) {
        return false;
      }
    }

    return true;
  }

  /**
   * Returns a new Array2D that is a cropped version of the original.
   * If the crop is out of bounds, an error is thrown.
   */
  crop(x: number, y: number, width: number, height: number): Array2D<T> {
    const xEnd = x + width;
    const yEnd = y + height;
    if (x < 0 || xEnd > this.#width || y < 0 || yEnd > this.#height) {
      throw new Error("Out of bounds");
    }

    const data = new Array<T>(width * height);
    for (let ny = y; ny < yEnd; ny++) {
      const from = ny * this.#width;
      const to = (ny - y) * width - x;
      for (let nx = x; nx < xEnd; nx++) {
        data[to + nx] = this.#data[from + nx];
      }
    }

    const cropped = new Array2D<T>(width, height);
    cropped.#data = data;
    return cropped;
  }

  /**
   * Returns a new shallow copy of the Array2D.
   * The underlying array is new, but the data contained is by reference.
   */
  clone(): Array2D<T> {
    return new Array2D(this.#width, this.#data.slice());
  }

  toString() {
    const rows = new Array<string>(this.#height);
    const width = this.#width;
    for (let y = 0; y < this.#height; y++) {
      rows[y] = this.#data.slice(y * width, (y + 1) * width).join("");
    }

    return rows.join("\n");
  }

  /**
   * Returns an iterator over the elements of the array.
   * The order is row-major.
   */
  [Symbol.iterator]() {
    return this.#data.values();
  }

  /**
   * Returns an iterator over the elements of the array, row-major.
   */
  values() {
    return this.#data.values();
  }

  /**
   * Returns an iterator over all coordinates, row-major.
   */
  *coords(): Generator<[number, number]> {
    for (let y = 0; y < this.#height; y++) {
      for (let x = 0; x < this.#width; x++) {
        yield [x, y];
      }
    }
  }

  /**
   * Returns an iterator over the elements and coordinates of the array,
   * row-major.
   */
  *entries(): Generator<[T, number, number]> {
    const data = this.#data;
    const width = this.#width;
    for (let y = 0, i = 0; y < this.#height; y++) {
      for (let x = 0; x < width; x++, i++) {
        yield [data[i], x, y];
      }
    }
  }

  trim(): Array2D<T>;
  trim(size: number): Array2D<T>;
  trim(horizontal: number, vertical: number): Array2D<T>;
  trim(left: number, top: number, right: number, bottom: number): Array2D<T>;
  trim(left = 1, top = 1, right?: number, bottom?: number) {
    right ??= left;
    bottom ??= top;

    const x = left;
    const y = top;
    const w = this.#width - left - right;
    const h = this.#height - top - bottom;
    return this.crop(x, y, w, h);
  }

  /**
   * Pastes the given data into the array at the given coordinates.
   * Pastes the data in place.
   *
   * Throws if any part of the array is out of bounds
   */
  paste(x: number, y: number, data: Array2D<T>) {
    if (
      x < 0 ||
      y < 0 ||
      x + data.width > this.#width ||
      y + data.height > this.#height
    ) {
      throw new Error("Out of bounds");
    }

    const source = data.#data;
    for (let dy = 0; dy < data.height; dy++) {
      const from = dy * data.width;
      const to = (y + dy) * this.#width + x;
      for (let dx = 0; dx < data.width; dx++) {
        this.#data[to + dx] = source[from + dx];
      }
    }

    return this;
  }

  find(predicate: (value: T) => boolean): T | undefined {
    return this.#data.find(predicate);
  }

  findCoordinates(
    predicate: (value: T) => boolean
  ): [number, number] | undefined {
    const data = this.#data;
    for (let i = 0; i < data.length; i++) {
      if (predicate(data[i])) {
        return this.#deindex(i);
      }
    }
  }

  *findAllCoordinates(
    predicate: (value: T) => boolean
  ): Generator<[number, number]> {
    const data = this.#data;
    for (let i = 0; i < data.length; i++) {
      if (predicate(data[i])) {
        yield this.#deindex(i);
      }
    }
  }

  forEach(callback: (value: T, x: number, y: number) => void) {
    const data = this.#data;
    const width = this.#width;
    for (let y = 0, i = 0; y < this.#height; y++) {
      for (let x = 0; x < width; x++, i++) {
        callback(data[i], x, y);
      }
    }
  }

  map<U>(callback: (value: T, x: number, y: number) => U): Array2D<U> {
    const data = this.#data;
    const width = this.#width;
    const newData = new Array<U>(data.length);
    for (let y = 0, i = 0; y < this.#height; y++) {
      for (let x = 0; x < width; x++, i++) {
        newData[i] = callback(data[i], x, y);
      }
    }

    const result = new Array2D<U>(width, this.#height);
    result.#data = newData;
    return result;
  }

  reduce<S>(
    callback: (acc: S, value: T, x: number, y: number) => S,
    initialState: S
  ): S {
    const data = this.#data;
    const width = this.#width;
    let acc = initialState;
    for (let y = 0, i = 0; y < this.#height; y++) {
      for (let x = 0; x < width; x++, i++) {
        acc = callback(acc, data[i], x, y);
      }
    }
    return acc;
  }

  min(this: Array2D<number>): [T, number, number];
  min(by: (value: T) => number): [T, number, number];
  min(by?: (value: T) => number): [T, number, number] {
    if (this.#data.length === 0) {
      throw new Error("Cannot find the minimum of an empty array");
    }

    let min: T | undefined = undefined;
    let minIndex = 0;
    let minVal = Infinity;

    const data = this.#data;
    for (let i = 0; i < data.length; i++) {
      const value = data[i];
      const val = by ? by(value) : (value as unknown as number);
      if (val < minVal) {
        min = value;
        minIndex = i;
        minVal = val;
      }
    }
    const [minX, minY] = this.#deindex(minIndex);

    return [min!, minX, minY];
  }

  max(this: Array2D<number>): [T, number, number];
  max(by: (value: T) => number): [T, number, number];
  max(by?: (value: T) => number): [T, number, number] {
    if (this.#data.length === 0) {
      throw new Error("Cannot find the maximum of an empty array");
    }

    let max: T | undefined = undefined;
    let maxIndex = 0;
    let maxVal = -Infinity;

    const data = this.#data;
    for (let i = 0; i < data.length; i++) {
      const value = data[i];
      const val = by ? by(value) : (value as unknown as number);
      if (val > maxVal) {
        max = value;
        maxIndex = i;
        maxVal = val;
      }
    }
    const [maxX, maxY] = this.#deindex(maxIndex);

    return [max!, maxX, maxY];
  }

  /**
   * Returns an iterator over the given coordinates cardinal neighbors.
   * The order is: top, right, bottom, left.
   * For edge/corner cells, the neighbors that are out of bounds are skipped.
   */
  neighbors(x: number, y: number): Generator<[T, number, number]> {
    return this.#neighborsAt(x, y, CARDINAL_DX, CARDINAL_DY);
  }

  /**
   * Returns an iterator over the given coordinates diagonal neighbors.
   * The order is: top-left, top-right, bottom-right, bottom-left.
   * For edge/corner cells, the neighbors that are out of bounds are skipped.
   */
  diagonalNeighbors(x: number, y: number): Generator<[T, number, number]> {
    return this.#neighborsAt(x, y, DIAGONAL_DX, DIAGONAL_DY);
  }

  /**
   * Returns an iterator over the given coordinates Moore neighbors.
   * The order is: top, top-right, right, bottom-right, bottom, bottom-left,
   * left, top-left.
   * For edge/corner cells, the neighbors that are out of bounds are skipped.
   */
  mooreNeighbors(x: number, y: number): Generator<[T, number, number]> {
    return this.#neighborsAt(x, y, MOORE_DX, MOORE_DY);
  }
}

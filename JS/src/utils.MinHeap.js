/**
 * A binary min-heap that keeps its values ordered by a heap-key function.
 * (Used in A* algorithm.)
 */
module.exports.MinHeap = class MinHeap {
  /**
   * Creates a new min-heap.
   *
   * @param {(value: *) => number} keyFn - Returns the heap key for a value.
   *   Defaults to reading the value's `h` property.
   */
  constructor(keyFn = (x) => x.h) {
    this.values = [];
    this.hFn = keyFn;
  }

  /**
   * The number of values in the heap.
   *
   * @returns {number} The heap size.
   */
  get length() {
    return this.values.length;
  }

  /**
   * Adds a value to the heap.
   *
   * @param {*} value - The value to add.
   * @returns {void}
   */
  push(value) {
    let index = this.values.length;
    this.values.push(value);

    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (this.compare(this.values[parent], value) <= 0) {
        break;
      }
      this.values[index] = this.values[parent];
      index = parent;
    }
    this.values[index] = value;
  }

  /**
   * Removes and returns the value with the smallest heap key.
   *
   * @returns {*|undefined} The smallest value, or `undefined` if the heap is empty.
   */
  shift() {
    if (!this.values.length) {
      return undefined;
    }

    const first = this.values[0];
    const last = this.values.pop();
    if (!this.values.length) {
      return first;
    }

    let index = 0;
    while (true) {
      const left = index * 2 + 1;
      if (left >= this.values.length) {
        break;
      }
      const right = left + 1;
      const child =
        right < this.values.length &&
        this.compare(this.values[right], this.values[left]) < 0
          ? right
          : left;
      if (this.compare(last, this.values[child]) <= 0) {
        break;
      }
      this.values[index] = this.values[child];
      index = child;
    }
    this.values[index] = last;
    return first;
  }

  /**
   * Compares two values by their heap keys.
   *
   * @param {*} a - The first value.
   * @param {*} b - The second value.
   * @returns {number} A negative number if `a` sorts before `b`, zero if their
   *   keys are equal, or a positive number if `a` sorts after `b`.
   */
  compare(a, b) {
    return this.hFn(a) - this.hFn(b);
  }
};

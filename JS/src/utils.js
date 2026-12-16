module.exports.ignoreErrors = function (fn) {
  return function () {
    try {
      return fn.apply(this, arguments);
    } catch {}
  };
};

module.exports.sum = (a, b) => a + b;
module.exports.product = (a, b) => a * b;
module.exports.min = (a, b) => Math.min(a, b);

/**
 * Repeats a given function a specified number of times.
 *
 * @param {number} times - The number of times to repeat the function.
 * @param {Function} fn - The function to be repeated.
 */
module.exports.repeat = (times, fn) => {
  for (let i = 0; i < times; i++) {
    fn();
  }
};

/**
 * Memoizes a function by caching its results.
 * The arguments are serialized to JSON to be used as keys in the cache.
 *
 * WARNING - Non-primitive arguments will be serialized to the same
 * values so be careful when using them as arguments.
 *
 * @param {Function} fn - The function to be memoized
 * @returns {Function} - A memoized version of the function
 */
module.exports.memoize = (fn) => {
  const cache = new Map();

  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);

    const result = fn.apply(this, args);
    cache.set(key, result);

    return result;
  };
};

/**
 *
 * @param {*} R Current clique (or empty set)
 * @param {*} P Remaining vertices to consider
 * @param {*} X Vertices already considered
 * @param {*} graph Adjacency list representation of the graph
 * @returns
 */
module.exports.bronKerbosch = (R, P, X, graph) => {
  let cliques = new Set();
  if (P.size === 0 && X.size === 0) {
    cliques.add(new Set(R));
  }
  for (let v of P) {
    let newR = new Set(R);
    newR.add(v);
    let newP = new Set([...P].filter((x) => graph.get(v).has(x)));
    let newX = new Set([...X].filter((x) => graph.get(v).has(x)));
    cliques = new Set([
      ...cliques,
      ...this.bronKerbosch(newR, newP, newX, graph),
    ]);
    P.delete(v);
    X.add(v);
  }
  return cliques;
};

/**
 * Generates all combinations of pairs from the given array.
 */
module.exports.pairs = (array) =>
  array.flatMap((a, i) => array.slice(i + 1).map((b) => [a, b]));

/**
 * Generates all combinations of any size from the given array.
 */
module.exports.combinations = (array) => {
  const result = [];

  const generate = (start, combo) => {
    for (let i = start; i < array.length; i++) {
      const newCombo = combo.concat(array[i]);
      result.push(newCombo);
      generate(i + 1, newCombo);
    }
  };
  generate(0, []);
  return result;
};

/**
 * A binary min-heap that keeps its values ordered by a heap-key function.
 * (Used in A* algorithm.)
 */
class MinHeap {
  /**
   * Creates a new min-heap.
   *
   * @param {(value: *) => number} hFn - Returns the heap key for a value.
   *   Defaults to reading the value's `h` property.
   */
  constructor(hFn = (x) => x.h) {
    this.values = [];
    this.hFn = hFn;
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
}

module.exports.MinHeap = MinHeap;

const { BigMath } = require("./utils.BigMath");
const { LinearSystem } = require("./utils.LinearSystem");
const { MinHeap } = require("./utils.MinHeap");

module.exports.BigMath = BigMath;
module.exports.LinearSystem = LinearSystem;
module.exports.MinHeap = MinHeap;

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
 * Finds all maximal cliques in an undirected graph using the Bron-Kerbosch
 * algorithm with pivoting omitted.
 *
 * Each recursive call extends the current clique `R` with a candidate from
 * `P`, filters `P` and `X` to vertices adjacent to that candidate, and
 * recurses. When no candidates remain in `P` or `X`, `R` is a maximal clique.
 * The candidate is then removed from `P` and added to `X` to avoid revisiting
 * it. Consequently, `P` and `X` are mutated by this function.
 *
 * @param {Set<*>} R - The vertices in the current clique.
 * @param {Set<*>} P - The candidate vertices that may extend the clique.
 * @param {Set<*>} X - The vertices already considered for clique extension.
 * @param {Map<*, Set<*>>} graph - An adjacency list keyed by vertex.
 * @returns {Set<Set<*>>} All maximal cliques found from the current state.
 * @see {@link https://en.wikipedia.org/wiki/Bron%E2%80%93Kerbosch_algorithm}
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

const { product } = require("./utils");

module.exports.part1 = (input) =>
  productOfFirstThreeIds(idCounts(input), (a, b) => b[1] - a[1]);
module.exports.part2 = (input) =>
  productOfFirstThreeIds(idCounts(input), (a, b) => a[1] - b[1]);

// Returns a map of the counts of each ID in the input
const idCounts = (input) =>
  input.reduce((counts, id) => {
    counts.set(id, (counts.get(id) || 0) + 1);
    return counts;
  }, new Map());

// Keeps only the three most extreme counts while traversing the map.
const productOfFirstThreeIds = (counts, compare) => {
  const top = [];
  for (const entry of counts) {
    let index = top.length;
    while (index > 0 && compare(entry, top[index - 1]) < 0) index--;
    top.splice(index, 0, entry);
    if (top.length > 3) top.pop();
  }
  return top.map(([id]) => Number(id)).reduce(product, 1);
};

const { product } = require('./utils');

module.exports.part1 = (input) => productOfFirstThreeIds(sortedDescending(idCounts(input)));
module.exports.part2 = (input) => productOfFirstThreeIds(sortedAscending(idCounts(input)));

// Returns a map of the counts of each ID in the input
const idCounts = (input) => {
  const counts = new Map();
  input.forEach((id) => {
    counts.set(id, (counts.get(id) || 0) + 1);
  })
  return counts;
}

// Sorts a map by its values in ascending order and returns a new map
const sortedAscending = (map) =>
  new Map([...map.entries()].sort((a, b) => a[1] - b[1]));

// Sorts a map by its values in descending order and returns a new map
const sortedDescending = (map) =>
  new Map([...map.entries()].sort((a, b) => b[1] - a[1]));

// Returns the product of the first three keys in a map
function productOfFirstThreeIds(sortedCounts) {
  return [...sortedCounts.keys()].slice(0, 3).map(Number).reduce(product, 1);
}

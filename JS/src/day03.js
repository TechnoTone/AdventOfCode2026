module.exports.part1 = (input) => countSquares(parseMap(input));

module.exports.part2 = (input) => countRotatedSquares(parseMap(input));

// Parses the input into a Map of tree locations
// The Map keys are strings in the format "x,y" and the values are arrays [x, y]
// This allows for easy lookup of trees by their location (using the key), while also
// storing the actual coordinates for further calculations (using the value).
const parseMap = (input) => {
  const treeLocations = new Map();

  input.forEach((line, y) => {
    line.split("").forEach((char, x) => {
      if (char === "#") {
        treeLocations.set(`${x},${y}`, [x, y]);
      }
    });
  });

  return treeLocations;
};

const countSquares = (treeLocations) => {
  let count = 0;

  for (const [, [x1, y1]] of treeLocations) {
    for (const [, [x2, y2]] of treeLocations) {
      if (x2 > x1 && y2 == y1) {
        const size = x2 - x1;
        if (
          treeLocations.has(`${x1},${y1 + size}`) &&
          treeLocations.has(`${x2},${y1 + size}`)
        ) {
          count++;
        }
      }
    }
  }

  return count;
};

const countRotatedSquares = (treeLocations) => {
  let count = 0;

  for (const [, [x1, y1]] of treeLocations) {
    for (const [, [x2, y2]] of treeLocations) {
      if (x2 > x1 && y2 >= y1) {
        const [dx, dy] = [x2 - x1, y2 - y1];
        if (
          treeLocations.has(`${x1 + dy},${y1 - dx}`) &&
          treeLocations.has(`${x2 + dy},${y2 - dx}`)
        ) {
          count++;
        }
      }
    }
  }

  return count;
};

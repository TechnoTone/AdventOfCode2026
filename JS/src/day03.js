module.exports.part1 = (input) => countSquares(parseMap(input));
module.exports.part2 = (input) => countRotatedSquares(parseMap(input));

// Parses the input into compact numeric locations and a lookup set.
const parseMap = (input) => {
  const width = input[0].length;
  const treeLocations = new Set();
  const locations = [];
  const rows = Array.from({ length: input.length }, () => []);

  input.forEach((line, y) => {
    line.split("").forEach((char, x) => {
      if (char === "#") {
        treeLocations.add(y * width + x);
        locations.push([x, y]);
        rows[y].push(x);
      }
    });
  });

  return { treeLocations, locations, rows, width, height: input.length };
};

const countSquares = ({ treeLocations, rows, width }) => {
  let count = 0;

  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let i = 0; i < row.length; i++) {
      for (let j = i + 1; j < row.length; j++) {
        const x1 = row[i];
        const x2 = row[j];
        const size = x2 - x1;
        const nextY = y + size;
        if (
          treeLocations.has(nextY * width + x1) &&
          treeLocations.has(nextY * width + x2)
        )
          count++;
      }
    }
  }

  return count;
};

const countRotatedSquares = ({
  treeLocations,
  locations,
  width,
  height,
}) => {
  let count = 0;
  const hasLocation = (x, y) =>
    x >= 0 &&
    y >= 0 &&
    x < width &&
    y < height &&
    treeLocations.has(y * width + x);

  for (const [x1, y1] of locations) {
    for (const [x2, y2] of locations) {
      if (x2 > x1 && y2 >= y1) {
        const [dx, dy] = [x2 - x1, y2 - y1];
        if (
          hasLocation(x1 + dy, y1 - dx) &&
          hasLocation(x2 + dy, y2 - dx)
        ) {
          count++;
        }
      }
    }
  }

  return count;
};

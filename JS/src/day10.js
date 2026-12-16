const { MinHeap, product, sum } = require("./utils.js");

module.exports.part1 = (input) =>
  parse(input)
    .map(({ steps, robots }) =>
      robots.map((robot) => steps.get(key(...robot))).reduce(sum),
    )
    .reduce(product, 1);

module.exports.part2 = (input) =>
  parse(input).map(broadcastStepCount).reduce(product, 1);

const parse = (input) => {
  return input
    .join("\n")
    .split("\n\n")
    .map((r) => r.split("\n").map((r) => r.split("")))
    .map(parseRegion);
};

const parseRegion = (input) => {
  const paths = new Set();
  const robots = [];
  const steps = new Map();
  const queue = [];
  input.forEach((row, y) =>
    row.forEach((c, x) => {
      switch (c) {
        case ".":
          paths.add(key(x, y));
          break;
        case "S":
          queue.push({ x, y, s: 0 });
          paths.add(key(x, y));
          break;
        case "@":
          robots.push([x, y]);
          paths.add(key(x, y));
          break;
      }
    }),
  );

  while (queue.length) {
    const { x, y, s } = queue.shift();
    const k = key(x, y);
    if (paths.has(k)) {
      paths.delete(k);
      steps.set(k, s);
      queue.push(
        { x: x - 1, y, s: s + 1 },
        { x: x + 1, y, s: s + 1 },
        { x, y: y - 1, s: s + 1 },
        { x, y: y + 1, s: s + 1 },
      );
    }
  }

  return { robots, steps };
};

const key = (x, y) => `${x},${y}`;

const broadcastStepCount = ({ robots, steps }) => {
  const directions = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  const stateKey = (positions) =>
    positions.map((position) => key(...position)).join("|");

  const heuristic = (positions, stepsTaken) =>
    Math.max(...positions.map((position) => steps.get(key(...position)))) +
    stepsTaken;

  const heap = new MinHeap((x) => x.h);
  const shortest = new Map([[stateKey(robots), 0]]);
  heap.push({ positions: robots, stepsTaken: 0, h: heuristic(robots, 0) });

  while (heap.length) {
    const { positions, stepsTaken } = heap.shift();
    const currentKey = stateKey(positions);

    if (stepsTaken !== shortest.get(currentKey)) {
      continue;
    }
    if (positions.every((position) => steps.get(key(...position)) === 0)) {
      return stepsTaken;
    }

    for (const [dx, dy] of directions) {
      let changed = false;
      const next = positions.map(([x, y]) => {
        const nextPosition = [x + dx, y + dy];
        if (steps.has(key(...nextPosition))) {
          changed = true;
          return nextPosition;
        }
        return [x, y];
      });

      if (!changed) {
        continue;
      }

      const nextKey = stateKey(next);
      const nextStepsTaken = stepsTaken + 1;
      if (nextStepsTaken >= (shortest.get(nextKey) ?? Infinity)) {
        continue;
      }

      shortest.set(nextKey, nextStepsTaken);

      heap.push({
        positions: next,
        stepsTaken: nextStepsTaken,
        h: heuristic(next, nextStepsTaken),
      });
    }
  }
  return 0;
};

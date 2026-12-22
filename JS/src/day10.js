const { MinHeap, product, sum } = require("./utils.js");

module.exports.part1 = (input) =>
  parse(input)
    .map(({ steps, robots, width }) =>
      robots
        .map(([x, y]) => steps.get(key(x, y, width)))
        .reduce(sum),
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
  const width = input[0].length;
  const paths = new Set();
  const robots = [];
  const steps = new Map();
  const queue = [];
  input.forEach((row, y) =>
    row.forEach((c, x) => {
      switch (c) {
        case ".":
          paths.add(key(x, y, width));
          break;
        case "S":
          queue.push({ x, y, s: 0 });
          paths.add(key(x, y, width));
          break;
        case "@":
          robots.push([x, y]);
          paths.add(key(x, y, width));
          break;
      }
    }),
  );

  let queueIndex = 0;
  while (queueIndex < queue.length) {
    const { x, y, s } = queue[queueIndex++];
    const k = key(x, y, width);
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

  return { robots, steps, width };
};

const key = (x, y, width) => y * width + x;

const directions = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

const broadcastStepCount = ({ robots, steps, width }) => {
  const stateKey = (positions) =>
    positions.map(([x, y]) => key(x, y, width)).join(",");

  const heuristic = (positions, stepsTaken) => {
    let maximum = 0;
    for (const [x, y] of positions) {
      maximum = Math.max(maximum, steps.get(key(x, y, width)));
    }
    return maximum + stepsTaken;
  };

  const heap = new MinHeap((x) => x.h);
  const shortest = new Map([[stateKey(robots), 0]]);
  heap.push({ positions: robots, stepsTaken: 0, h: heuristic(robots, 0) });

  while (heap.length) {
    const { positions, stepsTaken } = heap.shift();
    const currentKey = stateKey(positions);

    if (stepsTaken !== shortest.get(currentKey)) {
      continue;
    }
    if (
      positions.every(
        ([x, y]) => steps.get(key(x, y, width)) === 0,
      )
    ) {
      return stepsTaken;
    }

    for (const [dx, dy] of directions) {
      let changed = false;
      const next = new Array(positions.length);
      for (let i = 0; i < positions.length; i++) {
        const [x, y] = positions[i];
        const nextX = x + dx;
        const nextY = y + dy;
        if (steps.has(key(nextX, nextY, width))) {
          changed = true;
          next[i] = [nextX, nextY];
        } else {
          next[i] = positions[i];
        }
      }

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

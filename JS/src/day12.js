const { memoize } = require("./utils");

module.exports.part1 = (input, recursions) =>
  traverse(parseRooms(input), "T", recursions, "w", "e");

const parseRooms = (input) => new Map(input.split("\n\n\n").map(parseRoom));
const parseRoom = (input) => {
  const [title, recursiveSchematic, mundaneSchematic] = input.split("\n\n");
  return [
    title.split('"')[1],
    {
      recursiveSchematic: recursiveSchematic
        .split("\n")
        .map((l) => l.split("")),
      paths: getPaths(mundaneSchematic.split("\n").map((l) => l.split(""))),
    },
  ];
};

const getPaths = (mundaneSchematic) => {
  const entrances = getEntrances(mundaneSchematic.length - 1);

  const queue = entrances.map(([entrance, x, y]) => ({
    x,
    y,
    entrance,
    distance: 1,
  }));
  const locations = new Map();

  while (queue.length) {
    const { x, y, entrance, distance } = queue.shift();

    locations.set(
      key(x, y),
      (locations.get(key(x, y)) || new Map()).set(entrance, distance),
    );

    directions
      .map(([dx, dy]) => [x + dx, y + dy])
      .filter(
        ([newX, newY]) =>
          mundaneSchematic[newY]?.[newX] === "." &&
          !locations.get(key(newX, newY))?.has(entrance),
      )
      .forEach(([newX, newY]) => {
        queue.push({ x: newX, y: newY, entrance, distance: distance + 1 });
      });
  }

  return new Map(
    entrances.map(([entrance, x, y]) => {
      const paths = locations.get(key(x, y));
      //delete the entrance path - we don't want u-turns
      paths.delete(entrance);
      return [entrance, paths];
    }),
  );
};

const traverse = (rooms, roomId, recursions, startDir, endDir) => {
  const max = rooms.get(roomId).recursiveSchematic.length - 1;
  const mid = max / 2;

  const t = memoize((roomId, recursions, startDir, endDir) => {
    if (recursions === 0) {
      return rooms.get(roomId).paths.get(startDir).get(endDir);
    } else {
      const roomSchematic = rooms.get(roomId).recursiveSchematic;

      const entrances = new Map([
        ["n", [mid, 0]],
        ["s", [mid, max]],
        ["w", [0, mid]],
        ["e", [max, mid]],
      ]);

      const [startX, startY] = entrances.get(startDir);
      const [endX, endY] = entrances.get(endDir);

      const queue = [
        {
          x: startX,
          y: startY,
          entrance: startDir,
          distance: 0,
          route: "",
        },
      ];
      const breadcrumbs = new Set();

      while (queue.length) {
        const { x, y, entrance, distance, route } = queue.shift();

        const k = key(x, y);
        if (breadcrumbs.has(k)) continue;
        breadcrumbs.add(k);

        const roomId = roomSchematic[y][x];

        const options = directions
          .map(([dx, dy, toDir, fromDir]) => [x + dx, y + dy, toDir, fromDir])
          .filter(([, , toDir]) => toDir !== entrance);

        if (x === endX && y === endY) {
          const matchingExit = options.find(([, , toDir]) => toDir === endDir);
          if (matchingExit) {
            const nextDistance = t(
              roomId,
              recursions - 1,
              entrance,
              matchingExit[2],
            );
            return distance + nextDistance;
          }
        }

        options.forEach(([nextX, nextY, toDir, fromDir]) => {
          const nextDistance = t(roomId, recursions - 1, entrance, toDir);
          if (
            nextDistance !== Infinity &&
            nextDistance !== undefined &&
            nextX >= 0 &&
            nextY >= 0 &&
            nextX <= max &&
            nextY <= max
          )
            queue.push({
              x: nextX,
              y: nextY,
              entrance: fromDir,
              distance: distance + nextDistance,
              route: route + toDir,
            });
        });
      }
      return Infinity;
    }
  });

  return t(roomId, recursions, startDir, endDir) - 1;
};

const key = (x, y) => `${x},${y}`;

const directions = [
  [0, -1, "n", "s"],
  [1, 0, "e", "w"],
  [0, 1, "s", "n"],
  [-1, 0, "w", "e"],
];

const getEntrances = (max) => [
  ["n", max / 2, 0],
  ["s", max / 2, max],
  ["w", 0, max / 2],
  ["e", max, max / 2],
];

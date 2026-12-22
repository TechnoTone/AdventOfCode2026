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

  let queueIndex = 0;
  while (queueIndex < queue.length) {
    const { x, y, entrance, distance } = queue[queueIndex++];
    const locationKey = key(x, y);
    let location = locations.get(locationKey);
    if (!location) {
      location = new Map();
      locations.set(locationKey, location);
    }
    location.set(entrance, distance);

    for (const [dx, dy] of directions) {
      const newX = x + dx;
      const newY = y + dy;
      if (
        mundaneSchematic[newY]?.[newX] === "." &&
        !locations.get(key(newX, newY))?.has(entrance)
      ) {
        queue.push({
          x: newX,
          y: newY,
          entrance,
          distance: distance + 1,
        });
      }
    }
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
  const recursiveEntrances = new Map([
    ["n", [mid, 0]],
    ["s", [mid, max]],
    ["w", [0, mid]],
    ["e", [max, mid]],
  ]);
  const cache = new Map();

  const t = (roomId, recursions, startDir, endDir) => {
    const cacheKey = `${roomId}|${recursions}|${startDir}|${endDir}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);

    let result;
    if (recursions === 0) {
      result = rooms.get(roomId).paths.get(startDir).get(endDir);
    } else {
      const roomSchematic = rooms.get(roomId).recursiveSchematic;

      const [startX, startY] = recursiveEntrances.get(startDir);
      const [endX, endY] = recursiveEntrances.get(endDir);

      const queue = [
        {
          x: startX,
          y: startY,
          entrance: startDir,
          distance: 0,
        },
      ];
      const breadcrumbs = new Set();
      let queueIndex = 0;
      result = Infinity;

      while (queueIndex < queue.length) {
        const { x, y, entrance, distance } = queue[queueIndex++];

        const k = key(x, y);
        if (breadcrumbs.has(k)) continue;
        breadcrumbs.add(k);

        const cellRoomId = roomSchematic[y][x];
        const options = [];
        for (const [dx, dy, toDir, fromDir] of directions) {
          if (toDir !== entrance) {
            options.push([x + dx, y + dy, toDir, fromDir]);
          }
        }

        if (x === endX && y === endY) {
          const matchingExit = options.find(
            ([, , toDir]) => toDir === endDir,
          );
          if (matchingExit) {
            result =
              distance +
              t(
                cellRoomId,
                recursions - 1,
                entrance,
                matchingExit[2],
              );
            break;
          }
        }

        for (const [nextX, nextY, toDir, fromDir] of options) {
          const nextDistance = t(
            cellRoomId,
            recursions - 1,
            entrance,
            toDir,
          );
          if (
            nextDistance !== Infinity &&
            nextDistance !== undefined &&
            nextX >= 0 &&
            nextY >= 0 &&
            nextX <= max &&
            nextY <= max
          ) {
            queue.push({
              x: nextX,
              y: nextY,
              entrance: fromDir,
              distance: distance + nextDistance,
            });
          }
        }
      }
    }

    cache.set(cacheKey, result);
    return result;
  };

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

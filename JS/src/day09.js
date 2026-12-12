module.exports.part1 = (input) => {
  const board = parse(input);
  repair(board);
  const time = timeToPrint(board);
  return time;
};

module.exports.part2 = (input) => {
  const board = parse(input);
  repair(board, true);
  const time = timeToPrint(board);
  return time;
};

const parse = (input) => input.map((l) => l.split(""));

const timeToPrint = (board) =>
  board.reduce(
    (t2, row, y) =>
      t2 + row.reduce((t, c, x) => t + TIME[c] * (1 + 1000 * x + y), 0),
    0,
  );

const TIME = {
  ".": 0,
  "#": 0,
  "|": 2,
  "-": 3,
  F: 5,
  7: 7,
  L: 11,
  J: 13,
};

const [NORTH, SOUTH, WEST, EAST] = ["NORTH", "SOUTH", "WEST", "EAST"];
const DIRECTIONS = [NORTH, SOUTH, WEST, EAST];
const DX = { NORTH: 0, SOUTH: 0, WEST: -1, EAST: 1 };
const DY = { NORTH: -1, SOUTH: 1, WEST: 0, EAST: 0 };
const CONNECTED = { NORTH: "|F7", SOUTH: "|LJ", WEST: "-FL", EAST: "-7J" };
const BLOCKED = { NORTH: "#-LJ", SOUTH: "#-F7", WEST: "#|7J", EAST: "#|FL" };

const CONNECTIONS = [
  ["F", [EAST, SOUTH]],
  ["7", [WEST, SOUTH]],
  ["L", [NORTH, EAST]],
  ["J", [WEST, NORTH]],
  ["-", [WEST, EAST]],
  ["|", [NORTH, SOUTH]],
];

const repair = (board, part2) => {
  const read = (x, y) =>
    x < 0 || y < 0 || x >= board[0].length || y >= board.length
      ? "#"
      : board[y]?.[x];

  const key = (x, y) => `${x},${y}`;
  const traceToEnd = (x, y, fromX, fromY) => {
    const visited = new Set();
    visited.add(key(fromX, fromY));
    while (read(x, y) !== ".") {
      visited.add(key(x, y));
      switch (read(x, y)) {
        case "-":
          if (!visited.has(key(x - 1, y))) {
            x--;
          } else if (!visited.has(key(x + 1, y))) {
            x++;
          }
          break;
        case "|":
          if (!visited.has(key(x, y - 1))) {
            y--;
          } else if (!visited.has(key(x, y + 1))) {
            y++;
          }
          break;
        case "F":
          if (!visited.has(key(x + 1, y))) {
            x++;
          } else if (!visited.has(key(x, y + 1))) {
            y++;
          }
          break;
        case "7":
          if (!visited.has(key(x - 1, y))) {
            x--;
          } else if (!visited.has(key(x, y + 1))) {
            y++;
          }
          break;
        case "L":
          if (!visited.has(key(x + 1, y))) {
            x++;
          } else if (!visited.has(key(x, y - 1))) {
            y--;
          }
          break;
        case "J":
          if (!visited.has(key(x - 1, y))) {
            x--;
          } else if (!visited.has(key(x, y - 1))) {
            y--;
          }
          break;
      }
    }
    return [x, y];
  };

  let changed = false;
  do {
    changed = false;
    for (let y = 0; y < board.length; y++) {
      const row = board[y];
      for (let x = 0; x < row.length; x++) {
        const loc = row[x];
        if (loc != ".") continue;

        const neighbours = DIRECTIONS.map((d) => {
          const nx = x + DX[d];
          const ny = y + DY[d];
          const loc = read(nx, ny);
          return [
            d,
            {
              x: nx,
              y: ny,
              value: loc,
              open: loc === ".",
              connected: CONNECTED[d].includes(loc),
              blocked: BLOCKED[d].includes(loc),
            },
          ];
        });
        const neighboursMap = new Map(neighbours);

        const openCount = neighbours.filter(([_, { open }]) => open).length;
        const connectedCount = neighbours.filter(
          ([_, { connected }]) => connected,
        ).length;
        let blockedCount = neighbours.filter(
          ([_, { blocked }]) => blocked,
        ).length;

        if (part2) {
          if (openCount === 2 && connectedCount === 1 && blockedCount === 1) {
            neighbours.forEach(([, n]) => {
              if (n.connected) {
                const [endX, endY] = traceToEnd(n.x, n.y, x, y);
                neighbours
                  .filter(([, { x, y }]) => x === endX && y === endY)
                  .forEach(([, n2]) => {
                    n2.open = false;
                    n2.blocked = true;
                    blockedCount++;
                  });
              }
            });
          }
        }

        if (connectedCount === 2) {
          if (
            [...CONNECTIONS].filter(([, ds]) =>
              ds.every((d) => neighboursMap.get(d).connected),
            ).length === 1
          ) {
            board[y][x] = [...CONNECTIONS].filter(([, ds]) =>
              ds.every((d) => neighboursMap.get(d).connected),
            )[0][0];
            changed = true;
          }
        }

        if (blockedCount === 2) {
          const possibilities = [...CONNECTIONS].filter(([, ds]) =>
            ds.every((d) => !neighboursMap.get(d).blocked),
          );
          if (possibilities.length === 1) {
            board[y][x] = possibilities[0][0];
            changed = true;
          }
        }
      }
    }
  } while (changed);
};

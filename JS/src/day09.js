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

const DIRECTIONS = [
  { dx: 0, dy: -1, connected: "|F7", blocked: "#-LJ", bit: 1 },
  { dx: 0, dy: 1, connected: "|LJ", blocked: "#-F7", bit: 2 },
  { dx: -1, dy: 0, connected: "-FL", blocked: "#|7J", bit: 4 },
  { dx: 1, dy: 0, connected: "-7J", blocked: "#|FL", bit: 8 },
];

const CONNECTIONS = new Map([
  [10, "F"],
  [6, "7"],
  [9, "L"],
  [5, "J"],
  [12, "-"],
  [3, "|"],
]);

const repair = (board, part2) => {
  const read = (x, y) =>
    x < 0 || y < 0 || x >= board[0].length || y >= board.length
      ? "#"
      : board[y]?.[x];

  const width = board[0].length;
  const key = (x, y) => y * width + x;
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

        const neighbours = [];
        let openCount = 0;
        let connectedCount = 0;
        let blockedCount = 0;
        let connectedMask = 0;
        let blockedMask = 0;

        for (const direction of DIRECTIONS) {
          const nx = x + direction.dx;
          const ny = y + direction.dy;
          const loc = read(nx, ny);
          const open = loc === ".";
          const connected = direction.connected.includes(loc);
          const blocked = direction.blocked.includes(loc);
          neighbours.push({ x: nx, y: ny, open, connected, blocked });
          if (open) openCount++;
          if (connected) {
            connectedCount++;
            connectedMask |= direction.bit;
          }
          if (blocked) {
            blockedCount++;
            blockedMask |= direction.bit;
          }
        }

        if (part2) {
          if (openCount === 2 && connectedCount === 1 && blockedCount === 1) {
            for (const neighbour of neighbours) {
              if (neighbour.connected) {
                const [endX, endY] = traceToEnd(
                  neighbour.x,
                  neighbour.y,
                  x,
                  y,
                );
                for (const candidate of neighbours) {
                  if (candidate.x === endX && candidate.y === endY) {
                    candidate.open = false;
                    candidate.blocked = true;
                    blockedCount++;
                  }
                }
              }
            }
          }
        }

        if (connectedCount === 2) {
          const shape = CONNECTIONS.get(connectedMask);
          if (shape) {
            board[y][x] = shape;
            changed = true;
          }
        }

        if (blockedCount === 2) {
          blockedMask = 0;
          for (let i = 0; i < neighbours.length; i++) {
            if (neighbours[i].blocked) blockedMask |= DIRECTIONS[i].bit;
          }
          const unblockedMask = 15 & ~blockedMask;
          const shape = CONNECTIONS.get(unblockedMask);
          if (shape) {
            board[y][x] = shape;
            changed = true;
          }
        }
      }
    }
  } while (changed);
};

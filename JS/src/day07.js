const { LinearSystem } = require("./utils");

module.exports.part1 = (input) => {
  const instructions = parseInstructions(input);
  const linearSystem = new LinearSystem(2);

  for (const [loc, { type, x, y, dx, dy, a, b }] of instructions) {
    switch (type) {
      case "at":
        linearSystem.addEquation({ [loc]: 1 }, [x, y]);
        break;
      case "between":
        linearSystem.addEquation({ [loc]: 2, [a]: -1, [b]: -1 }, [0, 0]);
        break;
      case "from":
        linearSystem.addEquation({ [loc]: 1, [a]: -1 }, [dx, dy]);
        break;
      default:
        throw new Error("Unknown instruction type: " + type);
    }
  }

  return linearSystem
    .solve()
    .get("SHOVEL")
    .map(({ n }) => n)
    .join(",");
};

module.exports.part2 = (input) => {
  const instructions = parseInstructions(input);
  const linearSystem = new LinearSystem(2);

  for (const [loc, { type, x, y, dx, dy, a, b }] of instructions) {
    switch (type) {
      case "at":
        linearSystem.addEquation({ [loc]: 1 }, [x, y]);
        break;
      case "between":
        linearSystem.addEquation({ [loc]: 2, [a]: -1, [b]: -1 }, [0, 0]);
        break;
      case "from":
        linearSystem.addEquation({ [loc]: 1, [a]: -1 }, [dx, dy]);
        break;
      default:
        throw new Error("Unknown instruction type: " + type);
    }
  }

  return linearSystem
    .solve()
    .get("X")
    .map(({ n }) => n)
    .join(",");
};

const parseInstructions = (input) =>
  input
    .map((line) => line.split(" is "))
    .map(([l, i]) => [l, parseInstruction(i)]);

const parseInstruction = (input) => {
  if (input.startsWith("at ")) {
    const [x, y] = input.slice(3).split(",").map(Number);
    const dependsOn = new Set();
    return { type: "at", x, y, dependsOn };
  } else if (input.includes("between")) {
    const [a, b] = input.slice(8).split(" and ");
    const dependsOn = new Set([a, b]);
    return { type: "between", a, b, dependsOn };
  } else if (input.includes("from")) {
    const [coord, a] = input.split(" from ");
    const dependsOn = new Set([a]);
    const [dx, dy] = coord.split(",").map(Number);
    return { type: "from", dx, dy, a, dependsOn };
  }
  throw new Error("Unknown instruction: " + input);
};

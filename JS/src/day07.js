module.exports.part1 = (input) =>
  coordinate(...evaluate("SHOVEL", parseInstructions(input)));

module.exports.part2 = (input) => {
  const instructions = parseInstructions(input);
  const [remaining, reduced] = reduce(instructions);
  return [remaining.length, reduced.size];
};

const parseInstructions = (input) =>
  input
    .map((line) => line.split(" is "))
    .map(([l, i]) => [l, parseInstruction(i)]);

const parseInstruction = (input) => {
  if (input.startsWith("at ")) {
    const [x, y] = parseCoordinate(input.slice(3));
    const dependsOn = new Set();
    return { type: "at", x, y, dependsOn };
  } else if (input.includes("between")) {
    const [a, b] = input.slice(8).split(" and ");
    const dependsOn = new Set([a, b]);
    return { type: "between", a, b, dependsOn };
  } else if (input.includes("from")) {
    const [coord, a] = input.split(" from ");
    const dependsOn = new Set([a]);
    const [dx, dy] = parseCoordinate(coord);
    return { type: "from", dx, dy, a, dependsOn };
  }
  throw new Error("Unknown instruction: " + input);
};

const coordinate = (x, y) => `${x},${y}`;
const parseCoordinate = (input) => input.split(",").map(Number);

const evaluate = (loc, instructions) => {
  const instructionMap = new Map(instructions);

  const e = (loc) => {
    const instruction = instructionMap.get(loc);

    // first check to see if the instruction has already been evaluated
    // if it has, then just return the coordinates
    if (Object.hasOwn(instruction, "x") && Object.hasOwn(instruction, "y")) {
      return [instruction.x, instruction.y];
    }

    switch (instruction.type) {
      case "between": {
        const [ax, ay] = e(instruction.a);
        const [bx, by] = e(instruction.b);
        instruction.x = (ax + bx) / 2;
        instruction.y = (ay + by) / 2;
        return [instruction.x, instruction.y];
      }
      case "from": {
        const [ax, ay] = e(instruction.a);
        instruction.x = ax + instruction.dx;
        instruction.y = ay + instruction.dy;
        return [instruction.x, instruction.y];
      }
      default:
        throw new Error("Unknown instruction type: " + instruction.type);
    }
  };

  return e(loc);
};

const resolve = (loc, instructions) => {
  const instructionMap = new Map(instructions);

  const r = (l, ignore) => {
    if (instructionMap.has(l) && !ignore.has(l)) {
      // evaluate
      const instruction = instructionMap.get(loc);

      if (Object.hasOwn(instruction, "x") && Object.hasOwn(instruction, "y")) {
        return [instruction.x, instruction.y];
      }

      if ([...instruction.dependsOn].every((l2) => !ignore.has(l2))) {
        switch (instruction.type) {
          case "between": {
            const [ax, ay] = r(instruction.a, new Set([...ignore, l]));
            const [bx, by] = r(instruction.b, new Set([...ignore, l]));
            instruction.x = (ax + bx) / 2;
            instruction.y = (ay + by) / 2;
            return [instruction.x, instruction.y];
          }
          case "from": {
            const [ax, ay] = r(instruction.a, new Set([...ignore, l]));
            instruction.x = ax + instruction.dx;
            instruction.y = ay + instruction.dy;
            return [instruction.x, instruction.y];
          }
          default:
            throw new Error("Unknown instruction type: " + instruction.type);
        }
      }
    }

    // there is no direct instruction for this location
    // search for all instructions that refer to this location
    const matches = instructions.filter(
      ([l2, i2]) => i2.dependsOn.has(l) && !ignore.has(l2),
    );
    if (matches.length === 1) {
      const [parent, nextInstruction] = matches[0];
      const resolved = r(parent, new Set([...ignore, l]));
      return resolved;
    } else {
      throw new Error("What do we do now!?\n" + [...ignore].join(","));
    }
  };

  return r(loc, new Set());
};

const reduce = (instructionsList) => {
  let todo = [...instructionsList];
  const resolved = new Map();

  while (true) {
    const remaining = [];
    for (const [location, instruction] of todo) {
      // if (resolved.has(location)) {
      //   switch (instruction.type) {
      //     case "from": {
      //       const rl = resolved.get(location);
      //       const x = rl.x - instruction.dx;
      //       const y = rl.y - instruction.dy;
      //       resolved.set(instruction.a, { x, y });
      //       continue;
      //     }
      //     case "between":
      //       {
      //         if (resolved.has(instruction.a) && resolved.has(instruction.b)) {
      //           throw new Error("erm!");
      //         }
      //         if (resolved.has(instruction.a)) {
      //           const rl = resolved.get(location);
      //           const ra = resolved.get(instruction.a);
      //           const x = 2 * rl.x - ra.x;
      //           const y = 2 * rl.y - ra.y;
      //           resolved.set(instruction.b, { x, y });
      //           continue;
      //         } else if (resolved.has(instruction.b)) {
      //           const rl = resolved.get(location);
      //           const rb = resolved.get(instruction.b);
      //           const x = 2 * rl.x - rb.x;
      //           const y = 2 * rl.y - rb.y;
      //           resolved.set(instruction.a, { x, y });
      //           continue;
      //         }
      //       }
      //       break;
      //     default:
      //       throw new Error("unhandled type: " + JSON.stringify(instruction));
      //   }
      // } else {
      switch (instruction.type) {
        case "at":
          {
            const { x, y } = instruction;
            resolved.set(location, { x, y });
            continue;
          }
          break;
        case "from":
          {
            const { dx, dy, a } = instruction;
            if (resolved.has(a)) {
              const ra = resolved.get(a);
              const x = dx + ra.x;
              const y = dy + ra.y;
              resolved.set(location, { x, y });
              continue;
            }
          }
          break;
        case "between":
          {
            const { a, b } = instruction;
            if (resolved.has(a) && resolved.has(b)) {
              const ra = resolved.get(a);
              const rb = resolved.get(b);
              const x = (ra.x + rb.x) / 2;
              const y = (ra.y + rb.y) / 2;
              resolved.set(location, { x, y });
              continue;
            }
          }
          break;
        default:
          throw new Error("unhandled type: " + JSON.stringify(instruction));
      }
      // }
      // this one can't be reduced yet
      remaining.push([location, instruction]);
    }

    if (remaining.length === todo.length) break;

    todo = remaining;
  }

  return [todo, resolved];
};

// 558, 245
// 558, 277
// 462, 341

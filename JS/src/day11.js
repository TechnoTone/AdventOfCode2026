const { sum } = require("./utils.js");

module.exports.part1 = (input) => run(parse(input), 2026);
module.exports.part2 = (input) => reverse(parse(input), 2026);

const parse = (input) => input.map(parseInstruction);

const parseInstruction = (input) => {
  const [, , left, operation, right, , , condition, comparison] =
    input.split(" ");
  return {
    left: Number(left),
    operation,
    right: Number(right),
    condition,
    comparison: Number(comparison),
  };
};

const run = (instructions, value) =>
  instructions.reduce(
    (acc, { left, operation, right, condition, comparison }) => {
      if (condition === "<" && acc > comparison) return acc;
      if (condition === ">" && acc < comparison) return acc;
      if (operation === "+") return acc + right;
      if (operation === "-") return left - acc;
    },
    value,
  );

function reverse(instructions, target) {
  const rangeIntersect = ([aStart, aEnd], [bStart, bEnd]) => {
    const start = Math.max(aStart, bStart);
    const end = Math.min(aEnd, bEnd);
    return start <= end ? [start, end] : undefined;
  };

  let ranges = [[target, target]];

  for (let i = instructions.length - 1; i >= 0; i--) {
    const { left, operation, right, condition, comparison } = instructions[i];
    const newRanges = [];

    for (const [start, end] of ranges) {
      let newStart, newEnd;

      if (operation === "+") {
        newStart = start - right;
        newEnd = end - right;
      } else {
        newEnd = left - start;
        newStart = left - end;
      }

      if (condition) {
        let oldRange, newRange;
        if (condition === ">") {
          oldRange = rangeIntersect([start, end], [-Infinity, comparison]);
          newRange = rangeIntersect(
            [newStart, newEnd],
            [comparison + 1, Infinity],
          );
        } else {
          oldRange = rangeIntersect([start, end], [comparison, Infinity]);
          newRange = rangeIntersect(
            [newStart, newEnd],
            [-Infinity, comparison - 1],
          );
        }
        if (oldRange) newRanges.push(oldRange);
        if (newRange) newRanges.push(newRange);
      } else {
        newRanges.push([newStart, newEnd]);
      }
    }

    if (newRanges.length === 0) return 0;

    newRanges.sort((a, b) => a[0] - b[0]);
    ranges = [];
    let curr = newRanges[0];
    for (let i = 1; i < newRanges.length; i++) {
      const next = newRanges[i];
      if (curr[1] < next[0] - 1) {
        ranges.push(curr);
        curr = next;
      } else {
        curr = [curr[0], Math.max(curr[1], next[1])];
      }
    }
    ranges.push(curr);
  }

  return ranges.map(([start, end]) => end - start + 1).reduce(sum);
}

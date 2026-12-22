const { test } = require("@jest/globals");
const { part1, part2 } = require("./day07");
const Input = require("./input");
const EXAMPLE_INPUT = [
  "A is at 10606,13707",
  "B is +17,-161 from A",
  "C is -91,+60 from D",
  "E is at 10379,13888",
  "G is +0,-0 from H",
  "SHOVEL is between F and C",
  "F is at 9960,13817",
  "D is between E and B",
];

test("Part 1 Example", () => {
  expect(part1(EXAMPLE_INPUT)).toBe("10185,13797");
});

test("Part 1", () => {
  const input = new Input(7).fromLines().get();
  expect(part1(input)).toBe("10473,16877");
});

test("Part 2", () => {
  const input = new Input(7).fromLines().get();
  expect(part2(input)).toBe("12939,11091");
});

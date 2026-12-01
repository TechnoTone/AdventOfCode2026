const { test } = require("@jest/globals");
const { part1, part2 } = require("./day01");
const Input = require("./input");
const EXAMPLE_INPUT = [
  57,
  57,
  55,
  57,
  76,
  78,
  57,
  45,
  43,
  78,
  43,
  76,
  43,
  78,
  57,
  45,
  57,
  76,
  43,
  43,
  76
];

test("Part 1 Example", () => {
  expect(part1(EXAMPLE_INPUT)).toBe(186276);
});

test("Part 1", () => {
  const input = new Input(1).fromLines().get();
  expect(part1(input)).toBe(289762200);
});

test("Part 2 Example", () => {
  expect(part2(EXAMPLE_INPUT)).toBe(193050);
});

test("Part 2", () => {
  const input = new Input(1).fromLines().get();
  expect(part2(input)).toBe(67156852);
});

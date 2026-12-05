const { test } = require("@jest/globals");
const { part1, part2 } = require("./day05");
const Input = require("./input");
const EXAMPLE_INPUT = "[9] [*9] [/2] [1->9] [oct] [bksp]";

test("Part 1 Example", () => {
  expect(part1(EXAMPLE_INPUT)).toBe(4268);
});

test("Part 1", () => {
  const input = new Input(5).get();
  expect(part1(input)).toBe(27409);
});

test("Part 2 Example", () => {
  expect(part2(EXAMPLE_INPUT)).toBe(35332647);
});

test("Part 2", () => {
  const input = new Input(5).get();
  expect(part2(input)).toBe(40426197);
});

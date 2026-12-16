const { test } = require("@jest/globals");
const { part1, part2 } = require("./day11");
const Input = require("./input");
const EXAMPLE_INPUT = [
  "acc = acc + 48 if acc < 460",
  "acc = 1538 - acc",
  "acc = 2109 - acc if acc > 1055",
  "acc = acc + 513",
  "acc = acc + -8 if acc > 1554",
  "acc = 3937 - acc",
  "acc = 4773 - acc if acc > 2385",
  "acc = acc + 1 if acc > 2380",
  "acc = 4765 - acc if acc < 2382",
  "acc = acc + -1 if acc < 2384",
  "acc = 4769 - acc if acc < 2385",
  "acc = acc + -359",
];

test("Part 1 Example", () => {
  expect(part1(EXAMPLE_INPUT)).toBe(3545);
});

test("Part 1", () => {
  const input = new Input(11).fromLines().get();
  expect(part1(input)).toBe(11683170268);
});

test("Part 2 Example", () => {
  expect(part2(EXAMPLE_INPUT)).toBe(40);
});

test("Part 2", () => {
  const input = new Input(11).fromLines().get();
  expect(part2(input)).toBe(155439761028580);
});

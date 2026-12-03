const { test } = require("@jest/globals");
const { part1, part2 } = require("./day02");
const Input = require("./input");
const EXAMPLE_INPUT_1A = "obbvb";
const EXAMPLE_INPUT_1B = "roygbv";
const EXAMPLE_INPUT_1C = "vbgyor";
const EXAMPLE_INPUT_1D = "vvvvvv";
const EXAMPLE_INPUT_2A = "rybryb";
const EXAMPLE_INPUT_2B = "vrvbvg";
const EXAMPLE_INPUT_2C = "groovyyoyo";
const EXAMPLE_INPUT_2D = "roygbvroygbvroygbv";

test("Part 1 Examples", () => {
  expect(part1(EXAMPLE_INPUT_1A)).toBe(16);
  expect(part1(EXAMPLE_INPUT_1B)).toBe(11);
  expect(part1(EXAMPLE_INPUT_1C)).toBe(30);
  expect(part1(EXAMPLE_INPUT_1D)).toBe(35);
});

test("Part 1", () => {
  const input = new Input(2).get();
  expect(part1(input)).toBe(3368);
});

test("Part 2 Examples", () => {
  expect(part2(EXAMPLE_INPUT_2A)).toBe(32);
  expect(part2(EXAMPLE_INPUT_2B)).toBe(33);
  expect(part2(EXAMPLE_INPUT_2C)).toBe(55);
  expect(part2(EXAMPLE_INPUT_2D)).toBe(103);
});

test("Part 2", () => {
  const input = new Input(2).get();
  expect(part2(input)).toBe(5629);
});

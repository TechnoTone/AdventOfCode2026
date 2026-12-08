const { test } = require("@jest/globals");
const { part1, part2 } = require("./day08");
const Input = require("./input");
const EXAMPLE_INPUT = [
  "Seed: abcde",
  "Password start: 60",
  "Password length: 8",
];

test("Part 1 Example", () => {
  expect(part1(EXAMPLE_INPUT)).toBe("dceacbed");
});

test("Part 1", () => {
  const input = new Input(8).fromLines().get();
  expect(part1(input)).toBe("krbknbpwkngqpwkr");
});

test("Part 2 Example", () => {
  expect(part2(EXAMPLE_INPUT)).toBe("edebcaac");
});

test("Part 2", () => {
  const input = new Input(8).fromLines().get();
  expect(part2(input)).toBe("bgqkwkrbgqpwnkrb");
});

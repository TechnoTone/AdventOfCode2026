const { test } = require("@jest/globals");
const { part1, part2 } = require("./day06");
const Input = require("./input");
const EXAMPLE_INPUT = [
  "7-8",
  "6-9,8",
  "1-4,6",
  "5-7,6,2",
  "9-2,4",
  "3-1",
  "8-3",
];

test("Part 1 Example", () => {
  expect(part1(EXAMPLE_INPUT)).toBe(6);
});

test("Part 1", () => {
  const input = new Input(6).fromLines().get();
  expect(part1(input)).toBe(1125);
});

test("Part 2 Example", () => {
  const setup = {
    target: 7,
    lights123: ["11,20", "10,22", "12,20"],
  };
  expect(part2(EXAMPLE_INPUT, setup)).toBe("12,22");
});

test("Part 2", () => {
  const input = new Input(6).fromLines().get();
  const setup = {
    target: 2026,
    lights123: ["47,30", "29,59", "56,35"],
  };
  expect(part2(input, setup)).toBe("43,57");
});

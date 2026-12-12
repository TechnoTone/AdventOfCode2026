const { test } = require("@jest/globals");
const { part1, part2 } = require("./day09");
const Input = require("./input");
const EXAMPLE_INPUT_1 = [
  "...#..",
  "......",
  "F...F.",
  "L..7..",
  "......",
  "...#..",
];
const TIME_TO_PRINT_EXAMPLE = ["F-7", "|#|", "L-J"];
const EXAMPLE_INPUT_2 = [
  "..........",
  ".|.F..|...",
  "..|....-..",
  "...L.F-..J",
  "L...#...-.",
  ".....-...|",
  "..7#L..|..",
  "|.........",
  "..||..-.-.",
  "..........",
];

test("Time To Print", () => {
  expect(part1(TIME_TO_PRINT_EXAMPLE)).toBe(50104);
});

test("Part 1 Example 1", () => {
  expect(part1(EXAMPLE_INPUT_1)).toBe(290521);
});

test("Part 1 Example 2", () => {
  expect(part1(EXAMPLE_INPUT_2)).toBe(1853455);
});

test("Part 1", () => {
  const input = new Input(9).fromLines().get();
  expect(part1(input)).toBe(7900614718);
});

test("Part 2 Example 2", () => {
  expect(part2(EXAMPLE_INPUT_2)).toBe(2663193);
});

test("Part 2", () => {
  const input = new Input(9).fromLines().get();
  expect(part2(input)).toBe(8724107804);
});

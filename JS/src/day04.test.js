const { test } = require("@jest/globals");
const { part1, part2 } = require("./day04");
const Input = require("./input");
const EXAMPLE_INPUT_1 = [
  "rgbrgbrgbr",
  "?rv",
  "o??v???y",
  "??bg?v??",
  "??b?????",
  "???",
];
const EXAMPLE_INPUT_2 = [
  "rro??",
  "?g",
  "?g???",
  "??r?????",
  "??g?",
  "??",
  "yy?v?o",
  "???v",
  "b?g??",
  "?y??v?or",
  "????r?o",
  "??",
  "?????",
  "?r??v?r",
];

test("Part 1 Example", () => {
  expect(part1(EXAMPLE_INPUT_1)).toBe(16);
});

test("Part 1", () => {
  const input = new Input(4).fromLines().get();
  expect(part1(input)).toBe(8029);
});

test("Part 2 Example", () => {
  expect(part2(EXAMPLE_INPUT_2)).toBe(16);
});

test("Part 2", () => {
  const input = new Input(4).fromLines().get();
  expect(part2(input)).toBe(1605);
});

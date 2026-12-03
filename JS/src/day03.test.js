const { test } = require("@jest/globals");
const { part1, part2 } = require("./day03");
const Input = require("./input");
const EXAMPLE_INPUT_1A = "#.###\n.##.#\n##.##\n.#.#.\n.##.#";
const EXAMPLE_INPUT_1B = "#####\n#####\n#####\n#####\n#####";
const EXAMPLE_INPUT_2A = ".#...\n....#\n.....\n#....\n...#.";
const EXAMPLE_INPUT_2B =
  "#..#..#\n.......\n.......\n#..#..#\n.......\n.......\n#..#..#";
const EXAMPLE_INPUT_2C = "#.###\n.##.#\n##.##\n.#.#.\n.##.#";

test("Part 1 Example", () => {
  expect(part1(EXAMPLE_INPUT_1A.split("\n"))).toBe(1);
  expect(part1(EXAMPLE_INPUT_1B.split("\n"))).toBe(30);
});

test("Part 1", () => {
  const input = new Input(3).fromLines().get();
  expect(part1(input)).toBe(415);
});

test("Part 2 Example", () => {
  expect(part2(EXAMPLE_INPUT_2A.split("\n"))).toBe(1);
  expect(part2(EXAMPLE_INPUT_2B.split("\n"))).toBe(6);
  expect(part2(EXAMPLE_INPUT_2C.split("\n"))).toBe(5);
});

test("Part 2", () => {
  const input = new Input(3).fromLines().get();
  expect(part2(input)).toBe(2553);
});

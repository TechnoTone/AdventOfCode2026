const { test } = require("@jest/globals");
const { part1, part2 } = require("./day12");
const Input = require("./input");
const EXAMPLE_INPUT =
  'Room "T":\n\n92tt9\n2929t\nTTt2T\nttt29\n99t9t\n\n##.##\n##..#\n..#..\n#...#\n##.##\n\n\nRoom "t":\n\nt9tt9\n9t2tt\nt9t9t\ntt22t\n9tt29\n\n##.##\n##..#\n..#..\n#..##\n##.##\n\n\nRoom "9":\n\n92229\nttt9t\nt2ttt\nt9t29\n9tt9t\n\n##.##\n###.#\n..#..\n#.###\n##.##\n\n\nRoom "2":\n\n92299\n222t2\n222t2\n9t222\n29229\n\n##.##\n#..##\n..#..\n##..#\n##.##';

test("Part 1 Example", () => {
  expect(part1(EXAMPLE_INPUT, 9)).toBe(19472200);
});

test("Part 1", () => {
  const input = new Input(12).get();
  expect(part1(input, 9)).toBe(951767742853854);
});

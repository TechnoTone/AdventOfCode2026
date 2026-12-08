module.exports.part1 = (input) => {
  return password(parse(input));
};

module.exports.part2 = (input) => {
  let { seed, start, length } = parse(input);
  start += 100000000000000;
  return password({ seed, start, length });
};

const parse = (input) => {
  const seed = input[0].slice(6);
  const start = Number(input[1].slice(15));
  const length = Number(input[2].slice(16));
  return { seed, start, length };
};

const password = ({ seed, start, length }) => {
  let result = "";
  const startPos = start - 1;
  const endPos = startPos + length;
  const seedLen = seed.length;

  const read = (p) => {
    if (p >= seedLen) {
      const l = p - seedLen;
      const step = Math.floor((Math.sqrt(1 + l * 8) - 1) / 2);
      const offset = l - (step * (step + 1)) / 2;
      return read(2 * step - offset);
    } else return seed[p];
  };

  for (let pos = startPos; pos < endPos; pos++) {
    result += read(pos);
  }
  return result;
};

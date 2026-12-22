const { sum } = require("./utils");

module.exports.part1 = (input) => input.map(getFewestInstructions).reduce(sum);
module.exports.part2 = (input) => getFewestInstructions(input.join(""));

const getFewestInstructions = (line) => {
  for (let sequenceSize = 1; sequenceSize <= line.length; sequenceSize++) {
    let valid = true;
    for (let index = 0; index < sequenceSize && valid; index++) {
      let colour;
      for (
        let sequenceStart = index;
        sequenceStart < line.length;
        sequenceStart += sequenceSize
      ) {
        const current = line[sequenceStart];
        if (current === undefined || current === "?") continue;
        if (colour && colour !== current) {
          valid = false;
          break;
        }
        colour = current;
      }
    }
    if (valid) return sequenceSize;
  }
};

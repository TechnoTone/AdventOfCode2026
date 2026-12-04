const { sum } = require("./utils");

module.exports.part1 = (input) => input.map(getFewestInstructions).reduce(sum);

module.exports.part2 = (input) => getFewestInstructions(input.join(""));

const getFewestInstructions = (line) => {
  for (let sequenceSize = 1; sequenceSize <= line.length; sequenceSize++) {
    // Split the line into sequences of the given size
    const sequences = getSequences(line, sequenceSize);

    if (
      // Check if all sequences have the same colour in each position, ignoring "?"
      new Array(sequenceSize)
        .fill(null)
        .map((_, index) =>
          sequences
            // Get the colour at the current index for each sequence
            .map((sequence) => sequence[index])
            // Filter out "?" and empty values
            .filter((colour) => colour && colour !== "?"),
        )
        // Confirm that all sequences have no more than 1 colour
        .every((colours) => new Set(colours).size <= 1)
    ) {
      return sequenceSize;
    }
  }
};

const getSequences = (line, sequenceSize) =>
  new Array(Math.ceil(line.length / sequenceSize))
    .fill(null)
    .map((_, index) =>
      line.slice(index * sequenceSize, (index + 1) * sequenceSize),
    );

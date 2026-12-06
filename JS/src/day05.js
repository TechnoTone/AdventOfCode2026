const { sum } = require("./utils");

module.exports.part1 = (input) => {
  //TODO rewrite using tree search strategy from part 2
  const buttons = parseButtons(input);
  const combos = combinations(buttons, 1)
    .concat(combinations(buttons, 2))
    .concat(combinations(buttons, 3));

  const results = combos.reduce((results, combo) => {
    results.add(evaluateButtons(combo));
    return results;
  }, new Set());

  return [...results].reduce(sum);
};

module.exports.part2 = (input) => {
  const buttons = parseButtons(input);
  const queue = [0];
  const results = new Set();

  while (queue.length > 0) {
    const next = queue.shift();
    if (results.has(next)) continue;
    results.add(next);

    queue.push(...buttons.map((b) => evaluate(b, next)));
  }
  return [...results].reduce(sum);
};

const parseButtons = (input) =>
  [...input.matchAll(/\[(\S*)\]/g)].map(([, x]) => x);

const combinations = (arr, size) => {
  if (size === 1) {
    return arr.map((x) => [x]);
  }
  const next = combinations(arr, size - 1);
  return arr.flatMap((x) => next.map((xs) => [x, ...xs]));
};

const evaluateButtons = (buttons) => {
  let value = 0;
  buttons.forEach((button) => {
    value = evaluate(button, value);
  });
  return value;
};

const evaluate = (button, currentValue) => {
  let result;
  if (button == "bksp") result = Math.floor(currentValue / 10);
  else if (button == "oct") {
    result = Number(currentValue.toString(8));
  } else if (button.includes("->")) {
    const a = button.slice(0, 1);
    const b = button.slice(3, 4);
    result = Number(currentValue.toString().replaceAll(a, b));
  } else if (button.startsWith("/")) {
    const a = Number(button.slice(1, 2));
    result = Math.floor(currentValue / a);
  } else if (button.startsWith("*")) {
    const a = Number(button.slice(1, 2));
    result = currentValue * a;
  } else {
    const a = Number(button);
    result = currentValue * 10 + a;
  }
  if (result.toString().length <= 4) return result;
  else return currentValue;
};

const { sum } = require("./utils");

module.exports.part1 = (input) => {
  const buttons = parseButtons(input);
  const queue = [{ value: 0, buttonCount: 0 }];
  const results = new Set();
  let queueIndex = 0;

  while (queueIndex < queue.length) {
    const next = queue[queueIndex++];
    if (results.has(next.value)) continue;
    results.add(next.value);
    if (next.buttonCount === 3) continue;

    for (const button of buttons) {
      queue.push({
        value: evaluate(button, next.value),
        buttonCount: next.buttonCount + 1,
      });
    }
  }

  return [...results].reduce(sum);
};

module.exports.part2 = (input) => {
  const buttons = parseButtons(input);
  const queue = [0];
  const results = new Set();
  let queueIndex = 0;

  while (queueIndex < queue.length) {
    const next = queue[queueIndex++];
    if (results.has(next)) continue;
    results.add(next);

    for (const button of buttons) queue.push(evaluate(button, next));
  }
  return [...results].reduce(sum);
};

const parseButtons = (input) =>
  [...input.matchAll(/\[(\S*)\]/g)].map(([, x]) => x);

const evaluateButtons = (buttons) => {
  let value = 0;
  buttons.forEach((button) => {
    value = evaluate(button, value);
  });
  return value;
};

const evaluate = (button, currentValue) => {
  let result;
  if (button === "bksp") result = Math.floor(currentValue / 10);
  else if (button === "oct") {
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

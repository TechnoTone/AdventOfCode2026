module.exports.part1 = (input) => solve(parse(input), "SHOVEL");
module.exports.part2 = (input) => solve(parse(input), "X");

const parse = (input) => {
  const equations = [];
  const knownValues = new Map();

  for (const line of input) {
    const [location, instruction] = line.split(" is ");

    if (instruction.startsWith("at ")) {
      const [x, y] = instruction.slice(3).split(",").map(Number);
      knownValues.set(location, [x, y]);
      equations.push(["at", location]);
    } else if (instruction.includes("between")) {
      const [a, b] = instruction.slice(8).split(" and ");
      equations.push(["between", location, a, b]);
    } else if (instruction.includes("from")) {
      const [coord, a] = instruction.split(" from ");
      const [dx, dy] = coord.split(",").map(Number);
      equations.push(["from", location, a, dx, dy]);
    } else {
      throw new Error("Unknown instruction: " + instruction);
    }
  }

  return { equations, knownValues };
};

const solve = ({ equations, knownValues }, target) => {
  propagateKnownValues(equations, knownValues);

  return knownValues.has(target)
    ? knownValues.get(target).join(",")
    : solveRemainingEquations(equations, knownValues, target).join(",");
};

const propagateKnownValues = (equations, knownValues) => {
  let changed;

  do {
    changed = false;

    for (const equation of equations) {
      if (equation[0] === "at") continue;

      const variables =
        equation[0] === "from" ? [equation[1], equation[2]] : equation.slice(1);

      const unknownVariables = variables.filter((v) => !knownValues.has(v));
      if (unknownVariables.length !== 1) continue;

      let value;

      if (equation[0] === "from") {
        const [, location, dependency, dx, dy] = equation;
        if (knownValues.has(location)) {
          const [x, y] = knownValues.get(location);
          value = [x - dx, y - dy];
        } else {
          const [x, y] = knownValues.get(dependency);
          value = [x + dx, y + dy];
        }
      } else {
        const [, location, a, b] = equation;
        if (knownValues.has(location) && knownValues.has(a)) {
          const [x, y] = knownValues.get(location);
          const [ax, ay] = knownValues.get(a);
          value = [2 * x - ax, 2 * y - ay];
        } else if (knownValues.has(location) && knownValues.has(b)) {
          const [x, y] = knownValues.get(location);
          const [bx, by] = knownValues.get(b);
          value = [2 * x - bx, 2 * y - by];
        } else {
          const [ax, ay] = knownValues.get(a);
          const [bx, by] = knownValues.get(b);
          value = [(ax + bx) / 2, (ay + by) / 2];
        }
      }

      knownValues.set(unknownVariables[0], value);
      changed = true;
    }
  } while (changed);
};

const solveRemainingEquations = (equations, knownValues, target) => {
  const variableNames = [];
  const variableIndexes = new Map();

  for (const equation of equations) {
    if (equation[0] === "at") continue;

    const variables =
      equation[0] === "from" ? equation.slice(1, 3) : equation.slice(1);

    for (const variable of variables) {
      if (!knownValues.has(variable) && !variableIndexes.has(variable)) {
        variableIndexes.set(variable, variableNames.length);
        variableNames.push(variable);
      }
    }
  }

  const targetIndex = variableIndexes.get(target);
  const rows = [];

  for (const equation of equations) {
    if (equation[0] === "at") continue;

    const coefficients = new Map();
    const rightHandSide = [0, 0];

    if (equation[0] === "from") {
      const [, location, dependency, dx, dy] = equation;
      addCoefficient(coefficients, variableIndexes, location, 1);
      addCoefficient(coefficients, variableIndexes, dependency, -1);
      addKnownTerm(rightHandSide, knownValues, location, -1);
      addKnownTerm(rightHandSide, knownValues, dependency, 1);
      rightHandSide[0] += dx;
      rightHandSide[1] += dy;
    } else {
      const [, location, a, b] = equation;
      addCoefficient(coefficients, variableIndexes, location, 2);
      addCoefficient(coefficients, variableIndexes, a, -1);
      addCoefficient(coefficients, variableIndexes, b, -1);
      addKnownTerm(rightHandSide, knownValues, location, -2);
      addKnownTerm(rightHandSide, knownValues, a, 1);
      addKnownTerm(rightHandSide, knownValues, b, 1);
    }

    if (coefficients.size > 0) {
      rows.push({ coefficients, rightHandSide });
    }
  }

  const pivotColumns = reduceToRref(rows, variableNames.length);

  for (let rowIndex = pivotColumns.length; rowIndex < rows.length; rowIndex++) {
    const { coefficients, rightHandSide } = rows[rowIndex];
    if (
      coefficients.size > 0 ||
      rightHandSide[0] !== 0 ||
      rightHandSide[1] !== 0
    ) {
      throw new Error("Inconsistent system");
    }
  }

  const targetPivotRow = pivotColumns.indexOf(targetIndex);
  if (targetPivotRow === -1) {
    throw new Error("Target is not uniquely determined: " + target);
  }

  const targetRow = rows[targetPivotRow];
  if (
    targetRow.coefficients.size !== 1 ||
    !targetRow.coefficients.has(targetIndex)
  ) {
    throw new Error("Target is not uniquely determined: " + target);
  }

  return targetRow.rightHandSide;
};

const addCoefficient = (
  coefficients,
  variableIndexes,
  variable,
  coefficient,
) => {
  if (variableIndexes.has(variable)) {
    coefficients.set(variableIndexes.get(variable), coefficient);
  }
};

const addKnownTerm = (rightHandSide, knownValues, variable, coefficient) => {
  if (!knownValues.has(variable)) return;

  const [x, y] = knownValues.get(variable);
  rightHandSide[0] += coefficient * x;
  rightHandSide[1] += coefficient * y;
};

/**
 * Reduces the sparse system in `rows` to reduced row-echelon form.
 *
 * Each row stores only its nonzero coefficients in a map keyed by variable
 * index, and has a two-element right-hand side for the x and y coordinates.
 * The function scans columns left to right, swaps in a row with a coefficient
 * in the current column, normalizes that pivot row, and eliminates the pivot
 * column from every other row. The returned array lists the pivot columns in
 * row order; the rows themselves are reordered and updated in place.
 */
const reduceToRref = (rows, variableCount) => {
  const pivotColumns = [];
  let pivotRowIndex = 0;

  for (
    let columnIndex = 0;
    columnIndex < variableCount && pivotRowIndex < rows.length;
    columnIndex++
  ) {
    let candidateRowIndex = pivotRowIndex;
    while (
      candidateRowIndex < rows.length &&
      !rows[candidateRowIndex].coefficients.has(columnIndex)
    ) {
      candidateRowIndex++;
    }
    if (candidateRowIndex === rows.length) continue;

    [rows[pivotRowIndex], rows[candidateRowIndex]] = [
      rows[candidateRowIndex],
      rows[pivotRowIndex],
    ];

    const pivotRow = rows[pivotRowIndex];
    const pivotValue = pivotRow.coefficients.get(columnIndex);

    for (const [coefficientColumn, value] of pivotRow.coefficients) {
      pivotRow.coefficients.set(coefficientColumn, value / pivotValue);
    }
    pivotRow.rightHandSide[0] /= pivotValue;
    pivotRow.rightHandSide[1] /= pivotValue;

    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      if (rowIndex === pivotRowIndex) continue;

      const row = rows[rowIndex];
      const eliminationFactor = row.coefficients.get(columnIndex);
      if (!eliminationFactor) continue;

      for (const [coefficientColumn, value] of pivotRow.coefficients) {
        const updatedValue =
          (row.coefficients.get(coefficientColumn) || 0) -
          eliminationFactor * value;
        if (updatedValue === 0) {
          row.coefficients.delete(coefficientColumn);
        } else {
          row.coefficients.set(coefficientColumn, updatedValue);
        }
      }
      row.rightHandSide[0] -= eliminationFactor * pivotRow.rightHandSide[0];
      row.rightHandSide[1] -= eliminationFactor * pivotRow.rightHandSide[1];
    }

    pivotColumns.push(columnIndex);
    pivotRowIndex++;
  }

  return pivotColumns;
};

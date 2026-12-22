const { BigMath } = require("./utils.BigMath");

/**
 * A rational number in reduced form.
 *
 * @typedef {Object} Rational
 * @property {bigint} n - The numerator.
 * @property {bigint} d - The positive denominator.
 */

/** @typedef {number[]} RightHandSideValues */
/** @typedef {Object.<string, number>} CoefficientTerms */
/** @typedef {Map<string, Rational[]>} SolvedValues */

/**
 * An equation represented by coefficient terms and right-hand-side values.
 *
 * @typedef {Object} LinearEquation
 * @property {CoefficientTerms} coefficientTerms - Coefficients keyed by variable.
 * @property {RightHandSideValues} rightHandSideValues - One value per RHS column.
 */

/**
 * Builds and solves a linear system with one or more right-hand-side columns.
 *
 * @property {number} rightHandSideCount - Number of RHS columns.
 * @property {Map<string, number>} variableColumnIndexes - Variable column indexes.
 * @property {string[]} variableNames - Variable names by column index.
 * @property {LinearEquation[]} equations - Equations added to the system.
 */
module.exports.LinearSystem = class LinearSystem {
  /**
   * @param {number} - Number of RHS columns.
   */
  constructor(rightHandSideCount = 1) {
    this.rightHandSideCount = rightHandSideCount;
    this.variableColumnIndexes = new Map();
    this.variableNames = [];
    this.equations = [];
  }

  /**
   * Gets a variable's matrix column, adding it to the system when first seen.
   *
   * @param {string} variableName - The variable to locate.
   * @returns {number} The variable's column index.
   */
  columnIndex(variableName) {
    if (!this.variableColumnIndexes.has(variableName)) {
      this.variableColumnIndexes.set(variableName, this.variableNames.length);
      this.variableNames.push(variableName);
    }
    return this.variableColumnIndexes.get(variableName);
  }

  /**
   * Adds an equation to the system.
   *
   * @param {CoefficientTerms} coefficientTerms - Coefficients keyed by variable.
   * @param {RightHandSideValues} rightHandSideValues - One value per RHS column.
   * @returns {void}
   */
  addEquation(coefficientTerms, rightHandSideValues) {
    for (const variableName of Object.keys(coefficientTerms)) {
      this.columnIndex(variableName);
    }
    this.equations.push({
      coefficientTerms,
      rightHandSideValues,
    });
  }

  /**
   * Solves the system and returns values for variables uniquely determined by
   * the reduced matrix.
   *
   * @returns {SolvedValues} Determined variable names mapped to RHS values.
   * @throws {Error} If the system contains a contradictory equation.
   */
  solve() {
    const variableCount = this.variableNames.length;
    const augmentedMatrix = this.equations.map(
      ({ coefficientTerms, rightHandSideValues }) => {
        const row = Array(variableCount + this.rightHandSideCount).fill(rat(0));
        for (const [variableName, coefficient] of Object.entries(
          coefficientTerms,
        )) {
          const variableColumnIndex =
            this.variableColumnIndexes.get(variableName);
          row[variableColumnIndex] = add(
            row[variableColumnIndex],
            rat(coefficient),
          );
        }
        for (
          let rightHandSideIndex = 0;
          rightHandSideIndex < this.rightHandSideCount;
          rightHandSideIndex++
        ) {
          row[variableCount + rightHandSideIndex] = rat(
            rightHandSideValues[rightHandSideIndex],
          );
        }
        return row;
      },
    );

    const pivotColumns = reduceMatrixToRref(augmentedMatrix, variableCount);

    for (
      let matrixRowIndex = pivotColumns.length;
      matrixRowIndex < augmentedMatrix.length;
      matrixRowIndex++
    ) {
      for (
        let rightHandSideIndex = 0;
        rightHandSideIndex < this.rightHandSideCount;
        rightHandSideIndex++
      ) {
        if (
          !isZero(
            augmentedMatrix[matrixRowIndex][variableCount + rightHandSideIndex],
          )
        ) {
          throw new Error("Inconsistent system");
        }
      }
    }

    const determinedValues = new Map();
    for (
      let pivotRowIndex = 0;
      pivotRowIndex < pivotColumns.length;
      pivotRowIndex++
    ) {
      const pivotColumnIndex = pivotColumns[pivotRowIndex];
      let isUniquelyDetermined = true;
      for (
        let variableColumnIndex = 0;
        variableColumnIndex < variableCount;
        variableColumnIndex++
      ) {
        if (
          variableColumnIndex !== pivotColumnIndex &&
          !isZero(augmentedMatrix[pivotRowIndex][variableColumnIndex])
        ) {
          isUniquelyDetermined = false;
          break;
        }
      }
      if (isUniquelyDetermined) {
        determinedValues.set(
          this.variableNames[pivotColumnIndex],
          augmentedMatrix[pivotRowIndex].slice(variableCount),
        );
      }
    }
    return determinedValues;
  }
};

/**
 * Creates a rational number in reduced form.
 *
 * @param {bigint|number|string} n - The numerator.
 * @param {bigint|number|string} d - The denominator. Defaults to 1.
 * @returns {Rational} A rational number with a positive denominator and no
 * common factor between its numerator and denominator.
 * @throws {Error} If `d` is zero.
 */
const rat = (n, d = 1n) => {
  n = BigInt(n);
  d = BigInt(d);
  if (d === 0n) throw new Error("Division by zero");
  if (n === 0n) return { n: 0n, d: 1n };
  if (d < 0n) [n, d] = [-n, -d];
  const g = BigMath.gcd(n, d);
  return { n: n / g, d: d / g };
};

/**
 * @param {Rational} a - The first rational operand.
 * @param {Rational} b - The second rational operand.
 * @returns {Rational} The sum of `a` and `b`.
 */
const add = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d);

/**
 * @param {Rational} a - The minuend.
 * @param {Rational} b - The subtrahend.
 * @returns {Rational} The difference between `a` and `b`.
 */
const sub = (a, b) => rat(a.n * b.d - b.n * a.d, a.d * b.d);

/**
 * @param {Rational} a - The first rational operand.
 * @param {Rational} b - The second rational operand.
 * @returns {Rational} The product of `a` and `b`.
 */
const product = (a, b) => rat(a.n * b.n, a.d * b.d);

/**
 * @param {Rational} a - The dividend.
 * @param {Rational} b - The divisor.
 * @returns {Rational} The quotient of `a` divided by `b`.
 */
const div = (a, b) => rat(a.n * b.d, a.d * b.n);

/**
 * @param {Rational} a - The rational value to check.
 * @returns {boolean} Whether `a` is zero.
 */
const isZero = (a) => a.n === 0n;

/** @typedef {Rational[]} RationalRow */
/** @typedef {RationalRow[]} RationalMatrix */
/** @typedef {number[]} PivotColumns */

/**
 * Reduces an augmented matrix to reduced row-echelon form (RREF) in place.
 *
 * @param {RationalMatrix} matrix - The matrix to reduce in place.
 * @param {number} coefficientColumnCount - The number of coefficient columns.
 * @returns {PivotColumns} Pivot column indexes by pivot row.
 */
function reduceMatrixToRref(matrix, coefficientColumnCount) {
  const rowCount = matrix.length;
  const totalColumnCount = matrix[0].length;
  const pivotColumnsByRow = [];
  let pivotRowIndex = 0;

  for (
    let coefficientColumnIndex = 0;
    coefficientColumnIndex < coefficientColumnCount && pivotRowIndex < rowCount;
    coefficientColumnIndex++
  ) {
    let candidatePivotRowIndex = -1;
    for (
      let candidateRowIndex = pivotRowIndex;
      candidateRowIndex < rowCount;
      candidateRowIndex++
    ) {
      if (!isZero(matrix[candidateRowIndex][coefficientColumnIndex])) {
        candidatePivotRowIndex = candidateRowIndex;
        break;
      }
    }
    if (candidatePivotRowIndex === -1) continue;

    [matrix[pivotRowIndex], matrix[candidatePivotRowIndex]] = [
      matrix[candidatePivotRowIndex],
      matrix[pivotRowIndex],
    ];

    const pivotValue = matrix[pivotRowIndex][coefficientColumnIndex];
    for (
      let entryColumnIndex = coefficientColumnIndex;
      entryColumnIndex < totalColumnCount;
      entryColumnIndex++
    ) {
      matrix[pivotRowIndex][entryColumnIndex] = div(
        matrix[pivotRowIndex][entryColumnIndex],
        pivotValue,
      );
    }

    for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
      if (
        rowIndex === pivotRowIndex ||
        isZero(matrix[rowIndex][coefficientColumnIndex])
      ) {
        continue;
      }
      const eliminationFactor = matrix[rowIndex][coefficientColumnIndex];
      for (
        let entryColumnIndex = coefficientColumnIndex;
        entryColumnIndex < totalColumnCount;
        entryColumnIndex++
      ) {
        matrix[rowIndex][entryColumnIndex] = sub(
          matrix[rowIndex][entryColumnIndex],
          product(eliminationFactor, matrix[pivotRowIndex][entryColumnIndex]),
        );
      }
    }

    pivotColumnsByRow[pivotRowIndex] = coefficientColumnIndex;
    pivotRowIndex++;
  }

  return pivotColumnsByRow;
}

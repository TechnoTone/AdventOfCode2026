/** @typedef {bigint} BigInt */
module.exports.BigMath = class BigMath {
  /**
   * Returns the absolute value of a BigInt.
   *
   * @param {BigInt} x - The integer whose absolute value is returned.
   * @returns {BigInt} The non-negative absolute value of `x`.
   */
  static abs(x) {
    return x < 0n ? -x : x;
  }

  /**
   * Computes the greatest common divisor of two BigInts using the Euclidean
   * algorithm. The inputs are made non-negative because gcd is sign-independent.
   *
   * @param {bigint} a - The first integer.
   * @param {bigint} b - The second integer.
   * @returns {bigint} The non-negative greatest common divisor of a and b.
   */
  static gcd(a, b) {
    a = BigMath.abs(a);
    b = BigMath.abs(b);
    while (b !== 0n) [a, b] = [b, a % b];
    return a;
  }
};

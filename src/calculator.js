/**
 * Calculator Module - Project 6: Doorbell Loop
 * Contains one intentional bug for testing automated PR reviews
 */

function add(a, b) {
  return a + b;
}

function subtract(a, b) {
  return a - b;
}

function multiply(a, b) {
  return a * b;
}

function divide(a, b) {
  // BUG: No zero division check!
  // This will cause runtime error if b is 0
  return a / b;
}

function power(a, b) {
  return Math.pow(a, b);
}

module.exports = {
  add,
  subtract,
  multiply,
  divide,
  power
};

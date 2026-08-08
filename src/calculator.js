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
  // FIXED: Added zero division check
  if (b === 0) {
    throw new Error('Cannot divide by zero');
  }
  return a / b;
}

function power(a, b) {
  return Math.pow(a, b);
}

function mod(a, b) {
  if (b === 0) {
    throw new Error('Cannot modulo by zero');
  }
  return a % b;
}

module.exports = {
  add,
  subtract,
  multiply,
  divide,
  power,
  mod
};

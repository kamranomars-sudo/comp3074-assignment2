import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePayroll } from './payroll.mjs';

const calculate = (hours, rate = '25', taxRate = '15') =>
  calculatePayroll({ hours, rate, taxRate });

test('calculates regular pay through the 40-hour threshold', () => {
  assert.deepEqual(calculate('38'), { pay: 950, overtime: 0, total: 950, tax: 142.5 });
  assert.deepEqual(calculate('40'), { pay: 1000, overtime: 0, total: 1000, tax: 150 });
});

test('pays overtime at time and a half and taxes regular pay only', () => {
  assert.deepEqual(calculate('45'), { pay: 1000, overtime: 187.5, total: 1187.5, tax: 150 });
  assert.deepEqual(calculate('40,5', '20', '10'), { pay: 800, overtime: 15, total: 815, tax: 80 });
});

test('accepts zero and rejects empty, malformed, negative, and excessive inputs', () => {
  assert.deepEqual(calculate('0', '0', '0'), { pay: 0, overtime: 0, total: 0, tax: 0 });
  assert.equal(calculate('').field, 'hours');
  assert.equal(calculate('2e3').field, 'hours');
  assert.equal(calculate('40', '-25').field, 'rate');
  assert.equal(calculate('40', '25', '101').field, 'taxRate');
});

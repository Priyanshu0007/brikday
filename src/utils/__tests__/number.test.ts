import { formatAmount, parseAmount } from '../number';

describe('parseAmount()', () => {
  test.each([
    ['500', 500],
    [' 12.5 ', 12.5],
    ['1,500', 1500],
    ['1,500.75', 1500.75],
    ['1,00,000', 100000], // Indian grouping
    ['12,50', 12.5], // decimal comma
    ['1.500,75', 1500.75],
    ['1 500', 1500],
  ])('%s → %d', (input, expected) => {
    expect(parseAmount(input)).toBeCloseTo(expected);
  });

  test.each(['', 'abc', '1.2.3', '-', '5x'])('%p is not a number', (input) => {
    expect(parseAmount(input)).toBeNaN();
  });
});

describe('formatAmount()', () => {
  test.each([
    [3350.5, '3,350.50'],
    [2100, '2,100'],
    [0, '0'],
    [0.1 + 0.2, '0.30'],
    [99.999, '100'],
  ])('%d → %s', (input, expected) => {
    expect(formatAmount(input)).toBe(expected);
  });
});

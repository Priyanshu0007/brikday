import { projectSavings } from '../savings';

describe('projectSavings()', () => {
  test('without interest it is a plain division', () => {
    const { weeks, chartData } = projectSavings({ saved: 300, target: 1500, weekly: 50, apr: 0 });
    expect(weeks).toBe(24);
    expect(chartData[0]).toBe(300);
    expect(chartData[chartData.length - 1]).toBe(1500);
  });

  test('interest is earned on money already saved, not only on new deposits', () => {
    const { weeks } = projectSavings({ saved: 5000, target: 50000, weekly: 50, apr: 5 });
    // Simulate week by week as an independent check
    let balance = 5000;
    let expected = 0;
    while (balance < 50000) {
      balance = balance * (1 + 0.05 / 52) + 50;
      expected++;
    }
    expect(weeks).toBe(expected);
  });

  test('the balance can still reach the target on interest alone', () => {
    const { weeks } = projectSavings({ saved: 1000, target: 2000, weekly: 0, apr: 5 });
    expect(weeks).toBeGreaterThan(700);
    expect(weeks).toBeLessThan(730);
  });

  test('never reached without deposits or growth', () => {
    expect(projectSavings({ saved: 1000, target: 2000, weekly: 0, apr: 0 }).weeks).toBe(Infinity);
    expect(projectSavings({ saved: 0, target: 2000, weekly: 0, apr: 5 }).weeks).toBe(Infinity);
  });

  test('the last bar always reaches the target', () => {
    for (const weekly of [7, 33, 50, 410, 1000]) {
      const { chartData } = projectSavings({ saved: 300, target: 1500, weekly, apr: 5 });
      expect(chartData[chartData.length - 1]).toBeCloseTo(1500);
    }
  });

  test('already complete', () => {
    expect(projectSavings({ saved: 10, target: 10, weekly: 5, apr: 5 }).weeks).toBe(0);
  });
});

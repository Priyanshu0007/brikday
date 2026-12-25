const WEEKS_PER_YEAR = 52;
const MAX_BARS = 12;

interface ProjectionInput {
  saved: number;
  target: number;
  /** Amount added every week */
  weekly: number;
  /** Yearly interest rate in percent, compounded weekly */
  apr: number;
}

interface Projection {
  /** Weeks until the target is reached, or Infinity if it never is */
  weeks: number;
  /** Projected balances from today up to the target week */
  chartData: number[];
}

/** Projects how long it takes to reach a savings target. */
export const projectSavings = ({ saved, target, weekly, apr }: ProjectionInput): Projection => {
  if (saved >= target) return { weeks: 0, chartData: [] };

  const rate = apr / 100 / WEEKS_PER_YEAR;
  const growsEachWeek = weekly + saved * rate;
  if (growsEachWeek <= 0) return { weeks: Infinity, chartData: [] };

  // Solve saved·(1+r)^n + weekly·((1+r)^n − 1)/r = target for n
  const exactWeeks =
    rate === 0
      ? (target - saved) / weekly
      : Math.log((target * rate + weekly) / growsEachWeek) / Math.log(1 + rate);
  const weeks = Math.ceil(exactWeeks);

  const balanceAfter = (n: number) => {
    if (rate === 0) return saved + weekly * n;
    const growth = Math.pow(1 + rate, n);
    return saved * growth + (weekly * (growth - 1)) / rate;
  };

  const bars = Math.min(MAX_BARS, weeks + 1);
  const chartData = Array.from({ length: bars }, (_, i) =>
    Math.min(target, balanceAfter(Math.round((i * weeks) / (bars - 1)))),
  );

  return { weeks, chartData };
};

/**
 * Pure financial calculation engines for /tools/:
 *  1) Historical Lump-Sum & Dollar-Cost Averaging (DCA) Backtester
 *  2) Compound Growth & Inflation-Adjusted (Real Purchasing Power) Calculator
 *  3) ETF Expense Ratio / Fee Drag Calculator
 */
import type { Bar } from '../data/history';

export type BacktestPoint = {
  t: number;
  value: number;
  contributed: number;
  units: number;
};

export type BacktestResult = {
  points: BacktestPoint[];
  finalValue: number;
  totalContributed: number;
  profit: number;
  returnPct: number;
  cagrPct: number | null;
  maxDrawdownPct: number;
  units: number;
  avgBuyPrice: number;
  lastPrice: number;
};

const MONTH_MS = 30.4375 * 86_400_000;

/**
 * Simulate investing `initial` on the first bar plus `monthly` every ~30.44 days
 * along a chronological series of closing price bars.
 */
export function simulateBacktest(
  bars: Bar[],
  opts: { initial: number; monthly: number },
): BacktestResult | null {
  const clean = bars.filter((b) => Number.isFinite(b.v) && b.v > 0);
  if (clean.length < 2) return null;
  const initial = Math.max(0, Number.isFinite(opts.initial) ? opts.initial : 0);
  const monthly = Math.max(0, Number.isFinite(opts.monthly) ? opts.monthly : 0);
  if (initial <= 0 && monthly <= 0) return null;

  let units = 0;
  let contributed = 0;
  let nextBuyAt = clean[0]!.t;

  if (initial > 0) {
    units += initial / clean[0]!.v;
    contributed += initial;
    nextBuyAt = clean[0]!.t + MONTH_MS;
  }

  const points: BacktestPoint[] = [];
  let peak = 0;
  let maxDd = 0;

  for (let i = 0; i < clean.length; i++) {
    const b = clean[i]!;
    if (monthly > 0 && b.t >= nextBuyAt) {
      units += monthly / b.v;
      contributed += monthly;
      while (nextBuyAt <= b.t) nextBuyAt += MONTH_MS;
    }
    const value = units * b.v;
    if (value > peak) peak = value;
    if (peak > 0) {
      const dd = (value / peak - 1) * 100;
      if (dd < maxDd) maxDd = dd;
    }
    points.push({ t: b.t, value, contributed, units });
  }

  const last = points[points.length - 1]!;
  const profit = last.value - last.contributed;
  const returnPct = last.contributed > 0 ? (profit / last.contributed) * 100 : 0;
  const years = (clean[clean.length - 1]!.t - clean[0]!.t) / (365.25 * 86_400_000);
  const cagrPct =
    years >= 0.25 && last.contributed > 0 && last.value > 0
      ? (Math.pow(last.value / last.contributed, 1 / years) - 1) * 100
      : null;

  return {
    points,
    finalValue: last.value,
    totalContributed: last.contributed,
    profit,
    returnPct,
    cagrPct,
    maxDrawdownPct: maxDd,
    units: last.units,
    avgBuyPrice: last.units > 0 ? last.contributed / last.units : clean[0]!.v,
    lastPrice: clean[clean.length - 1]!.v,
  };
}

export type CompoundYear = {
  year: number;
  contributed: number;
  nominal: number;
  real: number;
  interest: number;
};

/** Monthly-compounded investment schedule with nominal and inflation-adjusted real balances. */
export function compoundSchedule(opts: {
  initial: number;
  monthly: number;
  annualRatePct: number;
  inflationPct: number;
  years: number;
}): CompoundYear[] {
  const initial = Math.max(0, opts.initial);
  const monthly = Math.max(0, opts.monthly);
  const years = Math.max(1, Math.min(50, Math.round(opts.years)));
  const rMonth = opts.annualRatePct / 100 / 12;
  const inf = opts.inflationPct / 100;

  let balance = initial;
  let contributed = initial;
  const rows: CompoundYear[] = [];

  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + rMonth) + monthly;
      contributed += monthly;
    }
    const deflator = Math.pow(1 + inf, y);
    const real = deflator > 0 ? balance / deflator : balance;
    rows.push({
      year: y,
      contributed,
      nominal: balance,
      real,
      interest: balance - contributed,
    });
  }
  return rows;
}

export type FeeDragResult = {
  lowBalance: number;
  highBalance: number;
  totalContributed: number;
  lostDollars: number;
  lostPctOfWealth: number;
  lowSeries: { year: number; value: number }[];
  highSeries: { year: number; value: number }[];
};

/** Compare a low-cost index fund against a higher-fee fund over `years` at the same gross return. */
export function feeDragComparison(opts: {
  initial: number;
  monthly: number;
  grossReturnPct: number;
  lowFeePct: number;
  highFeePct: number;
  years: number;
}): FeeDragResult {
  const low = compoundSchedule({
    initial: opts.initial,
    monthly: opts.monthly,
    annualRatePct: opts.grossReturnPct - opts.lowFeePct,
    inflationPct: 0,
    years: opts.years,
  });
  const high = compoundSchedule({
    initial: opts.initial,
    monthly: opts.monthly,
    annualRatePct: opts.grossReturnPct - opts.highFeePct,
    inflationPct: 0,
    years: opts.years,
  });
  const lowFinal = low[low.length - 1]!.nominal;
  const highFinal = high[high.length - 1]!.nominal;
  const contributed = low[low.length - 1]!.contributed;
  const lostDollars = Math.max(0, lowFinal - highFinal);
  const lostPctOfWealth = lowFinal > 0 ? (lostDollars / lowFinal) * 100 : 0;
  return {
    lowBalance: lowFinal,
    highBalance: highFinal,
    totalContributed: contributed,
    lostDollars,
    lostPctOfWealth,
    lowSeries: low.map((r) => ({ year: r.year, value: r.nominal })),
    highSeries: high.map((r) => ({ year: r.year, value: r.nominal })),
  };
}

// Sample monthly figures for the Personal space; their totals match the Personal app screenshot.
export type MonthFigures = { month: string; income: number; expenses: number; savings: number };

export const PERSONAL_MONTHS: MonthFigures[] = [
  { month: "Jul", income: 8100, expenses: 5600, savings: 600 },
  { month: "Ago", income: 8250, expenses: 5850, savings: 700 },
  { month: "Sep", income: 8300, expenses: 6020, savings: 800 },
  { month: "Oct", income: 8480.29, expenses: 6104.38, savings: 850 },
  { month: "Nov", income: 8650, expenses: 6230, savings: 950 },
  { month: "Dic", income: 9000, expenses: 6600, savings: 1100 },
];

export type Metric = "income" | "expenses" | "savings";

export type FinanceSummary = {
  totals: Record<Metric, number>;
  /** Percent change of the last month against the one before it; null without a previous month. */
  lastMonthChange: Record<Metric, number | null>;
  /** Savings as a percent of income over the whole period. */
  savingsRate: number;
  /** Expenses as a percent of income over the whole period. */
  expenseRate: number;
};

function percentChange(previous: number | undefined, current: number | undefined): number | null {
  if (previous === undefined || current === undefined || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export function summarizeFinances(months: MonthFigures[]): FinanceSummary {
  const total = (metric: Metric) => months.reduce((sum, m) => sum + m[metric], 0);
  const last = months[months.length - 1];
  const previous = months[months.length - 2];
  const change = (metric: Metric) => percentChange(previous?.[metric], last?.[metric]);
  const income = total("income");
  const expenses = total("expenses");
  const savings = total("savings");
  return {
    totals: { income, expenses, savings },
    lastMonthChange: { income: change("income"), expenses: change("expenses"), savings: change("savings") },
    savingsRate: income === 0 ? 0 : (savings / income) * 100,
    expenseRate: income === 0 ? 0 : (expenses / income) * 100,
  };
}

export function formatMoney(amount: number): string {
  return amount.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function formatPercent(value: number): string {
  return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
}

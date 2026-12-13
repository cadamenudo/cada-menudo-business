import { describe, expect, it } from "vitest";
import { PERSONAL_MONTHS, summarizeFinances } from "@/lib/personal-finance";

describe("summarizeFinances", () => {
  it("adds up each metric and compares the last month with the one before", () => {
    const summary = summarizeFinances([
      { month: "A", income: 1000, expenses: 500, savings: 100 },
      { month: "B", income: 1100, expenses: 450, savings: 200 },
    ]);
    expect(summary.totals).toEqual({ income: 2100, expenses: 950, savings: 300 });
    expect(summary.lastMonthChange.income).toBeCloseTo(10);
    expect(summary.lastMonthChange.expenses).toBeCloseTo(-10);
    expect(summary.lastMonthChange.savings).toBeCloseTo(100);
    expect(summary.savingsRate).toBeCloseTo((300 / 2100) * 100);
  });

  it("has no month-over-month change with a single month", () => {
    const summary = summarizeFinances([{ month: "A", income: 1000, expenses: 500, savings: 100 }]);
    expect(summary.lastMonthChange).toEqual({ income: null, expenses: null, savings: null });
  });

  it("sample months add up to the totals shown at the top of the Personal screen", () => {
    const { totals } = summarizeFinances(PERSONAL_MONTHS);
    expect(totals.income).toBeCloseTo(50780.29);
    expect(totals.expenses).toBeCloseTo(36404.38);
    expect(totals.savings).toBeCloseTo(5000);
  });
});

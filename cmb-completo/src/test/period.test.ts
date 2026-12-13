import { describe, expect, it } from "vitest";

import { isInPeriod, periodLabel, rangePeriod, shiftMonth } from "@/lib/period";

describe("date period filter", () => {
  it("a month shows only that month's transactions", () => {
    const december = { kind: "month", year: 2026, month: 12 } as const;
    expect(isInPeriod("2026-12-01", december)).toBe(true);
    expect(isInPeriod("2026-12-31", december)).toBe(true);
    expect(isInPeriod("2026-11-30", december)).toBe(false);
    expect(isInPeriod("2027-12-01", december)).toBe(false);
  });

  it("a date range includes both the first and the last day", () => {
    const range = rangePeriod("2026-11-28", "2026-12-01");
    expect(isInPeriod("2026-11-28", range)).toBe(true);
    expect(isInPeriod("2026-12-01", range)).toBe(true);
    expect(isInPeriod("2026-11-27", range)).toBe(false);
    expect(isInPeriod("2026-12-02", range)).toBe(false);
  });

  it("accepts the two days of a range in either order", () => {
    expect(rangePeriod("2026-12-10", "2026-12-01")).toEqual({
      kind: "range",
      from: "2026-12-01",
      to: "2026-12-10",
    });
  });

  it("'Todo' shows every date", () => {
    expect(isInPeriod("2019-01-01", { kind: "all" })).toBe(true);
  });

  it("steps month by month across years", () => {
    const december = { kind: "month", year: 2026, month: 12 } as const;
    expect(shiftMonth(december, 1)).toEqual({ kind: "month", year: 2027, month: 1 });
    expect(shiftMonth(december, -1)).toEqual({ kind: "month", year: 2026, month: 11 });
    expect(periodLabel(shiftMonth(december, -1))).toBe("Noviembre 2026");
  });
});

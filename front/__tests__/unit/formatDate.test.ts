import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatDate, formatToday } from "@/lib/formatDate";

// "now" is frozen, so "Today" / "Yesterday" don't depend on when the test runs
// (all times are UTC, see vitest.config.mts)
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-22T15:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("formatDate", () => {
  it("shows 'Today' and the time for a task created today", () => {
    expect(formatDate("2026-12-22T13:48:05.435Z")).toBe("Today, 13:48");
  });

  it("keeps the leading zero in hours and minutes", () => {
    expect(formatDate("2026-12-22T00:05:00Z")).toBe("Today, 00:05");
  });

  it("shows 'Yesterday' for a task created the day before", () => {
    expect(formatDate("2026-12-21T09:10:00Z")).toBe("Yesterday, 09:10");
  });

  it("shows day and short month for older tasks in the same year", () => {
    expect(formatDate("2026-12-20T14:05:00Z")).toBe("20 Dec, 14:05");
  });

  it("adds the year for tasks from a previous year", () => {
    expect(formatDate("2025-03-14T09:30:00Z")).toBe("14 Mar 2025, 09:30");
  });

  it("knows that 31 December is 'Yesterday' on 1 January", () => {
    vi.setSystemTime(new Date("2027-01-01T00:30:00Z"));
    expect(formatDate("2026-12-31T23:50:00Z")).toBe("Yesterday, 23:50");
  });

  it("knows that the last day of a month is 'Yesterday' on the 1st", () => {
    vi.setSystemTime(new Date("2026-12-01T10:00:00Z"));
    expect(formatDate("2026-11-30T18:00:00Z")).toBe("Yesterday, 18:00");
  });

  it("treats the same date in another year as an old date, not 'Today'", () => {
    expect(formatDate("2025-12-22T13:48:00Z")).toBe("22 Dec 2025, 13:48");
  });
});

describe("formatToday", () => {
  it("returns weekday, day and full month", () => {
    expect(formatToday()).toBe("Tuesday, 22 December");
  });

  it("changes when the day changes", () => {
    vi.setSystemTime(new Date("2027-01-01T08:00:00Z"));
    expect(formatToday()).toBe("Friday, 1 January");
  });
});

import { describe, expect, it } from "vitest";
import { clampDay, monthInRange, shiftMonth, withMonth, yearInRange } from "@/lib/calendar";
import { winTier } from "@/lib/dice";

describe("picker helpers", () => {
  it("clamps a day into a range", () => {
    expect(clampDay("1850-01-01", "1900-01-01", "2026-12-15")).toBe("1900-01-01");
    expect(clampDay("2030-01-01", "1900-01-01", "2026-12-15")).toBe("2026-12-15");
    expect(clampDay("2000-05-05", "1900-01-01", "2026-12-15")).toBe("2000-05-05");
    expect(clampDay("2000-05-05")).toBe("2000-05-05");
  });

  it("shifts months and keeps the day inside the new month", () => {
    expect(shiftMonth("2026-01-31", 1)).toBe("2026-02-28");
    expect(shiftMonth("2026-12-15", 1)).toBe("2027-01-15");
    expect(shiftMonth("2026-03-15", -12)).toBe("2025-03-15");
    expect(withMonth("2026-01-31", 2026, 1)).toBe("2026-02-28");
    expect(withMonth("2024-05-31", 2024, 1)).toBe("2024-02-29");
  });

  it("detects months and years outside the allowed range", () => {
    expect(monthInRange(2026, 11, "1900-01-01", "2026-12-15")).toBe(true);
    expect(monthInRange(2027, 0, "1900-01-01", "2026-12-15")).toBe(false);
    expect(monthInRange(1899, 11, "1900-01-01", "2026-12-15")).toBe(false);
    expect(yearInRange(1900, "1900-01-01", "2026-12-15")).toBe(true);
    expect(yearInRange(1899, "1900-01-01", "2026-12-15")).toBe(false);
    expect(yearInRange(2027, "1900-01-01", "2026-12-15")).toBe(false);
  });
});

describe("dice win tiers", () => {
  it("marks the maximum and the roll just below it", () => {
    for (const sides of [4, 6, 8, 10, 12, 20]) {
      expect(winTier(sides, sides)).toBe("max");
      expect(winTier(sides - 1, sides)).toBe("near");
      expect(winTier(sides - 2, sides)).toBeNull();
      expect(winTier(1, sides)).toBeNull();
    }
  });
});

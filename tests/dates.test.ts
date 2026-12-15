import { describe, expect, it } from "vitest";
import { calcAge, daysUntilBirthday, isBirthday, observedBirthday } from "@/lib/age";
import { buildMonthGrid } from "@/lib/calendar";
import { isValidDayKey, shiftDay, toDayKey } from "@/lib/dayKey";
import { getZodiac } from "@/lib/zodiac";

describe("day keys", () => {
  it("formats local dates without timezone shifts", () => {
    expect(toDayKey(new Date(2026, 0, 1, 0, 30))).toBe("2026-01-01");
    expect(toDayKey(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
  });

  it("validates real calendar dates only", () => {
    expect(isValidDayKey("2024-02-29")).toBe(true);
    expect(isValidDayKey("2025-02-29")).toBe(false);
    expect(isValidDayKey("2025-13-01")).toBe(false);
    expect(isValidDayKey("2025-1-1")).toBe(false);
  });

  it("shifts across month and year borders", () => {
    expect(shiftDay("2026-12-31", 1)).toBe("2027-01-01");
    expect(shiftDay("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("age", () => {
  it("counts a birthday on the day itself", () => {
    expect(calcAge("2000-06-15", "2026-06-14")).toBe(25);
    expect(calcAge("2000-06-15", "2026-06-15")).toBe(26);
  });

  it("observes a leap day birthday on Feb 28 in common years", () => {
    expect(observedBirthday("2000-02-29", 2025)).toBe("2025-02-28");
    expect(observedBirthday("2000-02-29", 2028)).toBe("2028-02-29");
    expect(isBirthday("2000-02-29", "2025-02-28")).toBe(true);
    expect(calcAge("2000-02-29", "2025-02-28")).toBe(25);
  });

  it("counts days until the next birthday", () => {
    expect(daysUntilBirthday("2000-06-15", "2026-06-15")).toBe(0);
    expect(daysUntilBirthday("2000-06-15", "2026-06-14")).toBe(1);
    expect(daysUntilBirthday("2000-01-01", "2026-12-31")).toBe(1);
  });
});

describe("zodiac", () => {
  it("handles sign boundaries", () => {
    expect(getZodiac("1999-03-20").id).toBe("pisces");
    expect(getZodiac("1999-03-21").id).toBe("aries");
    expect(getZodiac("1999-12-21").id).toBe("sagittarius");
    expect(getZodiac("1999-12-22").id).toBe("capricorn");
    expect(getZodiac("1999-01-19").id).toBe("capricorn");
    expect(getZodiac("1999-01-20").id).toBe("aquarius");
  });
});

describe("calendar grid", () => {
  it("builds 42 cells starting on a Monday", () => {
    const cells = buildMonthGrid(2026, 11);
    expect(cells).toHaveLength(42);
    expect(cells[0]).toBe("2026-11-30");
    expect(cells).toContain("2026-12-31");
  });
});

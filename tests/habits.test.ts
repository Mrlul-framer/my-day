import { describe, expect, it } from "vitest";
import { canTrack, completionSummary, currentStreak, habitHistory } from "@/lib/habits";
import type { Habit, HabitLog } from "@/lib/types";

const habit: Habit = { id: "h1", title: "Read", createdAt: "2026-12-01" };
const TODAY = "2026-12-14";

describe("habit tracking", () => {
  it("allows marking only from the start day up to today", () => {
    expect(canTrack(habit, "2026-11-30", TODAY)).toBe(false);
    expect(canTrack(habit, "2026-12-01", TODAY)).toBe(true);
    expect(canTrack(habit, "2026-12-14", TODAY)).toBe(true);
    expect(canTrack(habit, "2026-12-15", TODAY)).toBe(false);
  });

  it("counts a streak ending today", () => {
    const log: HabitLog = { "2026-12-14": ["h1"], "2026-12-13": ["h1"], "2026-12-12": ["h1"] };
    expect(currentStreak(habit, log, TODAY)).toBe(3);
  });

  it("keeps the streak alive until the end of today", () => {
    const log: HabitLog = { "2026-12-13": ["h1"], "2026-12-12": ["h1"] };
    expect(currentStreak(habit, log, TODAY)).toBe(2);
  });

  it("breaks the streak after a missed day", () => {
    const log: HabitLog = { "2026-12-14": ["h1"], "2026-12-12": ["h1"] };
    expect(currentStreak(habit, log, TODAY)).toBe(1);
  });

  it("builds a 30 day history with untracked days before the start", () => {
    const log: HabitLog = { "2026-12-14": ["h1"], "2026-12-02": ["h1"] };
    const history = habitHistory(habit, log, TODAY);
    expect(history).toHaveLength(30);
    expect(history[0].tracked).toBe(false);
    expect(completionSummary(history)).toEqual({ done: 2, tracked: 14 });
  });
});

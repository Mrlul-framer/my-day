import { shiftDay } from "./dayKey";
import type { DayKey, Habit, HabitLog } from "./types";

export type HistoryEntry = {
  day: DayKey;
  tracked: boolean;
  done: boolean;
};

export function canTrack(habit: Habit, day: DayKey, today: DayKey): boolean {
  return day >= habit.createdAt && day <= today;
}

export function isDone(log: HabitLog, habitId: string, day: DayKey): boolean {
  return (log[day] ?? []).includes(habitId);
}

export function currentStreak(habit: Habit, log: HabitLog, today: DayKey): number {
  let cursor = isDone(log, habit.id, today) ? today : shiftDay(today, -1);
  let count = 0;
  while (cursor >= habit.createdAt && isDone(log, habit.id, cursor)) {
    count += 1;
    cursor = shiftDay(cursor, -1);
  }
  return count;
}

export function habitHistory(
  habit: Habit,
  log: HabitLog,
  today: DayKey,
  days = 30,
): HistoryEntry[] {
  const entries: HistoryEntry[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = shiftDay(today, -offset);
    const tracked = day >= habit.createdAt;
    entries.push({ day, tracked, done: tracked && isDone(log, habit.id, day) });
  }
  return entries;
}

export function completionSummary(entries: HistoryEntry[]): { done: number; tracked: number } {
  return {
    done: entries.filter((entry) => entry.done).length,
    tracked: entries.filter((entry) => entry.tracked).length,
  };
}

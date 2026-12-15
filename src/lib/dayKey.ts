import { addDays, format, isValid, parse } from "date-fns";
import type { DayKey } from "./types";

export const DAY_FORMAT = "yyyy-MM-dd";

export function toDayKey(date: Date): DayKey {
  return format(date, DAY_FORMAT);
}

export function todayKey(now: Date = new Date()): DayKey {
  return toDayKey(now);
}

export function parseDayKey(key: DayKey): Date {
  return parse(key, DAY_FORMAT, new Date(2000, 0, 1));
}

export function isValidDayKey(key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
  const date = parseDayKey(key);
  return isValid(date) && toDayKey(date) === key;
}

export function shiftDay(key: DayKey, amount: number): DayKey {
  return toDayKey(addDays(parseDayKey(key), amount));
}

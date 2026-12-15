import { addMonths, getDaysInMonth } from "date-fns";
import { parseDayKey, toDayKey } from "./dayKey";
import type { DayKey } from "./types";

export function buildMonthGrid(year: number, month: number): DayKey[] {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const cells: DayKey[] = [];
  for (let index = 0; index < 42; index += 1) {
    cells.push(toDayKey(new Date(year, month, 1 - offset + index)));
  }
  return cells;
}

export function clampDay(day: DayKey, min?: DayKey, max?: DayKey): DayKey {
  if (min && day < min) return min;
  if (max && day > max) return max;
  return day;
}

export function shiftMonth(day: DayKey, amount: number): DayKey {
  return toDayKey(addMonths(parseDayKey(day), amount));
}

export function withMonth(day: DayKey, year: number, month: number): DayKey {
  const dayOfMonth = Math.min(Number(day.slice(8, 10)), getDaysInMonth(new Date(year, month, 1)));
  return toDayKey(new Date(year, month, dayOfMonth));
}

export function monthInRange(year: number, month: number, min?: DayKey, max?: DayKey): boolean {
  const first = toDayKey(new Date(year, month, 1));
  const last = toDayKey(new Date(year, month + 1, 0));
  if (min && last < min) return false;
  if (max && first > max) return false;
  return true;
}

export function yearInRange(year: number, min?: DayKey, max?: DayKey): boolean {
  const label = String(year).padStart(4, "0");
  if (min && `${label}-12-31` < min) return false;
  if (max && `${label}-01-01` > max) return false;
  return true;
}

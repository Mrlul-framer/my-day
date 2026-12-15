import { toDayKey } from "./dayKey";
import type { DayKey } from "./types";

export function buildMonthGrid(year: number, month: number): DayKey[] {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const cells: DayKey[] = [];
  for (let index = 0; index < 42; index += 1) {
    cells.push(toDayKey(new Date(year, month, 1 - offset + index)));
  }
  return cells;
}

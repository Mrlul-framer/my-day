import { differenceInCalendarDays } from "date-fns";
import { parseDayKey } from "./dayKey";
import type { DayKey } from "./types";

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function pad(value: number, size = 2): string {
  return String(value).padStart(size, "0");
}

export function observedBirthday(birth: DayKey, year: number): DayKey {
  const month = Number(birth.slice(5, 7));
  const day = Number(birth.slice(8, 10));
  if (month === 2 && day === 29 && !isLeapYear(year)) {
    return `${pad(year, 4)}-02-28`;
  }
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

export function calcAge(birth: DayKey, ref: DayKey): number {
  const refYear = Number(ref.slice(0, 4));
  const birthYear = Number(birth.slice(0, 4));
  const age = refYear - birthYear;
  return ref < observedBirthday(birth, refYear) ? age - 1 : age;
}

export function isBirthday(birth: DayKey, day: DayKey): boolean {
  return observedBirthday(birth, Number(day.slice(0, 4))) === day;
}

export function daysUntilBirthday(birth: DayKey, ref: DayKey): number {
  const refYear = Number(ref.slice(0, 4));
  let next = observedBirthday(birth, refYear);
  if (next < ref) next = observedBirthday(birth, refYear + 1);
  return differenceInCalendarDays(parseDayKey(next), parseDayKey(ref));
}

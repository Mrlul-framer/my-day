"use client";

import { format } from "date-fns";
import { Cake, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { isBirthday } from "@/lib/age";
import { buildMonthGrid } from "@/lib/calendar";
import { parseDayKey } from "@/lib/dayKey";
import type { DayKey } from "@/lib/types";
import { useI18n } from "@/lib/useI18n";
import { useAppStore } from "@/store/useAppStore";
import { Note, Tile } from "./ui";

type Props = {
  day: DayKey;
  today: DayKey;
  birthDate: DayKey;
  onSelect: (day: DayKey) => void;
};

const MONDAY = new Date(2024, 0, 1);

function monthOf(day: DayKey) {
  return { year: Number(day.slice(0, 4)), month: Number(day.slice(5, 7)) - 1 };
}

export function CalendarTile({ day, today, birthDate, onSelect }: Props) {
  const { t, locale } = useI18n();
  const habitLog = useAppStore((state) => state.habitLog);
  const [view, setView] = useState(() => monthOf(day));

  useEffect(() => {
    setView(monthOf(day));
  }, [day]);

  const cells = buildMonthGrid(view.year, view.month);
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    format(new Date(2024, 0, MONDAY.getDate() + index), "EEEEEE", { locale }),
  );

  function moveMonth(step: number) {
    const next = new Date(view.year, view.month + step, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() });
  }

  return (
    <Tile
      kind="calendar"
      icon={CalendarDays}
      title={format(new Date(view.year, view.month, 1), "LLLL yyyy", { locale })}
      actions={
        <div className="flex gap-1.5">
          <button type="button" className="btn !px-3" aria-label={t.calendar.prevMonth} onClick={() => moveMonth(-1)}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button type="button" className="btn !px-3" aria-label={t.calendar.nextMonth} onClick={() => moveMonth(1)}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold t-muted" aria-hidden="true">
        {weekdays.map((weekday, index) => (
          <span key={index}>{weekday}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const date = parseDayKey(cell);
          const doneCount = (habitLog[cell] ?? []).length;
          const birthday = isBirthday(birthDate, cell);
          return (
            <button
              key={cell}
              type="button"
              className="cal-day"
              data-outside={date.getMonth() !== view.month}
              aria-pressed={cell === day}
              aria-current={cell === today ? "date" : undefined}
              aria-label={t.calendar.dayAria(format(date, "EEEE, d MMMM yyyy", { locale }), birthday, doneCount)}
              onClick={() => onSelect(cell)}
            >
              <span>{date.getDate()}</span>
              <span className="flex h-1.5 gap-0.5" aria-hidden="true">
                {Array.from({ length: Math.min(doneCount, 3) }).map((_, index) => (
                  <span key={index} className="h-1.5 w-1.5 rounded-full bg-current" />
                ))}
              </span>
              {birthday ? <Cake size={11} aria-hidden="true" className="absolute right-1 top-1" /> : null}
            </button>
          );
        })}
      </div>
      <div className="mt-3">
        <Note>{t.calendar.note}</Note>
      </div>
    </Tile>
  );
}

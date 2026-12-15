"use client";

import { format } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { parseDayKey, shiftDay } from "@/lib/dayKey";
import type { DayKey } from "@/lib/types";
import { useI18n } from "@/lib/useI18n";
import { DatePicker } from "./DatePicker";

type Props = {
  day: DayKey;
  today: DayKey;
  onChange: (day: DayKey) => void;
};

export function DayBar({ day, today, onChange }: Props) {
  const { t, locale } = useI18n();
  const date = parseDayKey(day);
  const relative = day === today ? t.day.relToday : day < today ? t.day.relPast : t.day.relFuture;

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.day.group}>
      <button type="button" className="btn !px-3" aria-label={t.day.prev} onClick={() => onChange(shiftDay(day, -1))}>
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <div className="min-w-0 flex-1 px-1">
        <p className="truncate text-lg font-extrabold leading-tight tracking-tight first-letter:uppercase">
          {format(date, "EEEE, d MMMM yyyy", { locale })}
        </p>
        <p className="text-sm font-medium opacity-70">{relative}</p>
      </div>
      <DatePicker variant="icon" align="right" showToday label={t.day.pick} value={day} onChange={onChange} />
      <button type="button" className="btn !px-3" aria-label={t.day.next} onClick={() => onChange(shiftDay(day, 1))}>
        <ChevronRight size={18} aria-hidden="true" />
      </button>
      <button type="button" className="btn" disabled={day === today} onClick={() => onChange(today)}>
        {t.day.today}
      </button>
    </div>
  );
}

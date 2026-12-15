"use client";

import { format } from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  buildMonthGrid,
  clampDay,
  monthInRange,
  shiftMonth,
  withMonth,
  yearInRange,
} from "@/lib/calendar";
import { parseDayKey, shiftDay, todayKey } from "@/lib/dayKey";
import type { DayKey } from "@/lib/types";
import { useI18n } from "@/lib/useI18n";

type View = "days" | "months" | "years";

type Props = {
  value: DayKey | "";
  onChange: (day: DayKey) => void;
  label: string;
  min?: DayKey;
  max?: DayKey;
  variant?: "field" | "icon";
  placeholder?: string;
  align?: "left" | "right";
  startInYears?: boolean;
  showToday?: boolean;
  invalid?: boolean;
  id?: string;
  describedBy?: string;
};

const POPOVER_WIDTH = 320;
const YEARS_PER_PAGE = 12;
const BIRTH_START = "2000-01-01";

function pageStart(year: number): number {
  return Math.floor(year / YEARS_PER_PAGE) * YEARS_PER_PAGE;
}

export function DatePicker({
  value,
  onChange,
  label,
  min,
  max,
  variant = "field",
  placeholder,
  align = "left",
  startInYears = false,
  showToday = false,
  invalid,
  id,
  describedBy,
}: Props) {
  const { t, locale } = useI18n();
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const today = todayKey();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef(false);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("days");
  const [focusDay, setFocusDay] = useState<DayKey>(today);
  const [yearPage, setYearPage] = useState(0);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const focusDate = parseDayKey(focusDay);
  const year = focusDate.getFullYear();
  const month = focusDate.getMonth();
  const selected = value ? parseDayKey(value) : null;

  const place = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const width = Math.min(POPOVER_WIDTH, window.innerWidth - 16);
    const height = popoverRef.current?.offsetHeight ?? 0;
    let left = align === "right" ? rect.right - width : rect.left;
    left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
    let top = rect.bottom + 8;
    if (top + height > window.innerHeight - 8) {
      const above = rect.top - 8 - height;
      top = above >= 8 ? above : Math.max(8, window.innerHeight - height - 8);
    }
    setPosition({ top, left });
  }, [align]);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, view, focusDay, place]);

  useEffect(() => {
    if (!open) return;
    function inside(target: EventTarget | null): boolean {
      const node = target as Node | null;
      return Boolean(node && (popoverRef.current?.contains(node) || triggerRef.current?.contains(node)));
    }
    function onPointerDown(event: PointerEvent) {
      if (!inside(event.target)) setOpen(false);
    }
    function onFocusIn(event: FocusEvent) {
      if (!inside(event.target)) setOpen(false);
    }
    function reposition() {
      place();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("focusin", onFocusIn);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [open, place]);

  useEffect(() => {
    if (!open || !pendingFocus.current) return;
    popoverRef.current
      ?.querySelector<HTMLElement>("[data-autofocus='true']")
      ?.focus({ preventScroll: true });
    pendingFocus.current = false;
  });

  function openPicker() {
    const fallback = startInYears ? BIRTH_START : today;
    const base = clampDay(value || fallback, min, max);
    setFocusDay(base);
    setYearPage(pageStart(Number(base.slice(0, 4))));
    setView(!value && startInYears ? "years" : "days");
    pendingFocus.current = true;
    setOpen(true);
  }

  function close(refocus: boolean) {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  }

  function choose(day: DayKey) {
    onChange(day);
    close(true);
  }

  function step(direction: -1 | 1) {
    if (view === "days") {
      setFocusDay(clampDay(shiftMonth(focusDay, direction), min, max));
    } else if (view === "months") {
      setFocusDay(clampDay(withMonth(focusDay, year + direction, month), min, max));
    } else {
      setYearPage((page) => page + direction * YEARS_PER_PAGE);
    }
  }

  function canStep(direction: -1 | 1): boolean {
    if (view === "days") {
      const target = parseDayKey(shiftMonth(focusDay, direction));
      return monthInRange(target.getFullYear(), target.getMonth(), min, max);
    }
    if (view === "months") return yearInRange(year + direction, min, max);
    return yearInRange(direction > 0 ? yearPage + YEARS_PER_PAGE : yearPage - 1, min, max);
  }

  function chooseMonth(target: number) {
    setFocusDay(clampDay(withMonth(focusDay, year, target), min, max));
    setView("days");
    pendingFocus.current = true;
  }

  function chooseYear(target: number) {
    setFocusDay(clampDay(withMonth(focusDay, target, month), min, max));
    setView("months");
    pendingFocus.current = true;
  }

  function onTitleClick() {
    if (view === "days") {
      setView("months");
    } else if (view === "months") {
      setYearPage(pageStart(year));
      setView("years");
    }
    pendingFocus.current = true;
  }

  function onGridKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    let next: DayKey;
    switch (event.key) {
      case "ArrowLeft":
        next = shiftDay(focusDay, -1);
        break;
      case "ArrowRight":
        next = shiftDay(focusDay, 1);
        break;
      case "ArrowUp":
        next = shiftDay(focusDay, -7);
        break;
      case "ArrowDown":
        next = shiftDay(focusDay, 7);
        break;
      case "PageUp":
        next = shiftMonth(focusDay, event.shiftKey ? -12 : -1);
        break;
      case "PageDown":
        next = shiftMonth(focusDay, event.shiftKey ? 12 : 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    pendingFocus.current = true;
    setFocusDay(clampDay(next, min, max));
  }

  const title =
    view === "days"
      ? format(focusDate, "LLLL yyyy", { locale })
      : view === "months"
        ? String(year)
        : `${yearPage} – ${yearPage + YEARS_PER_PAGE - 1}`;

  const prevLabel =
    view === "days" ? t.calendar.prevMonth : view === "months" ? t.picker.prevYear : t.picker.prevYears;
  const nextLabel =
    view === "days" ? t.calendar.nextMonth : view === "months" ? t.picker.nextYear : t.picker.nextYears;

  const cells = buildMonthGrid(year, month);
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    format(new Date(2024, 0, 1 + index), "EEEEEE", { locale }),
  );
  const todayDate = parseDayKey(today);
  const todayAllowed = clampDay(today, min, max) === today;
  const displayValue = selected ? format(selected, "d MMMM yyyy", { locale }) : null;

  const trigger =
    variant === "icon" ? (
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className="btn !px-3"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label}
        title={label}
        onClick={() => (open ? close(false) : openPicker())}
      >
        <CalendarDays size={18} aria-hidden="true" />
      </button>
    ) : (
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className="input flex items-center justify-between gap-2 text-left"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onClick={() => (open ? close(false) : openPicker())}
      >
        <span className={displayValue ? "" : "t-muted"}>{displayValue ?? placeholder}</span>
        <CalendarDays size={18} aria-hidden="true" className="flex-none opacity-80" />
      </button>
    );

  const popover = open
    ? createPortal(
        <div
          ref={popoverRef}
          role="dialog"
          aria-label={label}
          className="tile tile-calendar fixed z-[60] border t-rule shadow-2xl"
          style={{
            top: position.top,
            left: position.left,
            width: Math.min(POPOVER_WIDTH, window.innerWidth - 16),
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              close(true);
            }
          }}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            {view === "years" ? (
              <p className="px-2 text-lg font-extrabold tracking-tight">{title}</p>
            ) : (
              <button
                type="button"
                className="btn !px-3 !text-base"
                aria-label={`${title}. ${view === "days" ? t.picker.chooseMonth : t.picker.chooseYear}`}
                onClick={onTitleClick}
              >
                <span className="first-letter:uppercase">{title}</span>
              </button>
            )}
            <div className="flex gap-1.5">
              <button
                type="button"
                className="btn !px-2.5"
                aria-label={prevLabel}
                disabled={!canStep(-1)}
                onClick={() => step(-1)}
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn !px-2.5"
                aria-label={nextLabel}
                disabled={!canStep(1)}
                onClick={() => step(1)}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          {view === "days" ? (
            <div onKeyDown={onGridKeyDown}>
              <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold t-muted" aria-hidden="true">
                {weekdays.map((weekday, index) => (
                  <span key={index}>{weekday}</span>
                ))}
              </div>
              <div className="mt-1 grid grid-cols-7 gap-1">
                {cells.map((cell) => {
                  const date = parseDayKey(cell);
                  const disabled = clampDay(cell, min, max) !== cell;
                  return (
                    <button
                      key={cell}
                      type="button"
                      className="cal-day"
                      tabIndex={cell === focusDay ? 0 : -1}
                      disabled={disabled}
                      data-autofocus={cell === focusDay}
                      data-outside={date.getMonth() !== month}
                      aria-pressed={cell === value}
                      aria-current={cell === today ? "date" : undefined}
                      aria-label={format(date, "EEEE, d MMMM yyyy", { locale })}
                      onClick={() => choose(cell)}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {view === "months" ? (
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 12 }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  className="picker-cell first-letter:uppercase"
                  disabled={!monthInRange(year, index, min, max)}
                  data-autofocus={index === month}
                  aria-pressed={selected ? selected.getFullYear() === year && selected.getMonth() === index : false}
                  aria-current={todayDate.getFullYear() === year && todayDate.getMonth() === index ? "date" : undefined}
                  onClick={() => chooseMonth(index)}
                >
                  {format(new Date(year, index, 1), "LLL", { locale })}
                </button>
              ))}
            </div>
          ) : null}

          {view === "years" ? (
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: YEARS_PER_PAGE }, (_, index) => {
                const candidate = yearPage + index;
                return (
                  <button
                    key={candidate}
                    type="button"
                    className="picker-cell"
                    disabled={!yearInRange(candidate, min, max)}
                    data-autofocus={candidate === year}
                    aria-pressed={selected ? selected.getFullYear() === candidate : false}
                    aria-current={todayDate.getFullYear() === candidate ? "date" : undefined}
                    onClick={() => chooseYear(candidate)}
                  >
                    {candidate}
                  </button>
                );
              })}
            </div>
          ) : null}

          {showToday ? (
            <div className="mt-3 flex justify-end">
              <button type="button" className="btn" disabled={!todayAllowed} onClick={() => choose(today)}>
                {t.picker.today}
              </button>
            </div>
          ) : null}
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      {trigger}
      {popover}
    </>
  );
}

"use client";

import { format } from "date-fns";
import { Check, Flame, ListChecks, Plus, Trash2 } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { parseDayKey, todayKey } from "@/lib/dayKey";
import {
  canTrack,
  completionSummary,
  currentStreak,
  habitHistory,
  isDone,
} from "@/lib/habits";
import type { DayKey, Habit } from "@/lib/types";
import { useI18n } from "@/lib/useI18n";
import { useAppStore } from "@/store/useAppStore";
import { useToastStore } from "@/store/toast";
import { Note, Tile } from "./ui";

type Props = { day: DayKey };

export function HabitsTile({ day }: Props) {
  const { t, locale } = useI18n();
  const habits = useAppStore((state) => state.habits);
  const habitLog = useAppStore((state) => state.habitLog);
  const addHabit = useAppStore((state) => state.addHabit);
  const removeHabit = useAppStore((state) => state.removeHabit);
  const toggleHabit = useAppStore((state) => state.toggleHabit);
  const push = useToastStore((state) => state.push);
  const [title, setTitle] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const inputId = useId();
  const today = todayKey();

  const trackable = habits.filter((habit) => canTrack(habit, day, today));
  const doneCount = trackable.filter((habit) => isDone(habitLog, habit.id, day)).length;

  function note(habit: Habit, done: boolean): string {
    if (day > today) return t.habits.noteFuture;
    if (day < habit.createdAt) {
      return t.habits.noteBefore(format(parseDayKey(habit.createdAt), "d MMM yyyy", { locale }));
    }
    return done ? t.habits.noteDone : t.habits.noteNotDone;
  }

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const habit = addHabit(title, day);
    if (!habit) return;
    setTitle("");
    push(t.habits.added(habit.title));
  }

  function handleToggle(habit: Habit) {
    const result = toggleHabit(habit.id, day);
    if (result === null) return;
    push(result ? t.habits.marked(habit.title) : t.habits.unmarked(habit.title));
  }

  return (
    <Tile kind="habits" icon={ListChecks} title={t.habits.title}>
      <p className="mb-4 text-sm font-semibold" aria-live="polite">
        {trackable.length === 0
          ? t.habits.none
          : t.habits.summary(doneCount, trackable.length, format(parseDayKey(day), "d MMM", { locale }))}
      </p>

      <form onSubmit={handleAdd} className="mb-4 flex gap-2">
        <label htmlFor={inputId} className="sr-only">
          {t.habits.newHabit}
        </label>
        <input
          id={inputId}
          className="input"
          value={title}
          maxLength={60}
          placeholder={t.habits.placeholder}
          onChange={(event) => setTitle(event.target.value)}
        />
        <button type="submit" className="btn btn-solid" disabled={!title.trim()}>
          <Plus size={16} aria-hidden="true" />
          {t.habits.add}
        </button>
      </form>

      {habits.length === 0 ? (
        <Note>{t.habits.empty}</Note>
      ) : (
        <ul className="flex flex-col gap-3">
          {habits.map((habit) => {
            const done = isDone(habitLog, habit.id, day);
            const allowed = canTrack(habit, day, today);
            const history = habitHistory(habit, habitLog, today);
            const summary = completionSummary(history);
            const streak = currentStreak(habit, habitLog, today);
            return (
              <li key={habit.id} className="t-soft rounded-2xl p-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    aria-label={habit.title}
                    className="check"
                    disabled={!allowed}
                    onClick={() => handleToggle(habit)}
                  >
                    {done ? <Check size={22} strokeWidth={3} aria-hidden="true" /> : null}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{habit.title}</p>
                    <p className="t-muted text-xs">{note(habit, done)}</p>
                  </div>
                  <span className="chip" title={t.habits.streak} aria-label={`${t.habits.streak}: ${streak}`}>
                    <Flame size={14} aria-hidden="true" />
                    {streak}
                  </span>
                </div>

                <div
                  className="mt-3 flex gap-[3px]"
                  role="img"
                  aria-label={t.habits.historyAria(summary.done, summary.tracked)}
                >
                  {history.map((entry) => (
                    <span
                      key={entry.day}
                      title={format(parseDayKey(entry.day), "d MMM", { locale })}
                      className={`h-3 flex-1 rounded-sm ${
                        entry.done ? "hist-done" : entry.tracked ? "hist-miss" : "hist-none"
                      } ${entry.day === day ? "outline outline-2 outline-offset-1 outline-current" : ""}`}
                    />
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="t-muted text-xs">{t.habits.last30(summary.done, summary.tracked)}</p>
                  {confirmId === habit.id ? (
                    <span className="flex gap-1.5">
                      <button
                        type="button"
                        className="btn btn-danger !px-3 !py-1 !text-xs"
                        onClick={() => {
                          removeHabit(habit.id);
                          setConfirmId(null);
                          push(t.habits.deleted(habit.title));
                        }}
                      >
                        {t.habits.deleteConfirm}
                      </button>
                      <button type="button" className="btn !px-3 !py-1 !text-xs" onClick={() => setConfirmId(null)}>
                        {t.habits.keep}
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="btn !px-3 !py-1 !text-xs"
                      aria-label={t.habits.deleteAria(habit.title)}
                      onClick={() => setConfirmId(habit.id)}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      {t.habits.delete}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Tile>
  );
}

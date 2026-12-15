import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { applyVote, emptyAdaptation } from "@/lib/adaptation";
import { DICE_HISTORY_LIMIT, rollDie } from "@/lib/dice";
import { todayKey } from "@/lib/dayKey";
import { canTrack, isDone } from "@/lib/habits";
import { createId } from "@/lib/random";
import { drawCard } from "@/lib/tarot";
import type {
  Adaptation,
  Article,
  DayKey,
  DiceRoll,
  Habit,
  HabitLog,
  Lang,
  Profile,
  TarotDraw,
  Vote,
} from "@/lib/types";

export type Theme = "light" | "dark";

type State = {
  profile: Profile | null;
  habits: Habit[];
  habitLog: HabitLog;
  tarot: Record<DayKey, TarotDraw>;
  dice: DiceRoll[];
  adaptation: Adaptation;
  theme: Theme | null;
  language: Lang | null;
};

type Actions = {
  setProfile: (profile: Profile) => void;
  addHabit: (title: string, day: DayKey) => Habit | null;
  removeHabit: (id: string) => void;
  toggleHabit: (id: string, day: DayKey) => boolean | null;
  drawTarot: (day: DayKey) => TarotDraw;
  rollDice: (sides: number) => DiceRoll;
  vote: (article: Article, vote: Vote) => void;
  resetAdaptation: () => void;
  resetAll: () => void;
  setTheme: (theme: Theme) => void;
  setLanguage: (language: Lang) => void;
};

const initialState = (): State => ({
  profile: null,
  habits: [],
  habitLog: {},
  tarot: {},
  dice: [],
  adaptation: emptyAdaptation(),
  theme: null,
  language: null,
});

export const STORAGE_KEY = "myday-state-v1";

export const useAppStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initialState(),

      setProfile: (profile) => set({ profile }),

      addHabit: (title, day) => {
        const clean = title.trim().slice(0, 60);
        if (!clean) return null;
        const today = todayKey();
        const habit: Habit = {
          id: createId(),
          title: clean,
          createdAt: day <= today ? day : today,
        };
        set((state) => ({ habits: [...state.habits, habit] }));
        return habit;
      },

      removeHabit: (id) =>
        set((state) => {
          const habitLog: HabitLog = {};
          for (const [day, ids] of Object.entries(state.habitLog)) {
            const rest = ids.filter((item) => item !== id);
            if (rest.length > 0) habitLog[day] = rest;
          }
          return { habits: state.habits.filter((habit) => habit.id !== id), habitLog };
        }),

      toggleHabit: (id, day) => {
        const state = get();
        const habit = state.habits.find((item) => item.id === id);
        if (!habit || !canTrack(habit, day, todayKey())) return null;
        const done = isDone(state.habitLog, id, day);
        const current = state.habitLog[day] ?? [];
        const updated = done ? current.filter((item) => item !== id) : [...current, id];
        const habitLog = { ...state.habitLog };
        if (updated.length === 0) {
          delete habitLog[day];
        } else {
          habitLog[day] = updated;
        }
        set({ habitLog });
        return !done;
      },

      drawTarot: (day) => {
        const existing = get().tarot[day];
        if (existing) return existing;
        const draw: TarotDraw = { ...drawCard(), drawnAt: new Date().toISOString() };
        set((state) => ({ tarot: { ...state.tarot, [day]: draw } }));
        return draw;
      },

      rollDice: (sides) => {
        const roll: DiceRoll = {
          id: createId(),
          sides,
          result: rollDie(sides),
          at: new Date().toISOString(),
        };
        set((state) => ({ dice: [roll, ...state.dice].slice(0, DICE_HISTORY_LIMIT) }));
        return roll;
      },

      vote: (article, vote) =>
        set((state) => ({ adaptation: applyVote(state.adaptation, article, vote) })),

      resetAdaptation: () => set({ adaptation: emptyAdaptation() }),

      resetAll: () => set({ ...initialState(), theme: get().theme, language: get().language }),

      setTheme: (theme) => set({ theme }),

      setLanguage: (language) => set({ language }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        profile: state.profile,
        habits: state.habits,
        habitLog: state.habitLog,
        tarot: state.tarot,
        dice: state.dice,
        adaptation: state.adaptation,
        theme: state.theme,
        language: state.language,
      }),
    },
  ),
);

export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const unsubscribe = useAppStore.persist.onFinishHydration(() => setHydrated(true));
    void useAppStore.persist.rehydrate();
    return unsubscribe;
  }, []);
  return hydrated;
}

"use client";

import { CalendarDays, ListChecks, Newspaper, Sparkles, type LucideIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { todayKey } from "@/lib/dayKey";
import { useI18n } from "@/lib/useI18n";
import { getZodiac } from "@/lib/zodiac";
import { useAppStore, useHydrated } from "@/store/useAppStore";
import { useToastStore } from "@/store/toast";
import { AdaptationTile } from "./AdaptationTile";
import { CalendarTile } from "./CalendarTile";
import { Controls } from "./Controls";
import { DayBar } from "./DayBar";
import { DiceTile } from "./DiceTile";
import { HabitsTile } from "./HabitsTile";
import { HoroscopeTile } from "./HoroscopeTile";
import { NewsTile } from "./NewsTile";
import { ProfileForm } from "./ProfileForm";
import { ProfileTile } from "./ProfileTile";
import { TarotTile } from "./TarotTile";
import { Toaster } from "./ui";

type TabId = "today" | "habits" | "news" | "fun";

const TAB_ICONS: { id: TabId; icon: LucideIcon }[] = [
  { id: "today", icon: CalendarDays },
  { id: "habits", icon: ListChecks },
  { id: "news", icon: Newspaper },
  { id: "fun", icon: Sparkles },
];

function Pane({ tab, active, children }: { tab: TabId; active: TabId; children: ReactNode }) {
  return <div className={active === tab ? "block" : "hidden lg:block"}>{children}</div>;
}

function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center" aria-busy="true">
      <span className="skeleton h-4 w-4 rounded-full" style={{ background: "currentColor", opacity: 0.4 }} />
    </div>
  );
}

function currentTheme(stored: "light" | "dark" | null): "light" | "dark" {
  if (stored) return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function Dashboard() {
  const hydrated = useHydrated();
  const { t, lang } = useI18n();
  const profile = useAppStore((state) => state.profile);
  const theme = useAppStore((state) => state.theme);
  const setProfile = useAppStore((state) => state.setProfile);
  const push = useToastStore((state) => state.push);
  const [day, setDay] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("today");

  useEffect(() => {
    setDay(todayKey());
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = currentTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  if (!hydrated || !day) return <Loading />;

  const today = todayKey();
  const resolvedTheme = currentTheme(theme);

  if (!profile) {
    return (
      <>
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-4 py-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h1 className="text-5xl font-extrabold leading-none tracking-tighter">My Day</h1>
            <Controls resolvedTheme={resolvedTheme} />
          </div>
          <p className="text-lg leading-relaxed opacity-80">{t.onboarding.intro}</p>
          <div className="tile tile-profile">
            <ProfileForm
              submitLabel={t.onboarding.submit}
              onSubmit={(next) => {
                setProfile(next);
                push(t.onboarding.welcome(next.name));
              }}
            />
          </div>
        </main>
        <Toaster />
      </>
    );
  }

  const sign = getZodiac(profile.birthDate);
  const tabLabels: Record<TabId, string> = {
    today: t.nav.today,
    habits: t.nav.habits,
    news: t.nav.news,
    fun: t.nav.fun,
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-page/90 backdrop-blur">
        <div className="mx-auto max-w-[1400px] px-4 pb-3 pt-4 lg:px-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-3xl font-extrabold leading-none tracking-tighter">My Day</h1>
            <Controls resolvedTheme={resolvedTheme} />
          </div>
          <DayBar day={day} today={today} onChange={setDay} />
        </div>
      </header>

      <main className="mx-auto flex max-w-[1400px] flex-col gap-4 px-4 pb-28 pt-2 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start lg:gap-5 lg:px-8 lg:pb-12">
        <div className="contents lg:flex lg:flex-col lg:gap-5">
          <Pane tab="today" active={tab}>
            <ProfileTile profile={profile} today={today} />
          </Pane>
          <Pane tab="today" active={tab}>
            <CalendarTile day={day} today={today} birthDate={profile.birthDate} onSelect={setDay} />
          </Pane>
          <Pane tab="today" active={tab}>
            <HoroscopeTile day={day} sign={sign} />
          </Pane>
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-5">
          <Pane tab="news" active={tab}>
            <NewsTile profile={profile} />
          </Pane>
          <Pane tab="news" active={tab}>
            <AdaptationTile />
          </Pane>
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-5">
          <Pane tab="habits" active={tab}>
            <HabitsTile day={day} />
          </Pane>
          <Pane tab="fun" active={tab}>
            <TarotTile day={day} />
          </Pane>
          <Pane tab="fun" active={tab}>
            <DiceTile />
          </Pane>
        </div>
      </main>

      <nav
        aria-label={t.nav.label}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-current/15 bg-page lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <ul className="grid grid-cols-4">
          {TAB_ICONS.map(({ id, icon: Icon }) => (
            <li key={id}>
              <button
                type="button"
                aria-current={tab === id ? "page" : undefined}
                className={`flex w-full flex-col items-center gap-1 px-2 py-2.5 text-xs font-bold ${
                  tab === id ? "bg-page-ink text-page" : "opacity-70"
                }`}
                onClick={() => {
                  setTab(id);
                  window.scrollTo({ top: 0 });
                }}
              >
                <Icon size={20} aria-hidden="true" />
                {tabLabels[id]}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <Toaster />
    </>
  );
}

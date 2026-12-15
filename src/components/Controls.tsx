"use client";

import { Languages, Moon, Sun } from "lucide-react";
import type { Lang } from "@/lib/types";
import { useI18n } from "@/lib/useI18n";
import { useAppStore } from "@/store/useAppStore";

type Props = { resolvedTheme: "light" | "dark" };

export function Controls({ resolvedTheme }: Props) {
  const { t, lang } = useI18n();
  const setTheme = useAppStore((state) => state.setTheme);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const dark = resolvedTheme === "dark";

  const options: { id: Lang; short: string; name: string }[] = [
    { id: "en", short: "EN", name: t.toggles.english },
    { id: "ru", short: "RU", name: t.toggles.russian },
  ];

  return (
    <div className="flex items-center gap-2">
      <div
        role="group"
        aria-label={t.toggles.language}
        className="inline-flex items-center gap-1 rounded-full border border-current/30 p-1"
      >
        <Languages size={16} aria-hidden="true" className="mx-1 opacity-70" />
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={lang === option.id}
            aria-label={option.name}
            className={`rounded-full px-3 py-1 text-sm font-bold ${
              lang === option.id ? "bg-page-ink text-page" : "opacity-70 hover:opacity-100"
            }`}
            onClick={() => setLanguage(option.id)}
          >
            {option.short}
          </button>
        ))}
      </div>
      <button
        type="button"
        aria-label={dark ? t.toggles.toLight : t.toggles.toDark}
        title={dark ? t.toggles.toLight : t.toggles.toDark}
        className="grid h-10 w-10 place-items-center rounded-full border border-current/30 opacity-80 hover:opacity-100"
        onClick={() => setTheme(dark ? "light" : "dark")}
      >
        {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      </button>
    </div>
  );
}

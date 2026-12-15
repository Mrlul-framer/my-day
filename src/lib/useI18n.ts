import { enUS, ru as ruLocale, type Locale } from "date-fns/locale";
import { en } from "./i18n/en";
import type { Dict } from "./i18n/en";
import { ru } from "./i18n/ru";
import type { Lang } from "./types";
import { useAppStore } from "@/store/useAppStore";

export const DICTIONARIES: Record<Lang, Dict> = { en, ru };
export const LOCALES: Record<Lang, Locale> = { en: enUS, ru: ruLocale };

export function detectLanguage(): Lang {
  if (typeof navigator === "undefined") return "en";
  return navigator.language?.toLowerCase().startsWith("ru") ? "ru" : "en";
}

export function useI18n(): { lang: Lang; t: Dict; locale: Locale } {
  const stored = useAppStore((state) => state.language);
  const lang = stored ?? detectLanguage();
  return { lang, t: DICTIONARIES[lang], locale: LOCALES[lang] };
}

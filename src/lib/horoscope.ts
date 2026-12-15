import en from "@/data/horoscope.en.json";
import ru from "@/data/horoscope.ru.json";
import { seededPicker } from "./seed";
import type { DayKey, Lang, Zodiac } from "./types";

export const HOROSCOPE_DATA: Record<Lang, typeof en> = { en, ru };

export type Horoscope = {
  text: string;
  mood: string;
  luckyNumber: number;
  luckyColor: string;
};

export function generateHoroscope(sign: Zodiac, day: DayKey, lang: Lang = "en"): Horoscope {
  const data = HOROSCOPE_DATA[lang];
  const picker = seededPicker(`${sign.id}|${day}|horoscope`);
  const opening = picker.pick(data.openings[sign.element]);
  const middle = picker.pick(data.middles);
  const closing = picker.pick(data.closings);
  return {
    text: `${opening} ${middle} ${closing}`,
    mood: picker.pick(data.moods),
    luckyNumber: picker.int(1, 99),
    luckyColor: picker.pick(data.colors),
  };
}

export function generateIntention(sign: Zodiac, day: DayKey, lang: Lang = "en"): string {
  return seededPicker(`${sign.id}|${day}|intention`).pick(HOROSCOPE_DATA[lang].intentions);
}

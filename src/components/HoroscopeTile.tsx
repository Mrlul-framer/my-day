"use client";

import { format } from "date-fns";
import { MoonStar } from "lucide-react";
import { generateHoroscope, generateIntention } from "@/lib/horoscope";
import { parseDayKey } from "@/lib/dayKey";
import type { DayKey, Zodiac } from "@/lib/types";
import { useI18n } from "@/lib/useI18n";
import { Note, Tile } from "./ui";

type Props = { day: DayKey; sign: Zodiac };

export function HoroscopeTile({ day, sign }: Props) {
  const { t, lang, locale } = useI18n();
  const horoscope = generateHoroscope(sign, day, lang);
  const intention = generateIntention(sign, day, lang);
  const dateLabel = format(parseDayKey(day), "d MMMM", { locale });

  return (
    <Tile kind="horoscope" icon={MoonStar} title={t.horoscope.title} entertainment>
      <p className="text-sm font-semibold">
        <span aria-hidden="true" className="mr-1 text-lg">
          {sign.symbol}
        </span>
        {t.horoscope.signOn(t.zodiac[sign.id].name, dateLabel)}
      </p>
      <p className="mt-3 text-lg leading-relaxed">{horoscope.text}</p>

      <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
        <div className="t-soft rounded-xl p-2.5">
          <dt className="t-muted text-xs">{t.horoscope.mood}</dt>
          <dd className="font-bold">{horoscope.mood}</dd>
        </div>
        <div className="t-soft rounded-xl p-2.5">
          <dt className="t-muted text-xs">{t.horoscope.luckyNumber}</dt>
          <dd className="font-bold tabular-nums">{horoscope.luckyNumber}</dd>
        </div>
        <div className="t-soft rounded-xl p-2.5">
          <dt className="t-muted text-xs">{t.horoscope.luckyColor}</dt>
          <dd className="font-bold">{horoscope.luckyColor}</dd>
        </div>
      </dl>

      <div className="mt-4 rounded-2xl border-2 border-[var(--t-accent)] p-3">
        <p className="text-sm font-bold">{t.horoscope.intention}</p>
        <p className="mt-1 text-lg font-semibold leading-snug">{intention}</p>
      </div>

      <div className="mt-4">
        <Note>{t.horoscope.note}</Note>
      </div>
    </Tile>
  );
}

"use client";

import { format } from "date-fns";
import { Sparkles, WandSparkles } from "lucide-react";
import { parseDayKey } from "@/lib/dayKey";
import { getCard, TAROT_SPREAD_SIZE } from "@/lib/tarot";
import type { DayKey } from "@/lib/types";
import { useI18n } from "@/lib/useI18n";
import { useAppStore } from "@/store/useAppStore";
import { useToastStore } from "@/store/toast";
import { Note, Tile } from "./ui";

export function TarotTile({ day }: { day: DayKey }) {
  const { t, lang, locale } = useI18n();
  const draw = useAppStore((state) => state.tarot[day]);
  const drawTarot = useAppStore((state) => state.drawTarot);
  const push = useToastStore((state) => state.push);
  const label = format(parseDayKey(day), "d MMMM", { locale });
  const card = draw ? getCard(draw.cardId, lang) : null;

  return (
    <Tile kind="tarot" icon={WandSparkles} title={t.tarot.title} entertainment>
      {draw && card ? (
        <div key={`${day}-${draw.drawnAt}`} className="card-face">
          <div className="flex gap-4">
            <div
              className="flex aspect-[2/3] w-24 flex-none flex-col items-center justify-between rounded-xl border-2 border-[var(--t-accent)] p-2 text-center"
              style={{ transform: draw.reversed ? "rotate(180deg)" : undefined }}
            >
              <span className="text-lg font-extrabold">{card.numeral}</span>
              <Sparkles size={26} aria-hidden="true" />
              <span className="text-[0.7rem] font-bold leading-tight">{card.name}</span>
            </div>
            <div className="min-w-0">
              <p className="text-xl font-extrabold leading-tight">{card.name}</p>
              <p className="chip mt-2">{draw.reversed ? t.tarot.reversed : t.tarot.upright}</p>
              <p className="mt-2 leading-relaxed">{draw.reversed ? card.reversed : card.upright}</p>
            </div>
          </div>
          <p className="t-muted mt-3 text-xs">
            {t.tarot.drawnAt(label, format(Date.parse(draw.drawnAt), "HH:mm", { locale }))}
          </p>
        </div>
      ) : (
        <div>
          <p className="mb-3 text-sm font-semibold">{t.tarot.choose(label)}</p>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: TAROT_SPREAD_SIZE }).map((_, index) => (
              <button
                key={index}
                type="button"
                className="card-back"
                aria-label={t.tarot.backAria(index + 1, TAROT_SPREAD_SIZE)}
                onClick={() => {
                  drawTarot(day);
                  push(t.tarot.revealed(label));
                }}
              />
            ))}
          </div>
        </div>
      )}
      <div className="mt-4">
        <Note>{t.tarot.note}</Note>
      </div>
    </Tile>
  );
}

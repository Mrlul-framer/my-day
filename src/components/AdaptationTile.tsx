"use client";

import { format } from "date-fns";
import { RotateCcw, SlidersHorizontal, ThumbsDown, ThumbsUp, Undo2 } from "lucide-react";
import { useState } from "react";
import { DELTAS, LIMITS } from "@/lib/adaptation";
import { SOURCES, sourceName } from "@/lib/feeds";
import { INTERESTS } from "@/lib/interests";
import { WEIGHTS } from "@/lib/ranking";
import { useI18n } from "@/lib/useI18n";
import { useAppStore } from "@/store/useAppStore";
import { useToastStore } from "@/store/toast";
import { formatSigned, Note, Tile } from "./ui";

function Bar({ label, value }: { label: string; value: number }) {
  const { t } = useI18n();
  const width = (Math.abs(value) / LIMITS.max) * 50;
  const positive = value >= 0;
  return (
    <div className="grid grid-cols-[6.5rem_1fr_3.2rem] items-center gap-2 text-sm">
      <span className="truncate font-semibold">{label}</span>
      <div
        className="t-soft relative h-3 rounded-full"
        role="img"
        aria-label={t.adaptation.barAria(label, formatSigned(value), LIMITS.min, LIMITS.max)}
      >
        <span
          className="absolute bottom-0 top-0 rounded-full"
          style={{
            left: positive ? "50%" : `${50 - width}%`,
            width: `${width}%`,
            background: positive ? "var(--t-accent)" : "#d64550",
          }}
        />
        <span className="absolute -bottom-0.5 -top-0.5 left-1/2 w-px bg-current opacity-50" />
      </div>
      <span className="text-right tabular-nums">{formatSigned(value)}</span>
    </div>
  );
}

export function AdaptationTile() {
  const { t, locale } = useI18n();
  const adaptation = useAppStore((state) => state.adaptation);
  const resetAdaptation = useAppStore((state) => state.resetAdaptation);
  const push = useToastStore((state) => state.push);
  const [confirming, setConfirming] = useState(false);

  const words = Object.entries(adaptation.keyword)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]) || a[0].localeCompare(b[0]))
    .slice(0, 8);
  const voteCount = Object.keys(adaptation.votes).length;
  const empty = voteCount === 0 && adaptation.log.length === 0;

  return (
    <Tile
      kind="adapt"
      icon={SlidersHorizontal}
      title={t.adaptation.title}
      actions={
        confirming ? (
          <div className="flex gap-1.5">
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                resetAdaptation();
                setConfirming(false);
                push(t.adaptation.resetDone);
              }}
            >
              {t.adaptation.confirmReset}
            </button>
            <button type="button" className="btn" onClick={() => setConfirming(false)}>
              {t.common.cancel}
            </button>
          </div>
        ) : (
          <button type="button" className="btn" disabled={empty} onClick={() => setConfirming(true)}>
            <RotateCcw size={15} aria-hidden="true" />
            {t.adaptation.reset}
          </button>
        )
      }
    >
      <div className="t-soft mb-5 rounded-2xl p-3 text-sm leading-relaxed">
        <p className="font-bold">{t.adaptation.rulesTitle}</p>
        <p className="mt-1">
          {t.adaptation.rulesStart(formatSigned(WEIGHTS.interest), formatSigned(WEIGHTS.freshnessMax))}
        </p>
        <p className="mt-1">
          {t.adaptation.rulesUp(
            formatSigned(DELTAS.up.category),
            formatSigned(DELTAS.up.source),
            formatSigned(DELTAS.up.keyword),
          )}
        </p>
        <p className="mt-1">
          {t.adaptation.rulesDown(
            formatSigned(DELTAS.down.category),
            formatSigned(DELTAS.down.source),
            formatSigned(DELTAS.down.keyword),
            LIMITS.min,
            LIMITS.max,
          )}
        </p>
      </div>

      {empty ? (
        <Note>{t.adaptation.empty}</Note>
      ) : (
        <div className="flex flex-col gap-5">
          <section aria-label={t.adaptation.topics} className="flex flex-col gap-2">
            <h3 className="text-sm font-bold">{t.adaptation.topics}</h3>
            {INTERESTS.map((interest) => (
              <Bar key={interest.id} label={t.interests[interest.id]} value={adaptation.category[interest.id] ?? 0} />
            ))}
          </section>

          <section aria-label={t.adaptation.publishers} className="flex flex-col gap-2">
            <h3 className="text-sm font-bold">{t.adaptation.publishers}</h3>
            {Object.keys(SOURCES).map((id) => (
              <Bar key={id} label={sourceName(id)} value={adaptation.source[id] ?? 0} />
            ))}
          </section>

          <section aria-label={t.adaptation.words} className="flex flex-col gap-2">
            <h3 className="text-sm font-bold">{t.adaptation.words}</h3>
            {words.length === 0 ? (
              <Note>{t.adaptation.noWords}</Note>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {words.map(([word, value]) => (
                  <li key={word} className="chip">
                    {word} <b className="tabular-nums">{formatSigned(value)}</b>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-label={t.adaptation.recent(voteCount)} className="flex flex-col gap-2">
            <h3 className="text-sm font-bold">{t.adaptation.recent(voteCount)}</h3>
            <ol className="flex flex-col gap-2">
              {adaptation.log.map((signal) => (
                <li key={signal.id} className="t-soft rounded-xl p-2.5 text-sm">
                  <p className="flex items-start gap-2 font-semibold">
                    {signal.action === "up" ? (
                      <ThumbsUp size={15} aria-hidden="true" className="mt-0.5 flex-none" />
                    ) : signal.action === "down" ? (
                      <ThumbsDown size={15} aria-hidden="true" className="mt-0.5 flex-none" />
                    ) : (
                      <Undo2 size={15} aria-hidden="true" className="mt-0.5 flex-none" />
                    )}
                    <span className="line-clamp-2">{signal.title}</span>
                  </p>
                  <p className="t-muted mt-0.5 text-xs">
                    {signal.action === "cleared" ? t.adaptation.removed : t.adaptation.added},{" "}
                    {format(Date.parse(signal.at), "HH:mm", { locale })}. {t.interests[signal.category]}{" "}
                    {formatSigned(signal.categoryDelta)}, {sourceName(signal.sourceId)}{" "}
                    {formatSigned(signal.sourceDelta)}
                    {signal.keywords.length > 0 ? `, ${t.adaptation.wordsPrefix}: ${signal.keywords.join(", ")}` : ""}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
    </Tile>
  );
}

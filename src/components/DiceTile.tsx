"use client";

import { format } from "date-fns";
import { Dices, Sparkles, Trophy } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { DICE_SIDES, winTier } from "@/lib/dice";
import type { DiceRoll } from "@/lib/types";
import { useI18n } from "@/lib/useI18n";
import { useAppStore } from "@/store/useAppStore";
import { useToastStore } from "@/store/toast";
import { Note, Tile } from "./ui";

const CONFETTI_COLORS = ["#ff3d71", "#2d5bff", "#1f9d55", "#8a2be2", "#ff9f1c", "#ffffff"];

function Confetti({ count, radius }: { count: number; radius: number }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      {Array.from({ length: count }).map((_, index) => {
        const angle = (index / count) * Math.PI * 2;
        const distance = radius * (index % 2 === 0 ? 1 : 0.7);
        const style = {
          "--dx": `${Math.round(Math.cos(angle) * distance)}px`,
          "--dy": `${Math.round(Math.sin(angle) * distance)}px`,
          "--rot": `${(index * 97) % 360}deg`,
          "--delay": `${(index % 5) * 30}ms`,
          "--c": CONFETTI_COLORS[index % CONFETTI_COLORS.length],
        } as CSSProperties;
        return <span key={index} className="confetti" style={style} />;
      })}
    </span>
  );
}

export function DiceTile() {
  const { t, locale } = useI18n();
  const history = useAppStore((state) => state.dice);
  const rollDice = useAppStore((state) => state.rollDice);
  const push = useToastStore((state) => state.push);
  const [sides, setSides] = useState<number>(6);
  const [current, setCurrent] = useState<DiceRoll | null>(null);

  const tier = current ? winTier(current.result, current.sides) : null;

  function handleRoll() {
    const roll = rollDice(sides);
    const result = winTier(roll.result, roll.sides);
    setCurrent(roll);
    if (result === "max") {
      push(t.dice.rolledMax(roll.sides, roll.result));
    } else if (result === "near") {
      push(t.dice.rolledNear(roll.sides, roll.result));
    } else {
      push(t.dice.rolled(roll.sides, roll.result));
    }
  }

  return (
    <Tile kind="dice" icon={Dices} title={t.dice.title} entertainment>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t.dice.sides}>
        {DICE_SIDES.map((value) => (
          <button key={value} type="button" className="chip" aria-pressed={sides === value} onClick={() => setSides(value)}>
            d{value}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div className="relative flex-none">
          <div
            className={`grid h-24 w-24 place-items-center rounded-2xl border-4 border-[var(--t-accent)] ${
              tier === "max" ? "die-max" : tier === "near" ? "die-near" : ""
            }`}
            aria-live="polite"
          >
            {current ? (
              <span key={current.id} className="die-face text-5xl font-extrabold leading-none tabular-nums">
                {current.result}
              </span>
            ) : (
              <span className="t-muted text-3xl leading-none" aria-label={t.dice.none}>
                ?
              </span>
            )}
          </div>
          {current && tier ? (
            <Confetti key={current.id} count={tier === "max" ? 18 : 8} radius={tier === "max" ? 70 : 48} />
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col items-start gap-3">
          <button type="button" className="btn btn-solid" onClick={handleRoll}>
            <Dices size={16} aria-hidden="true" />
            {t.dice.roll(sides)}
          </button>
          {current && tier ? (
            <p key={current.id} role="status" className="win-badge">
              {tier === "max" ? (
                <Trophy size={16} aria-hidden="true" />
              ) : (
                <Sparkles size={16} aria-hidden="true" />
              )}
              {tier === "max" ? t.dice.maxRoll : t.dice.nearMax}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-sm font-semibold">{t.dice.last}</p>
        {history.length === 0 ? (
          <Note>{t.dice.noRolls}</Note>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {history.map((roll) => (
              <li key={roll.id} className="chip" title={format(Date.parse(roll.at), "d MMM, HH:mm", { locale })}>
                d{roll.sides}: <b className="tabular-nums">{roll.result}</b>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4">
        <Note>{t.dice.note}</Note>
      </div>
    </Tile>
  );
}

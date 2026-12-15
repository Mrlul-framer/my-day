"use client";

import { format } from "date-fns";
import { Dices } from "lucide-react";
import { useState } from "react";
import { DICE_SIDES } from "@/lib/dice";
import type { DiceRoll } from "@/lib/types";
import { useI18n } from "@/lib/useI18n";
import { useAppStore } from "@/store/useAppStore";
import { useToastStore } from "@/store/toast";
import { Note, Tile } from "./ui";

export function DiceTile() {
  const { t, locale } = useI18n();
  const history = useAppStore((state) => state.dice);
  const rollDice = useAppStore((state) => state.rollDice);
  const push = useToastStore((state) => state.push);
  const [sides, setSides] = useState<number>(6);
  const [current, setCurrent] = useState<DiceRoll | null>(null);

  function handleRoll() {
    const roll = rollDice(sides);
    setCurrent(roll);
    push(t.dice.rolled(roll.sides, roll.result));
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
        <div
          className="grid h-24 w-24 flex-none place-items-center rounded-2xl border-4 border-[var(--t-accent)]"
          aria-live="polite"
        >
          {current ? (
            <span key={current.id} className="die-face text-5xl font-extrabold tabular-nums">
              {current.result}
            </span>
          ) : (
            <span className="t-muted text-3xl" aria-label={t.dice.none}>
              ?
            </span>
          )}
        </div>
        <button type="button" className="btn btn-solid" onClick={handleRoll}>
          <Dices size={16} aria-hidden="true" />
          {t.dice.roll(sides)}
        </button>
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

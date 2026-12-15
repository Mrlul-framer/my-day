import en from "@/data/tarot.en.json";
import ru from "@/data/tarot.ru.json";
import { randomInt } from "./random";
import type { Lang, TarotCard } from "./types";

export const TAROT_DECKS: Record<Lang, TarotCard[]> = { en, ru };
export const TAROT_SIZE = 22;
export const TAROT_SPREAD_SIZE = 5;

export function getCard(id: number, lang: Lang): TarotCard {
  const deck = TAROT_DECKS[lang];
  return deck.find((card) => card.id === id) ?? deck[0];
}

export function drawCard(): { cardId: number; reversed: boolean } {
  return {
    cardId: randomInt(TAROT_SIZE),
    reversed: randomInt(100) < 35,
  };
}

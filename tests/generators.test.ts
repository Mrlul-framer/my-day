import { describe, expect, it } from "vitest";
import { DICE_SIDES, rollDie } from "@/lib/dice";
import { generateHoroscope, generateIntention } from "@/lib/horoscope";
import { TAROT_DECKS, TAROT_SIZE, drawCard, getCard } from "@/lib/tarot";
import { getZodiac } from "@/lib/zodiac";

const sign = getZodiac("1998-05-20");

describe("horoscope", () => {
  it("is stable for the same sign and day", () => {
    expect(generateHoroscope(sign, "2026-12-14")).toEqual(generateHoroscope(sign, "2026-12-14"));
    expect(generateIntention(sign, "2026-12-14")).toBe(generateIntention(sign, "2026-12-14"));
  });

  it("varies across days", () => {
    const texts = new Set<string>();
    for (let day = 1; day <= 28; day += 1) {
      texts.add(generateHoroscope(sign, `2026-12-${String(day).padStart(2, "0")}`).text);
    }
    expect(texts.size).toBeGreaterThan(5);
  });
});

describe("tarot", () => {
  it("has the 22 major arcana with unique ids", () => {
    for (const lang of ["en", "ru"] as const) {
      expect(TAROT_DECKS[lang]).toHaveLength(TAROT_SIZE);
      expect(new Set(TAROT_DECKS[lang].map((card) => card.id)).size).toBe(TAROT_SIZE);
    }
  });

  it("draws valid cards", () => {
    for (let index = 0; index < 50; index += 1) {
      const draw = drawCard();
      expect(getCard(draw.cardId, "ru").id).toBe(draw.cardId);
    }
  });
});

describe("dice", () => {
  it("rolls inside the range for every die", () => {
    for (const sides of DICE_SIDES) {
      for (let index = 0; index < 200; index += 1) {
        const result = rollDie(sides);
        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(sides);
      }
    }
  });

  it("reaches both ends of a d6", () => {
    const seen = new Set<number>();
    for (let index = 0; index < 500; index += 1) seen.add(rollDie(6));
    expect(seen.has(1)).toBe(true);
    expect(seen.has(6)).toBe(true);
  });
});

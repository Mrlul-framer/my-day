import { describe, expect, it } from "vitest";
import { en } from "@/lib/i18n/en";
import { enPlural, ruPlural } from "@/lib/i18n/plural";
import { ru } from "@/lib/i18n/ru";
import { HOROSCOPE_DATA } from "@/lib/horoscope";
import { INTEREST_IDS } from "@/lib/interests";
import { TAROT_DECKS } from "@/lib/tarot";

function shape(value: unknown): unknown {
  if (typeof value === "function") return "function";
  if (typeof value === "string") return "string";
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, shape(item)]),
    );
  }
  return typeof value;
}

describe("dictionaries", () => {
  it("have identical keys in English and Russian", () => {
    expect(shape(ru)).toEqual(shape(en));
  });

  it("translate every interest and zodiac sign", () => {
    for (const id of INTEREST_IDS) {
      expect(ru.interests[id].length).toBeGreaterThan(0);
    }
    expect(Object.keys(ru.zodiac).sort()).toEqual(Object.keys(en.zodiac).sort());
  });

  it("do not leave Russian strings empty", () => {
    expect(ru.news.interesting).not.toBe("");
    expect(ru.profile.greeting("Али")).toContain("Али");
  });
});

describe("plurals", () => {
  it("handles Russian forms", () => {
    const form = (n: number) => ruPlural(n, "день", "дня", "дней");
    expect([1, 2, 5, 11, 12, 14, 21, 22, 25, 101, 111].map(form)).toEqual([
      "день",
      "дня",
      "дней",
      "дней",
      "дней",
      "дней",
      "день",
      "дня",
      "дней",
      "день",
      "дней",
    ]);
  });

  it("handles English forms", () => {
    expect(enPlural(1, "day", "days")).toBe("day");
    expect(enPlural(0, "day", "days")).toBe("days");
    expect(enPlural(2, "day", "days")).toBe("days");
  });
});

describe("localized content", () => {
  it("keeps horoscope lists the same length so a day maps to the same choice", () => {
    const a = HOROSCOPE_DATA.en;
    const b = HOROSCOPE_DATA.ru;
    expect(b.middles).toHaveLength(a.middles.length);
    expect(b.closings).toHaveLength(a.closings.length);
    expect(b.intentions).toHaveLength(a.intentions.length);
    expect(b.colors).toHaveLength(a.colors.length);
    expect(b.moods).toHaveLength(a.moods.length);
    for (const element of ["fire", "earth", "air", "water"] as const) {
      expect(b.openings[element]).toHaveLength(a.openings[element].length);
    }
  });

  it("keeps tarot decks aligned by id", () => {
    expect(TAROT_DECKS.ru.map((card) => card.id)).toEqual(TAROT_DECKS.en.map((card) => card.id));
  });
});

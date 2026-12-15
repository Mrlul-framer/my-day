import type { DayKey, Zodiac } from "./types";

type SignRule = Zodiac & { from: number };

const SIGNS: SignRule[] = [
  { id: "aquarius", symbol: "♒\uFE0E", element: "air", from: 120 },
  { id: "pisces", symbol: "♓\uFE0E", element: "water", from: 219 },
  { id: "aries", symbol: "♈\uFE0E", element: "fire", from: 321 },
  { id: "taurus", symbol: "♉\uFE0E", element: "earth", from: 420 },
  { id: "gemini", symbol: "♊\uFE0E", element: "air", from: 521 },
  { id: "cancer", symbol: "♋\uFE0E", element: "water", from: 621 },
  { id: "leo", symbol: "♌\uFE0E", element: "fire", from: 723 },
  { id: "virgo", symbol: "♍\uFE0E", element: "earth", from: 823 },
  { id: "libra", symbol: "♎\uFE0E", element: "air", from: 923 },
  { id: "scorpio", symbol: "♏\uFE0E", element: "water", from: 1023 },
  { id: "sagittarius", symbol: "♐\uFE0E", element: "fire", from: 1122 },
  { id: "capricorn", symbol: "♑\uFE0E", element: "earth", from: 1222 },
];

export function getZodiac(birth: DayKey): Zodiac {
  const month = Number(birth.slice(5, 7));
  const day = Number(birth.slice(8, 10));
  const value = month * 100 + day;
  let found = SIGNS[SIGNS.length - 1];
  for (const sign of SIGNS) {
    if (value >= sign.from) found = sign;
  }
  if (value < SIGNS[0].from) found = SIGNS[SIGNS.length - 1];
  return { id: found.id, symbol: found.symbol, element: found.element };
}

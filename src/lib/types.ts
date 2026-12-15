import type { InterestId } from "./interests";

export type DayKey = string;

export type Lang = "en" | "ru";

export type Profile = {
  name: string;
  birthDate: DayKey;
  interests: InterestId[];
};

export type Habit = {
  id: string;
  title: string;
  createdAt: DayKey;
};

export type HabitLog = Record<DayKey, string[]>;

export type TarotDraw = {
  cardId: number;
  reversed: boolean;
  drawnAt: string;
};

export type DiceRoll = {
  id: string;
  sides: number;
  result: number;
  at: string;
};

export type Article = {
  id: string;
  title: string;
  link: string;
  source: string;
  sourceId: string;
  category: InterestId;
  publishedAt: string | null;
  summary: string;
};

export type NewsError = {
  feedId: string;
};

export type NewsPayload = {
  articles: Article[];
  errors: NewsError[];
  fetchedAt: string;
};

export type Vote = "up" | "down";

export type VoteRecord = {
  vote: Vote;
  title: string;
  category: InterestId;
  sourceId: string;
  applied: {
    category: number;
    source: number;
    keywords: Record<string, number>;
  };
};

export type Signal = {
  id: string;
  at: string;
  title: string;
  action: Vote | "cleared";
  category: InterestId;
  sourceId: string;
  categoryDelta: number;
  sourceDelta: number;
  keywords: string[];
};

export type Adaptation = {
  category: Record<string, number>;
  source: Record<string, number>;
  keyword: Record<string, number>;
  votes: Record<string, VoteRecord>;
  log: Signal[];
};

export type ReasonKind =
  | "interest"
  | "keyword"
  | "category"
  | "source"
  | "words"
  | "fresh"
  | "disliked";

export type Reason = {
  kind: ReasonKind;
  value: number;
  category?: InterestId;
  sourceId?: string;
  words?: string[];
  hours?: number;
};

export type RankedArticle = {
  article: Article;
  score: number;
  reasons: Reason[];
  vote: Vote | null;
};

export type Zodiac = {
  id: string;
  symbol: string;
  element: "fire" | "earth" | "air" | "water";
};

export type TarotCard = {
  id: number;
  numeral: string;
  name: string;
  upright: string;
  reversed: string;
};

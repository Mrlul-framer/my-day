import { LIMITS } from "./adaptation";
import { getInterest } from "./interests";
import { tokenize } from "./text";
import type { Adaptation, Article, Profile, RankedArticle, Reason } from "./types";

export const WEIGHTS = {
  interest: 2,
  keywordEach: 0.5,
  keywordMax: 1.5,
  freshnessMax: 1,
  freshnessHours: 48,
} as const;

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function clamp(value: number): number {
  return Math.min(LIMITS.max, Math.max(LIMITS.min, value));
}

function freshness(article: Article, now: Date): { value: number; hours: number } {
  if (!article.publishedAt) return { value: 0, hours: 0 };
  const hours = Math.max(0, (now.getTime() - Date.parse(article.publishedAt)) / 3600000);
  const value = Math.max(0, WEIGHTS.freshnessMax * (1 - hours / WEIGHTS.freshnessHours));
  return { value: round(value), hours: Math.round(hours) };
}

function scoreArticle(
  article: Article,
  profile: Profile,
  adaptation: Adaptation,
  now: Date,
): RankedArticle {
  const reasons: Reason[] = [];
  const tokens = new Set(tokenize(article.title));
  const vote = adaptation.votes[article.id]?.vote ?? null;

  if (profile.interests.includes(article.category)) {
    reasons.push({ kind: "interest", value: WEIGHTS.interest, category: article.category });
  }

  const matched = new Set<string>();
  for (const interestId of profile.interests) {
    for (const keyword of getInterest(interestId)?.keywords ?? []) {
      if (tokens.has(keyword)) matched.add(keyword);
    }
  }
  if (matched.size > 0) {
    reasons.push({
      kind: "keyword",
      value: Math.min(WEIGHTS.keywordMax, round(matched.size * WEIGHTS.keywordEach)),
      words: [...matched].slice(0, 3),
    });
  }

  const categoryAdjust = adaptation.category[article.category] ?? 0;
  if (categoryAdjust !== 0) {
    reasons.push({ kind: "category", value: categoryAdjust, category: article.category });
  }

  const sourceAdjust = adaptation.source[article.sourceId] ?? 0;
  if (sourceAdjust !== 0) {
    reasons.push({ kind: "source", value: sourceAdjust, sourceId: article.sourceId });
  }

  let wordTotal = 0;
  const words: string[] = [];
  for (const token of tokens) {
    const adjust = adaptation.keyword[token];
    if (adjust) {
      wordTotal += adjust;
      words.push(token);
    }
  }
  if (words.length > 0) {
    reasons.push({ kind: "words", value: round(clamp(wordTotal)), words: words.slice(0, 3) });
  }

  const fresh = freshness(article, now);
  if (fresh.value >= 0.05) {
    reasons.push({ kind: "fresh", value: fresh.value, hours: fresh.hours });
  }

  if (vote === "down") {
    reasons.push({ kind: "disliked", value: 0 });
  }

  const score = round(reasons.reduce((sum, reason) => sum + reason.value, 0));
  return { article, score, reasons, vote };
}

export function rankArticles(
  articles: Article[],
  profile: Profile,
  adaptation: Adaptation,
  now: Date = new Date(),
): RankedArticle[] {
  return articles
    .map((article) => scoreArticle(article, profile, adaptation, now))
    .sort((a, b) => {
      const downA = a.vote === "down" ? 1 : 0;
      const downB = b.vote === "down" ? 1 : 0;
      if (downA !== downB) return downA - downB;
      if (b.score !== a.score) return b.score - a.score;
      const timeA = a.article.publishedAt ? Date.parse(a.article.publishedAt) : 0;
      const timeB = b.article.publishedAt ? Date.parse(b.article.publishedAt) : 0;
      if (timeB !== timeA) return timeB - timeA;
      return a.article.title.localeCompare(b.article.title);
    });
}

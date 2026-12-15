import { createId } from "./random";
import { titleKeywords } from "./text";
import type { Adaptation, Article, Signal, Vote, VoteRecord } from "./types";

export const LIMITS = { min: -2, max: 2 } as const;
export const SIGNAL_LOG_LIMIT = 10;

export const DELTAS = {
  up: { category: 0.3, source: 0.1, keyword: 0.15 },
  down: { category: -0.4, source: -0.2, keyword: -0.2 },
} as const;

export function emptyAdaptation(): Adaptation {
  return { category: {}, source: {}, keyword: {}, votes: {}, log: [] };
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function clamp(value: number): number {
  return Math.min(LIMITS.max, Math.max(LIMITS.min, value));
}

function shift(
  map: Record<string, number>,
  key: string,
  delta: number,
): { map: Record<string, number>; applied: number } {
  const before = map[key] ?? 0;
  const after = round(clamp(before + delta));
  const next = { ...map };
  if (after === 0) {
    delete next[key];
  } else {
    next[key] = after;
  }
  return { map: next, applied: round(after - before) };
}

function revert(state: Adaptation, articleId: string): Adaptation {
  const record = state.votes[articleId];
  if (!record) return state;
  const category = shift(state.category, record.category, -record.applied.category).map;
  const source = shift(state.source, record.sourceId, -record.applied.source).map;
  let keyword = state.keyword;
  for (const [word, applied] of Object.entries(record.applied.keywords)) {
    keyword = shift(keyword, word, -applied).map;
  }
  const votes = { ...state.votes };
  delete votes[articleId];
  return { ...state, category, source, keyword, votes };
}

function withSignal(state: Adaptation, signal: Signal): Adaptation {
  return { ...state, log: [signal, ...state.log].slice(0, SIGNAL_LOG_LIMIT) };
}

export function applyVote(
  state: Adaptation,
  article: Article,
  vote: Vote,
  now: Date = new Date(),
): Adaptation {
  const existing = state.votes[article.id];
  const base = existing ? revert(state, article.id) : state;

  if (existing && existing.vote === vote) {
    return withSignal(base, {
      id: createId(),
      at: now.toISOString(),
      title: article.title,
      action: "cleared",
      category: article.category,
      sourceId: article.sourceId,
      categoryDelta: -existing.applied.category,
      sourceDelta: -existing.applied.source,
      keywords: Object.keys(existing.applied.keywords),
    });
  }

  const delta = DELTAS[vote];
  const category = shift(base.category, article.category, delta.category);
  const source = shift(base.source, article.sourceId, delta.source);
  let keyword = base.keyword;
  const keywordApplied: Record<string, number> = {};
  for (const word of titleKeywords(article.title)) {
    const result = shift(keyword, word, delta.keyword);
    keyword = result.map;
    keywordApplied[word] = result.applied;
  }

  const record: VoteRecord = {
    vote,
    title: article.title,
    category: article.category,
    sourceId: article.sourceId,
    applied: {
      category: category.applied,
      source: source.applied,
      keywords: keywordApplied,
    },
  };

  return withSignal(
    {
      ...base,
      category: category.map,
      source: source.map,
      keyword,
      votes: { ...base.votes, [article.id]: record },
    },
    {
      id: createId(),
      at: now.toISOString(),
      title: article.title,
      action: vote,
      category: article.category,
      sourceId: article.sourceId,
      categoryDelta: category.applied,
      sourceDelta: source.applied,
      keywords: Object.keys(keywordApplied),
    },
  );
}

import { describe, expect, it } from "vitest";
import { applyVote, emptyAdaptation, LIMITS } from "@/lib/adaptation";
import type { Article } from "@/lib/types";

function article(id: string, title: string, category: Article["category"] = "technology"): Article {
  return {
    id,
    title,
    link: `https://example.com/${id}`,
    source: "BBC News",
    sourceId: "bbc",
    category,
    publishedAt: null,
    summary: "",
  };
}

const NOW = new Date("2026-12-14T10:00:00Z");

describe("adaptation", () => {
  it("raises topic, publisher and words on a like", () => {
    const state = applyVote(emptyAdaptation(), article("a", "Quantum computers reach milestone"), "up", NOW);
    expect(state.category.technology).toBe(0.3);
    expect(state.source.bbc).toBe(0.1);
    expect(state.keyword.quantum).toBe(0.15);
    expect(state.log[0].action).toBe("up");
  });

  it("lowers values on a dislike", () => {
    const state = applyVote(emptyAdaptation(), article("a", "Celebrity gossip roundup", "culture"), "down", NOW);
    expect(state.category.culture).toBe(-0.4);
    expect(state.source.bbc).toBe(-0.2);
  });

  it("replaces an earlier vote instead of stacking", () => {
    const item = article("a", "Quantum computers reach milestone");
    const liked = applyVote(emptyAdaptation(), item, "up", NOW);
    const flipped = applyVote(liked, item, "down", NOW);
    expect(flipped.category.technology).toBe(-0.4);
    expect(flipped.source.bbc).toBe(-0.2);
    expect(flipped.votes.a.vote).toBe("down");
  });

  it("removes the effect when the same vote is pressed again", () => {
    const item = article("a", "Quantum computers reach milestone");
    const liked = applyVote(emptyAdaptation(), item, "up", NOW);
    const cleared = applyVote(liked, item, "up", NOW);
    expect(cleared.category).toEqual({});
    expect(cleared.source).toEqual({});
    expect(cleared.keyword).toEqual({});
    expect(cleared.votes).toEqual({});
    expect(cleared.log[0].action).toBe("cleared");
  });

  it("keeps every adjustment inside the limits", () => {
    let state = emptyAdaptation();
    for (let index = 0; index < 30; index += 1) {
      state = applyVote(state, article(`a${index}`, "Quantum computers reach milestone"), "up", NOW);
    }
    expect(state.category.technology).toBe(LIMITS.max);
    expect(state.source.bbc).toBe(LIMITS.max);
    for (let index = 0; index < 30; index += 1) {
      state = applyVote(state, article(`a${index}`, "Quantum computers reach milestone"), "up", NOW);
    }
    expect(Object.keys(state.votes)).toHaveLength(0);
    expect(state.category.technology ?? 0).toBe(0);
  });

  it("keeps only the ten latest signals", () => {
    let state = emptyAdaptation();
    for (let index = 0; index < 15; index += 1) {
      state = applyVote(state, article(`a${index}`, `Headline number ${index}`), "up", NOW);
    }
    expect(state.log).toHaveLength(10);
  });
});

import { describe, expect, it } from "vitest";
import { applyVote, emptyAdaptation } from "@/lib/adaptation";
import { rankArticles } from "@/lib/ranking";
import type { Article, Profile } from "@/lib/types";

const NOW = new Date("2026-12-14T12:00:00Z");

function article(id: string, title: string, category: Article["category"], hoursAgo = 100): Article {
  return {
    id,
    title,
    link: `https://example.com/${id}`,
    source: "BBC News",
    sourceId: "bbc",
    category,
    publishedAt: new Date(NOW.getTime() - hoursAgo * 3600000).toISOString(),
    summary: "",
  };
}

const profile: Profile = { name: "Ali", birthDate: "1998-05-20", interests: ["science"] };

const articles = [
  article("t", "New phone released", "technology"),
  article("s", "Telescope finds distant planet", "science"),
  article("w", "Talks continue abroad", "world"),
];

describe("ranking", () => {
  it("puts interest topics first and explains why", () => {
    const ranked = rankArticles(articles, profile, emptyAdaptation(), NOW);
    expect(ranked[0].article.id).toBe("s");
    const kinds = ranked[0].reasons.map((reason) => reason.kind);
    expect(kinds).toContain("interest");
    expect(kinds).toContain("keyword");
  });

  it("recalculates when interests change", () => {
    const changed = rankArticles(articles, { ...profile, interests: ["technology"] }, emptyAdaptation(), NOW);
    expect(changed[0].article.id).toBe("t");
  });

  it("moves a topic up after likes and records the reason", () => {
    let state = emptyAdaptation();
    state = applyVote(state, article("x", "Another world report", "world"), "up", NOW);
    state = applyVote(state, article("y", "More world coverage", "world"), "up", NOW);
    state = applyVote(state, article("z", "Yet another world update", "world"), "up", NOW);
    const ranked = rankArticles(articles, profile, state, NOW);
    const world = ranked.find((item) => item.article.id === "w");
    expect(world?.reasons.map((reason) => reason.kind)).toContain("category");
    expect(world?.score).toBeGreaterThan(0);
  });

  it("sends disliked articles to the bottom", () => {
    const state = applyVote(emptyAdaptation(), articles[1], "down", NOW);
    const ranked = rankArticles(articles, profile, state, NOW);
    expect(ranked[ranked.length - 1].article.id).toBe("s");
    expect(ranked[ranked.length - 1].vote).toBe("down");
  });

  it("adds freshness only for recent articles", () => {
    const fresh = article("f", "Fresh headline here", "world", 1);
    const old = article("o", "Old headline here", "world", 200);
    const ranked = rankArticles([old, fresh], profile, emptyAdaptation(), NOW);
    expect(ranked[0].article.id).toBe("f");
    expect(ranked[0].reasons.map((reason) => reason.kind)).toContain("fresh");
    expect(ranked[1].reasons.map((reason) => reason.kind)).not.toContain("fresh");
  });
});

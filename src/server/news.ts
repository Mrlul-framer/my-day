import Parser from "rss-parser";
import { FEEDS, sourceName, type Feed } from "@/lib/feeds";
import { hashString } from "@/lib/seed";
import type { Article, NewsError, NewsPayload } from "@/lib/types";

const parser = new Parser({
  timeout: 8000,
  headers: { "User-Agent": "MyDayDashboard/1.0" },
});

const CACHE_TTL_MS = 10 * 60 * 1000;
const FORCE_REFRESH_MIN_MS = 30 * 1000;
const ITEMS_PER_FEED = 12;
const SUMMARY_LIMIT = 200;

let cache: { at: number; payload: NewsPayload } | null = null;

function toIso(value: string | undefined): string | null {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : new Date(time).toISOString();
}

function cleanSummary(value: string | undefined): string {
  const text = (value ?? "").replace(/\s+/g, " ").trim();
  return text.length > SUMMARY_LIMIT ? `${text.slice(0, SUMMARY_LIMIT - 1).trimEnd()}…` : text;
}

async function loadFeed(feed: Feed): Promise<Article[]> {
  const parsed = await parser.parseURL(feed.url);
  const articles: Article[] = [];
  for (const item of parsed.items.slice(0, ITEMS_PER_FEED)) {
    const title = item.title?.trim();
    const link = item.link?.trim();
    if (!title || !link || !/^https?:\/\//i.test(link)) continue;
    articles.push({
      id: hashString(link).toString(36),
      title,
      link,
      source: sourceName(feed.sourceId),
      sourceId: feed.sourceId,
      category: feed.category,
      publishedAt: toIso(item.isoDate ?? item.pubDate),
      summary: cleanSummary(item.contentSnippet),
    });
  }
  return articles;
}

export async function getNews(force = false): Promise<NewsPayload> {
  const now = Date.now();
  if (cache) {
    const age = now - cache.at;
    if (age < (force ? FORCE_REFRESH_MIN_MS : CACHE_TTL_MS)) return cache.payload;
  }

  const results = await Promise.allSettled(FEEDS.map(loadFeed));
  const seen = new Set<string>();
  const articles: Article[] = [];
  const errors: NewsError[] = [];

  results.forEach((result, index) => {
    const feed = FEEDS[index];
    if (result.status === "rejected") {
      errors.push({ feedId: feed.id });
      return;
    }
    for (const article of result.value) {
      if (seen.has(article.id)) continue;
      seen.add(article.id);
      articles.push(article);
    }
  });

  const payload: NewsPayload = { articles, errors, fetchedAt: new Date().toISOString() };
  if (articles.length > 0) cache = { at: now, payload };
  return payload;
}

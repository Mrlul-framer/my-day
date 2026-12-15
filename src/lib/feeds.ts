import type { InterestId } from "./interests";

export type Feed = {
  id: string;
  sourceId: string;
  category: InterestId;
  url: string;
};

export const SOURCES: Record<string, string> = {
  bbc: "BBC News",
  guardian: "The Guardian",
  npr: "NPR",
  aljazeera: "Al Jazeera",
};

export const FEEDS: Feed[] = [
  { id: "bbc-technology", sourceId: "bbc", category: "technology", url: "https://feeds.bbci.co.uk/news/technology/rss.xml" },
  { id: "bbc-world", sourceId: "bbc", category: "world", url: "https://feeds.bbci.co.uk/news/world/rss.xml" },
  { id: "bbc-business", sourceId: "bbc", category: "business", url: "https://feeds.bbci.co.uk/news/business/rss.xml" },
  { id: "bbc-science", sourceId: "bbc", category: "science", url: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml" },
  { id: "bbc-health", sourceId: "bbc", category: "health", url: "https://feeds.bbci.co.uk/news/health/rss.xml" },
  { id: "bbc-sports", sourceId: "bbc", category: "sports", url: "https://feeds.bbci.co.uk/sport/rss.xml" },
  { id: "bbc-culture", sourceId: "bbc", category: "culture", url: "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml" },
  { id: "guardian-technology", sourceId: "guardian", category: "technology", url: "https://www.theguardian.com/technology/rss" },
  { id: "guardian-world", sourceId: "guardian", category: "world", url: "https://www.theguardian.com/world/rss" },
  { id: "guardian-business", sourceId: "guardian", category: "business", url: "https://www.theguardian.com/business/rss" },
  { id: "guardian-science", sourceId: "guardian", category: "science", url: "https://www.theguardian.com/science/rss" },
  { id: "guardian-sports", sourceId: "guardian", category: "sports", url: "https://www.theguardian.com/sport/rss" },
  { id: "guardian-culture", sourceId: "guardian", category: "culture", url: "https://www.theguardian.com/culture/rss" },
  { id: "npr-technology", sourceId: "npr", category: "technology", url: "https://feeds.npr.org/1019/rss.xml" },
  { id: "npr-world", sourceId: "npr", category: "world", url: "https://feeds.npr.org/1004/rss.xml" },
  { id: "npr-business", sourceId: "npr", category: "business", url: "https://feeds.npr.org/1006/rss.xml" },
  { id: "npr-science", sourceId: "npr", category: "science", url: "https://feeds.npr.org/1007/rss.xml" },
  { id: "npr-health", sourceId: "npr", category: "health", url: "https://feeds.npr.org/1128/rss.xml" },
  { id: "npr-culture", sourceId: "npr", category: "culture", url: "https://feeds.npr.org/1008/rss.xml" },
  { id: "aljazeera-world", sourceId: "aljazeera", category: "world", url: "https://www.aljazeera.com/xml/rss/all.xml" },
];

export function sourceName(sourceId: string): string {
  return SOURCES[sourceId] ?? sourceId;
}

export const INTEREST_IDS = [
  "technology",
  "world",
  "business",
  "science",
  "health",
  "sports",
  "culture",
] as const;

export type InterestId = (typeof INTEREST_IDS)[number];

export type Interest = {
  id: InterestId;
  keywords: string[];
};

export const INTERESTS: Interest[] = [
  {
    id: "technology",
    keywords: ["ai", "software", "apple", "google", "microsoft", "chip", "chips", "cyber", "robot", "robots", "startup", "internet", "app", "data", "openai", "tech", "digital", "computer"],
  },
  {
    id: "world",
    keywords: ["war", "election", "minister", "president", "government", "crisis", "ukraine", "china", "gaza", "russia", "talks", "treaty", "sanctions", "parliament"],
  },
  {
    id: "business",
    keywords: ["market", "markets", "economy", "inflation", "bank", "stocks", "trade", "tariff", "tariffs", "profit", "prices", "shares", "jobs", "oil"],
  },
  {
    id: "science",
    keywords: ["space", "nasa", "climate", "research", "study", "planet", "discovery", "energy", "species", "quantum", "scientists", "moon", "mars"],
  },
  {
    id: "health",
    keywords: ["health", "cancer", "vaccine", "hospital", "disease", "drug", "mental", "nhs", "virus", "diet", "patients", "doctors"],
  },
  {
    id: "sports",
    keywords: ["football", "match", "cup", "league", "olympic", "tennis", "champion", "goal", "cricket", "race", "coach", "season"],
  },
  {
    id: "culture",
    keywords: ["film", "music", "book", "album", "festival", "award", "art", "theatre", "series", "star", "novel", "museum"],
  },
];

export function getInterest(id: string): Interest | undefined {
  return INTERESTS.find((item) => item.id === id);
}

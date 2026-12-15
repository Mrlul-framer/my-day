const STOP_WORDS = new Set([
  "about", "after", "again", "also", "amid", "been", "before", "being", "could", "does",
  "from", "have", "here", "into", "just", "more", "most", "much", "over", "says", "said",
  "should", "than", "that", "their", "them", "then", "there", "these", "they", "this",
  "those", "what", "when", "where", "which", "while", "will", "with", "would", "your",
  "after", "como", "news", "live",
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

export function titleKeywords(title: string): string[] {
  const seen = new Set<string>();
  const words: string[] = [];
  for (const token of tokenize(title)) {
    if (token.length < 4 || STOP_WORDS.has(token) || seen.has(token)) continue;
    seen.add(token);
    words.push(token);
  }
  return words
    .sort((a, b) => b.length - a.length || a.localeCompare(b))
    .slice(0, 3);
}

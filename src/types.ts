export interface NewsItem {
  title: string;
  source: string;
  url: string;
  summary: string;
  summaryZh: string;
  publishedAt: string;
  fetchedAt: string;
  matchedKeyword: string;
  region: "domestic" | "international";
}

export interface FeedSource {
  name: string;
  url: string;
  region: "domestic" | "international";
}

export interface DigestData {
  title: string;
  generatedAt: string;
  dateLabel: string;
  total: number;
  sources: string[];
  keywords: string[];
  items: NewsItem[];
}

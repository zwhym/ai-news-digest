import type { DigestData, FeedSource, NewsItem } from "./types";

const MAX_ITEM_AGE_MS = 1000 * 60 * 60 * 48;
const MAX_SUMMARY_LENGTH = 220;

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[(.*?)\]\]>/gs, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(value: string): string {
  return decodeXml(value.replace(/<[^>]+>/g, " "));
}

function getTagValue(block: string, tagName: string): string {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const match = block.match(regex);
  return match ? stripTags(match[1]) : "";
}

function normalizeText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function stripUrls(value: string): string {
  return value.replace(/https?:\/\/\S+/gi, " ");
}

function truncateText(value: string, maxLength = MAX_SUMMARY_LENGTH): string {
  const normalized = normalizeText(value);
  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength - 1)}...`;
}

function looksChinese(text: string): boolean {
  return /[\u4e00-\u9fff]/.test(text);
}

function cleanSummaryText(value: string): string {
  let decoded = value;
  for (let index = 0; index < 2; index += 1) {
    decoded = decodeXml(decoded);
  }

  return truncateText(
    normalizeText(
      stripTags(
        stripUrls(decoded)
          .replace(/查看全文/gi, " ")
          .replace(/点击查看原文/gi, " ")
          .replace(/view the full article/gi, " ")
          .replace(/read more/gi, " ")
      )
    )
  );
}

function getFirstNonEmpty(...values: string[]): string {
  return values.find((value) => value.trim().length > 0) ?? "";
}

function parseItems(xml: string): string[] {
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi);
  if (itemMatches && itemMatches.length > 0) {
    return itemMatches;
  }

  const entryMatches = xml.match(/<entry\b[\s\S]*?<\/entry>/gi);
  return entryMatches ?? [];
}

function getAtomLink(entry: string): string {
  const preferred = entry.match(/<link[^>]+rel="alternate"[^>]+href="([^"]+)"/i);
  if (preferred) {
    return decodeXml(preferred[1]);
  }

  const match = entry.match(/<link[^>]+href="([^"]+)"/i);
  return match ? decodeXml(match[1]) : "";
}

function findMatchedKeyword(text: string, keywords: string[]): string {
  const normalized = text.toLowerCase();

  for (const keyword of keywords) {
    const lowered = keyword.toLowerCase();
    const isAsciiWord = /^[a-z0-9 .+-]+$/i.test(keyword);

    if (isAsciiWord) {
      const escaped = lowered.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
      const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
      if (regex.test(normalized)) {
        return keyword;
      }
    } else if (normalized.includes(lowered)) {
      return keyword;
    }
  }

  return "";
}

function parseFeed(xml: string, source: FeedSource, keywords: string[], fetchedAt: string): NewsItem[] {
  return parseItems(xml)
    .map((block) => {
      const title = getFirstNonEmpty(getTagValue(block, "title"));
      const summary = getFirstNonEmpty(
        getTagValue(block, "description"),
        getTagValue(block, "summary"),
        getTagValue(block, "content"),
        getTagValue(block, "content:encoded")
      );
      const url = getFirstNonEmpty(getTagValue(block, "link"), getAtomLink(block));
      const publishedAt = getFirstNonEmpty(
        getTagValue(block, "pubDate"),
        getTagValue(block, "published"),
        getTagValue(block, "updated")
      );
      const searchableText = stripUrls(`${title} ${summary}`);
      const matchedKeyword = findMatchedKeyword(searchableText, keywords);

      if (!title || !url || !matchedKeyword) {
        return null;
      }

      return {
        title,
        source: source.name,
        url,
        summary: cleanSummaryText(summary || "") || "No summary available.",
        summaryZh: "",
        publishedAt: publishedAt || "Unknown time",
        fetchedAt,
        matchedKeyword,
        region: source.region
      } satisfies NewsItem;
    })
    .filter((item): item is NewsItem => item !== null);
}

async function fetchSource(source: FeedSource, keywords: string[], fetchedAt: string): Promise<NewsItem[]> {
  const response = await fetch(source.url, {
    headers: {
      "User-Agent": "ai-news-digest/0.1"
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${source.name}: ${response.status}`);
  }

  const xml = await response.text();
  return parseFeed(xml, source, keywords, fetchedAt);
}

function dedupeItems(items: NewsItem[]): NewsItem[] {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = item.url;
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function limitItemsPerSource(items: NewsItem[], maxPerSource: number): NewsItem[] {
  const counts = new Map<string, number>();
  const limited: NewsItem[] = [];

  for (const item of items) {
    const count = counts.get(item.source) ?? 0;
    if (count >= maxPerSource) {
      continue;
    }

    counts.set(item.source, count + 1);
    limited.push(item);
  }

  return limited;
}

function sortItems(items: NewsItem[]): NewsItem[] {
  return [...items].sort((left, right) => {
    const leftTime = Date.parse(left.publishedAt);
    const rightTime = Date.parse(right.publishedAt);

    if (Number.isNaN(leftTime) || Number.isNaN(rightTime)) {
      return left.title.localeCompare(right.title);
    }

    return rightTime - leftTime;
  });
}

function filterRecentItems(items: NewsItem[], generatedAt: string): NewsItem[] {
  const now = Date.parse(generatedAt);

  return items.filter((item) => {
    const published = Date.parse(item.publishedAt);

    if (Number.isNaN(published)) {
      return true;
    }

    return now - published <= MAX_ITEM_AGE_MS;
  });
}

async function translateToChinese(text: string): Promise<string> {
  const normalized = truncateText(text);
  if (!normalized) {
    return "暂无中文摘要。";
  }

  if (looksChinese(normalized)) {
    return normalized;
  }

  const params = new URLSearchParams({
    client: "gtx",
    sl: "auto",
    tl: "zh-CN",
    dt: "t",
    q: normalized
  });
  const url = `https://translate.googleapis.com/translate_a/single?${params.toString()}`;

  const response = await fetch(url, {
    headers: {
      "User-Agent": "ai-news-digest/0.1"
    }
  });

  if (!response.ok) {
    throw new Error(`Translation failed: ${response.status}`);
  }

  const payload = (await response.json()) as unknown[];
  const segments = Array.isArray(payload[0]) ? (payload[0] as unknown[]) : [];
  const translated = segments
    .map((segment) => (Array.isArray(segment) ? segment[0] : ""))
    .filter((segment): segment is string => typeof segment === "string")
    .join("");

  return normalizeText(translated) || normalized;
}

async function enrichChineseSummaries(items: NewsItem[]): Promise<NewsItem[]> {
  const enriched: NewsItem[] = [];

  for (const item of items) {
    const sourceText = item.summary === "No summary available."
      ? item.title
      : `${item.title}. ${item.summary}`;

    try {
      const summaryZh = await translateToChinese(sourceText);
      enriched.push({
        ...item,
        summaryZh
      });
    } catch {
      enriched.push({
        ...item,
        summaryZh: looksChinese(sourceText) ? truncateText(sourceText) : `中文摘要暂时生成失败：${truncateText(sourceText)}`
      });
    }
  }

  return enriched;
}

export async function buildDigest(title: string, sources: FeedSource[], keywords: string[]): Promise<DigestData> {
  const generatedAt = new Date().toISOString();
  const settled = await Promise.allSettled(
    sources.map((source) => fetchSource(source, keywords, generatedAt))
  );

  const items = settled.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
  const digestItems = limitItemsPerSource(
    sortItems(filterRecentItems(dedupeItems(items), generatedAt)),
    2
  ).slice(0, 30);
  const enrichedItems = await enrichChineseSummaries(digestItems);

  return {
    title,
    generatedAt,
    dateLabel: new Intl.DateTimeFormat("zh-CN", {
      dateStyle: "full",
      timeStyle: "short",
      timeZone: "Asia/Shanghai"
    }).format(new Date(generatedAt)),
    total: digestItems.length,
    sources: sources.map((source) => source.name),
    keywords,
    items: enrichedItems
  };
}

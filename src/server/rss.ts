// Free live headlines from public RSS feeds (BBC, Al Jazeera, The Guardian).
// Only headline + short feed description + link to the original article are
// surfaced, always with the publisher named. No API key or payment needed.
// If every feed fails, callers fall back to the editorial archive.

export interface RssHeadline {
  title: string;
  summary: string;
  category: string;
  region: string;
  sourceTitle: string;
  sourceUrl: string;
  publishedAt?: string;
  imageUrl?: string;
}

interface Feed {
  publisher: string;
  url: string;
}

const BBC = (section: string): Feed => ({
  publisher: 'BBC News',
  url: `https://feeds.bbci.co.uk/news/${section}/rss.xml`,
});
const GUARDIAN = (section: string): Feed => ({
  publisher: 'The Guardian',
  url: `https://www.theguardian.com/${section}/rss`,
});
const AL_JAZEERA: Feed = {
  publisher: 'Al Jazeera',
  url: 'https://www.aljazeera.com/xml/rss/all.xml',
};

const WORLD_FEEDS: Feed[] = [BBC('world'), AL_JAZEERA, GUARDIAN('world')];

const CATEGORY_FEEDS: Record<string, Feed[]> = {
  World: WORLD_FEEDS,
  Politics: [BBC('politics'), GUARDIAN('politics')],
  Business: [BBC('business'), GUARDIAN('business')],
  Technology: [BBC('technology'), GUARDIAN('technology')],
  Science: [BBC('science_and_environment'), GUARDIAN('science')],
  Health: [BBC('health'), GUARDIAN('society/health')],
  Climate: [BBC('science_and_environment'), GUARDIAN('environment')],
  Sports: [
    { publisher: 'BBC Sport', url: 'https://feeds.bbci.co.uk/sport/rss.xml' },
    GUARDIAN('sport'),
  ],
  Culture: [BBC('entertainment_and_arts'), GUARDIAN('culture')],
  Opinion: [GUARDIAN('commentisfree')],
};

const CACHE_TTL_MS = 10 * 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;
const DEFAULT_HEADLINES = 8;
const MAX_HEADLINES = 20;

const cache = new Map<string, { at: number; headlines: RssHeadline[] }>();

function decodeEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&amp;/g, '&');
}

function cleanText(raw: string): string {
  return decodeEntities(raw)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tagValue(itemXml: string, tag: string): string {
  const match = itemXml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i'));
  return match ? cleanText(match[1]) : '';
}

function imageFromItem(itemXml: string): string | undefined {
  const tags = itemXml.match(/<media:(?:thumbnail|content)\b[^>]*>|<enclosure\b[^>]*>/gi) ?? [];
  let best: { width: number; url: string } | undefined;
  for (const tag of tags) {
    const url = tag.match(/url="([^"]+)"/i)?.[1];
    if (!url) continue;
    const clean = decodeEntities(url);
    if (!/^https:\/\//.test(clean)) continue;
    const width = Number(tag.match(/width="(\d+)"/i)?.[1] ?? 0);
    if (!best || width > best.width) best = { width, url: clean };
  }
  if (!best) return undefined;
  // BBC thumbnails are 240px; the same image is served larger by ichef.
  return best.url.replace('ichef.bbci.co.uk/ace/standard/240/', 'ichef.bbci.co.uk/ace/standard/976/');
}

function parseFeed(xml: string, feed: Feed, category: string): RssHeadline[] {
  const items = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? [];
  const headlines: RssHeadline[] = [];
  for (const item of items) {
    const title = tagValue(item, 'title');
    const link = tagValue(item, 'link');
    if (!title || !/^https?:\/\//.test(link)) continue;
    const summary = tagValue(item, 'description').slice(0, 240);
    const pubDate = tagValue(item, 'pubDate');
    const published = pubDate ? new Date(pubDate) : null;
    headlines.push({
      title,
      summary,
      category,
      region: 'Global',
      sourceTitle: feed.publisher,
      sourceUrl: link,
      ...(published && !Number.isNaN(published.getTime())
        ? { publishedAt: published.toISOString() }
        : {}),
      ...(imageFromItem(item) ? { imageUrl: imageFromItem(item) } : {}),
    });
  }
  return headlines;
}

async function fetchFeed(feed: Feed, category: string): Promise<RssHeadline[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'TERRAVOX/1.0 (RSS reader; +https://terravox.onrender.com)',
        Accept: 'application/rss+xml, application/xml, text/xml',
      },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseFeed(xml, feed, category);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchRssHeadlines(category = 'World', limit = DEFAULT_HEADLINES): Promise<RssHeadline[]> {
  const wanted = Math.min(MAX_HEADLINES, Math.max(1, Math.floor(limit) || DEFAULT_HEADLINES));
  const key = CATEGORY_FEEDS[category] ? category : 'World';
  const cached = cache.get(`${key}:${wanted}`);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return cached.headlines;
  }

  const feeds = CATEGORY_FEEDS[key];
  const results = await Promise.all(feeds.map((feed) => fetchFeed(feed, key)));

  // Interleave publishers so one source cannot fill the whole wire,
  // drop duplicates, then order newest first.
  const seen = new Set<string>();
  const merged: RssHeadline[] = [];
  const longest = Math.max(0, ...results.map((r) => r.length));
  for (let i = 0; i < longest; i++) {
    for (const list of results) {
      const item = list[i];
      if (!item) continue;
      const dedupeKey = item.title.toLowerCase();
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      merged.push(item);
    }
  }
  // Take the interleaved top slice first (keeps every publisher represented),
  // then order just those newest-first for display.
  const headlines = merged
    .slice(0, wanted)
    .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''));

  if (headlines.length > 0) {
    cache.set(`${key}:${wanted}`, { at: Date.now(), headlines });
  }
  return headlines;
}

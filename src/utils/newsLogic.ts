import type {
  Article,
  Category,
  ContentType,
  DateFilter,
  Region,
  SortOption,
} from '../types/news';

export interface ArticleFilterOptions {
  category?: Category | 'All';
  region?: Region | 'All';
  contentType?: ContentType | 'All';
  dateRange?: DateFilter;
  topic?: string;
  query?: string;
  sortBy?: SortOption;
  referenceTimeMs?: number;
}

const DATE_WINDOW_MS: Record<Exclude<DateFilter, 'all'>, number> = {
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
};

export function filterAndSortArticles(
  articles: Article[],
  options: ArticleFilterOptions
): Article[] {
  const {
    category = 'All',
    region = 'All',
    contentType = 'All',
    dateRange = 'all',
    topic,
    query,
    sortBy = 'latest',
    referenceTimeMs = Date.parse('2026-12-11T20:35:00Z'),
  } = options;

  const normalizedQuery = query?.trim().toLowerCase() ?? '';
  const normalizedTopic = topic?.trim().toLowerCase() ?? '';

  const filtered = articles.filter((article) => {
    if (category !== 'All' && article.category !== category) {
      return false;
    }
    if (region !== 'All' && article.region !== region) {
      return false;
    }
    if (contentType !== 'All' && article.contentType !== contentType) {
      return false;
    }
    if (dateRange !== 'all') {
      const publishedMs = Date.parse(article.publishedAt);
      if (Number.isFinite(publishedMs)) {
        const diff = referenceTimeMs - publishedMs;
        if (diff > DATE_WINDOW_MS[dateRange]) {
          return false;
        }
      }
    }
    if (normalizedTopic) {
      const matchesTopic =
        article.topics.some((t) => t.toLowerCase() === normalizedTopic) ||
        article.category.toLowerCase() === normalizedTopic;
      if (!matchesTopic) {
        return false;
      }
    }
    if (normalizedQuery) {
      const haystack = [
        article.title,
        article.standfirst,
        article.category,
        article.region,
        article.author,
        ...article.topics,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'most-read') {
      return b.views - a.views;
    }
    return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
  });
}

export function getTrendingArticles(articles: Article[], limit = 10): Article[] {
  return [...articles].sort((a, b) => b.views - a.views).slice(0, limit);
}

export function formatViewCount(views: number): string {
  if (views >= 1_000_000) {
    return `${(views / 1_000_000).toFixed(1)}M`;
  }
  if (views >= 1_000) {
    return `${Math.round(views / 1_000)}K`;
  }
  return String(views);
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) {
    return false;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function validateCommentInput(author: string, text: string): {
  valid: boolean;
  error?: string;
} {
  const cleanAuthor = author.trim();
  const cleanText = text.trim();
  if (cleanAuthor.length < 2) {
    return { valid: false, error: 'Please enter your name (at least 2 characters).' };
  }
  if (cleanText.length < 8) {
    return { valid: false, error: 'Please write a thoughtful comment of at least 8 characters.' };
  }
  if (cleanText.length > 800) {
    return { valid: false, error: 'Comments are limited to 800 characters.' };
  }
  return { valid: true };
}

export interface WorldClockCity {
  city: string;
  timeZone: string;
  formattedTime: string;
}

export const WORLD_CLOCK_ZONES = [
  { city: 'London', timeZone: 'Europe/London' },
  { city: 'New York', timeZone: 'America/New_York' },
  { city: 'Dubai', timeZone: 'Asia/Dubai' },
  { city: 'Dhaka', timeZone: 'Asia/Dhaka' },
  { city: 'Tokyo', timeZone: 'Asia/Tokyo' },
] as const;

export function getWorldClocks(date: Date = new Date()): WorldClockCity[] {
  return WORLD_CLOCK_ZONES.map(({ city, timeZone }) => {
    try {
      const formattedTime = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(date);
      return { city, timeZone, formattedTime };
    } catch {
      return { city, timeZone, formattedTime: '--:--' };
    }
  });
}

export function calculateReadingProgress(
  scrollY: number,
  articleTop: number,
  articleHeight: number,
  viewportHeight: number
): number {
  const scrollable = Math.max(1, articleHeight - viewportHeight);
  const offset = scrollY - articleTop;
  const pct = (offset / scrollable) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

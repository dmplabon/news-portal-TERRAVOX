export type Category =
  | 'World'
  | 'Politics'
  | 'Business'
  | 'Technology'
  | 'Science'
  | 'Health'
  | 'Climate'
  | 'Sports'
  | 'Culture'
  | 'Opinion';

export type NavSection = Category | 'Video' | 'Podcasts';

export type Region =
  | 'Asia'
  | 'Europe'
  | 'Africa'
  | 'Americas'
  | 'Middle East'
  | 'Oceania';

export type ContentType = 'News' | 'Analysis' | 'Opinion';

export type Language = 'en' | 'bn';

export type TextSize = 'sm' | 'md' | 'lg';

export type EditorialPlateTheme =
  | 'diplomacy'
  | 'finance'
  | 'tech'
  | 'climate'
  | 'science'
  | 'health'
  | 'sports'
  | 'culture'
  | 'politics'
  | 'opinion';

export interface ArticleMedia {
  type: 'photo' | 'plate';
  src?: string;
  plateTheme: EditorialPlateTheme;
  caption: string;
  credit: string;
  alt: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  titleBn?: string;
  standfirst: string;
  standfirstBn?: string;
  category: Category;
  region: Region;
  contentType: ContentType;
  author: string;
  authorRole: string;
  authorAvatar?: string;
  publishedAt: string; // ISO date string
  publishedLabel: string;
  updatedLabel: string;
  readTimeMinutes: number;
  views: number;
  isBreaking?: boolean;
  isLead?: boolean;
  isFeatured?: boolean;
  factChecked: boolean;
  verifiedSource: string;
  topics: string[];
  media: ArticleMedia;
  keyFacts: string[];
  pullQuote: string;
  body: string[];
}

export interface MarketInstrument {
  id: string;
  symbol: string;
  name: string;
  group: 'Currencies' | 'Indices' | 'Commodities' | 'Crypto';
  price: string;
  change: number;
  changePercent: number;
  sparkline: Array<{ t: number; v: number }>;
}

export interface VideoDispatch {
  id: string;
  title: string;
  category: Category;
  region: Region;
  duration: string;
  publishedLabel: string;
  correspondent: string;
  summary: string;
  imageSrc: string;
  plateTheme: EditorialPlateTheme;
  transcript: string[];
}

export interface PodcastEpisode {
  id: string;
  show: string;
  episodeNumber: string;
  title: string;
  host: string;
  duration: string;
  durationSeconds: number;
  publishedLabel: string;
  summary: string;
  category: Category;
}

export interface PhotoStory {
  id: string;
  title: string;
  location: string;
  region: Region;
  photographer: string;
  caption: string;
  imageSrc?: string;
  plateTheme: EditorialPlateTheme;
  aspect: 'wide' | 'tall' | 'square';
}

export interface CommentItem {
  id: string;
  articleId: string;
  author: string;
  location: string;
  createdAt: string;
  text: string;
}

export type DateFilter = 'all' | '24h' | '7d' | '30d';
export type SortOption = 'latest' | 'most-read';

export type TrustPageSlug =
  | 'about'
  | 'editorial-standards'
  | 'corrections'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'advertise';

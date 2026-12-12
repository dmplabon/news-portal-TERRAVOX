import React, { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, Check, Plus } from 'lucide-react';
import type {
  Article,
  Category,
  ContentType,
  DateFilter,
  Language,
  Region,
  SortOption,
} from '../types/news';
import { REGION_LIST, TRANSLATIONS } from '../data/i18n';
import { filterAndSortArticles, formatViewCount } from '../utils/newsLogic';
import { EditorialMedia } from './EditorialMedia';

interface LiveHeadlineItem {
  title: string;
  summary: string;
  sourceTitle?: string;
  sourceUrl?: string;
  publishedAt?: string;
}

interface CategoryPageProps {
  articles: Article[];
  initialCategory?: Category | 'All';
  initialRegion?: Region | 'All';
  language: Language;
  savedIds: string[];
  followedTopics: string[];
  onBackHome: () => void;
  onSelectArticle: (article: Article) => void;
  onToggleSave: (id: string) => void;
  onToggleFollowTopic: (topic: string) => void;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({
  articles,
  initialCategory = 'All',
  initialRegion = 'All',
  language,
  savedIds,
  followedTopics,
  onBackHome,
  onSelectArticle,
  onToggleSave,
  onToggleFollowTopic,
}) => {
  const t = TRANSLATIONS[language];
  const [regionFilter, setRegionFilter] = useState<Region | 'All'>(initialRegion);
  const [typeFilter, setTypeFilter] = useState<ContentType | 'All'>('All');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [liveHeadlines, setLiveHeadlines] = useState<LiveHeadlineItem[]>([]);
  const [liveNotice, setLiveNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    const category = initialCategory !== 'All' ? initialCategory : 'World';
    fetch(`/api/news/live?category=${encodeURIComponent(category)}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data.headlines) && data.headlines.length > 0) {
          setLiveHeadlines(data.headlines);
          setLiveNotice(data.notice || '');
        }
      })
      .catch(() => {
        // Static hosting has no /api; the archive below still renders.
      });
    return () => {
      cancelled = true;
    };
  }, [initialCategory]);

  const sectionLabel =
    initialCategory !== 'All'
      ? t.categories[initialCategory]
      : initialRegion !== 'All'
      ? `${t.regions[initialRegion]} Bureau`
      : 'Global Archive';

  const topicKey =
    initialCategory !== 'All'
      ? initialCategory
      : initialRegion !== 'All'
      ? initialRegion
      : 'Global Desk';
  const isFollowing = followedTopics.includes(topicKey);

  const filtered = filterAndSortArticles(articles, {
    category: initialCategory,
    region: regionFilter,
    contentType: typeFilter,
    dateRange: dateFilter,
    sortBy,
  });

  return (
    <main className="max-w-[1380px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#64748B] hover:text-[#FF4B2B] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Front Page</span>
      </button>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#0B1220]/15 dark:border-[#F7F5F0]/15 mb-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#FF4B2B] font-semibold mb-1">
            Section Desk
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#0B1220] dark:text-[#F7F5F0]">
            {sectionLabel}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onToggleFollowTopic(topicKey)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded text-xs font-semibold transition-colors cursor-pointer self-start ${
            isFollowing
              ? 'bg-[#14B8A6] text-[#0B1220]'
              : 'border border-[#0B1220]/20 dark:border-[#F7F5F0]/20 hover:border-[#FF4B2B]'
          }`}
        >
          {isFollowing ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{isFollowing ? `Following ${topicKey}` : `Follow ${topicKey}`}</span>
        </button>
      </div>

      {liveHeadlines.length > 0 && (
        <section
          aria-label="Live headlines"
          className="mb-8 rounded-lg border border-[#14B8A6]/35 bg-[#FFFFFF] dark:bg-[#111A2E] p-5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#14B8A6]">
              Live Headlines
            </h2>
            {liveNotice && (
              <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">{liveNotice}</span>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {liveHeadlines.map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded border border-[#0B1220]/10 dark:border-[#F7F5F0]/10"
              >
                {item.publishedAt && (
                  <div className="text-[11px] text-[#FF4B2B] font-semibold mb-1">
                    {new Date(item.publishedAt).toLocaleString([], {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </div>
                )}
                <h3 className="font-editorial text-sm font-semibold text-[#0B1220] dark:text-[#F7F5F0]">
                  {item.title}
                </h3>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">{item.summary}</p>
                {item.sourceUrl && (
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block mt-1.5 text-[11px] text-[#14B8A6] underline"
                  >
                    Source: {item.sourceTitle || item.sourceUrl}
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filters Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8 p-4 rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E]">
        <div>
          <label htmlFor="filter-region" className="block text-[11px] uppercase tracking-wider text-[#64748B] mb-1">
            Region
          </label>
          <select
            id="filter-region"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value as Region | 'All')}
            className="w-full px-3 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#F7F5F0] dark:bg-[#0B1220] text-xs font-medium"
          >
            <option value="All">All Regions</option>
            {REGION_LIST.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-type" className="block text-[11px] uppercase tracking-wider text-[#64748B] mb-1">
            Format
          </label>
          <select
            id="filter-type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as ContentType | 'All')}
            className="w-full px-3 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#F7F5F0] dark:bg-[#0B1220] text-xs font-medium"
          >
            <option value="All">All Formats</option>
            <option value="News">News</option>
            <option value="Analysis">Analysis</option>
            <option value="Opinion">Opinion</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-date" className="block text-[11px] uppercase tracking-wider text-[#64748B] mb-1">
            Timeframe
          </label>
          <select
            id="filter-date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as DateFilter)}
            className="w-full px-3 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#F7F5F0] dark:bg-[#0B1220] text-xs font-medium"
          >
            <option value="all">All Dates</option>
            <option value="24h">Past 24 Hours</option>
            <option value="7d">Past 7 Days</option>
            <option value="30d">Past 30 Days</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-sort" className="block text-[11px] uppercase tracking-wider text-[#64748B] mb-1">
            Sort By
          </label>
          <select
            id="filter-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="w-full px-3 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#F7F5F0] dark:bg-[#0B1220] text-xs font-medium"
          >
            <option value="latest">Latest First</option>
            <option value="most-read">Most Read</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] p-12 text-center">
          <h2 className="font-editorial text-xl font-semibold mb-2">No dispatches match those filters</h2>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mb-4">
            Try widening your date window or clearing the region filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setRegionFilter('All');
              setTypeFilter('All');
              setDateFilter('all');
            }}
            className="px-4 py-2 rounded bg-[#FF4B2B] text-white text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const saved = savedIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="group rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectArticle(item)}
                    className="block w-full cursor-pointer"
                  >
                    <EditorialMedia media={item.media} aspectClass="aspect-[16/10]" />
                  </button>
                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8] mb-2">
                      <span>
                        <strong className="text-[#FF4B2B]">{item.contentType}</strong> · {item.region}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleSave(item.id)}
                        aria-label={saved ? 'Remove from saved' : 'Save for later'}
                        className="hover:text-[#14B8A6] cursor-pointer"
                      >
                        <Bookmark className={`w-4 h-4 ${saved ? 'fill-[#14B8A6] text-[#14B8A6]' : ''}`} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectArticle(item)}
                      className="text-left cursor-pointer"
                    >
                      <h2 className="font-editorial text-xl font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors">
                        {item.title}
                      </h2>
                    </button>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-2 line-clamp-2 leading-relaxed">
                      {item.standfirst}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-4 pt-3 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10 flex items-center justify-between text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                  <span>
                    {item.author} · {item.publishedLabel}
                  </span>
                  <span className="font-mono-tabular">{formatViewCount(item.views)} reads</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
};

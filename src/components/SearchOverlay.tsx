import React, { useEffect, useRef, useState } from 'react';
import { Clock, Search, TrendingUp, X } from 'lucide-react';
import type { Article, Category } from '../types/news';
import { CATEGORY_LIST } from '../data/i18n';
import { filterAndSortArticles } from '../utils/newsLogic';
import { EditorialMedia } from './EditorialMedia';

interface SearchOverlayProps {
  open: boolean;
  articles: Article[];
  recentSearches: string[];
  onClose: () => void;
  onRecordSearch: (term: string) => void;
  onSelectArticle: (article: Article) => void;
}

const TRENDING_TOPICS = [
  'Maritime',
  'Semiconductors',
  'Climate Science',
  'Quantum Computing',
  'Clean Energy',
  'AI Policy',
];

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  open,
  articles,
  recentSearches,
  onClose,
  onRecordSearch,
  onSelectArticle,
}) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const results = filterAndSortArticles(articles, {
    category: categoryFilter,
    query: query.trim() || undefined,
    sortBy: 'latest',
  }).slice(0, 12);

  const handleChooseArticle = (article: Article) => {
    if (query.trim().length >= 2) {
      onRecordSearch(query.trim());
    }
    onSelectArticle(article);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Search"
      className="fixed inset-0 z-50 bg-[#F7F5F0]/98 dark:bg-[#0B1220]/98 backdrop-blur-md overflow-y-auto"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#0B1220]/15 dark:border-[#F7F5F0]/15">
          <div className="flex items-center gap-3 flex-1">
            <Search className="w-5 h-5 text-[#FF4B2B] shrink-0" />
            <label htmlFor="global-search-input" className="sr-only">
              Search TERRAVOX archive
            </label>
            <input
              id="global-search-input"
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search headlines, regions, topics, or journalists..."
              className="w-full bg-transparent text-lg sm:text-2xl font-editorial text-[#0B1220] dark:text-[#F7F5F0] placeholder:text-[#64748B] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search overlay"
            className="p-2 rounded-full border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 hover:border-[#FF4B2B] hover:text-[#FF4B2B] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-1.5 py-4 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10">
          {(['All', ...CATEGORY_LIST] as Array<Category | 'All'>).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#FF4B2B] text-white'
                  : 'bg-[#FFFFFF] dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8] border border-[#0B1220]/10 dark:border-[#F7F5F0]/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Recent Searches & Trending Topics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-5 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] mb-2.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>Trending Topics</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {TRENDING_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setQuery(topic)}
                  className="px-2.5 py-1 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 text-xs hover:border-[#14B8A6] hover:text-[#14B8A6] transition-colors cursor-pointer"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] mb-2.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Recent Searches</span>
            </div>
            {recentSearches.length === 0 ? (
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                No recent searches yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="px-2.5 py-1 rounded bg-[#EFECE5] dark:bg-[#111A2E] text-xs hover:text-[#FF4B2B] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Instant Results */}
        <div className="pt-6">
          <div className="text-xs font-mono-tabular text-[#64748B] dark:text-[#94A3B8] mb-4">
            {results.length} matching dispatch{results.length === 1 ? '' : 'es'}
          </div>
          {results.length === 0 ? (
            <div className="p-8 rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 text-center">
              <p className="font-editorial text-lg text-[#0B1220] dark:text-[#F7F5F0]">
                No stories matched “{query}”
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategoryFilter('All');
                }}
                className="mt-3 text-xs font-semibold text-[#FF4B2B] hover:underline cursor-pointer"
              >
                Reset search filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {results.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleChooseArticle(item)}
                  className="text-left group p-3.5 rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] hover:border-[#FF4B2B] transition-colors flex gap-3.5 items-center cursor-pointer"
                >
                  <div className="w-24 shrink-0 rounded overflow-hidden">
                    <EditorialMedia media={item.media} aspectClass="aspect-[4/3]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] text-[#FF4B2B] font-semibold mb-0.5">
                      {item.category} · {item.region}
                    </div>
                    <h3 className="font-editorial text-sm font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] line-clamp-2">
                      {item.title}
                    </h3>
                    <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-1">
                      {item.author} · {item.publishedLabel}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

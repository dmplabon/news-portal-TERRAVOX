import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { Article, Category, Language, Region } from '../types/news';
import { TRANSLATIONS } from '../data/i18n';
import {
  MARKET_INSTRUMENTS,
  PHOTO_STORIES,
  PODCAST_EPISODES,
  VIDEO_DISPATCHES,
} from '../data/markets';
import { formatViewCount, getTrendingArticles } from '../utils/newsLogic';
import { EditorialMedia } from './EditorialMedia';
import { LiveMarketsStrip } from './LiveMarketsStrip';
import { MultimediaSections } from './MultimediaSections';
import { WorldMapSection } from './WorldMapSection';

interface HomePageProps {
  articles: Article[];
  language: Language;
  savedIds: string[];
  selectedRegion: Region;
  onSelectRegion: (region: Region) => void;
  onSelectArticle: (article: Article) => void;
  onSelectCategory: (category: Category) => void;
  onExploreRegionPage: (region: Region) => void;
  onToggleSave: (id: string) => void;
}

interface LiveHeadlineItem {
  title: string;
  summary: string;
  category: string;
  region: string;
  sourceTitle?: string;
  sourceUrl?: string;
  publishedAt?: string;
  imageUrl?: string;
}

export const HomePage: React.FC<HomePageProps> = ({
  articles,
  language,
  savedIds,
  selectedRegion,
  onSelectRegion,
  onSelectArticle,
  onSelectCategory,
  onExploreRegionPage,
  onToggleSave,
}) => {
  const t = TRANSLATIONS[language];
  const [liveHeadlines, setLiveHeadlines] = useState<LiveHeadlineItem[]>([]);
  const [liveNotice, setLiveNotice] = useState<string>('');
  const [loadingLive, setLoadingLive] = useState(false);

  const leadArticle = articles.find((a) => a.isLead) ?? articles[0];
  const secondaryHero = articles.filter((a) => a.id !== leadArticle.id).slice(0, 4);
  const topStories = articles.slice(5, 11);

  const worldArticles = articles.filter((a) => a.category === 'World').slice(0, 4);
  const businessArticles = articles.filter((a) => a.category === 'Business').slice(0, 4);
  const techArticles = articles.filter((a) => a.category === 'Technology').slice(0, 4);
  const scienceArticles = articles.filter((a) => a.category === 'Science').slice(0, 3);
  const climateArticles = articles.filter((a) => a.category === 'Climate').slice(0, 4);
  const sportsArticles = articles.filter((a) => a.category === 'Sports').slice(0, 3);
  const cultureArticles = articles.filter((a) => a.category === 'Culture').slice(0, 3);
  const opinionArticles = articles.filter(
    (a) => a.contentType === 'Opinion' || a.contentType === 'Analysis'
  );
  const trendingTop10 = getTrendingArticles(articles, 10);

  const getTitle = (a: Article) => (language === 'bn' && a.titleBn ? a.titleBn : a.title);
  const getStandfirst = (a: Article) =>
    language === 'bn' && a.standfirstBn ? a.standfirstBn : a.standfirst;

  const handleRefreshLiveWire = async (silent = false) => {
    setLoadingLive(true);
    try {
      const res = await fetch('/api/news/live?category=World&limit=18');
      const data = await res.json();
      if (Array.isArray(data.headlines) && data.headlines.length > 0) {
        setLiveHeadlines(data.headlines);
        setLiveNotice(data.notice || '');
      } else {
        setLiveNotice(
          data.notice || 'Live wire unavailable right now — showing curated bureau archive.'
        );
      }
    } catch {
      // Silent on first load so static hosting (no /api) shows no error box.
      if (!silent) {
        setLiveNotice('Network unavailable — displaying curated bureau archive.');
      }
    } finally {
      setLoadingLive(false);
    }
  };

  // Live hero: newest headline that carries its own image (never pair a
  // live headline with another story's picture). Archive hero is the
  // fallback until the wire loads or if no imaged headline is available.
  const liveLead = liveHeadlines.find((h) => h.imageUrl && h.sourceUrl);
  const liveSecondary = liveLead
    ? liveHeadlines.filter((h) => h !== liveLead).slice(0, 4)
    : [];
  const liveTop = liveLead
    ? liveHeadlines
        .filter((h) => h !== liveLead && !liveSecondary.includes(h) && h.sourceUrl)
        .sort((a, b) => Number(Boolean(b.imageUrl)) - Number(Boolean(a.imageUrl)))
        .slice(0, 5)
    : [];

  useEffect(() => {
    void handleRefreshLiveWire(true);
    // Load the live wire once on arrival; the button refreshes it after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main>
      {/* 1. HERO SECTION */}
      <section
        aria-label="Lead global dispatch"
        className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-12 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Lead Story: live wire when available, archive otherwise */}
          {liveLead ? (
            <article className="lg:col-span-8 group relative rounded-lg overflow-hidden bg-[#0B1220] min-h-[420px] sm:min-h-[520px] flex flex-col justify-end">
              <div className="absolute inset-0">
                <img
                  src={liveLead.imageUrl}
                  alt=""
                  className="w-full h-full object-cover"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/55 to-transparent" />
              </div>
              <div className="relative z-10 p-6 sm:p-9 text-[#F7F5F0] max-w-3xl">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium mb-3">
                  <span className="uppercase tracking-[0.16em] text-[#FF4B2B] font-bold">
                    Live · {liveLead.category}
                  </span>
                  <span aria-hidden="true" className="text-white/40">·</span>
                  <span className="text-[#14B8A6]">{liveLead.sourceTitle}</span>
                  {liveLead.publishedAt && (
                    <>
                      <span aria-hidden="true" className="text-white/40">·</span>
                      <span className="text-white/85">
                        {new Date(liveLead.publishedAt).toLocaleString([], {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    </>
                  )}
                </div>
                <a
                  href={liveLead.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block focus-visible:outline-2 focus-visible:outline-[#FF4B2B]"
                >
                  <h1 className="font-editorial text-2xl sm:text-4xl lg:text-[42px] font-bold leading-[1.12] tracking-tight text-white group-hover:text-[#F7F5F0]/90 transition-colors">
                    {liveLead.title}
                  </h1>
                </a>
                <p className="mt-3 text-sm sm:text-base text-[#E2E8F0] leading-relaxed line-clamp-2 max-w-2xl">
                  {liveLead.summary}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/15 text-xs text-[#CBD5E1]">
                  <span className="font-semibold text-white">Source: {liveLead.sourceTitle}</span>
                  <a
                    href={liveLead.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#FF4B2B] transition-colors"
                  >
                    <span>Read at source</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </article>
          ) : (
          <article className="lg:col-span-8 group relative rounded-lg overflow-hidden bg-[#0B1220] min-h-[420px] sm:min-h-[520px] flex flex-col justify-end">
            <div className="absolute inset-0">
              <EditorialMedia
                media={leadArticle.media}
                aspectClass="w-full h-full"
                className="w-full h-full"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/55 to-transparent" />
            </div>

            <div className="relative z-10 p-6 sm:p-9 text-[#F7F5F0] max-w-3xl">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium mb-3">
                <span className="uppercase tracking-[0.16em] text-[#FF4B2B] font-bold">
                  {t.categories[leadArticle.category]}
                </span>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span className="text-[#14B8A6]">{leadArticle.region}</span>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-white/85">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#14B8A6]" />
                  Fact-checked
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectArticle(leadArticle)}
                className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF4B2B]"
              >
                <h1 className="font-editorial text-2xl sm:text-4xl lg:text-[42px] font-bold leading-[1.12] tracking-tight text-white group-hover:text-[#F7F5F0]/90 transition-colors">
                  {getTitle(leadArticle)}
                </h1>
              </button>

              <p className="mt-3 text-sm sm:text-base text-[#E2E8F0] leading-relaxed line-clamp-2 max-w-2xl">
                {getStandfirst(leadArticle)}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/15 text-xs text-[#CBD5E1]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-white">{leadArticle.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadArticle.publishedLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadArticle.readTimeMinutes} min read</span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectArticle(leadArticle)}
                  className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#FF4B2B] transition-colors cursor-pointer"
                >
                  <span>{t.readMore}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>
          )}

          {/* Secondary Stack (4 Stories) */}
          <div className="lg:col-span-4 flex flex-col justify-between divide-y divide-[#0B1220]/10 dark:divide-[#F7F5F0]/10 border-t lg:border-t-0 lg:border-l border-[#0B1220]/10 dark:border-[#F7F5F0]/10 lg:pl-7">
            {liveSecondary.length >= 2
              ? liveSecondary.map((item, idx) => (
                  <article key={idx} className="py-4 first:pt-0 last:pb-0 group">
                    <div className="flex items-center gap-2 text-xs mb-1.5">
                      <span className="font-semibold text-[#FF4B2B] uppercase tracking-wider text-[11px]">
                        Live · {item.category}
                      </span>
                      <span aria-hidden="true" className="text-[#64748B]">·</span>
                      <span className="text-[#64748B] dark:text-[#94A3B8]">{item.sourceTitle}</span>
                      {item.publishedAt && (
                        <span className="text-[#64748B] dark:text-[#94A3B8]">
                          {new Date(item.publishedAt).toLocaleTimeString([], {
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </span>
                      )}
                    </div>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block w-full"
                    >
                      <h2 className="font-editorial text-lg font-semibold leading-snug text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors">
                        {item.title}
                      </h2>
                    </a>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1.5 line-clamp-2 leading-relaxed">
                      {item.summary}
                    </p>
                  </article>
                ))
              : secondaryHero.map((story) => {
              const isSaved = savedIds.includes(story.id);
              return (
                <article key={story.id} className="py-4 first:pt-0 last:pb-0 group">
                  <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                    <div className="flex items-center gap-2 text-[#64748B] dark:text-[#94A3B8]">
                      <span className="font-semibold text-[#FF4B2B] uppercase tracking-wider text-[11px]">
                        {t.categories[story.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{story.region}</span>
                      <span aria-hidden="true">·</span>
                      <span>{story.publishedLabel}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSave(story.id)}
                      aria-label={isSaved ? `Remove ${story.title} from saved` : `Save ${story.title}`}
                      className="text-[#64748B] hover:text-[#14B8A6] transition-colors cursor-pointer"
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#14B8A6] text-[#14B8A6]' : ''}`} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectArticle(story)}
                    className="text-left cursor-pointer block w-full"
                  >
                    <h2 className="font-editorial text-lg font-semibold leading-snug text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors">
                      {getTitle(story)}
                    </h2>
                  </button>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1.5 line-clamp-2 leading-relaxed">
                    {getStandfirst(story)}
                  </p>
                  <div className="mt-2 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    {story.author} · {story.readTimeMinutes} min read
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. TOP STORIES ASYMMETRIC GRID */}
      <section
        aria-labelledby="top-stories-heading"
        className="max-w-[1380px] mx-auto px-4 sm:px-6 py-12 sm:py-14"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 pb-4 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#FF4B2B] font-semibold mb-1">
              Global Edition
            </p>
            <h2
              id="top-stories-heading"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]"
            >
              {t.topStories}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => void handleRefreshLiveWire()}
            disabled={loadingLive}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#FFFFFF] dark:bg-[#111A2E] text-xs font-medium text-[#0B1220] dark:text-[#F7F5F0] hover:border-[#14B8A6] transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#14B8A6] ${loadingLive ? 'animate-spin' : ''}`} />
            <span>{loadingLive ? 'Checking Live Wire...' : 'Refresh Live Wire'}</span>
          </button>
        </div>

        {(liveHeadlines.length > 0 || liveNotice) && (
          <div className="mb-8 rounded-lg border border-[#14B8A6]/35 bg-[#FFFFFF] dark:bg-[#111A2E] p-5">
            <div className="flex items-center justify-between gap-3 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#14B8A6]">
                {liveHeadlines.length > 0 ? 'Live Headlines' : 'Bureau Wire Status'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setLiveHeadlines([]);
                  setLiveNotice('');
                }}
                className="text-xs text-[#64748B] hover:text-[#FF4B2B] cursor-pointer"
              >
                Dismiss
              </button>
            </div>
            {liveNotice && (
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">{liveNotice}</p>
            )}
            {liveHeadlines.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                {liveHeadlines.slice(0, 8).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded border border-[#0B1220]/10 dark:border-[#F7F5F0]/10"
                  >
                    <div className="text-[11px] text-[#FF4B2B] font-semibold mb-1">
                      {item.category} · {item.region}
                      {item.publishedAt
                        ? ` · ${new Date(item.publishedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`
                        : ''}
                    </div>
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
            )}
          </div>
        )}

        {liveTop.length >= 4 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            <article className="lg:col-span-6 group rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] overflow-hidden flex flex-col">
              {liveTop[0].imageUrl && (
                <a href={liveTop[0].sourceUrl} target="_blank" rel="noreferrer" className="block">
                  <img src={liveTop[0].imageUrl} alt="" loading="lazy" className="w-full aspect-[16/9] object-cover" />
                </a>
              )}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-[#94A3B8] mb-2">
                    <span className="font-semibold text-[#FF4B2B]">Live · {liveTop[0].category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{liveTop[0].sourceTitle}</span>
                  </div>
                  <a href={liveTop[0].sourceUrl} target="_blank" rel="noreferrer">
                    <h3 className="font-editorial text-2xl font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors">
                      {liveTop[0].title}
                    </h3>
                  </a>
                  <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-2.5 leading-relaxed line-clamp-3">
                    {liveTop[0].summary}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Source: {liveTop[0].sourceTitle}
                  {liveTop[0].publishedAt
                    ? ` · ${new Date(liveTop[0].publishedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`
                    : ''}
                </div>
              </div>
            </article>
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {liveTop.slice(1, 5).map((item, idx) => (
                <article
                  key={idx}
                  className="group rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {item.imageUrl && (
                      <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="block">
                        <img src={item.imageUrl} alt="" loading="lazy" className="w-full aspect-[16/10] object-cover" />
                      </a>
                    )}
                    <div className="p-4">
                      <div className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
                        <span className="text-[#FF4B2B] font-semibold">Live · {item.category}</span> · {item.sourceTitle}
                      </div>
                      <a href={item.sourceUrl} target="_blank" rel="noreferrer">
                        <h3 className="font-editorial text-lg font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors line-clamp-3">
                          {item.title}
                        </h3>
                      </a>
                    </div>
                  </div>
                  <div className="px-4 pb-4 text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {item.publishedAt
                      ? new Date(item.publishedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
                      : item.sourceTitle}
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Large Feature Left */}
          {topStories[0] && (
            <article className="lg:col-span-6 group rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] overflow-hidden flex flex-col">
              <button
                type="button"
                onClick={() => onSelectArticle(topStories[0])}
                className="text-left cursor-pointer block w-full"
              >
                <EditorialMedia media={topStories[0].media} aspectClass="aspect-[16/9]" />
              </button>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-[#94A3B8] mb-2">
                    <span className="font-semibold text-[#FF4B2B]">{topStories[0].category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{topStories[0].region}</span>
                    <span aria-hidden="true">·</span>
                    <span>{topStories[0].contentType}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectArticle(topStories[0])}
                    className="text-left cursor-pointer"
                  >
                    <h3 className="font-editorial text-2xl font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors">
                      {getTitle(topStories[0])}
                    </h3>
                  </button>
                  <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-2.5 leading-relaxed">
                    {getStandfirst(topStories[0])}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10 flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
                  <span>
                    {topStories[0].author} · {topStories[0].publishedLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#14B8A6]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verified
                  </span>
                </div>
              </div>
            </article>
          )}

          {/* Middle Mixed Cards */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {topStories.slice(1, 5).map((story) => (
              <article
                key={story.id}
                className="group rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectArticle(story)}
                    className="text-left cursor-pointer block w-full"
                  >
                    <EditorialMedia media={story.media} aspectClass="aspect-[16/10]" />
                  </button>
                  <div className="p-4">
                    <div className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
                      <span className="text-[#FF4B2B] font-semibold">{story.category}</span> ·{' '}
                      {story.region}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectArticle(story)}
                      className="text-left cursor-pointer"
                    >
                      <h3 className="font-editorial text-lg font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors line-clamp-2">
                        {getTitle(story)}
                      </h3>
                    </button>
                  </div>
                </div>
                <div className="px-4 pb-4 text-xs text-[#64748B] dark:text-[#94A3B8] flex items-center justify-between">
                  <span>{story.publishedLabel}</span>
                  <span>{story.readTimeMinutes} min read</span>
                </div>
              </article>
            ))}
          </div>
        </div>
        )}

        {/* Native Editorial Partner Slot */}
        <aside
          aria-label="Institutional partner message"
          className="mt-8 rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#EFECE5]/70 dark:bg-[#111A2E]/70 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#64748B] dark:text-[#94A3B8] shrink-0">
              Sponsored Briefing
            </span>
            <p className="text-xs sm:text-sm text-[#0B1220] dark:text-[#F7F5F0]">
              <strong>2026 Global Infrastructure Outlook:</strong> Download institutional data on
              subsea grid interconnectors and sovereign green bonds.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('Business')}
            className="text-xs font-semibold text-[#14B8A6] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Explore Markets →
          </button>
        </aside>
      </section>

      {/* 3. INTERACTIVE WORLD MAP */}
      <WorldMapSection
        articles={articles}
        selectedRegion={selectedRegion}
        language={language}
        onSelectRegion={onSelectRegion}
        onSelectArticle={onSelectArticle}
        onExploreRegionPage={onExploreRegionPage}
      />

      {/* 4. LIVE MARKETS STRIP */}
      <LiveMarketsStrip instruments={MARKET_INSTRUMENTS} language={language} />

      {/* 5. CATEGORY SECTIONS (Distinct Tasteful Layouts) */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 divide-y divide-[#0B1220]/10 dark:divide-[#F7F5F0]/10">
        {/* World — Asymmetric Feature + Ruled List */}
        <section aria-labelledby="cat-world" className="py-12 sm:py-14">
          <div className="flex items-center justify-between mb-6">
            <h2
              id="cat-world"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]"
            >
              {t.categories.World}
            </h2>
            <button
              type="button"
              onClick={() => onSelectCategory('World')}
              className="text-xs font-semibold text-[#FF4B2B] hover:underline cursor-pointer"
            >
              All World →
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {worldArticles[0] && (
              <article className="lg:col-span-7 group grid grid-cols-1 sm:grid-cols-2 gap-6 items-center rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] p-5">
                <button
                  type="button"
                  onClick={() => onSelectArticle(worldArticles[0])}
                  className="cursor-pointer rounded overflow-hidden"
                >
                  <EditorialMedia media={worldArticles[0].media} aspectClass="aspect-[4/3]" />
                </button>
                <div>
                  <div className="text-xs text-[#14B8A6] font-medium mb-1.5">
                    {worldArticles[0].region} · {worldArticles[0].publishedLabel}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectArticle(worldArticles[0])}
                    className="text-left cursor-pointer"
                  >
                    <h3 className="font-editorial text-xl font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors">
                      {getTitle(worldArticles[0])}
                    </h3>
                  </button>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-2 leading-relaxed line-clamp-3">
                    {getStandfirst(worldArticles[0])}
                  </p>
                </div>
              </article>
            )}
            <div className="lg:col-span-5 divide-y divide-[#0B1220]/10 dark:divide-[#F7F5F0]/10">
              {worldArticles.slice(1).map((a) => (
                <article key={a.id} className="py-3.5 first:pt-0 last:pb-0 group">
                  <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mb-1">
                    {a.region} · {a.publishedLabel}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectArticle(a)}
                    className="text-left cursor-pointer"
                  >
                    <h3 className="font-editorial text-base font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors">
                      {getTitle(a)}
                    </h3>
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Business & Technology — Side-by-Side Two-Column Desk */}
        <section aria-label="Business and Technology desks" className="py-12 sm:py-14 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <div className="flex items-center justify-between mb-6 pb-2 border-b border-[#0B1220]/15 dark:border-[#F7F5F0]/15">
              <h2 className="font-editorial text-2xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]">
                {t.categories.Business}
              </h2>
              <button
                type="button"
                onClick={() => onSelectCategory('Business')}
                className="text-xs font-semibold text-[#FF4B2B] hover:underline cursor-pointer"
              >
                All Business →
              </button>
            </div>
            <div className="space-y-5">
              {businessArticles.map((a, idx) => (
                <article
                  key={a.id}
                  className={`group ${
                    idx === 0
                      ? 'rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] p-4'
                      : 'pt-4 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10'
                  }`}
                >
                  <div className="text-[11px] text-[#14B8A6] font-medium mb-1">
                    {a.region} · {a.contentType} · {a.publishedLabel}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectArticle(a)}
                    className="text-left cursor-pointer"
                  >
                    <h3
                      className={`font-editorial font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors ${
                        idx === 0 ? 'text-xl' : 'text-base'
                      }`}
                    >
                      {getTitle(a)}
                    </h3>
                  </button>
                  {idx === 0 && (
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-2 leading-relaxed">
                      {getStandfirst(a)}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-6 pb-2 border-b border-[#0B1220]/15 dark:border-[#F7F5F0]/15">
              <h2 className="font-editorial text-2xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]">
                {t.categories.Technology}
              </h2>
              <button
                type="button"
                onClick={() => onSelectCategory('Technology')}
                className="text-xs font-semibold text-[#FF4B2B] hover:underline cursor-pointer"
              >
                All Tech →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {techArticles.map((a) => (
                <article
                  key={a.id}
                  className="group rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => onSelectArticle(a)}
                    className="cursor-pointer block w-full"
                  >
                    <EditorialMedia media={a.media} aspectClass="aspect-[16/10]" />
                  </button>
                  <div className="p-3.5">
                    <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mb-1">
                      {a.region} · {a.readTimeMinutes}m
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectArticle(a)}
                      className="text-left cursor-pointer"
                    >
                      <h3 className="font-editorial text-base font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors line-clamp-2">
                        {getTitle(a)}
                      </h3>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Science & Climate — Clean 3-Card + 4-Row Split */}
        <section aria-label="Science and Climate" className="py-12 sm:py-14 space-y-12">
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]">
                {t.categories.Science}
              </h2>
              <button
                type="button"
                onClick={() => onSelectCategory('Science')}
                className="text-xs font-semibold text-[#14B8A6] hover:underline cursor-pointer"
              >
                All Science →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {scienceArticles.map((a) => (
                <article
                  key={a.id}
                  className="group rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectArticle(a)}
                      className="cursor-pointer block w-full"
                    >
                      <EditorialMedia media={a.media} aspectClass="aspect-[16/10]" />
                    </button>
                    <div className="p-5">
                      <div className="text-xs text-[#14B8A6] font-medium mb-1.5">
                        {a.region} · {a.publishedLabel}
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectArticle(a)}
                        className="text-left cursor-pointer"
                      >
                        <h3 className="font-editorial text-lg font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors">
                          {getTitle(a)}
                        </h3>
                      </button>
                      <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-2 line-clamp-2">
                        {getStandfirst(a)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]">
                {t.categories.Climate}
              </h2>
              <button
                type="button"
                onClick={() => onSelectCategory('Climate')}
                className="text-xs font-semibold text-[#14B8A6] hover:underline cursor-pointer"
              >
                All Climate →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {climateArticles.map((a) => (
                <article
                  key={a.id}
                  className="group rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-[#14B8A6] font-semibold mb-2">
                      {a.region}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectArticle(a)}
                      className="text-left cursor-pointer"
                    >
                      <h3 className="font-editorial text-base font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors">
                        {getTitle(a)}
                      </h3>
                    </button>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-2 line-clamp-3">
                      {getStandfirst(a)}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    {a.author} · {a.readTimeMinutes} min
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Sports & Culture */}
        <section aria-label="Sports and Culture" className="py-12 sm:py-14 grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <div className="flex items-center justify-between mb-6 pb-2 border-b border-[#0B1220]/15 dark:border-[#F7F5F0]/15">
              <h2 className="font-editorial text-2xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]">
                {t.categories.Sports}
              </h2>
              <button
                type="button"
                onClick={() => onSelectCategory('Sports')}
                className="text-xs font-semibold text-[#FF4B2B] hover:underline cursor-pointer"
              >
                All Sports →
              </button>
            </div>
            <div className="divide-y divide-[#0B1220]/10 dark:divide-[#F7F5F0]/10">
              {sportsArticles.map((a) => (
                <article key={a.id} className="py-4 first:pt-0 last:pb-0 group">
                  <div className="text-xs text-[#64748B] dark:text-[#94A3B8] mb-1">
                    {a.region} · {a.contentType} · {a.publishedLabel}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectArticle(a)}
                    className="text-left cursor-pointer"
                  >
                    <h3 className="font-editorial text-lg font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors">
                      {getTitle(a)}
                    </h3>
                  </button>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1.5 line-clamp-2">
                    {getStandfirst(a)}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-6 pb-2 border-b border-[#0B1220]/15 dark:border-[#F7F5F0]/15">
              <h2 className="font-editorial text-2xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]">
                {t.categories.Culture}
              </h2>
              <button
                type="button"
                onClick={() => onSelectCategory('Culture')}
                className="text-xs font-semibold text-[#FF4B2B] hover:underline cursor-pointer"
              >
                All Culture →
              </button>
            </div>
            <div className="divide-y divide-[#0B1220]/10 dark:divide-[#F7F5F0]/10">
              {cultureArticles.map((a) => (
                <article key={a.id} className="py-4 first:pt-0 last:pb-0 group flex gap-4 items-center">
                  <button
                    type="button"
                    onClick={() => onSelectArticle(a)}
                    className="w-28 shrink-0 rounded overflow-hidden cursor-pointer"
                  >
                    <EditorialMedia media={a.media} aspectClass="aspect-[4/3]" />
                  </button>
                  <div>
                    <div className="text-xs text-[#64748B] dark:text-[#94A3B8] mb-1">
                      {a.region} · {a.publishedLabel}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectArticle(a)}
                      className="text-left cursor-pointer"
                    >
                      <h3 className="font-editorial text-base font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors">
                        {getTitle(a)}
                      </h3>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 6. TRENDING NOW (1 to 10 Ranked List) */}
      <section
        aria-labelledby="trending-heading"
        className="border-y border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] py-12 sm:py-14"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#FF4B2B] font-semibold mb-1">
                Reader Engagement
              </p>
              <h2
                id="trending-heading"
                className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]"
              >
                {t.trendingNow}
              </h2>
            </div>
            <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
              Ranked by verified readership
            </span>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2">
            {trendingTop10.map((article, idx) => (
              <li
                key={article.id}
                className="py-3.5 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10 flex items-baseline gap-4 group"
              >
                <span className="font-mono-tabular text-xl font-bold text-[#FF4B2B]/85 w-7 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article)}
                    className="text-left cursor-pointer block w-full"
                  >
                    <h3 className="font-editorial text-base font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors line-clamp-1">
                      {getTitle(article)}
                    </h3>
                  </button>
                  <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
                    <span>{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.region}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{formatViewCount(article.views)} views</span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7–10. MULTIMEDIA SECTIONS */}
      <MultimediaSections
        videos={VIDEO_DISPATCHES}
        opinionArticles={opinionArticles}
        podcasts={PODCAST_EPISODES}
        photos={PHOTO_STORIES}
        language={language}
        onSelectArticle={onSelectArticle}
      />
    </main>
  );
};

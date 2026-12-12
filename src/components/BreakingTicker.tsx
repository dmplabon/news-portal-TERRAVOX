import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { Article, Language } from '../types/news';
import { TRANSLATIONS } from '../data/i18n';

interface BreakingTickerProps {
  items: Article[];
  language: Language;
  onSelectArticle: (article: Article) => void;
}

export const BreakingTicker: React.FC<BreakingTickerProps> = ({
  items,
  language,
  onSelectArticle,
}) => {
  const [paused, setPaused] = useState(false);
  const t = TRANSLATIONS[language];

  if (items.length === 0) return null;

  const doubled = [...items, ...items];

  return (
    <div
      aria-label="Breaking news ticker"
      className="border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] text-[#0B1220] dark:text-[#F7F5F0]"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-10 flex items-center gap-4">
        <div className="flex items-center gap-2 shrink-0 pr-3 border-r border-[#0B1220]/15 dark:border-[#F7F5F0]/15">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-[#FF4B2B] animate-pulse"
          />
          <span className="text-[11px] font-bold tracking-[0.16em] uppercase text-[#FF4B2B] whitespace-nowrap">
            {t.liveBadge}
          </span>
        </div>

        <div className="tv-ticker-wrapper relative flex-1 overflow-hidden">
          <div className="tv-ticker-track items-center gap-10" data-paused={paused}>
            {doubled.map((article, idx) => (
              <button
                key={`${article.id}-${idx}`}
                type="button"
                onClick={() => onSelectArticle(article)}
                className="inline-flex items-center gap-3 text-xs sm:text-sm font-medium text-[#0B1220] dark:text-[#F7F5F0] hover:text-[#FF4B2B] dark:hover:text-[#FF4B2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF4B2B]"
              >
                <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                  {article.category}
                </span>
                <span>
                  {language === 'bn' && article.titleBn ? article.titleBn : article.title}
                </span>
                <span aria-hidden="true" className="text-[#0B1220]/25 dark:text-[#F7F5F0]/25">
                  ·
                </span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Resume breaking news ticker' : 'Pause breaking news ticker'}
          className="shrink-0 w-7 h-7 flex items-center justify-center rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 text-[#475569] dark:text-[#94A3B8] hover:text-[#0B1220] dark:hover:text-[#F7F5F0] transition-colors cursor-pointer"
        >
          {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
};

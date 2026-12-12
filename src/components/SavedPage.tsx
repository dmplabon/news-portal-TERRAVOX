import React from 'react';
import { ArrowLeft, Bookmark, Trash2, X } from 'lucide-react';
import type { Article } from '../types/news';
import { EditorialMedia } from './EditorialMedia';

interface SavedPageProps {
  articles: Article[];
  savedIds: string[];
  followedTopics: string[];
  onBackHome: () => void;
  onSelectArticle: (article: Article) => void;
  onToggleSave: (id: string) => void;
  onToggleFollowTopic: (topic: string) => void;
}

export const SavedPage: React.FC<SavedPageProps> = ({
  articles,
  savedIds,
  followedTopics,
  onBackHome,
  onSelectArticle,
  onToggleSave,
  onToggleFollowTopic,
}) => {
  const savedArticles = articles.filter((a) => savedIds.includes(a.id));

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#64748B] hover:text-[#FF4B2B] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Front Page</span>
      </button>

      <div className="pb-6 border-b border-[#0B1220]/15 dark:border-[#F7F5F0]/15 mb-8">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#14B8A6] font-semibold mb-1">
          Personal Library
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0B1220] dark:text-[#F7F5F0]">
          Saved Dispatches & Followed Topics
        </h1>
      </div>

      {/* Followed Topics */}
      <section aria-label="Followed topics" className="mb-10">
        <h2 className="text-xs uppercase tracking-[0.16em] text-[#64748B] dark:text-[#94A3B8] font-semibold mb-3">
          Followed Topics ({followedTopics.length})
        </h2>
        {followedTopics.length === 0 ? (
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
            You are not following any topics yet. Open any article or category to follow beats.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {followedTopics.map((topic) => (
              <span
                key={topic}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-[#14B8A6]/15 text-[#0F766E] dark:text-[#14B8A6] text-xs font-semibold"
              >
                <span>{topic}</span>
                <button
                  type="button"
                  onClick={() => onToggleFollowTopic(topic)}
                  aria-label={`Unfollow ${topic}`}
                  className="hover:text-[#FF4B2B] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Saved Articles */}
      <section aria-label="Saved articles">
        <h2 className="text-xs uppercase tracking-[0.16em] text-[#64748B] dark:text-[#94A3B8] font-semibold mb-4">
          Saved for Later ({savedArticles.length})
        </h2>

        {savedArticles.length === 0 ? (
          <div className="rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] p-12 text-center">
            <Bookmark className="w-8 h-8 text-[#14B8A6] mx-auto mb-3" />
            <h3 className="font-editorial text-xl font-semibold mb-1.5">Your reading list is empty</h3>
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mb-5">
              Bookmark any dispatch across TERRAVOX to read it offline or revisit later.
            </p>
            <button
              type="button"
              onClick={onBackHome}
              className="px-4 py-2 rounded bg-[#FF4B2B] text-white text-xs font-semibold cursor-pointer"
            >
              Browse Top Stories
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {savedArticles.map((article) => (
              <article
                key={article.id}
                className="rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] overflow-hidden flex gap-4 p-4 items-center"
              >
                <button
                  type="button"
                  onClick={() => onSelectArticle(article)}
                  className="w-32 shrink-0 rounded overflow-hidden cursor-pointer"
                >
                  <EditorialMedia media={article.media} aspectClass="aspect-[4/3]" />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] text-[#FF4B2B] font-semibold mb-1">
                    {article.category} · {article.region}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article)}
                    className="text-left cursor-pointer"
                  >
                    <h3 className="font-editorial text-base font-semibold text-[#0B1220] dark:text-[#F7F5F0] hover:text-[#FF4B2B] line-clamp-2">
                      {article.title}
                    </h3>
                  </button>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#64748B]">
                    <span>{article.readTimeMinutes} min read</span>
                    <button
                      type="button"
                      onClick={() => onToggleSave(article.id)}
                      aria-label={`Remove ${article.title}`}
                      className="inline-flex items-center gap-1 text-[#FF4B2B] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

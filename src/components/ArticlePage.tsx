import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Brain,
  Check,
  Copy,
  Globe,
  Pause,
  Play,
  Share2,
  ShieldCheck,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import type {
  Article,
  CommentItem,
  Language,
  TextSize,
} from '../types/news';
import { TRANSLATIONS } from '../data/i18n';
import {
  calculateReadingProgress,
  formatViewCount,
  getTrendingArticles,
  validateCommentInput,
} from '../utils/newsLogic';
import { EditorialMedia } from './EditorialMedia';

interface ArticlePageProps {
  article: Article;
  allArticles: Article[];
  language: Language;
  isSaved: boolean;
  followedTopics: string[];
  comments: CommentItem[];
  onBackHome: () => void;
  onSelectArticle: (article: Article) => void;
  onToggleSave: (id: string) => void;
  onToggleFollowTopic: (topic: string) => void;
  onAddComment: (articleId: string, author: string, location: string, text: string) => void;
  onReadingProgressChange: (pct: number | null) => void;
}

interface AiPanelState {
  loading: boolean;
  activeMode: 'summarize' | 'eli5' | 'translate_bn' | 'deep_analysis' | null;
  heading?: string;
  summaryPoints?: string[];
  prose?: string;
  source?: 'gemini' | 'fallback';
  thinkingMode?: boolean;
  notice?: string;
  error?: string;
}

export const ArticlePage: React.FC<ArticlePageProps> = ({
  article,
  allArticles,
  language,
  isSaved,
  followedTopics,
  comments,
  onBackHome,
  onSelectArticle,
  onToggleSave,
  onToggleFollowTopic,
  onAddComment,
  onReadingProgressChange,
}) => {
  const t = TRANSLATIONS[language];
  const articleRef = useRef<HTMLElement | null>(null);
  const [textSize, setTextSize] = useState<TextSize>('md');
  const [copiedLink, setCopiedLink] = useState(false);

  const [aiState, setAiState] = useState<AiPanelState>({
    loading: false,
    activeMode: null,
  });

  // TTS Listen State
  const [ttsStatus, setTtsStatus] = useState<'idle' | 'speaking' | 'paused'>('idle');
  const [ttsNotice, setTtsNotice] = useState('');

  // Comments State
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentLocation, setCommentLocation] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');

  const related = allArticles
    .filter((a) => a.id !== article.id && (a.category === article.category || a.region === article.region))
    .slice(0, 3);
  const mostRead = getTrendingArticles(allArticles, 5);

  useEffect(() => {
    setAiState({ loading: false, activeMode: null });
    setTtsNotice('');
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setTtsStatus('idle');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [article.id]);

  // Reading progress listener
  useEffect(() => {
    const update = () => {
      if (!articleRef.current) return;
      const rect = articleRef.current.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const pct = calculateReadingProgress(
        window.scrollY,
        top,
        articleRef.current.offsetHeight,
        window.innerHeight
      );
      onReadingProgressChange(pct);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      onReadingProgressChange(null);
    };
  }, [article.id, onReadingProgressChange]);

  // JSON-LD NewsArticle Schema
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'terravox-article-schema';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: article.title,
      description: article.standfirst,
      datePublished: article.publishedAt,
      author: {
        '@type': 'Person',
        name: article.author,
      },
      publisher: {
        '@type': 'Organization',
        name: 'TERRAVOX',
      },
    });
    const existing = document.getElementById('terravox-article-schema');
    if (existing) existing.remove();
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [article]);

  const runAiTool = async (
    mode: 'summarize' | 'eli5' | 'translate_bn' | 'deep_analysis'
  ) => {
    setAiState({ loading: true, activeMode: mode });
    try {
      const res = await fetch('/api/ai/article-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          title: article.title,
          standfirst: article.standfirst,
          category: article.category,
          region: article.region,
          author: article.author,
          keyFacts: article.keyFacts,
          body: article.body,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setAiState({
          loading: false,
          activeMode: mode,
          error: data.error || 'Unable to generate AI insight right now.',
        });
        return;
      }
      setAiState({
        loading: false,
        activeMode: mode,
        heading: data.heading,
        summaryPoints: data.summaryPoints,
        prose: data.prose,
        source: data.source,
        thinkingMode: data.thinkingMode,
        notice: data.notice,
      });
    } catch {
      setAiState({
        loading: false,
        activeMode: mode,
        error: 'Connection error while contacting TERRAVOX AI desk.',
      });
    }
  };

  const handleListenToggle = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setTtsNotice('Browser speech synthesis is unavailable in this environment.');
      return;
    }
    const synth = window.speechSynthesis;
    if (ttsStatus === 'speaking') {
      synth.pause();
      setTtsStatus('paused');
      return;
    }
    if (ttsStatus === 'paused') {
      synth.resume();
      setTtsStatus('speaking');
      return;
    }
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${article.title}. ${article.standfirst}. ${article.body.join(' ')}`
    );
    utterance.rate = 1.0;
    utterance.onend = () => setTtsStatus('idle');
    utterance.onerror = () => {
      setTtsStatus('idle');
      setTtsNotice('Audio narration completed or unavailable on this device.');
    };
    synth.speak(utterance);
    setTtsStatus('speaking');
    setTtsNotice('');
  };

  const handleStopTts = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setTtsStatus('idle');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Clipboard fallback in restricted iframe
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateCommentInput(commentAuthor, commentText);
    if (!check.valid) {
      setCommentError(check.error || 'Invalid comment');
      return;
    }
    setCommentError('');
    onAddComment(
      article.id,
      commentAuthor.trim(),
      commentLocation.trim() || 'Global Reader',
      commentText.trim()
    );
    setCommentText('');
  };

  const textSizeClass =
    textSize === 'sm'
      ? 'text-[16px] leading-[1.72]'
      : textSize === 'lg'
      ? 'text-[20px] leading-[1.8]'
      : 'text-[18px] leading-[1.76]';

  const articleComments = comments.filter((c) => c.articleId === article.id);

  return (
    <article
      ref={articleRef}
      className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-6 pb-16"
    >
      {/* Back breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8] hover:text-[#FF4B2B] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Front Page</span>
        </button>

        <div className="flex items-center gap-3 text-xs text-[#64748B] dark:text-[#94A3B8]">
          <span className="inline-flex items-center gap-1 text-[#14B8A6] font-medium">
            <ShieldCheck className="w-4 h-4" />
            Fact-checked
          </span>
          <span aria-hidden="true">·</span>
          <span>Source: {article.verifiedSource}</span>
        </div>
      </div>

      {/* Article Header */}
      <header className="max-w-4xl mb-8">
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.16em] mb-3">
          <span className="text-[#FF4B2B]">{article.contentType}</span>
          <span aria-hidden="true" className="text-[#0B1220]/25 dark:text-[#F7F5F0]/25">
            ·
          </span>
          <span className="text-[#0B1220] dark:text-[#F7F5F0]">
            {t.categories[article.category]}
          </span>
          <span aria-hidden="true" className="text-[#0B1220]/25 dark:text-[#F7F5F0]/25">
            ·
          </span>
          <span className="text-[#14B8A6]">{article.region}</span>
        </div>

        <h1 className="font-editorial text-3xl sm:text-5xl font-bold leading-[1.12] text-[#0B1220] dark:text-[#F7F5F0]">
          {language === 'bn' && article.titleBn ? article.titleBn : article.title}
        </h1>

        <p className="mt-4 text-lg sm:text-xl text-[#475569] dark:text-[#CBD5E1] leading-relaxed font-reading">
          {language === 'bn' && article.standfirstBn ? article.standfirstBn : article.standfirst}
        </p>

        {/* Author + Meta Bar */}
        <div className="mt-6 pt-5 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {article.authorAvatar ? (
              <img
                src={article.authorAvatar}
                alt={article.author}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-full object-cover"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-[#0B1220] dark:bg-[#17233B] text-white flex items-center justify-center font-editorial font-bold text-sm">
                {article.author
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)}
              </div>
            )}
            <div>
              <div className="text-sm font-semibold text-[#0B1220] dark:text-[#F7F5F0]">
                {article.author}
              </div>
              <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                {article.authorRole} · Published {article.publishedLabel} · {article.updatedLabel} ·{' '}
                {article.readTimeMinutes} min read
              </div>
            </div>
          </div>

          {/* Text Size + Save Controls */}
          <div className="flex items-center gap-2">
            <div
              className="inline-flex items-center rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 overflow-hidden"
              role="group"
              aria-label="Article text size"
            >
              {(['sm', 'md', 'lg'] as TextSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setTextSize(sz)}
                  className={`px-2.5 py-1.5 text-xs font-medium uppercase cursor-pointer transition-colors ${
                    textSize === sz
                      ? 'bg-[#0B1220] text-white dark:bg-[#F7F5F0] dark:text-[#0B1220]'
                      : 'text-[#64748B] hover:text-[#0B1220] dark:hover:text-white'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(article.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-semibold transition-colors cursor-pointer ${
                isSaved
                  ? 'border-[#14B8A6] bg-[#14B8A6]/10 text-[#0F766E] dark:text-[#14B8A6]'
                  : 'border-[#0B1220]/15 dark:border-[#F7F5F0]/15 text-[#0B1220] dark:text-[#F7F5F0]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Wide Hero Media */}
      <figure className="mb-10">
        <div className="rounded-lg overflow-hidden border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 max-h-[560px]">
          <EditorialMedia
            media={article.media}
            aspectClass="aspect-[16/9] max-h-[560px] w-full"
            priority
            zoomOnHover={false}
          />
        </div>
        <figcaption className="mt-2.5 text-xs text-[#64748B] dark:text-[#94A3B8] flex flex-wrap justify-between gap-2">
          <span className="italic font-reading">{article.media.caption}</span>
          <span>Credit: {article.media.credit}</span>
        </figcaption>
      </figure>

      {/* Main Article Grid: Sticky Share Rail + Reading Column + Most Read Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sticky Left Share Rail */}
        <aside className="lg:col-span-1 hidden lg:block">
          <div className="sticky top-24 flex flex-col items-center gap-3">
            <span className="text-[10px] uppercase tracking-widest text-[#64748B] dark:text-[#94A3B8]">
              Share
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label="Copy article link"
              title="Copy link"
              className="w-9 h-9 rounded-full border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 flex items-center justify-center hover:border-[#FF4B2B] hover:text-[#FF4B2B] transition-colors cursor-pointer"
            >
              {copiedLink ? <Check className="w-4 h-4 text-[#14B8A6]" /> : <Copy className="w-4 h-4" />}
            </button>
            {[
              ['X', `https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}`],
              ['FB', `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`],
              ['WA', `https://wa.me/?text=${encodeURIComponent(article.title)}`],
              ['IN', `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`],
            ].map(([label, url]) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Share on ${label}`}
                className="w-9 h-9 rounded-full border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 flex items-center justify-center text-[11px] font-bold hover:border-[#FF4B2B] hover:text-[#FF4B2B] transition-colors"
              >
                {label}
              </a>
            ))}
          </div>
        </aside>

        {/* Center Reading Column (65ch–75ch) */}
        <div className="lg:col-span-7 max-w-[70ch]">
          {/* AI-POWERED TOOLS BAR */}
          <section
            aria-label="AI article intelligence tools"
            className="mb-8 rounded-lg border border-[#0B1220]/12 dark:border-[#F7F5F0]/12 bg-[#FFFFFF] dark:bg-[#111A2E] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#14B8A6]">
                <Sparkles className="w-4 h-4" />
                <span>{t.aiToolsTitle}</span>
              </div>
              <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                Reader assistance powered by Gemini
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => runAiTool('summarize')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  aiState.activeMode === 'summarize'
                    ? 'bg-[#FF4B2B] text-white'
                    : 'bg-[#F7F5F0] dark:bg-[#0B1220] text-[#0B1220] dark:text-[#F7F5F0] hover:bg-[#0B1220]/10 dark:hover:bg-[#F7F5F0]/10'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Summarize in 30 seconds</span>
              </button>

              <button
                type="button"
                onClick={() => runAiTool('eli5')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  aiState.activeMode === 'eli5'
                    ? 'bg-[#FF4B2B] text-white'
                    : 'bg-[#F7F5F0] dark:bg-[#0B1220] text-[#0B1220] dark:text-[#F7F5F0] hover:bg-[#0B1220]/10 dark:hover:bg-[#F7F5F0]/10'
                }`}
              >
                <span>Explain like I'm new to this</span>
              </button>

              <button
                type="button"
                onClick={() => runAiTool('translate_bn')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  aiState.activeMode === 'translate_bn'
                    ? 'bg-[#FF4B2B] text-white'
                    : 'bg-[#F7F5F0] dark:bg-[#0B1220] text-[#0B1220] dark:text-[#F7F5F0] hover:bg-[#0B1220]/10 dark:hover:bg-[#F7F5F0]/10'
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-[#14B8A6]" />
                <span>Translate to Bangla</span>
              </button>

              <button
                type="button"
                onClick={() => runAiTool('deep_analysis')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  aiState.activeMode === 'deep_analysis'
                    ? 'bg-[#14B8A6] text-[#0B1220]'
                    : 'bg-[#F7F5F0] dark:bg-[#0B1220] text-[#0B1220] dark:text-[#F7F5F0] hover:bg-[#0B1220]/10 dark:hover:bg-[#F7F5F0]/10'
                }`}
              >
                <Brain className="w-3.5 h-3.5 text-[#14B8A6]" />
                <span>Deep Thinking Brief</span>
              </button>

              <button
                type="button"
                onClick={handleListenToggle}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded text-xs font-semibold transition-colors cursor-pointer ${
                  ttsStatus !== 'idle'
                    ? 'bg-[#0B1220] text-white dark:bg-[#F7F5F0] dark:text-[#0B1220]'
                    : 'bg-[#F7F5F0] dark:bg-[#0B1220] text-[#0B1220] dark:text-[#F7F5F0] hover:bg-[#0B1220]/10 dark:hover:bg-[#F7F5F0]/10'
                }`}
              >
                {ttsStatus === 'speaking' ? (
                  <Pause className="w-3.5 h-3.5 text-[#FF4B2B]" />
                ) : ttsStatus === 'paused' ? (
                  <Play className="w-3.5 h-3.5 text-[#14B8A6]" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#FF4B2B]" />
                )}
                <span>
                  {ttsStatus === 'speaking'
                    ? 'Pause audio'
                    : ttsStatus === 'paused'
                    ? 'Resume audio'
                    : 'Listen to this article'}
                </span>
              </button>

              {ttsStatus !== 'idle' && (
                <button
                  type="button"
                  onClick={handleStopTts}
                  aria-label="Stop narration"
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 text-xs cursor-pointer"
                >
                  <Square className="w-3 h-3" />
                  <span>Stop</span>
                </button>
              )}
            </div>

            {ttsNotice && (
              <p className="mt-3 text-xs text-[#64748B] dark:text-[#94A3B8]">{ttsNotice}</p>
            )}

            {/* AI Output Container */}
            {(aiState.loading || aiState.prose || aiState.error) && (
              <div className="mt-4 pt-4 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10">
                {aiState.loading ? (
                  <div className="space-y-2.5 animate-pulse" aria-busy="true">
                    <div className="h-3.5 bg-[#0B1220]/10 dark:bg-[#F7F5F0]/10 rounded w-1/3" />
                    <div className="h-3 bg-[#0B1220]/10 dark:bg-[#F7F5F0]/10 rounded w-full" />
                    <div className="h-3 bg-[#0B1220]/10 dark:bg-[#F7F5F0]/10 rounded w-5/6" />
                  </div>
                ) : aiState.error ? (
                  <p role="alert" className="text-xs text-[#FF4B2B]">
                    {aiState.error}
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-editorial text-lg font-semibold text-[#0B1220] dark:text-[#F7F5F0]">
                        {aiState.heading}
                      </h3>
                      <span className="text-[11px] font-mono-tabular text-[#14B8A6]">
                        {aiState.source === 'gemini'
                          ? aiState.thinkingMode
                            ? 'Gemini High Reasoning'
                            : 'Gemini Live Synthesis'
                          : 'Editorial Digest Fallback'}
                      </span>
                    </div>

                    {aiState.summaryPoints && aiState.summaryPoints.length > 0 && (
                      <ul className="space-y-1.5 text-sm text-[#0B1220] dark:text-[#F7F5F0]">
                        {aiState.summaryPoints.map((pt, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-[#FF4B2B] font-bold mt-0.5">•</span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                      {aiState.prose}
                    </p>

                    {aiState.notice && (
                      <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                        {aiState.notice}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Key Facts Box */}
          <div className="mb-8 rounded-lg border border-[#0B1220]/12 dark:border-[#F7F5F0]/12 bg-[#EFECE5]/60 dark:bg-[#111A2E]/70 p-5">
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#0B1220] dark:text-[#F7F5F0] mb-3">
              {t.keyFacts}
            </h2>
            <ul className="space-y-2 text-sm text-[#334155] dark:text-[#CBD5E1]">
              {article.keyFacts.map((fact, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono-tabular text-xs font-semibold text-[#14B8A6] mt-0.5">
                    0{idx + 1}.
                  </span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Long-Form Prose */}
          <div className={`font-reading space-y-6 text-[#0B1220] dark:text-[#F7F5F0]/90 ${textSizeClass}`}>
            {article.body.map((para, idx) => (
              <React.Fragment key={idx}>
                <p className={idx === 0 ? 'editorial-dropcap' : ''}>{para}</p>
                {idx === 1 && (
                  <blockquote className="my-8 py-6 border-y border-[#0B1220]/15 dark:border-[#F7F5F0]/15 text-center">
                    <p className="font-editorial italic text-xl sm:text-2xl text-[#0B1220] dark:text-[#F7F5F0] leading-snug max-w-xl mx-auto">
                      “{article.pullQuote}”
                    </p>
                  </blockquote>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Mobile Share Bar */}
          <div className="lg:hidden mt-8 pt-5 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B]">
              <Share2 className="w-4 h-4" />
              Share Dispatch
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 text-xs font-medium cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-[#14B8A6]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Copy link'}</span>
            </button>
          </div>

          {/* Topics & Follow Topic UI */}
          <div className="mt-10 pt-6 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10">
            <div className="text-xs uppercase tracking-[0.16em] text-[#64748B] dark:text-[#94A3B8] font-semibold mb-3">
              Topics in this report (click to follow)
            </div>
            <div className="flex flex-wrap gap-2">
              {article.topics.map((topic) => {
                const following = followedTopics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => onToggleFollowTopic(topic)}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                      following
                        ? 'bg-[#14B8A6] text-[#0B1220] font-semibold'
                        : 'border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 text-[#0B1220] dark:text-[#F7F5F0] hover:border-[#FF4B2B]'
                    }`}
                  >
                    {following ? `✓ Following ${topic}` : `+ Follow ${topic}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Related Reporting */}
          {related.length > 0 && (
            <section aria-label="Related stories" className="mt-12 pt-8 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10">
              <h2 className="font-editorial text-2xl font-semibold text-[#0B1220] dark:text-[#F7F5F0] mb-5">
                {t.relatedStories}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {related.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectArticle(rel)}
                    className="text-left group cursor-pointer"
                  >
                    <div className="rounded overflow-hidden mb-2.5">
                      <EditorialMedia media={rel.media} aspectClass="aspect-[4/3]" />
                    </div>
                    <div className="text-[11px] text-[#FF4B2B] font-semibold mb-1">
                      {rel.category} · {rel.region}
                    </div>
                    <h3 className="font-editorial text-sm font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors line-clamp-2">
                      {rel.title}
                    </h3>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Reader Discussion / Comments UI */}
          <section
            aria-labelledby="comments-heading"
            className="mt-12 pt-8 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10"
          >
            <h2
              id="comments-heading"
              className="font-editorial text-2xl font-semibold text-[#0B1220] dark:text-[#F7F5F0] mb-5"
            >
              Reader Perspective ({articleComments.length})
            </h2>

            <form
              onSubmit={handleCommentSubmit}
              noValidate
              className="rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] p-5 space-y-3 mb-6"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="comment-name" className="block text-xs font-medium mb-1">
                    Full Name
                  </label>
                  <input
                    id="comment-name"
                    type="text"
                    value={commentAuthor}
                    onChange={(e) => setCommentAuthor(e.target.value)}
                    placeholder="e.g. Dr. Ananya Sen"
                    className="w-full px-3 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#F7F5F0]/40 dark:bg-[#0B1220] text-sm focus:outline-none focus:border-[#FF4B2B]"
                  />
                </div>
                <div>
                  <label htmlFor="comment-city" className="block text-xs font-medium mb-1">
                    City / Bureau (optional)
                  </label>
                  <input
                    id="comment-city"
                    type="text"
                    value={commentLocation}
                    onChange={(e) => setCommentLocation(e.target.value)}
                    placeholder="e.g. Dhaka"
                    className="w-full px-3 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#F7F5F0]/40 dark:bg-[#0B1220] text-sm focus:outline-none focus:border-[#FF4B2B]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="comment-body" className="block text-xs font-medium mb-1">
                  Your Comment
                </label>
                <textarea
                  id="comment-body"
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Share informed commentary on this dispatch..."
                  className="w-full px-3 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#F7F5F0]/40 dark:bg-[#0B1220] text-sm focus:outline-none focus:border-[#FF4B2B]"
                />
              </div>
              {commentError && (
                <p role="alert" className="text-xs font-medium text-[#FF4B2B]">
                  {commentError}
                </p>
              )}
              <button
                type="submit"
                className="px-4 py-2 rounded bg-[#0B1220] dark:bg-[#F7F5F0] text-white dark:text-[#0B1220] text-xs font-semibold hover:bg-[#FF4B2B] dark:hover:bg-[#FF4B2B] dark:hover:text-white transition-colors cursor-pointer"
              >
                Post Comment
              </button>
            </form>

            <div className="space-y-4">
              {articleComments.length === 0 ? (
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  No reader notes yet. Be the first to contribute to the discussion.
                </p>
              ) : (
                articleComments.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E]"
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-[#0B1220] dark:text-[#F7F5F0]">
                        {c.author} · <span className="font-normal text-[#14B8A6]">{c.location}</span>
                      </span>
                      <span className="text-[#64748B] dark:text-[#94A3B8]">{c.createdAt}</span>
                    </div>
                    <p className="text-sm text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                      {c.text}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Sidebar: Most Read */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="sticky top-24 rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] p-5">
            <h2 className="font-editorial text-xl font-semibold text-[#0B1220] dark:text-[#F7F5F0] pb-3 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10 mb-4">
              {t.mostRead}
            </h2>
            <ol className="divide-y divide-[#0B1220]/10 dark:divide-[#F7F5F0]/10">
              {mostRead.map((item, idx) => (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0 flex gap-3 items-baseline group">
                  <span className="font-mono-tabular text-sm font-bold text-[#FF4B2B]">
                    0{idx + 1}
                  </span>
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectArticle(item)}
                      className="text-left cursor-pointer"
                    >
                      <h3 className="font-editorial text-sm font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors">
                        {item.title}
                      </h3>
                    </button>
                    <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-1 font-mono-tabular">
                      {item.category} · {formatViewCount(item.views)} views
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </article>
  );
};

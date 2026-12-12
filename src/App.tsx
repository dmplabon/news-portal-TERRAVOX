import React, { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ARTICLES } from './data/articles';
import type {
  Article,
  Category,
  CommentItem,
  Language,
  NavSection,
  Region,
  TrustPageSlug,
} from './types/news';
import { HeaderNav } from './components/HeaderNav';
import { BreakingTicker } from './components/BreakingTicker';
import { HomePage } from './components/HomePage';
import { ArticlePage } from './components/ArticlePage';
import { CategoryPage } from './components/CategoryPage';
import { SavedPage } from './components/SavedPage';
import { TrustPages } from './components/TrustPages';
import { SearchOverlay } from './components/SearchOverlay';
import { NewsletterAndFooter } from './components/NewsletterAndFooter';
import { AuthModal } from './components/AuthModal';

type RouteView =
  | { kind: 'home' }
  | { kind: 'article'; slug: string }
  | { kind: 'category'; category: Category }
  | { kind: 'region'; region: Region }
  | { kind: 'saved' }
  | { kind: 'trust'; slug: TrustPageSlug };

const TRUST_SLUGS: TrustPageSlug[] = [
  'about',
  'editorial-standards',
  'corrections',
  'contact',
  'privacy',
  'terms',
  'advertise',
];

function parseRouteFromPath(pathname: string): RouteView {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean.startsWith('/article/')) {
    return { kind: 'article', slug: decodeURIComponent(clean.replace('/article/', '')) };
  }
  if (clean.startsWith('/category/')) {
    const cat = decodeURIComponent(clean.replace('/category/', '')) as Category;
    return { kind: 'category', category: cat };
  }
  if (clean.startsWith('/region/')) {
    const reg = decodeURIComponent(clean.replace('/region/', '')) as Region;
    return { kind: 'region', region: reg };
  }
  if (clean === '/saved') {
    return { kind: 'saved' };
  }
  if (clean.startsWith('/page/')) {
    const slug = clean.replace('/page/', '') as TrustPageSlug;
    if (TRUST_SLUGS.includes(slug)) {
      return { kind: 'trust', slug };
    }
  }
  return { kind: 'home' };
}

function getStorageArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

const INITIAL_COMMENTS: CommentItem[] = [
  {
    id: 'c-seed-1',
    articleId: 'art-01',
    author: 'Dr. Rafiqul Islam',
    location: 'Chittagong',
    createdAt: '1h ago',
    text: 'Synchronized customs pre-clearance for priority grain and medical containers could meaningfully stabilize winter freight schedules across South Asian ports.',
  },
];

export default function App() {
  const [route, setRoute] = useState<RouteView>(() =>
    parseRouteFromPath(typeof window !== 'undefined' ? window.location.pathname : '/')
  );

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem('terravox_lang') === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });

  const [selectedRegion, setSelectedRegion] = useState<Region>('Asia');
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    getStorageArray<string>('terravox_saved', ['art-01'])
  );
  const [followedTopics, setFollowedTopics] = useState<string[]>(() =>
    getStorageArray<string>('terravox_topics', ['Diplomacy', 'Climate Science'])
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    getStorageArray<string>('terravox_searches', ['Geneva', 'Semiconductors'])
  );
  const [comments, setComments] = useState<CommentItem[]>(() =>
    getStorageArray<CommentItem>('terravox_comments', INITIAL_COMMENTS)
  );

  const [searchOpen, setSearchOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'subscribe' | null>(null);
  const [readingProgress, setReadingProgress] = useState<number | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: RouteView, path: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('terravox_theme', darkMode ? 'dark' : 'light');
    } catch {}
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('terravox_lang', language);
    } catch {}
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem('terravox_saved', JSON.stringify(savedIds));
    } catch {}
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('terravox_topics', JSON.stringify(followedTopics));
    } catch {}
  }, [followedTopics]);

  useEffect(() => {
    try {
      localStorage.setItem('terravox_searches', JSON.stringify(recentSearches));
    } catch {}
  }, [recentSearches]);

  useEffect(() => {
    try {
      localStorage.setItem('terravox_comments', JSON.stringify(comments));
    } catch {}
  }, [comments]);

  // Dynamic Document Title for SEO
  useEffect(() => {
    if (route.kind === 'article') {
      const found = ARTICLES.find((a) => a.slug === route.slug);
      document.title = found ? `${found.title} — TERRAVOX` : 'TERRAVOX — The World, Clearly.';
    } else if (route.kind === 'category') {
      document.title = `${route.category} — TERRAVOX`;
    } else if (route.kind === 'region') {
      document.title = `${route.region} Bureau — TERRAVOX`;
    } else if (route.kind === 'saved') {
      document.title = 'Saved Library — TERRAVOX';
    } else {
      document.title = 'TERRAVOX — The World, Clearly.';
    }
  }, [route]);

  const handleSelectArticle = (article: Article) => {
    navigate({ kind: 'article', slug: article.slug }, `/article/${article.slug}`);
  };

  const handleSelectSection = (section: NavSection) => {
    if (section === 'Video') {
      if (route.kind !== 'home') {
        navigate({ kind: 'home' }, '/');
        window.setTimeout(() => {
          document.getElementById('section-video')?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document.getElementById('section-video')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    if (section === 'Podcasts') {
      if (route.kind !== 'home') {
        navigate({ kind: 'home' }, '/');
        window.setTimeout(() => {
          document.getElementById('section-podcasts')?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document.getElementById('section-podcasts')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    navigate({ kind: 'category', category: section }, `/category/${section}`);
  };

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  };

  const handleToggleFollowTopic = (topic: string) => {
    setFollowedTopics((prev) =>
      prev.includes(topic) ? prev.filter((item) => item !== topic) : [topic, ...prev]
    );
  };

  const handleRecordSearch = (term: string) => {
    setRecentSearches((prev) => [term, ...prev.filter((t) => t !== term)].slice(0, 6));
  };

  const handleAddComment = (
    articleId: string,
    author: string,
    location: string,
    text: string
  ) => {
    const newComment: CommentItem = {
      id: `c-${Date.now()}`,
      articleId,
      author,
      location,
      createdAt: 'Just now',
      text,
    };
    setComments((prev) => [newComment, ...prev]);
  };

  const breakingArticles = ARTICLES.filter((a) => a.isBreaking);
  const activeArticle =
    route.kind === 'article'
      ? ARTICLES.find((a) => a.slug === route.slug) ?? ARTICLES[0]
      : null;

  const activeSectionName =
    route.kind === 'category'
      ? route.category
      : route.kind === 'article' && activeArticle
      ? activeArticle.category
      : '';

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#0B1220] dark:bg-[#0B1220] dark:text-[#F7F5F0]">
        <HeaderNav
          articles={ARTICLES}
          language={language}
          darkMode={darkMode}
          savedCount={savedIds.length}
          activeSection={activeSectionName}
          readingProgress={route.kind === 'article' ? readingProgress : null}
          onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'bn' : 'en'))}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenAuthModal={(m) => setAuthModalMode(m)}
          onNavigateHome={() => navigate({ kind: 'home' }, '/')}
          onSelectSection={handleSelectSection}
          onSelectArticle={handleSelectArticle}
          onOpenSaved={() => navigate({ kind: 'saved' }, '/saved')}
        />

        <BreakingTicker
          items={breakingArticles}
          language={language}
          onSelectArticle={handleSelectArticle}
        />

        <div className="flex-1">
          {route.kind === 'home' && (
            <HomePage
              articles={ARTICLES}
              language={language}
              savedIds={savedIds}
              selectedRegion={selectedRegion}
              onSelectRegion={setSelectedRegion}
              onSelectArticle={handleSelectArticle}
              onSelectCategory={(cat) =>
                navigate({ kind: 'category', category: cat }, `/category/${cat}`)
              }
              onExploreRegionPage={(reg) =>
                navigate({ kind: 'region', region: reg }, `/region/${reg}`)
              }
              onToggleSave={handleToggleSave}
            />
          )}

          {route.kind === 'article' && activeArticle && (
            <ArticlePage
              article={activeArticle}
              allArticles={ARTICLES}
              language={language}
              isSaved={savedIds.includes(activeArticle.id)}
              followedTopics={followedTopics}
              comments={comments}
              onBackHome={() => navigate({ kind: 'home' }, '/')}
              onSelectArticle={handleSelectArticle}
              onToggleSave={handleToggleSave}
              onToggleFollowTopic={handleToggleFollowTopic}
              onAddComment={handleAddComment}
              onReadingProgressChange={setReadingProgress}
            />
          )}

          {route.kind === 'category' && (
            <CategoryPage
              key={`cat-${route.category}`}
              articles={ARTICLES}
              initialCategory={route.category}
              language={language}
              savedIds={savedIds}
              followedTopics={followedTopics}
              onBackHome={() => navigate({ kind: 'home' }, '/')}
              onSelectArticle={handleSelectArticle}
              onToggleSave={handleToggleSave}
              onToggleFollowTopic={handleToggleFollowTopic}
            />
          )}

          {route.kind === 'region' && (
            <CategoryPage
              key={`reg-${route.region}`}
              articles={ARTICLES}
              initialRegion={route.region}
              language={language}
              savedIds={savedIds}
              followedTopics={followedTopics}
              onBackHome={() => navigate({ kind: 'home' }, '/')}
              onSelectArticle={handleSelectArticle}
              onToggleSave={handleToggleSave}
              onToggleFollowTopic={handleToggleFollowTopic}
            />
          )}

          {route.kind === 'saved' && (
            <SavedPage
              articles={ARTICLES}
              savedIds={savedIds}
              followedTopics={followedTopics}
              onBackHome={() => navigate({ kind: 'home' }, '/')}
              onSelectArticle={handleSelectArticle}
              onToggleSave={handleToggleSave}
              onToggleFollowTopic={handleToggleFollowTopic}
            />
          )}

          {route.kind === 'trust' && (
            <TrustPages
              slug={route.slug}
              onBackHome={() => navigate({ kind: 'home' }, '/')}
              onNavigateTrust={(s) => navigate({ kind: 'trust', slug: s }, `/page/${s}`)}
            />
          )}
        </div>

        <NewsletterAndFooter
          language={language}
          onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'bn' : 'en'))}
          onSelectCategory={(cat) =>
            navigate({ kind: 'category', category: cat }, `/category/${cat}`)
          }
          onSelectTrustPage={(s) => navigate({ kind: 'trust', slug: s }, `/page/${s}`)}
        />

        <SearchOverlay
          open={searchOpen}
          articles={ARTICLES}
          recentSearches={recentSearches}
          onClose={() => setSearchOpen(false)}
          onRecordSearch={handleRecordSearch}
          onSelectArticle={handleSelectArticle}
        />

        <AuthModal mode={authModalMode} onClose={() => setAuthModalMode(null)} />
      </div>
    </MotionConfig>
  );
}

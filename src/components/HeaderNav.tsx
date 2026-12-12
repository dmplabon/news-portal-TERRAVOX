import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  Globe,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import type { Article, Category, Language, NavSection } from '../types/news';
import { CATEGORY_LIST, TRANSLATIONS } from '../data/i18n';
import { getWorldClocks } from '../utils/newsLogic';
import { BrandLogo } from './BrandLogo';
import { EditorialMedia } from './EditorialMedia';

interface HeaderNavProps {
  articles: Article[];
  language: Language;
  darkMode: boolean;
  savedCount: number;
  activeSection: string;
  readingProgress: number | null;
  onToggleLanguage: () => void;
  onToggleDarkMode: () => void;
  onOpenSearch: () => void;
  onOpenAuthModal: (mode: 'signin' | 'subscribe') => void;
  onNavigateHome: () => void;
  onSelectSection: (section: NavSection) => void;
  onSelectArticle: (article: Article) => void;
  onOpenSaved: () => void;
}

const ALL_NAV_SECTIONS: NavSection[] = [
  ...CATEGORY_LIST,
  'Video',
  'Podcasts',
];

const SECTION_TOPICS: Record<NavSection, string[]> = {
  World: ['Diplomacy', 'Maritime', 'Europe', 'Global Trade'],
  Politics: ['Elections', 'AI Policy', 'Fiscal Policy', 'Civic Policy'],
  Business: ['Central Banks', 'Logistics', 'Bonds', 'Critical Minerals'],
  Technology: ['Semiconductors', 'Artificial Intelligence', 'Subsea Cables', 'Rail'],
  Science: ['Quantum Computing', 'Space', 'Marine Biology', 'Urban Planning'],
  Health: ['Public Health', 'Oncology', 'Antimicrobial Resistance', 'Neuroscience'],
  Climate: ['Climate Science', 'Clean Energy', 'Water Security', 'Batteries'],
  Sports: ['Football', 'Cricket', 'Marathon', 'Chess'],
  Culture: ['Architecture', 'Books', 'Archives', 'Music'],
  Opinion: ['Economics', 'Governance', 'Journalism', 'Digital Governance'],
  Video: ['Geneva Summit', 'Cleanroom Fab', 'Arctic Glacier', 'Kyoto Timber'],
  Podcasts: ['The Global Ledger', 'Dateline Dhaka', 'Frontier Lab', 'Cultural Corridor'],
};

export const HeaderNav: React.FC<HeaderNavProps> = ({
  articles,
  language,
  darkMode,
  savedCount,
  activeSection,
  readingProgress,
  onToggleLanguage,
  onToggleDarkMode,
  onOpenSearch,
  onOpenAuthModal,
  onNavigateHome,
  onSelectSection,
  onSelectArticle,
  onOpenSaved,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [hoveredSection, setHoveredSection] = useState<NavSection | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  const t = TRANSLATIONS[language];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const clocks = getWorldClocks(now);
  const formattedDate = new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(now);

  const featuredForMenu = hoveredSection
    ? articles.find((a) => a.category === hoveredSection) ?? articles[0]
    : null;

  return (
    <>
      {/* Top Utility Bar (desktop & tablet) */}
      <div className="hidden md:block border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#EFECE5] dark:bg-[#070C16] text-xs">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-[#475569] dark:text-[#94A3B8] overflow-hidden">
            <span className="font-medium text-[#0B1220] dark:text-[#F7F5F0] whitespace-nowrap">
              {formattedDate}
            </span>
            <span aria-hidden="true" className="text-[#0B1220]/20 dark:text-[#F7F5F0]/20">
              |
            </span>
            <div className="hidden xl:flex items-center gap-4" aria-label="World clocks">
              {clocks.map((c) => (
                <span key={c.city} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span className="text-[#64748B] dark:text-[#94A3B8]">{c.city}</span>
                  <span className="font-mono-tabular font-medium text-[#0B1220] dark:text-[#F7F5F0]">
                    {c.formattedTime}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleLanguage}
              aria-label={`Switch language to ${language === 'en' ? 'Bangla' : 'English'}`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium text-[#0B1220] dark:text-[#F7F5F0] hover:bg-[#0B1220]/5 dark:hover:bg-[#F7F5F0]/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-[#14B8A6]" />
              <span>{language === 'en' ? 'English / বাংলা' : 'বাংলা / English'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium text-[#0B1220] dark:text-[#F7F5F0] hover:bg-[#0B1220]/5 dark:hover:bg-[#F7F5F0]/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-[#14B8A6]" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden lg:inline">{darkMode ? 'Light' : 'Dark'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenAuthModal('signin')}
              className="px-2.5 py-1 text-xs font-medium text-[#0B1220] dark:text-[#F7F5F0] hover:text-[#FF4B2B] transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.signIn}
            </button>

            <button
              type="button"
              onClick={() => onOpenAuthModal('subscribe')}
              className="px-3 py-1 rounded bg-[#FF4B2B] hover:bg-[#E03B1D] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {t.subscribe}
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        onMouseLeave={() => setHoveredSection(null)}
        className={`sticky top-0 z-40 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10 transition-all duration-200 ${
          scrolled
            ? 'bg-[#F7F5F0]/90 dark:bg-[#0B1220]/90 backdrop-blur-md shadow-sm'
            : 'bg-[#F7F5F0] dark:bg-[#0B1220]'
        }`}
      >
        <div
          className={`max-w-[1380px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 transition-all duration-200 ${
            scrolled ? 'h-14' : 'h-16 md:h-[68px]'
          }`}
        >
          {/* Left: Mobile drawer button + Brand Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-md text-[#0B1220] dark:text-[#F7F5F0] hover:bg-[#0B1220]/5 dark:hover:bg-[#F7F5F0]/10 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setHoveredSection(null);
                onNavigateHome();
              }}
              aria-label="TERRAVOX Home"
              className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF4B2B] rounded"
            >
              <BrandLogo compact={scrolled} />
            </button>
          </div>

          {/* Center: Mega-menu Navigation (Desktop) */}
          <nav
            aria-label="Primary sections"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1.5"
          >
            {ALL_NAV_SECTIONS.map((sec) => {
              const isActive = activeSection === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onMouseEnter={() => setHoveredSection(sec)}
                  onFocus={() => setHoveredSection(sec)}
                  onClick={() => {
                    setHoveredSection(null);
                    onSelectSection(sec);
                  }}
                  aria-expanded={hoveredSection === sec}
                  className={`px-1.5 xl:px-2 py-1.5 text-[12.5px] xl:text-[13px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-0.5 transition-colors cursor-pointer rounded ${
                    isActive
                      ? 'text-[#FF4B2B] font-semibold'
                      : 'text-[#0B1220]/85 dark:text-[#F7F5F0]/85 hover:text-[#FF4B2B] dark:hover:text-[#FF4B2B]'
                  }`}
                >
                  <span>{t.categories[sec]}</span>
                  <ChevronDown className="w-3 h-3 opacity-45 hidden 2xl:inline-block" />
                </button>
              );
            })}
          </nav>

          {/* Right: Saved + Search + Mobile theme toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSaved}
              aria-label={`Saved articles (${savedCount})`}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium text-[#0B1220] dark:text-[#F7F5F0] hover:bg-[#0B1220]/5 dark:hover:bg-[#F7F5F0]/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Bookmark className="w-4 h-4 text-[#14B8A6]" />
              <span className="hidden sm:inline">{t.saved}</span>
              <span className="font-mono-tabular text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                {savedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="md:hidden p-2 rounded-md text-[#0B1220] dark:text-[#F7F5F0] hover:bg-[#0B1220]/5 dark:hover:bg-[#F7F5F0]/10 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#14B8A6]" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Open global search"
              className="p-2 rounded-md text-[#0B1220] dark:text-[#F7F5F0] hover:bg-[#0B1220]/5 dark:hover:bg-[#F7F5F0]/10 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mega-Menu Dropdown Panel */}
        {hoveredSection && featuredForMenu && (
          <div className="hidden lg:block absolute left-0 right-0 top-full border-b border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#FFFFFF] dark:bg-[#111A2E] shadow-xl">
            <div className="max-w-[1380px] mx-auto px-6 py-6 grid grid-cols-12 gap-8">
              <div className="col-span-3 border-r border-[#0B1220]/10 dark:border-[#F7F5F0]/10 pr-6">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#64748B] dark:text-[#94A3B8] mb-3 font-semibold">
                  {t.categories[hoveredSection]} Desk
                </p>
                <ul className="space-y-2 text-sm">
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSection(hoveredSection);
                        setHoveredSection(null);
                      }}
                      className="font-semibold text-[#FF4B2B] hover:underline cursor-pointer"
                    >
                      All {hoveredSection} Coverage →
                    </button>
                  </li>
                  {(SECTION_TOPICS[hoveredSection] ?? []).map((topic) => (
                    <li key={topic}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSection(hoveredSection);
                          setHoveredSection(null);
                        }}
                        className="text-[#0B1220]/80 dark:text-[#F7F5F0]/80 hover:text-[#FF4B2B] transition-colors cursor-pointer"
                      >
                        {topic}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-4">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#64748B] dark:text-[#94A3B8] mb-3 font-semibold">
                  Latest in {hoveredSection}
                </p>
                <div className="space-y-3">
                  {articles
                    .filter((a) =>
                      hoveredSection === 'Video' || hoveredSection === 'Podcasts'
                        ? true
                        : a.category === hoveredSection
                    )
                    .slice(0, 3)
                    .map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          onSelectArticle(item);
                          setHoveredSection(null);
                        }}
                        className="block text-left group cursor-pointer"
                      >
                        <div className="text-xs text-[#64748B] dark:text-[#94A3B8] mb-0.5">
                          {item.region} · {item.publishedLabel}
                        </div>
                        <div className="text-sm font-medium text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors line-clamp-2">
                          {item.title}
                        </div>
                      </button>
                    ))}
                </div>
              </div>

              <div className="col-span-5">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#64748B] dark:text-[#94A3B8] mb-3 font-semibold">
                  Editor’s Featured Dispatch
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onSelectArticle(featuredForMenu);
                    setHoveredSection(null);
                  }}
                  className="group grid grid-cols-5 gap-4 text-left items-center cursor-pointer"
                >
                  <div className="col-span-2 rounded overflow-hidden">
                    <EditorialMedia media={featuredForMenu.media} aspectClass="aspect-[4/3]" />
                  </div>
                  <div className="col-span-3">
                    <div className="text-xs text-[#14B8A6] font-medium mb-1">
                      {featuredForMenu.contentType} · {featuredForMenu.readTimeMinutes} min read
                    </div>
                    <h4 className="font-editorial text-base font-semibold text-[#0B1220] dark:text-[#F7F5F0] group-hover:text-[#FF4B2B] transition-colors line-clamp-2">
                      {featuredForMenu.title}
                    </h4>
                    <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1.5 line-clamp-2">
                      {featuredForMenu.standfirst}
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reading Progress Bar on Article Pages */}
        {readingProgress !== null && (
          <div
            role="progressbar"
            aria-label="Article reading progress"
            aria-valuenow={readingProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-[3px] w-full bg-[#0B1220]/10 dark:bg-[#F7F5F0]/10"
          >
            <div
              className="h-full bg-[#FF4B2B] transition-transform duration-150 ease-out origin-left"
              style={{ transform: `scaleX(${readingProgress / 100})` }}
            />
          </div>
        )}
      </header>

      {/* Mobile Slide-In Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0B1220]/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside
            aria-label="Mobile navigation drawer"
            className="relative w-[86%] max-w-sm h-full bg-[#F7F5F0] dark:bg-[#0B1220] text-[#0B1220] dark:text-[#F7F5F0] overflow-y-auto p-5 flex flex-col gap-6 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10">
              <BrandLogo compact />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-md hover:bg-[#0B1220]/5 dark:hover:bg-[#F7F5F0]/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSearch();
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#FFFFFF] dark:bg-[#111A2E] text-sm text-[#64748B] dark:text-[#94A3B8] cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>{t.searchPlaceholder}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              {ALL_NAV_SECTIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    onSelectSection(sec);
                    setMobileMenuOpen(false);
                  }}
                  className="text-left px-3 py-2.5 rounded-md text-sm font-medium border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 hover:border-[#FF4B2B] hover:text-[#FF4B2B] transition-colors cursor-pointer"
                >
                  {t.categories[sec]}
                </button>
              ))}
            </div>

            <div className="pt-4 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10 space-y-3">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={onToggleLanguage}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 text-xs font-medium cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-[#14B8A6]" />
                  <span>{language === 'en' ? 'বাংলা সংস্করণ' : 'English Edition'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 text-xs font-medium cursor-pointer"
                >
                  {darkMode ? <Sun className="w-3.5 h-3.5 text-[#14B8A6]" /> : <Moon className="w-3.5 h-3.5" />}
                  <span>{darkMode ? 'Light' : 'Dark'}</span>
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuthModal('signin');
                  }}
                  className="py-2.5 rounded border border-[#0B1220]/20 dark:border-[#F7F5F0]/20 text-xs font-semibold cursor-pointer"
                >
                  {t.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuthModal('subscribe');
                  }}
                  className="py-2.5 rounded bg-[#FF4B2B] text-white text-xs font-semibold cursor-pointer"
                >
                  {t.subscribe}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

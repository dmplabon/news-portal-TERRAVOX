import React, { useState } from 'react';
import { CheckCircle2, Mail, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import type { Category, Language, TrustPageSlug } from '../types/news';
import { CATEGORY_LIST, TRANSLATIONS } from '../data/i18n';
import { isValidEmail } from '../utils/newsLogic';
import { BrandLogo } from './BrandLogo';

interface NewsletterAndFooterProps {
  language: Language;
  onToggleLanguage: () => void;
  onSelectCategory: (category: Category) => void;
  onSelectTrustPage: (page: TrustPageSlug) => void;
}

export const NewsletterAndFooter: React.FC<NewsletterAndFooterProps> = ({
  language,
  onToggleLanguage,
  onSelectCategory,
  onSelectTrustPage,
}) => {
  const t = TRANSLATIONS[language];
  const [email, setEmail] = useState('');
  const [edition, setEdition] = useState('Global Morning Briefing');
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSubscribed(true);
  };

  return (
    <>
      {/* 11. Newsletter Signup */}
      <section
        aria-labelledby="newsletter-heading"
        className="border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#EFECE5] dark:bg-[#111A2E] py-14 sm:py-16"
      >
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#FF4B2B] mb-2">
              <Mail className="w-3.5 h-3.5" />
              <span>Daily Editorial Briefing</span>
            </div>
            <h2
              id="newsletter-heading"
              className="font-editorial text-2xl sm:text-4xl font-semibold text-[#0B1220] dark:text-[#F7F5F0]"
            >
              {t.newsletterTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#475569] dark:text-[#94A3B8] mt-3 leading-relaxed">
              {t.newsletterSubtitle}
            </p>
          </div>

          <div className="lg:col-span-6">
            {subscribed ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="rounded-lg border border-[#14B8A6]/40 bg-[#FFFFFF] dark:bg-[#0B1220] p-6"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#14B8A6] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-editorial text-lg font-semibold text-[#0B1220] dark:text-[#F7F5F0]">
                      Subscription Confirmed
                    </h3>
                    <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1">
                      <strong>{email}</strong> is enrolled in <strong>{edition}</strong>. Your
                      first briefing arrives at 06:00 local time.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubscribed(false);
                        setEmail('');
                      }}
                      className="mt-3 text-xs font-semibold text-[#FF4B2B] hover:underline cursor-pointer"
                    >
                      Manage another address
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#0B1220] p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Newsletter edition">
                  {['Global Morning Briefing', 'Markets & Tech', 'Weekend Longreads'].map((ed) => (
                    <button
                      key={ed}
                      type="button"
                      onClick={() => setEdition(ed)}
                      className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                        edition === ed
                          ? 'bg-[#0B1220] text-white dark:bg-[#F7F5F0] dark:text-[#0B1220]'
                          : 'bg-[#F7F5F0] dark:bg-[#111A2E] text-[#475569] dark:text-[#94A3B8]'
                      }`}
                    >
                      {ed}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="name@company.com"
                    className="flex-1 px-4 py-2.5 rounded border border-[#0B1220]/20 dark:border-[#F7F5F0]/20 bg-[#F7F5F0]/40 dark:bg-[#111A2E] text-sm text-[#0B1220] dark:text-[#F7F5F0] placeholder:text-[#64748B] focus:outline-none focus:border-[#FF4B2B]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded bg-[#FF4B2B] hover:bg-[#E03B1D] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.newsletterCta}
                  </button>
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-[#D9381E] dark:text-[#FF4B2B]">
                    {error}
                  </p>
                )}

                <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                  Zero spam. Unsubscribe in one click. Governed by our{' '}
                  <button
                    type="button"
                    onClick={() => onSelectTrustPage('privacy')}
                    className="underline hover:text-[#FF4B2B] cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                  .
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 12. Footer */}
      <footer className="bg-[#0B1220] text-[#F7F5F0] pt-14 pb-10 border-t border-[#F7F5F0]/10">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#F7F5F0]/10">
            <div className="md:col-span-4 space-y-4">
              <div className="text-white">
                <span className="inline-flex items-center gap-2.5">
                  <BrandLogo className="[&_span]:text-white [&_circle]:stroke-white" />
                </span>
              </div>
              <p className="text-sm text-[#94A3B8] leading-relaxed max-w-sm">
                TERRAVOX — <em className="text-[#F7F5F0]">{t.tagline}</em> Independent
                international reporting from six global bureaus, dedicated to verified facts,
                context, and editorial rigor.
              </p>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <a
                  href="#apps-ios"
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectTrustPage('about');
                  }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-[#F7F5F0]/20 hover:border-[#14B8A6] text-xs font-medium text-[#F7F5F0] transition-colors"
                >
                  <Smartphone className="w-4 h-4 text-[#14B8A6]" />
                  <span>iOS App</span>
                </a>
                <a
                  href="#apps-android"
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectTrustPage('about');
                  }}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-[#F7F5F0]/20 hover:border-[#14B8A6] text-xs font-medium text-[#F7F5F0] transition-colors"
                >
                  <Smartphone className="w-4 h-4 text-[#FF4B2B]" />
                  <span>Android App</span>
                </a>
              </div>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs uppercase tracking-[0.16em] text-[#94A3B8] font-semibold mb-4">
                Sections
              </h3>
              <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
                {CATEGORY_LIST.map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory(cat)}
                      className="text-[#CBD5E1] hover:text-[#FF4B2B] transition-colors cursor-pointer"
                    >
                      {t.categories[cat]}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs uppercase tracking-[0.16em] text-[#94A3B8] font-semibold mb-4">
                Trust & Governance
              </h3>
              <ul className="space-y-2.5 text-sm">
                {(
                  [
                    ['about', 'About TERRAVOX'],
                    ['editorial-standards', 'Editorial Standards'],
                    ['corrections', 'Corrections & Clarifications'],
                    ['contact', 'Contact Bureaus'],
                    ['advertise', 'Advertise With Us'],
                  ] as Array<[TrustPageSlug, string]>
                ).map(([slug, label]) => (
                  <li key={slug}>
                    <button
                      type="button"
                      onClick={() => onSelectTrustPage(slug)}
                      className="text-[#CBD5E1] hover:text-[#14B8A6] transition-colors cursor-pointer"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2 space-y-4">
              <h3 className="text-xs uppercase tracking-[0.16em] text-[#94A3B8] font-semibold">
                Edition & Social
              </h3>
              <button
                type="button"
                onClick={onToggleLanguage}
                className="w-full px-3 py-2 rounded border border-[#F7F5F0]/20 text-xs font-medium text-left hover:border-[#14B8A6] transition-colors cursor-pointer"
              >
                {language === 'en' ? 'Edition: English (Switch বাংলা)' : 'সংস্করণ: বাংলা (English)'}
              </button>
              <div className="flex items-center gap-3 text-xs text-[#94A3B8]">
                <a href="https://x.com" target="_blank" rel="noreferrer" className="hover:text-white">
                  X
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-white">
                  LinkedIn
                </a>
                <a href="https://youtube.com" target="_blank" rel="noreferrer" className="hover:text-white">
                  YouTube
                </a>
                <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-white">
                  Instagram
                </a>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-[#94A3B8]">
            <div className="space-y-1">
              <p>© 2026 TERRAVOX Global Media Group. All rights reserved.</p>
              <p className="text-[#64748B]">
                Archive Note: Curated sample international journalism dispatches are displayed by
                default alongside optional live Gemini Search grounding when an API key is enabled.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5 shrink-0">
              <button
                type="button"
                onClick={() => onSelectTrustPage('privacy')}
                className="hover:text-white cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => onSelectTrustPage('terms')}
                className="hover:text-white cursor-pointer"
              >
                Terms of Service
              </button>
              <button
                type="button"
                onClick={() => onSelectTrustPage('corrections')}
                className="hover:text-white cursor-pointer"
              >
                Editorial Corrections
              </button>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

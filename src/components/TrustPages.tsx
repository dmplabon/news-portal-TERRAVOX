import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { TrustPageSlug } from '../types/news';
import { isValidEmail } from '../utils/newsLogic';

interface TrustPagesProps {
  slug: TrustPageSlug;
  onBackHome: () => void;
  onNavigateTrust: (slug: TrustPageSlug) => void;
}

const TRUST_CONTENT: Record<
  Exclude<TrustPageSlug, 'contact'>,
  { kicker: string; title: string; lead: string; sections: Array<{ heading: string; body: string }> }
> = {
  about: {
    kicker: 'Institutional Profile',
    title: 'About TERRAVOX',
    lead: 'Founded on a simple editorial conviction: global readers deserve reporting that treats complexity with patience, verified evidence, and geographic breadth.',
    sections: [
      {
        heading: 'Six Bureaus, One Editorial Standard',
        body: 'TERRAVOX operates editorial desks in London, New York, Dubai, Dhaka, Tokyo, and Nairobi. Our correspondents cover sovereign policy, cross-border finance, climate engineering, public health, and cultural shifts without sensationalism.',
      },
      {
        heading: 'Ownership & Financial Independence',
        body: 'TERRAVOX is supported by digital reader subscriptions, institutional briefings, and clearly labeled native sponsorships. Commercial partnerships never influence editorial assignments, headlines, or investigative findings.',
      },
    ],
  },
  'editorial-standards': {
    kicker: 'Newsroom Charter',
    title: 'Editorial Standards & Verification',
    lead: 'Every dispatch published on TERRAVOX passes a multi-tier verification workflow separating primary news, analytical synthesis, and signed opinion.',
    sections: [
      {
        heading: 'Primary Sourcing & Fact-Checking',
        body: 'Reporters corroborate claims across independent witnesses, official treaty or corporate filings, and peer-reviewed datasets. Articles carrying the Fact-checked badge have undergone pre-publication desk review.',
      },
      {
        heading: 'Clear Separation of News, Analysis, and Opinion',
        body: 'Every story carries an explicit content-type label at the top of the dispatch. News reports stick strictly to verifiable developments; Analysis synthesizes structural trends; Opinion columns represent the signed views of named writers.',
      },
      {
        heading: 'Use of AI Assistance',
        body: 'Readers may invoke optional Gemini-powered summarization, plain-language explanation, or Bangla translation tools on article pages. Core journalism is reported, written, and verified by named human editors.',
      },
    ],
  },
  corrections: {
    kicker: 'Public Accountability',
    title: 'Corrections & Clarifications Log',
    lead: 'When we get a fact, figure, or attribution wrong, we correct the record promptly, visibly, and without silent edits.',
    sections: [
      {
        heading: 'December 2026 Corrections Ledger',
        body: 'Dec 08, 2026 — An earlier graphic on North Sea HVDC capacity listed 2.8 GW instead of 3.2 GW commissioned this winter. The figure and caption have been updated.',
      },
      {
        heading: 'How to Flag a Factual Error',
        body: 'Readers who spot an inaccuracy in any dispatch may contact standards@terravox.news with the article headline and primary documentation. Our Standards Editor responds within 24 hours.',
      },
    ],
  },
  privacy: {
    kicker: 'Reader Rights',
    title: 'Privacy Policy',
    lead: 'TERRAVOX collects only the minimal data required to deliver your reading preferences, saved library, and requested email briefings.',
    sections: [
      {
        heading: 'Local-First Reading Preferences',
        body: 'Your theme preference, language edition, bookmarked stories, and followed topics are stored locally in your browser so you retain direct control without invasive third-party ad trackers.',
      },
      {
        heading: 'Newsletter & Account Information',
        body: 'Email addresses submitted for Morning Global Dispatch briefings are never sold or shared with external data brokers. Every message includes an instant one-click unsubscribe link.',
      },
    ],
  },
  terms: {
    kicker: 'Subscriber Agreement',
    title: 'Terms of Service',
    lead: 'Guidelines governing fair use, institutional syndication, and respectful reader participation across TERRAVOX.',
    sections: [
      {
        heading: 'Intellectual Property & Syndication',
        body: 'Original reporting, graphics, and photographic plates remain the copyright of TERRAVOX Global Media Group. Short attributed excerpts for scholarly or journalistic commentary are welcomed.',
      },
      {
        heading: 'Reader Discussion Conduct',
        body: 'Comments must engage constructively with reporting and refrain from personal abuse, disinformation, or automated spam.',
      },
    ],
  },
  advertise: {
    kicker: 'Commercial Partnerships',
    title: 'Advertise With TERRAVOX',
    lead: 'Reach senior policymakers, institutional investors, engineers, and global decision-makers inside a calm, high-trust editorial environment.',
    sections: [
      {
        heading: 'Tasteful Brand Alignment',
        body: 'We reject intrusive pop-ups, auto-playing video overlays, and programmatic clutter. Partners collaborate on clearly labeled sponsored briefings, market data sponsorships, and audio underwriting.',
      },
      {
        heading: 'Audience Profile',
        body: 'Over 68% of TERRAVOX subscribers hold leadership or technical roles across finance, infrastructure, diplomacy, and technology in 90+ countries.',
      },
    ],
  },
};

export const TrustPages: React.FC<TrustPagesProps> = ({
  slug,
  onBackHome,
  onNavigateTrust,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [desk, setDesk] = useState('Editorial Standards & Corrections');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [sent, setSent] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Please write a message of at least 10 characters.');
      return;
    }
    setFormError('');
    setSent(true);
  };

  const navItems: Array<[TrustPageSlug, string]> = [
    ['about', 'About'],
    ['editorial-standards', 'Editorial Standards'],
    ['corrections', 'Corrections'],
    ['contact', 'Contact'],
    ['privacy', 'Privacy'],
    ['terms', 'Terms'],
    ['advertise', 'Advertise'],
  ];

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#64748B] hover:text-[#FF4B2B] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Front Page</span>
      </button>

      <div className="flex flex-wrap gap-2 pb-6 mb-8 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10">
        {navItems.map(([itemSlug, label]) => (
          <button
            key={itemSlug}
            type="button"
            onClick={() => onNavigateTrust(itemSlug)}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
              slug === itemSlug
                ? 'bg-[#0B1220] text-white dark:bg-[#F7F5F0] dark:text-[#0B1220]'
                : 'border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 text-[#475569] dark:text-[#94A3B8] hover:border-[#FF4B2B]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {slug === 'contact' ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#FF4B2B] font-semibold">
              Newsroom & Bureaus
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0B1220] dark:text-[#F7F5F0]">
              Contact TERRAVOX
            </h1>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Reach our news desks, Standards Editor, or commercial partnerships team directly.
            </p>
            <div className="pt-4 border-t border-[#0B1220]/10 dark:border-[#F7F5F0]/10 space-y-3 text-xs text-[#475569] dark:text-[#94A3B8]">
              <div>
                <strong className="text-[#0B1220] dark:text-[#F7F5F0] block">London Headquarters</strong>
                14 Clerkenwell Green, London EC1R 0DP
              </div>
              <div>
                <strong className="text-[#0B1220] dark:text-[#F7F5F0] block">Dhaka South Asia Bureau</strong>
                Kawran Bazar Media Quarter, Dhaka 1215
              </div>
              <div>
                <strong className="text-[#0B1220] dark:text-[#F7F5F0] block">New York & Geneva Desks</strong>
                newsdesk@terravox.news · standards@terravox.news
              </div>
            </div>
          </div>

          <div className="md:col-span-7">
            {sent ? (
              <div className="rounded-lg border border-[#14B8A6]/40 bg-[#FFFFFF] dark:bg-[#111A2E] p-8">
                <CheckCircle2 className="w-7 h-7 text-[#14B8A6] mb-3" />
                <h2 className="font-editorial text-2xl font-semibold mb-2">Dispatch Received</h2>
                <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
                  Thank you, <strong>{name}</strong>. Your message to <strong>{desk}</strong> has
                  been logged and a bureau editor will reply to <strong>{email}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setMessage('');
                  }}
                  className="mt-4 text-xs font-semibold text-[#FF4B2B] hover:underline cursor-pointer"
                >
                  Send another note
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleContactSubmit}
                noValidate
                className="rounded-lg border border-[#0B1220]/10 dark:border-[#F7F5F0]/10 bg-[#FFFFFF] dark:bg-[#111A2E] p-6 space-y-4"
              >
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold mb-1">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#F7F5F0]/40 dark:bg-[#0B1220] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold mb-1">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#F7F5F0]/40 dark:bg-[#0B1220] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="contact-desk" className="block text-xs font-semibold mb-1">
                    Department
                  </label>
                  <select
                    id="contact-desk"
                    value={desk}
                    onChange={(e) => setDesk(e.target.value)}
                    className="w-full px-3.5 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#F7F5F0]/40 dark:bg-[#0B1220] text-sm"
                  >
                    <option>Editorial Standards & Corrections</option>
                    <option>International News Tips</option>
                    <option>Subscriptions & Reader Support</option>
                    <option>Commercial Partnerships & Advertising</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold mb-1">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2 rounded border border-[#0B1220]/15 dark:border-[#F7F5F0]/15 bg-[#F7F5F0]/40 dark:bg-[#0B1220] text-sm"
                  />
                </div>
                {formError && (
                  <p role="alert" className="text-xs font-medium text-[#FF4B2B]">
                    {formError}
                  </p>
                )}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded bg-[#FF4B2B] hover:bg-[#E03B1D] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Submit to Bureau
                </button>
              </form>
            )}
          </div>
        </div>
      ) : (
        <article className="max-w-3xl space-y-8">
          <header className="pb-6 border-b border-[#0B1220]/10 dark:border-[#F7F5F0]/10">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#14B8A6] font-semibold mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>{TRUST_CONTENT[slug].kicker}</span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold text-[#0B1220] dark:text-[#F7F5F0]">
              {TRUST_CONTENT[slug].title}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#475569] dark:text-[#CBD5E1] font-reading leading-relaxed">
              {TRUST_CONTENT[slug].lead}
            </p>
          </header>

          <div className="space-y-8">
            {TRUST_CONTENT[slug].sections.map((sec) => (
              <section key={sec.heading}>
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#0B1220] dark:text-[#F7F5F0] mb-2">
                  {sec.heading}
                </h2>
                <p className="font-reading text-base text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                  {sec.body}
                </p>
              </section>
            ))}
          </div>
        </article>
      )}
    </main>
  );
};

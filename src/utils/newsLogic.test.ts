import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateReadingProgress,
  filterAndSortArticles,
  formatViewCount,
  getTrendingArticles,
  getWorldClocks,
  isValidEmail,
  validateCommentInput,
} from './newsLogic';
import type { Article } from '../types/news';

const SAMPLE_ARTICLES: Article[] = [
  {
    id: 'a1',
    slug: 'geneva-trade-accord',
    title: 'Geneva Trade Accord Reaches Final Committee Vote',
    standfirst: 'Ministers outline maritime tariff guardrails.',
    category: 'World',
    region: 'Europe',
    contentType: 'News',
    author: 'Nadia Al-Mansoor',
    authorRole: 'Diplomatic Editor',
    publishedAt: '2026-12-11T18:00:00Z',
    publishedLabel: '2h ago',
    updatedLabel: 'Updated 1h ago',
    readTimeMinutes: 5,
    views: 92000,
    factChecked: true,
    verifiedSource: 'Geneva Bureau',
    topics: ['Diplomacy', 'Trade'],
    media: {
      type: 'plate',
      plateTheme: 'diplomacy',
      caption: 'Delegates in Geneva',
      credit: 'TERRAVOX',
      alt: 'Diplomats',
    },
    keyFacts: ['Signed by 34 nations'],
    pullQuote: 'Stability at sea anchors inland supply chains.',
    body: ['Paragraph one.'],
  },
  {
    id: 'a2',
    slug: 'dhaka-grid-expansion',
    title: 'Dhaka Clean Grid Corridor Draws Multilateral Financing',
    standfirst: 'Regional transmission upgrades target industrial reliability.',
    category: 'Climate',
    region: 'Asia',
    contentType: 'Analysis',
    author: 'Tariq Mahmud',
    authorRole: 'South Asia Correspondent',
    publishedAt: '2026-12-09T10:00:00Z',
    publishedLabel: '2d ago',
    updatedLabel: 'Updated 2d ago',
    readTimeMinutes: 7,
    views: 184500,
    factChecked: true,
    verifiedSource: 'Dhaka Desk',
    topics: ['Energy', 'Grid'],
    media: {
      type: 'plate',
      plateTheme: 'climate',
      caption: 'Grid substation',
      credit: 'TERRAVOX',
      alt: 'Energy infrastructure',
    },
    keyFacts: ['2.4 GW transmission boost'],
    pullQuote: 'Clean baseload power reshapes industrial export competitiveness.',
    body: ['Paragraph one.'],
  },
  {
    id: 'a3',
    slug: 'central-bank-rates-column',
    title: 'Why Central Banks Are Rethinking Neutral Rates',
    standfirst: 'Structural investment demands a calmer policy anchor.',
    category: 'Opinion',
    region: 'Americas',
    contentType: 'Opinion',
    author: 'Elena Vance',
    authorRole: 'Senior Economics Columnist',
    publishedAt: '2026-11-20T09:00:00Z',
    publishedLabel: '21d ago',
    updatedLabel: 'Updated 21d ago',
    readTimeMinutes: 6,
    views: 45000,
    factChecked: true,
    verifiedSource: 'New York Bureau',
    topics: ['Monetary Policy'],
    media: {
      type: 'plate',
      plateTheme: 'opinion',
      caption: 'Editorial portrait',
      credit: 'TERRAVOX',
      alt: 'Columnist',
    },
    keyFacts: ['Quarterly rate outlook'],
    pullQuote: 'Predictability is worth more than premature pivots.',
    body: ['Paragraph one.'],
  },
];

test('filterAndSortArticles filters by region, category, type, query, and date', () => {
  const refTime = Date.parse('2026-12-11T20:00:00Z');

  const asiaOnly = filterAndSortArticles(SAMPLE_ARTICLES, { region: 'Asia', referenceTimeMs: refTime });
  assert.equal(asiaOnly.length, 1);
  assert.equal(asiaOnly[0].id, 'a2');

  const last24h = filterAndSortArticles(SAMPLE_ARTICLES, { dateRange: '24h', referenceTimeMs: refTime });
  assert.equal(last24h.length, 1);
  assert.equal(last24h[0].id, 'a1');

  const searchTrade = filterAndSortArticles(SAMPLE_ARTICLES, { query: 'maritime' });
  assert.equal(searchTrade.length, 1);
  assert.equal(searchTrade[0].id, 'a1');

  const opinionOnly = filterAndSortArticles(SAMPLE_ARTICLES, { contentType: 'Opinion' });
  assert.equal(opinionOnly.length, 1);
  assert.equal(opinionOnly[0].id, 'a3');
});

test('filterAndSortArticles sorts by most-read descending', () => {
  const sorted = filterAndSortArticles(SAMPLE_ARTICLES, { sortBy: 'most-read' });
  assert.deepEqual(
    sorted.map((a) => a.id),
    ['a2', 'a1', 'a3']
  );
  const top2 = getTrendingArticles(SAMPLE_ARTICLES, 2);
  assert.deepEqual(
    top2.map((a) => a.id),
    ['a2', 'a1']
  );
});

test('formatViewCount formats thousands and millions cleanly', () => {
  assert.equal(formatViewCount(850), '850');
  assert.equal(formatViewCount(92400), '92K');
  assert.equal(formatViewCount(1460000), '1.5M');
});

test('email and comment validators enforce clean rules', () => {
  assert.equal(isValidEmail('reader@terravox.news'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail(''), false);

  assert.equal(validateCommentInput('A', 'Too short').valid, false);
  assert.equal(validateCommentInput('Sadia Rahman', 'Short').valid, false);
  assert.equal(validateCommentInput('Sadia Rahman', 'Clear and balanced reporting on the maritime accord.').valid, true);
});

test('world clocks return all 5 required global cities', () => {
  const clocks = getWorldClocks(new Date('2026-12-11T12:00:00Z'));
  assert.deepEqual(
    clocks.map((c) => c.city),
    ['London', 'New York', 'Dubai', 'Dhaka', 'Tokyo']
  );
  for (const c of clocks) {
    assert.match(c.formattedTime, /^\d{2}:\d{2}$/);
  }
});

test('calculateReadingProgress clamps between 0 and 100', () => {
  assert.equal(calculateReadingProgress(0, 200, 1200, 400), 0);
  assert.equal(calculateReadingProgress(600, 200, 1200, 400), 50);
  assert.equal(calculateReadingProgress(2000, 200, 1200, 400), 100);
});

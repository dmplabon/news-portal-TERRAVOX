import type { Category, Language, Region } from '../types/news';

export const CATEGORY_LIST: Category[] = [
  'World',
  'Politics',
  'Business',
  'Technology',
  'Science',
  'Health',
  'Climate',
  'Sports',
  'Culture',
  'Opinion',
];

export const REGION_LIST: Region[] = [
  'Asia',
  'Europe',
  'Africa',
  'Americas',
  'Middle East',
  'Oceania',
];

export interface TranslationBundle {
  tagline: string;
  liveBadge: string;
  signIn: string;
  subscribe: string;
  searchPlaceholder: string;
  saved: string;
  topStories: string;
  worldMapTitle: string;
  worldMapSubtitle: string;
  liveMarkets: string;
  trendingNow: string;
  videoDispatches: string;
  opinionAnalysis: string;
  podcasts: string;
  inPictures: string;
  newsletterTitle: string;
  newsletterSubtitle: string;
  newsletterCta: string;
  readMore: string;
  mostRead: string;
  relatedStories: string;
  keyFacts: string;
  aiToolsTitle: string;
  categories: Record<Category | 'Video' | 'Podcasts', string>;
  regions: Record<Region, string>;
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    tagline: 'The World, Clearly.',
    liveBadge: 'LIVE',
    signIn: 'Sign in',
    subscribe: 'Subscribe',
    searchPlaceholder: 'Search dispatches, topics, correspondents...',
    saved: 'Saved',
    topStories: 'Top Stories',
    worldMapTitle: 'Global Dispatch Map',
    worldMapSubtitle: 'Select a region on the map to filter live dispatches from our six international bureaus.',
    liveMarkets: 'Global Markets Pulse',
    trendingNow: 'Trending Now',
    videoDispatches: 'Video Dispatches',
    opinionAnalysis: 'Opinion & Analysis',
    podcasts: 'Audio & Podcasts',
    inPictures: 'In Pictures',
    newsletterTitle: 'The Morning Global Dispatch',
    newsletterSubtitle: 'Verified international reporting, market intelligence, and long-form essays delivered at 06:00 in your timezone.',
    newsletterCta: 'Subscribe Free',
    readMore: 'Read full dispatch',
    mostRead: 'Most Read',
    relatedStories: 'Related Reporting',
    keyFacts: 'Verified Key Facts',
    aiToolsTitle: 'Editorial Intelligence Tools',
    categories: {
      World: 'World',
      Politics: 'Politics',
      Business: 'Business',
      Technology: 'Technology',
      Science: 'Science',
      Health: 'Health',
      Climate: 'Climate',
      Sports: 'Sports',
      Culture: 'Culture',
      Opinion: 'Opinion',
      Video: 'Video',
      Podcasts: 'Podcasts',
    },
    regions: {
      Asia: 'Asia',
      Europe: 'Europe',
      Africa: 'Africa',
      Americas: 'Americas',
      'Middle East': 'Middle East',
      Oceania: 'Oceania',
    },
  },
  bn: {
    tagline: 'বিশ্ব, স্পষ্টভাবে।',
    liveBadge: 'সরাসরি',
    signIn: 'সাইন ইন',
    subscribe: 'সাবস্ক্রাইব',
    searchPlaceholder: 'সংবাদ, বিষয় বা প্রতিবেদক খুঁজুন...',
    saved: 'সংরক্ষিত',
    topStories: 'শীর্ষ সংবাদ',
    worldMapTitle: 'বৈশ্বিক সংবাদ মানচিত্র',
    worldMapSubtitle: 'আমাদের ছয়টি আন্তর্জাতিক ব্যুরোর সংবাদ ফিল্টার করতে মানচিত্রে একটি অঞ্চল নির্বাচন করুন।',
    liveMarkets: 'বৈশ্বিক বাজার সূচক',
    trendingNow: 'সর্বাধিক পঠিত ও আলোচিত',
    videoDispatches: 'ভিডিও প্রতিবেদন',
    opinionAnalysis: 'মতামত ও বিশ্লেষণ',
    podcasts: 'অডিও ও পডকাস্ট',
    inPictures: 'ছবিতে বিশ্ব',
    newsletterTitle: 'সকালের বৈশ্বিক ডাইজেস্ট',
    newsletterSubtitle: 'যাচাইকৃত আন্তর্জাতিক সংবাদ, বাজার বিশ্লেষণ এবং গভীর প্রতিবেদন প্রতিদিন সকাল ৬টায় আপনার ইনবক্সে।',
    newsletterCta: 'বিনামূল্যে যোগ দিন',
    readMore: 'পূর্ণ প্রতিবেদন পড়ুন',
    mostRead: 'সর্বাধিক পঠিত',
    relatedStories: 'সম্পর্কিত প্রতিবেদন',
    keyFacts: 'যাচাইকৃত মূল তথ্য',
    aiToolsTitle: 'এআই সম্পাদকীয় সহায়ক',
    categories: {
      World: 'বিশ্ব',
      Politics: 'রাজনীতি',
      Business: 'বাণিজ্য',
      Technology: 'প্রযুক্তি',
      Science: 'বিজ্ঞান',
      Health: 'স্বাস্থ্য',
      Climate: 'জলবায়ু',
      Sports: 'খেলাধুলা',
      Culture: 'সংস্কৃতি',
      Opinion: 'মতামত',
      Video: 'ভিডিও',
      Podcasts: 'পডকাস্ট',
    },
    regions: {
      Asia: 'এশিয়া',
      Europe: 'ইউরোপ',
      Africa: 'আফ্রিকা',
      Americas: 'আমেরিকা',
      'Middle East': 'মধ্যপ্রাচ্য',
      Oceania: 'ওশেনিয়া',
    },
  },
};

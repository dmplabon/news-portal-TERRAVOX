import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { fetchRssHeadlines } from './rss.ts';

export type AiToolMode = 'summarize' | 'eli5' | 'translate_bn' | 'deep_analysis';

export interface ArticleAiRequest {
  mode: AiToolMode;
  title: string;
  standfirst: string;
  category: string;
  region: string;
  author: string;
  keyFacts: string[];
  body: string[];
}

export interface ArticleAiResponse {
  ok: boolean;
  source: 'gemini' | 'fallback';
  model: string;
  thinkingMode: boolean;
  heading: string;
  summaryPoints: string[];
  prose: string;
  notice?: string;
}

export interface GroundedHeadline {
  title: string;
  summary: string;
  category: string;
  region: string;
  sourceTitle?: string;
  sourceUrl?: string;
  publishedAt?: string;
  imageUrl?: string;
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildFallbackAnalysis(req: ArticleAiRequest): ArticleAiResponse {
  const leadParagraph = req.body[0] ?? req.standfirst;
  const secondParagraph = req.body[1] ?? '';

  if (req.mode === 'summarize') {
    return {
      ok: true,
      source: 'fallback',
      model: 'editorial-digest-fallback',
      thinkingMode: false,
      heading: '30-Second Executive Brief',
      summaryPoints: [
        req.standfirst,
        req.keyFacts[0] || `Primary coverage from ${req.region} in ${req.category}.`,
        req.keyFacts[1] || leadParagraph.slice(0, 160) + (leadParagraph.length > 160 ? '...' : ''),
      ],
      prose: `Reported by ${req.author} (${req.category} · ${req.region}). Key takeaway: ${req.standfirst}`,
      notice: 'Offline editorial digest active (connect a live Gemini API key in Secrets for real-time AI synthesis).',
    };
  }

  if (req.mode === 'eli5') {
    return {
      ok: true,
      source: 'fallback',
      model: 'editorial-digest-fallback',
      thinkingMode: false,
      heading: 'Background for New Readers',
      summaryPoints: [
        `What is happening: ${req.standfirst}`,
        `Why ${req.region} matters here: ${req.keyFacts[0] ?? 'Regional policy and institutional coordination are directly affected.'}`,
        `What to watch next: ${req.keyFacts[2] ?? req.keyFacts[1] ?? 'Follow-on regulatory and diplomatic milestones over the coming quarter.'}`,
      ],
      prose: `In plain terms, this ${req.category.toLowerCase()} dispatch explains a structural shift unfolding across ${req.region}. ${leadParagraph}`,
      notice: 'Offline editorial primer active (connect a live Gemini API key for custom AI explanations).',
    };
  }

  if (req.mode === 'translate_bn') {
    const categoryBnMap: Record<string, string> = {
      World: 'বিশ্ব',
      Politics: 'রাজনীতি',
      Business: 'অর্থনীতি ও বাণিজ্য',
      Technology: 'প্রযুক্তি',
      Science: 'বিজ্ঞান',
      Health: 'স্বাস্থ্য',
      Climate: 'জলবায়ু',
      Sports: 'খেলাধুলা',
      Culture: 'সংস্কৃতি',
      Opinion: 'মতামত',
    };
    const bnCat = categoryBnMap[req.category] ?? req.category;
    return {
      ok: true,
      source: 'fallback',
      model: 'editorial-digest-fallback',
      thinkingMode: false,
      heading: `বাংলা সংক্ষিপ্তসার · ${bnCat}`,
      summaryPoints: [
        `শিরোনাম: ${req.title}`,
        `মূল বিষয়: ${req.standfirst}`,
        `প্রতিবেদক ও অঞ্চল: ${req.author} (${req.region})`,
      ],
      prose: `এই ${bnCat} প্রতিবেদনের মূল তথ্য: ${leadParagraph} ${secondParagraph ? secondParagraph.slice(0, 220) : ''} — সম্পূর্ণ বাংলা অনুবাদের জন্য সক্রিয় Gemini API কী প্রয়োজন।`,
      notice: 'অফলাইন বাংলা ডাইজেস্ট প্রদর্শিত হচ্ছে (পূর্ণাঙ্গ এআই অনুবাদের জন্য Gemini API কী প্রয়োজন)।',
    };
  }

  return {
    ok: true,
    source: 'fallback',
    model: 'editorial-digest-fallback',
    thinkingMode: true,
    heading: 'Deep Context & Strategic Implications',
    summaryPoints: [
      `Core structural driver: ${req.standfirst}`,
      `Verified evidence base: ${req.keyFacts.slice(0, 2).join(' · ') || 'Multi-source institutional reporting.'}`,
      `Cross-regional ripple effects across ${req.region} supply chains, governance, and capital allocation.`,
    ],
    prose: `${leadParagraph} ${secondParagraph}`.trim(),
    notice: 'Offline strategic brief active (connect a Gemini API key to invoke deep reasoning mode).',
  };
}

export async function runArticleAiTool(req: ArticleAiRequest): Promise<ArticleAiResponse> {
  const ai = createGeminiClient();
  if (!ai) {
    return buildFallbackAnalysis(req);
  }

  const fullText = [
    `Title: ${req.title}`,
    `Category: ${req.category} | Region: ${req.region} | Author: ${req.author}`,
    `Standfirst: ${req.standfirst}`,
    `Key Facts:\n${req.keyFacts.map((f) => `- ${f}`).join('\n')}`,
    `Article Body:\n${req.body.join('\n\n')}`,
  ].join('\n\n');

  const instructions: Record<AiToolMode, { system: string; prompt: string; heading: string; highThinking: boolean }> = {
    summarize: {
      heading: '30-Second Executive Brief',
      highThinking: false,
      system:
        'You are a senior wire-service editor at TERRAVOX. Return strictly valid JSON with keys: "summaryPoints" (array of 3 concise factual bullet strings, <= 24 words each) and "prose" (one 2-sentence executive synthesis). No markdown code fences.',
      prompt: `Summarize this article for a busy global reader in 30 seconds:\n\n${fullText}`,
    },
    eli5: {
      heading: 'Background for New Readers',
      highThinking: false,
      system:
        'You are an explainer journalist at TERRAVOX. Explain complex global events clearly to an intelligent reader encountering this topic for the first time, avoiding jargon. Return strictly valid JSON with keys: "summaryPoints" (3 clear foundational bullets) and "prose" (1 crisp 80-110 word explanation). No markdown code fences.',
      prompt: `Explain the context, stakes, and mechanics of this article simply:\n\n${fullText}`,
    },
    translate_bn: {
      heading: 'বাংলা অনুবাদ (Bangla Edition)',
      highThinking: false,
      system:
        'You are a senior bilingual editor at TERRAVOX fluent in standard journalistic Bengali (প্রমিত বাংলা). Translate the headline, standfirst, and key takeaways accurately into natural, authoritative Bengali news prose. Return strictly valid JSON with keys: "summaryPoints" (3 Bengali bullet points covering headline, core development, and significance) and "prose" (a 2-3 paragraph Bengali translation of the lead narrative). No markdown code fences.',
      prompt: `Translate the key narrative of this article into crisp journalistic Bangla:\n\n${fullText}`,
    },
    deep_analysis: {
      heading: 'Deep Thinking Brief',
      highThinking: true,
      system:
        'You are TERRAVOX Chief Diplomatic & Macro Strategist. Perform rigorous multi-angle reasoning on second-order geopolitical, economic, and institutional consequences. Return strictly valid JSON with keys: "summaryPoints" (3 high-signal analytical bullets covering drivers, risks, and 12-month outlook) and "prose" (a concise 120-150 word strategic brief). No markdown code fences.',
      prompt: `Conduct a deep-reasoning structural analysis of the implications behind this report:\n\n${fullText}`,
    },
  };

  const spec = instructions[req.mode];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: spec.prompt,
      config: {
        systemInstruction: spec.system,
        responseMimeType: 'application/json',
        ...(spec.highThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH } } : {}),
      },
    });

    const raw = (response.text ?? '').trim();
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned) as { summaryPoints?: unknown; prose?: unknown };

    const summaryPoints = Array.isArray(parsed.summaryPoints)
      ? parsed.summaryPoints.map((item) => String(item)).slice(0, 4)
      : [];
    const prose = typeof parsed.prose === 'string' && parsed.prose.trim() ? parsed.prose.trim() : req.standfirst;

    return {
      ok: true,
      source: 'gemini',
      model: 'gemini-4-hydrogen',
      thinkingMode: spec.highThinking,
      heading: spec.heading,
      summaryPoints: summaryPoints.length > 0 ? summaryPoints : [req.standfirst],
      prose,
    };
  } catch (err) {
    const fallback = buildFallbackAnalysis(req);
    const msg = err instanceof Error ? err.message : 'Upstream Gemini request unavailable';
    return {
      ...fallback,
      notice: `Live AI service unavailable (${msg.slice(0, 90)}). Displaying local editorial digest.`,
    };
  }
}

type LiveNewsResult = {
  source: 'gemini-search' | 'rss' | 'archive';
  headlines: GroundedHeadline[];
  sources: Array<{ title: string; uri: string }>;
  notice?: string;
};

// Free RSS wire: real live headlines with no API key. Used whenever Gemini
// is not configured or unavailable; archive only if every feed fails too.
async function rssResult(category: string, limit?: number): Promise<LiveNewsResult> {
  const headlines = await fetchRssHeadlines(category, limit);
  if (headlines.length > 0) {
    const publishers = [...new Set(headlines.map((h) => h.sourceTitle))];
    return {
      source: 'rss',
      headlines,
      sources: headlines.map((h) => ({ title: h.sourceTitle, uri: h.sourceUrl })),
      notice: `Live headlines via RSS from ${publishers.join(', ')}.`,
    };
  }
  return {
    source: 'archive',
    headlines: [],
    sources: [],
    notice: 'Live wire unavailable right now — showing curated editorial desk archive.',
  };
}

export async function fetchGroundedHeadlines(category = 'World', limit?: number): Promise<LiveNewsResult> {
  const ai = createGeminiClient();
  if (!ai) {
    return rssResult(category, limit);
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Find 4 major, verified current international news developments in the "${category}" beat. Return ONLY a JSON array of objects with keys: "title", "summary" (max 25 words), "category", and "region" (one of Asia, Europe, Africa, Americas, Middle East, Oceania).`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const raw = (response.text ?? '').trim();
    const match = raw.match(/\[[\s\S]*\]/);
    let parsed: GroundedHeadline[] = [];
    if (match) {
      const arr = JSON.parse(match[0]) as Array<Record<string, unknown>>;
      parsed = arr.slice(0, 4).map((item) => ({
        title: String(item.title ?? ''),
        summary: String(item.summary ?? ''),
        category: String(item.category ?? category),
        region: String(item.region ?? 'World'),
      }));
    }

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const sources = chunks
      .map((chunk) => chunk.web)
      .filter((w): w is { uri: string; title?: string } => Boolean(w?.uri))
      .map((w) => ({
        title: w.title || w.uri,
        uri: w.uri,
      }))
      .slice(0, 6);

    if (parsed.length === 0) {
      return rssResult(category, limit);
    }
    return {
      source: 'gemini-search',
      headlines: parsed.map((h, idx) => ({
        ...h,
        sourceTitle: sources[idx]?.title,
        sourceUrl: sources[idx]?.uri,
      })),
      sources,
    };
  } catch {
    return rssResult(category, limit);
  }
}

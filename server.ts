import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { fetchGroundedHeadlines, runArticleAiTool, type ArticleAiRequest } from './src/server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'TERRAVOX',
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.get('/api/news/live', async (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : 'World';
    const limit = Number(req.query.limit) || undefined;
    const result = await fetchGroundedHeadlines(category, limit);
    res.json(result);
  });

  app.post('/api/ai/article-tool', async (req, res) => {
    const body = req.body as Partial<ArticleAiRequest> | undefined;
    if (!body || !body.mode || !body.title || !Array.isArray(body.body)) {
      res.status(400).json({ ok: false, error: 'Invalid article analysis payload' });
      return;
    }
    const allowedModes = new Set(['summarize', 'eli5', 'translate_bn', 'deep_analysis']);
    if (!allowedModes.has(body.mode)) {
      res.status(400).json({ ok: false, error: 'Unsupported AI tool mode' });
      return;
    }

    const result = await runArticleAiTool({
      mode: body.mode,
      title: String(body.title),
      standfirst: String(body.standfirst ?? ''),
      category: String(body.category ?? 'World'),
      region: String(body.region ?? 'Global'),
      author: String(body.author ?? 'TERRAVOX Desk'),
      keyFacts: Array.isArray(body.keyFacts) ? body.keyFacts.map(String) : [],
      body: body.body.map(String),
    });

    res.json(result);
  });

  // Unknown API routes must return JSON 404, never the SPA HTML shell
  // (returning HTML for an asset/API request masks errors as a blank page).
  app.use('/api', (_req, res) => {
    res.status(404).json({ ok: false, error: 'API route not found' });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');
    if (!fs.existsSync(indexHtmlPath)) {
      // Fail loudly at boot instead of serving 500/blank pages per request.
      // The host's build step must run `npm run build` before `npm start`.
      console.error(
        'Production build not found: dist/index.html is missing. ' +
          'Run the build command (npm run build) before starting the server.'
      );
      process.exit(1);
    }
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res, next) => {
      // Only SPA page routes fall back to index.html. Missing JS/CSS/image
      // files must 404 so a broken deploy is visible, not a silent blank page.
      if (path.extname(req.path)) {
        next();
        return;
      }
      res.sendFile(indexHtmlPath);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TERRAVOX server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TERRAVOX server:', err);
  process.exit(1);
});

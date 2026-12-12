# TERRAVOX — The World, Clearly.

International news portal built with React, TypeScript, Tailwind CSS, Framer
Motion (`motion`), Recharts, and Gemini AI tools — multi-region dispatches,
live markets, bilingual (EN/BN) support, and light/dark themes.

## Architecture

This is **not** a static-only site. It is a Vite React SPA plus an Express
server (`server.ts`):

- `GET /api/health` — health check
- `GET /api/news/live?category=World` — Gemini Search-grounded headlines
  (falls back to the curated archive when no API key is set)
- `POST /api/ai/article-tool` — summarize / ELI5 / Bangla translation /
  deep analysis (falls back to an offline editorial digest without a key)

In development, Express serves the app through Vite middleware. In
production, Express serves the built `dist/` folder and the API routes.

> ℹ️ **Static vs full version:** GitHub Pages (via
> `.github/workflows/deploy-pages.yml`) serves a static build at
> https://plabon.app/news-portal-TERRAVOX/ — pages and articles work, but
> the `/api/*` AI routes cannot run there (no server; the Gemini key must
> never be exposed in the browser), so AI features show fallbacks. For
> full AI features, deploy the Node web service below.

## Run locally

```bash
bun install        # or: npm install --include=dev
bun run dev        # or: npm run dev   -> http://localhost:3000
```

Production mode locally:

```bash
npm run build      # creates dist/
npm start          # NODE_ENV=production tsx server.ts
# -> http://localhost:3000  (check /api/health)
```

## Deploy live (Render, free tier)

A `render.yaml` Blueprint is included.

1. Push this repo to GitHub.
2. In [Render](https://render.com): **New → Blueprint**, connect the
   `news-portal-TERRAVOX` repository, and apply. Render reads
   `render.yaml` automatically.
3. Set the environment variables below in the Render dashboard.
4. Deploy. Your live URL will be like `https://terravox.onrender.com`
   (exact subdomain depends on availability). Verify
   `https://<your-app>.onrender.com/api/health` returns
   `{"status":"ok","service":"TERRAVOX",...}`.

Manual settings (any Node host — Render / Railway / similar):

| Setting | Value |
| --- | --- |
| Build command | `npm install --include=dev && npm run build` |
| Start command | `npm start` |
| Node version | `^20.19.0 \|\| >=22.12.0` (see `engines` in `package.json`) |

Notes:

- `--include=dev` matters: hosts set `NODE_ENV=production`, and a plain
  `npm install` then skips the devDependencies the Vite/Tailwind build
  needs, which breaks the build.
- The build **must** run before start. Production mode serves `dist/`;
  without it the server now exits with a clear error instead of serving
  blank/500 pages.
- Render's free tier spins down after inactivity, so the first visit
  after a while can take ~30–60 seconds to wake up. That is the host,
  not a blank-page bug.
- Vercel/Netlify static hosting is not a drop-in fit: `server.ts` is a
  long-running Express server, so it would need to be rewritten as
  serverless functions first.

## Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `NODE_ENV` | Yes (prod) | `production` — set by `npm start` and `render.yaml` |
| `PORT` | Host sets it | Server binds `0.0.0.0:$PORT` (default `3000` locally). Do not hardcode on Render. |
| `GEMINI_API_KEY` | For live AI | Server-side only. Set it in the host dashboard / AI Studio Secrets. Never commit a real key; `.env.example` contains placeholders only. Without it, the site still loads and AI features use the offline fallback. |
| `APP_URL` | Optional | Public URL of the deployed app (self-referential links / callbacks). |

## Blank-page checklist

If the live link shows nothing:

1. Are you opening a static host (e.g. GitHub Pages) instead of the Node
   service URL? See the warning above.
2. Did the host run the build command and produce `dist/`?
3. Is the start command `npm start` (which sets `NODE_ENV=production`)?
4. Open `/api/health` on the live domain — if that fails, the server
   itself is not running; check the host's deploy logs.
5. Free-tier cold start: wait a minute and reload once.

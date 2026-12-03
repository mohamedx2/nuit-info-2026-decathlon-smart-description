# Deployment

## Previews & production (Vercel)

The Vercel project `smart-description` is connected to this repo through `vercel.json`. Every PR gets a preview URL
(posted by the Vercel bot on the PR), and `main` deploys to production.

`tools/vercel/build.mjs` uses the Build Output API: the web app goes to `static/` and `POST /api/ai/adapt` is bundled
with esbuild into a Node function. To enable the LLM, add `OPENROUTER_API_KEY` (free models via `openrouter/free`) or `ANTHROPIC_API_KEY` (and optionally
`LLM_MODEL`) in the Vercel project settings → Environment Variables. OpenRouter wins when both are set. Without it the endpoint answers with the rules engine.

Local check of the deployment output: `node tools/vercel/build.mjs` → `.vercel/output`.

## Web (GitHub Pages) — automatic

`.github/workflows/deploy.yml` builds `@smart/web` on every push to `main` and publishes it to GitHub Pages.
`BASE_PATH` is set to `/<repo-name>/` during the build so assets resolve under the Pages sub-path.

Live URL: `https://<owner>.github.io/<repo-name>/` (see README).

Manual build: `BASE_PATH=/repo-name/ pnpm nx build @smart/web` → `apps/web/dist`.

## API (optional, needed for live AI)

`apps/api` is a plain Node/Express server (`node src/main.ts`, Node ≥ 24). Any Node host works (Render, Railway, Fly.io, a VPS).
Set `PORT`, `HOST=0.0.0.0` and the LLM key from `.env.example`. Then set `VITE_API_URL` for the web build so it calls the hosted API.
Without an API the page still works (static catalog, AI fallback).

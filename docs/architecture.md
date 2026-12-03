# Architecture

```
            ┌────────────────────┐        ┌────────────────────┐
            │ apps/web (Vite)    │ /api → │ apps/api (Express) │──► LLM provider (server-side key)
            └─────────┬──────────┘        └─────────┬──────────┘
                      │                             │
      ┌───────────────▼──────────────┐              │
      │ feature-smart-description    │              │
      │  SmartDescription            │              │
      │   ├─ EverydayLayout          │              │
      │   └─ TechnicalLayout         │              │
      └───────┬───────────────┬──────┘              │
              │               │                     │
        ┌─────▼────┐   ┌──────▼───────┐      ┌──────▼──────┐
        │ ui       │   │ product-data │◄─────┤ ai-content  │ (types only)
        └──────────┘   └──────────────┘      └─────────────┘
```

Run `pnpm graph` for the live graph.

## Data flow

1. Raw Decathlon payloads (`packages/product-data/src/data/*.json`) are typed loosely by `RawDecathlonProduct`.
2. `normalizeProduct()` maps them to the UI-friendly `Product` model (benefits, features, specs, practice levels, care, images…)
   and drops noise such as `"non concerné"` specs.
3. `detectProfile()` decides the **profile** (`everyday` | `technical`) from product nature (`MATERIEL`), weight and practice level.
4. `SmartDescription` renders the matching layout. Layout-specific theming goes through `data-profile` + CSS custom properties.
5. The web app bundles the catalog for now (fast, static hosting). `apps/api` exposes the same catalog plus `POST /api/ai/adapt`.

## AI (Level 4)

Two paths, same contract (`AdaptContentResponse` in `@smart/ai-content`):

1. **Rules engine** — `adaptContent(product, level, intent)` runs in the browser, instantly, with no network:
   beginner = plain-language benefits + glossary of jargon (`findJargon`), expert = specs, weight, components,
   intermediate = a mix. `rankReviews(reviews, level)` sorts reviews (same-level authors, level keywords, useful critical
   reviews, helpfulness, recency) and explains why each one is promoted.
2. **LLM** — with `OPENROUTER_API_KEY`, `@smart/ai-server` calls OpenRouter's free router `openrouter/free`
   (OpenAI-compatible API, JSON-schema response format, zod-validated). Otherwise, with `ANTHROPIC_API_KEY`, `@smart/ai-server` `handleAdaptRequest()` calls `claude-opus-5-5` through the Anthropic SDK
   (`beta.messages.parse` + zod structured output, `effort: low`, cached system prompt, server-side refusal fallback
   `fallbacks: default`). Product facts are sent as a compact text sheet; the user's free text is wrapped as data.
   Any failure (no `ANTHROPIC_API_KEY`, refusal, rate limit, network) returns the rules result instead, flagged `source: rules`.

Served by `apps/api` locally (`POST /api/ai/adapt`, proxied by Vite) and by a Vercel function in deployments.

## Why these choices

- **Nx + pnpm**: one install, cached `lint/test/typecheck/build`, `affected` runs, enforced module boundaries — lets several people
  and AI agents work in parallel without stepping on each other.
- **Static web + optional API**: the page is fully usable without a backend (judges open a URL at dawn); AI is a progressive enhancement.
- **Normalized model**: layouts never depend on Decathlon's raw schema, so adding products is a data-only change.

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

`@smart/ai-content` defines `ExpertiseLevel`, `AdaptContentRequest/Response` and `buildSystemPrompt()`. `apps/api` implements the
endpoint: today it returns a deterministic `source: "fallback"` response; plug the LLM call in `apps/api/src/main.ts`
(key read from `process.env`, see `.env.example`). The UI must work identically when the response is a fallback.

## Why these choices

- **Nx + pnpm**: one install, cached `lint/test/typecheck/build`, `affected` runs, enforced module boundaries — lets several people
  and AI agents work in parallel without stepping on each other.
- **Static web + optional API**: the page is fully usable without a backend (judges open a URL at dawn); AI is a progressive enhancement.
- **Normalized model**: layouts never depend on Decathlon's raw schema, so adding products is a data-only change.

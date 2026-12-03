# AGENTS.md — Smart Description (Decathlon × Nuit de l'Info 2026)

Instructions for AI coding agents (Claude Code, Codex, Cursor, Copilot, Gemini, OpenCode) **and** humans.
Read this file first, then the docs it links to. Keep it up to date when you change structure or conventions.

## Mission

Build a **chameleon product page**: one product-description sub-page whose layout, wording and features adapt to the
product (cheap everyday socks vs. a technical Van Rysel gravel bike). Full brief and judging levels: [docs/challenge.md](docs/challenge.md).

## Stack

- **Nx 24** monorepo, **pnpm 10** workspaces, TypeScript project references, Node ≥ 24
- **apps/web** — React 19 + Vite 8 (the product page, deployed as a static site)
- **apps/api** — Express 4 on Node (product API + server-side AI proxy, keeps LLM keys off the browser)
- **Vitest** (unit), **Playwright** (e2e), **ESLint 10** flat config, **Prettier**

## Map

| Path                                 | Package                            | Tags                       | Role                                                                                                           |
| ------------------------------------ | ---------------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `apps/web`                           | `@smart/web`                       | `scope:web` `type:app`     | Product page shell, product picker, a11y skeleton                                                              |
| `apps/web-e2e`                       | `@smart/web-e2e`                   | —                          | Playwright tests for the web app                                                                               |
| `apps/api`                           | `@smart/api`                       | `scope:api` `type:app`     | `GET /api/products[/:id]`, `POST /api/ai/adapt`                                                                |
| `packages/feature-smart-description` | `@smart/feature-smart-description` | `scope:web` `type:feature` | `<SmartDescription>` + one layout per product profile                                                          |
| `packages/ui`                        | `@smart/ui`                        | `scope:shared` `type:ui`   | Accessible components + a11y modes (`Section`, `Disclosure`, `A11yProvider/Toolbar`, `SpeakButton`)            |
| `packages/product-data`              | `@smart/product-data`              | `scope:shared` `type:data` | Raw Decathlon JSON, `Product` model, `normalizeProduct`, `detectProfile`, catalog                              |
| `packages/ai-content`                | `@smart/ai-content`                | `scope:shared` `type:data` | AI contract (zod schema), rules engine `adaptContent`, glossary, `rankReviews`, prompts (browser-safe, no SDK) |
| `packages/ai-server`                 | `@smart/ai-server`                 | `scope:api` `type:data`    | `handleAdaptRequest`: Claude call (Anthropic SDK, structured output, refusal fallback) + rules fallback        |

Details and data flow: [docs/architecture.md](docs/architecture.md).

## Commands (always through Nx, from the repo root)

```bash
pnpm install
pnpm dev                     # web (http://localhost:4200) + api (http://localhost:3333), /api is proxied
pnpm nx serve @smart/web     # web only
pnpm nx test @smart/product-data
pnpm check                   # lint + test + typecheck + build, all projects
pnpm affected                # same, only projects touched by your change
pnpm e2e                     # Playwright
pnpm format                  # Prettier
pnpm graph                   # dependency graph
```

New code goes in a generator-created project: `pnpm nx g @nx/react:library packages/<name> --name=@smart/<name> --bundler=none --unitTestRunner=vitest --tags=scope:…,type:…`
(or `@nx/js:library` for non-React). Then run `pnpm nx sync`.

## Rules

1. **Module boundaries are enforced by ESLint** (`eslint.config.mjs`): `app → feature → ui/data → util`.
   `scope:web` and `scope:api` may only use their own scope + `scope:shared`. Never import across apps.
2. **Data goes through `@smart/product-data`.** Components receive a normalized `Product`; never read raw JSON in UI code.
   New product = drop JSON in `packages/product-data/src/data/`, add it to `RAW_PRODUCTS` in `catalog.ts`, add a test.
3. **Profile-driven UI.** Layout choice lives in `detectProfile()` (pure, tested) and `SmartDescription`. Add a profile = extend the
   `ProductProfile` union + a layout component + tests. No product-ID `if`s in components.
4. **Accessibility is a requirement, not a bonus**: semantic landmarks, every `<section>` labelled (use `<Section>`), keyboard
   reachable controls, visible focus, `lang="fr"`, WCAG AA contrast. Tests query by role/label (Testing Library / Playwright).
5. **Secrets never reach the browser.** LLM calls happen in `@smart/ai-server` only (used by `apps/api` and the Vercel function `tools/vercel/adapt-function.ts`), keys from env (`.env`, see `.env.example`).
   The web app calls `/api/ai/*`. Always provide a deterministic fallback when the LLM is unavailable.
6. **Library imports use explicit `.ts` extensions** in node-consumed libs (`product-data`, `ai-content`, `ai-server`) because the API runs
   TypeScript directly with Node. React libs use extensionless imports.
7. UI copy is **French**; code, comments, commits and docs are **English**.
8. Before you say "done": `pnpm affected` (or `pnpm check`) must pass, and `pnpm e2e` if you touched UI flows.

## Git workflow

Conventional commits (`feat(web): …`, `fix(product-data): …`, `docs: …`), short-lived branches, PR to `main`, CI must be green.
See [docs/contributing.md](docs/contributing.md). Deployment: [docs/deployment.md](docs/deployment.md).

## Working in parallel (multiple agents / teammates)

Split work **by project** so two agents never edit the same package at once — e.g. one on `feature-smart-description`
(layouts), one on `ui` (components), one on `apps/api` + `ai-content` (Level 4), one on a11y modes. Shared contracts
(`Product`, `AdaptContentRequest/Response`) change first, in their own small PR, then dependents follow.

<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax

<!-- nx configuration end-->

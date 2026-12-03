# Contributing

## Setup

```bash
corepack enable          # gives you the pinned pnpm
pnpm install
pnpm dev
```

## Branches & commits

- Branch from `main`: `feat/<short-topic>`, `fix/<short-topic>`, `docs/<short-topic>`.
- Conventional commits with the Nx project as scope: `feat(feature-smart-description): add bike geometry table`.
- Open a PR early; CI (`.github/workflows/ci.yml`) runs `format:check` + `lint test typecheck build` on affected projects, then e2e.

## Definition of done

- `pnpm affected` passes locally (CI runs the same).
- New behaviour has a unit test; user-visible flows have/extend a Playwright test.
- Components are accessible (roles, labels, keyboard, focus, contrast).
- `docs/challenge.md` level table updated if you moved a level forward.
- README "Notes de réalisation" updated for notable technical/AI choices.

## Adding things

| I want to…             | Do                                                                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| add a product          | JSON in `packages/product-data/src/data/`, register in `catalog.ts`, test its profile                                                  |
| add a layout/profile   | extend `ProductProfile`, update `detectProfile`, new layout in `feature-smart-description`, tests                                      |
| add a shared component | `packages/ui`, presentational only, no data fetching                                                                                   |
| add a library          | `pnpm nx g @nx/react:library packages/<name> --name=@smart/<name> --bundler=none --unitTestRunner=vitest --tags=…` then `pnpm nx sync` |
| call an LLM            | in `apps/api` only, contract in `@smart/ai-content`, keep the fallback                                                                 |

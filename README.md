# 🦎 Smart Description — la fiche produit caméléon

Défi **Decathlon Digital** — Nuit de l'Info 2026 : une sous-page « description produit » qui change d'interface, de discours et
de fonctionnalités selon l'article (des chaussettes de tennis ≠ un vélo gravel Van Rysel).

- 🌐 **Démo en ligne** : https://mohamedx2.github.io/nuit-info-2026-decathlon-smart-description/
- 💻 **Code source** : https://github.com/mohamedx2/nuit-info-2026-decathlon-smart-description
- 📋 **Énoncé & avancement des niveaux** : [docs/challenge.md](docs/challenge.md)

## Lancer le projet

Prérequis : Node ≥ 24, pnpm 10 (`corepack enable`).

```bash
pnpm install
pnpm dev            # web → http://localhost:4200, api → http://localhost:3333
pnpm check          # lint + tests + typecheck + build
pnpm e2e            # tests Playwright
```

Variables d'environnement : copier `.env.example` en `.env` (clé LLM optionnelle, sinon mode de repli déterministe).

## Structure (monorepo Nx)

| Projet                               | Rôle                                                                        |
| ------------------------------------ | --------------------------------------------------------------------------- |
| `apps/web`                           | Page produit React 19 + Vite                                                |
| `apps/api`                           | API Express : catalogue + proxy IA (`POST /api/ai/adapt`)                   |
| `packages/feature-smart-description` | Composant `<SmartDescription>` et mises en page par profil                  |
| `packages/ui`                        | Composants accessibles partagés                                             |
| `packages/product-data`              | Données Decathlon brutes → modèle `Product` normalisé + détection du profil |
| `packages/ai-content`                | Contrat IA (niveaux débutant/expert, prompts)                               |

Plus de détails : [docs/architecture.md](docs/architecture.md) · [docs/contributing.md](docs/contributing.md) ·
[docs/deployment.md](docs/deployment.md) · instructions pour agents IA : [AGENTS.md](AGENTS.md).

## Notes de réalisation

### Choix techniques

- **Nx + pnpm** pour travailler à plusieurs (humains et agents IA) en parallèle : frontières de modules imposées par ESLint,
  cache et exécution `affected`.
- **Modèle normalisé + profil produit** (`everyday` / `technical`) : la mise en page dépend du profil, pas d'un identifiant
  produit en dur — ajouter un produit = ajouter un JSON.
- **Site statique** (GitHub Pages) utilisable sans backend ; l'IA est une amélioration progressive via l'API.

### Usage de l'IA

- **Contrat agnostique** (`@smart/ai-content`) : génération de prompts structurés (`buildSystemPrompt`, `buildUserPrompt`) et adaptation JSON selon 3 niveaux (`beginner`, `intermediate`, `expert`) + contexte libre.
- **Proxy serveur** (`apps/api`, `POST /api/ai/adapt`) : appel LLM côté serveur via `LLM_API_KEY` / `LLM_MODEL` (jamais exposé au navigateur), avec timeout et repli déterministe automatique (`adaptProductDeterministically`) lorsque la clé est absente ou en hébergement statique.
- **Personnalisation UX** : tri/filtrage des avis par niveau de pratique, résumé audio (`speechSynthesis` en `fr-FR`) et mode lecture épurée.

### Difficultés rencontrées

- **Exécution hybride statique + API** : garantir une fiche produit 100 % fonctionnelle sur GitHub Pages (sans backend) tout en exploitant le proxy Express dès qu'il est disponible.
- **Accessibilité & lecture épurée** : concilier la richesse d'une fiche technique (calculateur de taille, accordéons composants, écosystème) avec un mode anti-surcharge cognitive et un contraste WCAG AA en modes clair/sombre.

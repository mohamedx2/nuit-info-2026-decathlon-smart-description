# Challenge — "La Description Produit Caméléon" (Smart description)

Decathlon Digital challenge, Nuit de l'Info 2026. Source data: <https://github.com/Weamix/nuit_info_2026_decathlon_smart_description>
(copied into `packages/product-data/src/data/`).

Respect the national Nuit de l'Info theme and integrate, as naturally as possible, a **product-description sub-page** that
changes its interface, tone and features with the product: a pair of socks and a technical Van Rysel gravel bike must not share the
same fixed template.

## Levels (track progress here)

| Level                               | Goal                                                                                                                        | Where                                             | Status                                                                            |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1 — Variable geometry               | Layout adapts: socks (packs, durability) vs bike (geometry, components, workshop availability)                              | `feature-smart-description`, `detectProfile`      | 🟡 skeleton (2 layouts)                                                           |
| 2 — UX creativity & sport ecosystem | Smart size guide, contextual accessories, second life / repairability, in-the-field staging                                 | `feature-smart-description`, `ui`, `product-data` | 🟡 size guide, accessories, second life, offers                                   |
| 3 — Augmented accessibility (bonus) | Keyboard, contrast, semantics + adaptive modes: clean reading / anti-cognitive-overload, audio summary, typography controls | `ui`, `apps/web`                                  | 🟡 toolbar: text size, clean reading, high contrast, readable font; audio summary |
| 4 — AI personalisation (bonus)      | Real-time content by user level (beginner ↔ expert), smart review sorting — beyond a chatbot                                | `ai-content`, `ai-server`                         | 🟢 levels, glossary, smart review sorting, Claude + fallback                      |

## Deliverables (due early morning)

- [ ] Hosted online, reachable by URL
- [ ] Full source on a Git repository
- [ ] README: how to run, technical choices, AI usage, difficulties, live link, source link
- [ ] Optional demo video

## Prizes

1st: €300 · 2nd: €200 · 3rd: €100 Decathlon gift cards.

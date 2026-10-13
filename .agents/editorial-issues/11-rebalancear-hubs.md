# #11 — Rebalancear hubs de 1 cluster (taxonomia)

## Issue
See GitHub issue #11 (Fase 2 · Estrutural, Epic #2).

## Scope
- `src/lib/editorial/hubs.ts` (`BLOG_HUBS`)
- `src/lib/editorial/hubFaq.ts`

## Context you need
- Asymmetric hubs: `curriculo` and `mercado-de-trabalho` have 3 clusters each; `carreira`, `emprego`, `profissoes` have only 1. Single-cluster hubs are effectively a list, not the hub-and-spoke `CollectionPage > ItemList` the schema promises.
- Strategic taxonomy decision per 1-cluster hub: (a) expand into real subtopics, (b) merge with an adjacent hub, or (c) demote to a simple category. Document the decision per hub.
- Keep `CLUSTER_TO_HUB` and `BLOG_HUB_FAQ` consistent — coordinate with **#18** (clean ghost keys) so they do not conflict.

## Do NOT
- Do not make a purely mechanical change — this needs an editorial decision recorded per hub.
- Do not leave `CLUSTER_TO_HUB` / `BLOG_HUB_FAQ` out of sync with `BLOG_HUBS`.
- If a hub is merged/removed, define redirects.
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run blog:validate
npm run typecheck
npm test
```
(If routes change, also run `npm run validate:redirects` and `npm run validate:links`.)

## Acceptance
- [ ] Decisão registrada por hub (expandir / fundir / rebaixar)
- [ ] Hubs mantidos entregam ≥2 clusters coerentes
- [ ] Redirects definidos se algum hub for fundido/removido
- [ ] `CLUSTER_TO_HUB` e `BLOG_HUB_FAQ` atualizados de forma consistente

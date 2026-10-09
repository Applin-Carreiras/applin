# #18 — Limpar CLUSTER_TO_HUB (chaves fantasma)

## Issue
See GitHub issue #18 (Fase 3 · Refinamento, Epic #2).

## Scope
- `src/lib/editorial/hubs.ts`

## Context you need
- `CLUSTER_TO_HUB` has "ghost" keys with no matching UI cluster section: `tecnologia → carreira` and `mercado → mercado-de-trabalho`. No `hub.clusters[]` in `BLOG_HUBS` has `id: "tecnologia"` or `id: "mercado"`.
- `HubRouteViews.tsx` builds `clusterPosts` only from `hub.clusters`, so those articles land in no section (invisible on the hub page).
- Per key, either (a) remove the ghost key and remap its articles to a real cluster, or (b) create the matching cluster section in `BLOG_HUBS`. Align with hub rebalancing (#11).

## Do NOT
- Do not leave any published article outside a cluster section of its hub.
- Do not conflict with the #11 taxonomy decision — coordinate.
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run blog:validate
npm run typecheck
npm test
```

## Acceptance
- [ ] `CLUSTER_TO_HUB` sem chaves sem cluster correspondente (ou com seção criada)
- [ ] Nenhum artigo publicado fica fora de uma seção de cluster do seu hub
- [ ] Testes de `blog-hubs`/`seo-consolidation` atualizados se necessário

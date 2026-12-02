# #7 — Arquivo paginado por hub e Recentes (órfãos de navegação)

## Issue
See GitHub issue #7 (Fase 2 · Estrutural, Epic #2).

## Scope
- `src/app/(pt)/(editorial)/blog/HubRouteViews.tsx`
- `src/components/editorial/RecentPublicationsSection.tsx`
- `src/components/editorial/ThemeSection.tsx`
- `src/lib/editorial/homeData.ts`
- NEW archive routes (likely `src/app/(pt)/(editorial)/blog/[hub]/page/[n]/` and/or `.../blog/recentes/page/[n]/`)

## Context you need
- `RecentPublicationsSection` gets `recent` as `slice(0, 8)` from `homeData.ts`; `ThemeSection` cuts at 6; hub clusters list everything at once. Articles beyond these cuts are reachable only via sitemap (navigation orphans).
- Design a paginated archive with stable canonical URLs and crawlable "load more"/numbered links; decide SSG vs ISR per page.
- Canonical domain is `https://applin.com.br`.
- Interacts with #20 ("Recentes" ordering) and #12 (sitemap `lastModified`) — keep ordering and freshness derivation consistent.

## Do NOT
- Do not create pillar pages with a single unlimited link-dump.
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run typecheck
npm test
npm run validate:links
```

## Acceptance
- [ ] Todo artigo publicado é alcançável por navegação HTML interna (não só sitemap)
- [ ] Páginas de arquivo paginadas com URLs canônicas estáveis
- [ ] Estratégia de paginação documentada e aplicada de forma consistente
- [ ] Sem páginas-pilar com link-dump único e ilimitado

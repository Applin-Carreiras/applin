# #15 — Propagar max-image-preview:large para hub/home

## Issue
See GitHub issue #15 (Fase 3 · Refinamento, Epic #2).

## Scope
- `src/lib/seo/blog.ts` (`buildBlogHubMetadata`)
- `src/app/(pt)/(editorial)/blog/HubRouteViews.tsx` (`buildBlogEditorialHubMetadata`)

## Context you need
- `buildBlogArticleMetadata` has a full `robots.googleBot` (`max-image-preview:large`, `max-snippet:-1`, `max-video-preview:-1`). `buildBlogHubMetadata` and `buildBlogEditorialHubMetadata` only set `robots: { index: true, follow: true }`.
- Centralize a default `robots.googleBot` object and apply it to hub and blog/news home metadata (extract a shared robots helper).

## Do NOT
- Do not change `noindex` draft pages — they must stay `noindex`.
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run typecheck
npm test
```

## Acceptance
- [ ] Hub, home do blog e notícias emitem `max-image-preview:large` e `max-snippet:-1`
- [ ] Diretivas consistentes entre todas as páginas indexáveis
- [ ] Páginas `noindex` (drafts) permanecem inalteradas

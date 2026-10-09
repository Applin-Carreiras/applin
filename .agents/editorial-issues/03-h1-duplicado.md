# #3 — H1 duplicado em /blog e /noticias

## Issue
See GitHub issue #3 (Fase 1 · Crítico, Epic #2).

## Scope
- `src/components/editorial/HeroFeatureSection.tsx`
- `src/app/(pt)/(editorial)/blog/page.tsx`
- `src/app/(pt)/(editorial)/noticias/page.tsx`

## Context you need
- `/blog` renders `<h1>Blog</h1>` and `/noticias` renders `<h1>Notícias</h1>`; `HeroFeatureSection` renders a SECOND `<h1>` with `featured.title`. That is two H1 per route.
- `HeroFeatureSection` is reused in listing context, so prefer passing the heading level by prop to keep it reusable.
- Goal: exactly ONE `<h1>` per route; the hero title becomes `<h2>` (level ≥2) or a non-heading styled element.

## Do NOT
- Do not remove the page-level `<h1>` from `/blog` or `/noticias`.
- Do not change any other route's heading count (no route should end at 0 or 2+ H1).
- Do not introduce a visual regression.

## Verification
```
npm run typecheck
npm test
```

## Acceptance
- [ ] `/blog` e `/noticias` têm exatamente um `<h1>`
- [ ] Hero em destaque usa heading de nível ≥2 ou elemento não-heading
- [ ] Sem regressão visual perceptível
- [ ] Nenhuma outra rota passa a ter 0 ou 2+ H1

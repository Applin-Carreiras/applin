# #17 — Badge de tipo + reading time no ArticleCard

## Issue
See GitHub issue #17 (Fase 3 · Refinamento, Epic #2).

## Scope
- `src/components/editorial/ArticleCard.tsx`

## Context you need
- `ArticleCard` shows category, title, excerpt, author, date — but no type distinction (news vs guide) and no reading time, though both `BlogPost.type` and `BlogPost.readingTime` exist (`src/lib/seo/blog.ts`).
- Add an accessible type badge (Notícia/Guia/Artigo) and reading time (not color-only). Reuse existing editorial tokens; ensure contrast (helper at `src/lib/editorial/contrast.ts`).

## Do NOT
- Do not convey type by color alone — keep it textual/accessible.
- Do not break grid layout on home, hubs, and theme sections.
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run typecheck
npm test
```

## Acceptance
- [ ] Card indica o tipo do conteúdo de forma textual/acessível
- [ ] Reading time exibido quando disponível
- [ ] Sem regressão de layout nos grids (home, hubs, temas)
- [ ] Contraste adequado

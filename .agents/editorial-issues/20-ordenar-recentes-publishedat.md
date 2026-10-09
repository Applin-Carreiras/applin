# #20 — Ordenar Recentes por publishedAt (não updatedAt)

## Issue
See GitHub issue #20 (Fase 3 · Refinamento, Epic #2).

## Scope
- `src/lib/editorial/homeData.ts` (`parseArticleDate` / `buildHomeEditorialData`)

## Context you need
- `parseArticleDate` returns `Date.parse(article.updatedAt || article.publishedAt || "")`, so "Recentes" sorts by `updatedAt`. A lightly edited old article jumps to the top of Recentes.
- For the "Recentes" section, order by `publishedAt`; reserve `updatedAt` for the "Atualizado em" label only.
- Other sections may keep `updatedAt` ordering if editorially sensible — separate the two intents.
- Interacts with the paginated archive (#7) — keep ordering consistent.

## Do NOT
- Do not change the "Atualizado em" label source (still `updatedAt`).
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run typecheck
npm test
```

## Acceptance
- [ ] "Recentes" ordena por `publishedAt`
- [ ] Edições menores não reordenam "Recentes"
- [ ] Selo "Atualizado em" continua refletindo `updatedAt`

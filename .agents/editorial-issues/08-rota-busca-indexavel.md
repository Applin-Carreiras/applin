# #8 — Rota de busca indexável /busca?q=

## Issue
See GitHub issue #8 (Fase 2 · Estrutural, Epic #2).

## Scope
- NEW server-side route under `src/app/(pt)/` for `/busca?q=`
- `src/lib/editorial/searchArticles.ts` (reuse existing `searchArticles`)
- `src/components/seo/StructuredData.tsx` (`SearchAction` target)
- `src/components/editorial/SearchOverlay.tsx`
- `src/components/layout/RootHeader.tsx`

## Context you need
- Search today is 100% a client-only overlay (`RootHeader.tsx` loads `SearchOverlay` with `ssr: false`). No `/busca?q=` route exists; `SearchAction` points at `/?q={search_term_string}` with no real target.
- Create a server-side `/busca?q=` route rendering results from `searchArticles`; keep the overlay as UX shortcut but submit to the real route.
- Define indexing policy for results (commonly `noindex,follow` for queries, `index` for anchor pages).
- Canonical domain is `https://applin.com.br`.

## Do NOT
- Do not leave `SearchAction` pointing at `/?q=`; align it to `/busca?q={search_term_string}`.
- Do not break no-JS behavior — the route must work without JS.
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run typecheck
npm test
npm run validate:links
```

## Acceptance
- [ ] Rota `/busca?q=` renderiza resultados server-side e funciona sem JS
- [ ] Overlay submete para a rota real
- [ ] `SearchAction` aponta para a rota de busca existente
- [ ] Política de indexação de resultados definida e aplicada

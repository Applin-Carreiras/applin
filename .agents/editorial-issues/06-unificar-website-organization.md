# #6 — Unificar identidade WebSite/Organization no JSON-LD

## Issue
See GitHub issue #6 (Fase 1 · Crítico, Epic #2).

## Scope
- `src/components/seo/StructuredData.tsx` (`buildEditorialHomeStructuredData` vs `buildApplinWebSite` / `buildApplinOrganization`)

## Context you need
- Two divergent `WebSite`/`Organization` definitions share the same `@id` (`#website` / `#organization`) but have different attributes per page.
- `buildEditorialHomeStructuredData` sets `WebSite.name = "Applin — Portal de Carreira e Empregabilidade"` with description + `potentialAction` (SearchAction → `/?q={search_term_string}`); `buildApplinWebSite` sets `name: "Applin"` with no description / no `potentialAction`.
- Centralize into ONE Organization factory and ONE WebSite factory reused by all pages.
- Canonical domain is `https://applin.com.br`.

## Do NOT
- Do NOT keep the same `@id` describing entities with different `name`/`description`/`logo`.
- Do NOT point `SearchAction` at `/?q=` (no real route). Wire it to the real `/busca?q=` route — this depends on **#8**; only add `SearchAction` when that route exists.
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run typecheck
npm test
```

## Acceptance
- [ ] Um único `Organization` e um único `WebSite` canônicos, reutilizados em todas as páginas
- [ ] `name`/`description`/`logo` idênticos onde o `@id` é o mesmo
- [ ] `SearchAction` só presente quando houver rota de busca real (ou alinhado a ela)
- [ ] Rich Results Test sem avisos de entidade duplicada/conflitante

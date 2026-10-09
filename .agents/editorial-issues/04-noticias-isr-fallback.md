# #4 — /noticias: force-dynamic → ISR + fallback

## Issue
See GitHub issue #4 (Fase 1 · Crítico, Epic #2).

## Scope
- `src/app/(pt)/(editorial)/noticias/page.tsx`

## Context you need
- Current: `export const dynamic = 'force-dynamic'` — re-renders every request and couples TTFB to the remote VPS API.
- Reference pattern: `src/app/(pt)/(editorial)/blog/page.tsx` uses `export const revalidate = 3600` plus `try/catch` falling back to `blogPostsFromRegistry`.
- Replace `force-dynamic` with ISR (`export const revalidate`, suggested 300s) and keep the local fallback.
- Full freshness end-state needs tag-based revalidate-on-publish (#9) — synergy, not a hard blocker.

## Do NOT
- Do NOT reintroduce `force-dynamic`.
- Do not drop the local `blogPostsFromRegistry` fallback.
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run typecheck
npm test
```

## Acceptance
- [ ] `/noticias` não usa mais `force-dynamic`
- [ ] Página serve de cache/ISR com janela curta de revalidação
- [ ] Fallback local funciona quando a API remota falha
- [ ] Conteúdo recente continua aparecendo dentro da janela esperada

# #9 — Revalidate-on-publish (tag-based) para notícias

## Issue
See GitHub issue #9 (Fase 2 · Estrutural, Epic #2).

## Scope
- `src/app/api/revalidate/route.ts`
- `src/lib/editorial/articleService.ts` (editorial fetch layer)
- `scripts/blog-sync.mjs`

## Context you need
- `/api/revalidate` endpoint exists (with a test) but there is no evidence it is triggered on publish.
- Adopt cache tags + `revalidateTag` per article/section; trigger `/api/revalidate` from the publish flow (VPS/API webhook or a `blog-sync` step).
- This enables removing `force-dynamic` from `/noticias` (#4).
- Ensure the revalidation endpoint is authenticated.

## Do NOT
- Do not leave the endpoint unauthenticated or non-idempotent.
- Do not hand-edit `registry.generated.ts` — if `blog-sync.mjs` changes affect the registry, regenerate via `npm run blog:sync`.

## Verification
```
npm run typecheck
npm test
npm run blog:sync -- --check
```

## Acceptance
- [ ] Publicação/atualização de artigo dispara revalidação da(s) rota(s) afetada(s)
- [ ] `/api/revalidate` autenticado e idempotente
- [ ] `/noticias` e artigos usam ISR + tags (sem `force-dynamic`)
- [ ] Latência de atualização de conteúdo documentada

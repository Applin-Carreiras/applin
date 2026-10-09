# #13 — Resiliência: try/catch com fallback local nos hubs

## Issue
See GitHub issue #13 (Fase 2 · Estrutural, Epic #2).

## Scope
- `src/app/(pt)/(editorial)/blog/HubRouteViews.tsx`

## Context you need
- Hub pages call `const livePosts = await fetchLiveEditorialPosts();` WITHOUT try/catch or local fallback — if the remote VPS API fails during revalidation, the hub breaks.
- Reference pattern already in `src/app/(pt)/(editorial)/blog/page.tsx`: `try { fetchLiveEditorialPosts() } catch { ...blogPostsFromRegistry }`.
- Mirror that pattern in the hubs; consider extracting a single "load posts with fallback" helper to standardize home, noticias, and hubs.

## Do NOT
- Do not change the hub rendering output on the happy path.
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run typecheck
npm test
```

## Acceptance
- [ ] Hubs renderizam a partir do registro local quando a API falha
- [ ] Padrão de fallback consistente entre home, notícias e hubs
- [ ] Log de aviso no fallback (observabilidade)

# #14 — Array image do NewsArticle (16:9/4:3/1:1 distintos)

## Issue
See GitHub issue #14 (Fase 3 · Refinamento, Epic #2).

## Scope
- `src/components/seo/StructuredData.tsx`
- `src/lib/editorial/media.ts`

## Context you need
- `NewsArticle` `image` array repeats `coverSquare` (1:1) twice (`// 1x1 fallback` is a duplicate) and lacks 4:3. Google recommends distinct 16:9, 4:3, and 1:1.
- Map 16:9 = `coverHorizontal`, 1:1 = `coverSquare`, 4:3 = new field/derivation. If no 4:3 asset, do not duplicate — consider generating it in `src/lib/editorial/media.ts`.
- URLs are prefixed with `SITE_URL` (`https://applin.com.br`).

## Do NOT
- Do not emit duplicate URLs in the `image` array.
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run typecheck
npm test
```

## Acceptance
- [ ] Array `image` sem duplicatas
- [ ] 16:9, 4:3 e 1:1 distintas quando disponíveis
- [ ] Rich Results Test valida as imagens do NewsArticle

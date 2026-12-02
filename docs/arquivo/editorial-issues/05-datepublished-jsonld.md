# #5 — datePublished ausente no JSON-LD

## Issue
See GitHub issue #5 (Fase 1 · Crítico, Epic #2).

## Scope
- `src/components/seo/StructuredData.tsx` (`buildBlogPostingStructuredData`)

## Context you need
- Current: `datePublished` only emitted when `post.status === "published" && post.publishedAt`, while `dateModified: post.updatedAt` is always emitted. Published articles without `publishedAt` ship with no publication date.
- Fix: always emit `datePublished` when any reliable date exists, e.g. `publishedAt ?? updatedAt` for published articles.
- Optional: add a pipeline check in `scripts/validate-blog-articles.mjs` that flags published articles missing `publishedAt`.

## Do NOT
- Do not emit `datePublished` greater than `dateModified` (keep `datePublished <= dateModified`).
- Do not hand-edit `registry.generated.ts`.
- Keep JSON-LD `@id` values unchanged.

## Verification
```
npm run typecheck
npm test
```
(If you add the optional pipeline validation, also run `npm run blog:validate`.)

## Acceptance
- [ ] Todo artigo publicado emite `datePublished` no JSON-LD
- [ ] `datePublished <= dateModified` sempre que ambos existirem
- [ ] (Opcional) validação de pipeline sinaliza publicado sem `publishedAt`

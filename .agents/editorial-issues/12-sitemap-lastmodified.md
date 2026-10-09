# #12 — lastModified em hubs e autores no sitemap

## Issue
See GitHub issue #12 (Fase 2 · Estrutural, Epic #2).

## Scope
- `src/app/sitemap.ts`

## Context you need
- `hubPages` and `authorPages` entries only have `url`, `changeFrequency`, `priority` — no `lastModified`. Articles and remote entries already include `lastModified`.
- Derive hub `lastModified` from the max `updatedAt` of that hub's articles; author `lastModified` from the max `updatedAt` of that author's articles.
- Reuse existing helpers `getBlogHubPosts` and `getBlogPostsByAuthor`.
- Canonical domain is `https://applin.com.br`.

## Do NOT
- Do not break the sitemap XML schema validity.
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run typecheck
npm test
npm run validate:links
```

## Acceptance
- [ ] Hubs e páginas de autor emitem `lastModified` coerente
- [ ] `lastModified` reflete a última publicação/atualização do conjunto
- [ ] Sitemap continua válido (schema XML)

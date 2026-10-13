# #16 — Paridade breadcrumb JSON-LD × visual + Início em artigos

## Issue
See GitHub issue #16 (Fase 3 · Refinamento, Epic #2).

## Scope
- `src/components/seo/StructuredData.tsx`
- `src/components/blog/BlogBreadcrumb.tsx`

## Context you need
- In `buildBlogPostingStructuredData`: the `post.type === "news"` branch starts the `BreadcrumbList` with "Início"; the non-news branch starts with `labels.blogName` (omits "Início"). Trails are inconsistent between types.
- Also confirm parity between the JSON-LD `BreadcrumbList` and the visual `BlogBreadcrumb`.
- Recommended: standardize the trail (e.g. articles also start at "Início" → Hub → Article) and generate the visual breadcrumb and schema `BreadcrumbList` from the SAME source.

## Do NOT
- Do not let the JSON-LD and visual breadcrumb diverge item by item.
- Keep JSON-LD `@id` values consistent (relates to schema unification #6).
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run typecheck
npm test
```

## Acceptance
- [ ] Trilha de artigo e de notícia seguem o mesmo padrão de raiz
- [ ] JSON-LD e breadcrumb visual batem item a item
- [ ] Rich Results Test valida o `BreadcrumbList`

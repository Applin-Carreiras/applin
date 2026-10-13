# #10 — Modelo de autor como entidade (E-E-A-T)

## Issue
See GitHub issue #10 (Fase 2 · Estrutural, Epic #2).

## Scope
- `src/components/seo/StructuredData.tsx` (author node)
- `src/lib/seo/blog.ts` (`getBlogAuthorSlug` / `getBlogAuthorUrl`)
- `src/app/(pt)/autor/[author]/page.tsx`

## Context you need
- Author is a free `string` (`authorName`) normalized into a slug (collision risk). No stable `Person` entity: no `@id`, no `sameAs`.
- `author.image` is hard-coded to `.../Genildo-Burgos-Analista-De-Automacao.png` regardless of author.
- Introduce an author registry (bio, photo, role, `sameAs`, stable `@id`) and reference `Person` by `@id` in article JSON-LD and the author page. Derive `author.image`/`url` from the registry.
- Canonical domain is `https://applin.com.br`.

## Do NOT
- Do not keep the hard-coded author photo.
- Do not use slug normalization that can collide across authors.
- Do not hand-edit `registry.generated.ts`.
- Keep JSON-LD `@id` values stable and consistent across pages.

## Verification
```
npm run typecheck
npm test
npm run validate:links
```

## Acceptance
- [ ] Registro de autores com `@id`, foto, cargo, `sameAs`
- [ ] JSON-LD de artigo referencia a `Person` por `@id`, com foto correta por autor
- [ ] Slugs de autor sem risco de colisão
- [ ] Página `/autor/[author]` consistente com a entidade

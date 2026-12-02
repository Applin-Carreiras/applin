# #19 — Log de cluster desconhecido em getBlogHubForCluster

## Issue
See GitHub issue #19 (Fase 3 · Refinamento, Epic #2).

## Scope
- `src/lib/editorial/hubs.ts` (`getBlogHubForCluster`)
- Optional: `scripts/validate-blog-articles.mjs`

## Context you need
- `getBlogHubForCluster` silently falls back to `carreira` for unknown clusters, so a typo in an article's `cluster` field dumps content into Carreira with no signal.
- Emit a `console.warn` (in dev) when the fallback fires, naming the invalid cluster.
- Better: add pipeline validation in `scripts/validate-blog-articles.mjs` that fails the build when an article uses a cluster outside `CLUSTER_TO_HUB`.
- Keep the runtime fallback so production never breaks. Relates to #18.

## Do NOT
- Do not remove the runtime fallback (must not break production).
- Do not hand-edit `registry.generated.ts`.

## Verification
```
npm run typecheck
npm test
```
(If you add the pipeline validation, also run `npm run blog:validate`.)

## Acceptance
- [ ] Fallback de cluster desconhecido gera aviso identificável
- [ ] (Opcional) validação de pipeline sinaliza cluster inválido
- [ ] Comportamento de runtime em produção preservado (não quebrar)

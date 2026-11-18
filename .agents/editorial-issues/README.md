# Editorial SEO issues — agent playbooks

Implementation playbooks for the editorial SEO issues under **Epic #2** (repo `genildoburgos/applin`). Each playbook is strictly scoped: read only the files it lists, run only the validators it names. Start by reading [`../../AGENTS.md`](../../AGENTS.md).

For article improvements, the strategic source of truth is the [Plano de Otimização Editorial do Acervo](../../docs/plano-otimizacao-editorial-acervo.md). Individual playbooks describe execution only and must not override that plan.

> Guardrail reminder: never hand-edit `src/lib/editorial/registry.generated.ts` (regenerate with `npm run blog:sync`). Canonical domain is `https://applin.com.br`.

## Phase 1 · Critical

| Issue | Title | Playbook |
|-------|-------|----------|
| #3 | H1 duplicado em /blog e /noticias | [03-h1-duplicado.md](03-h1-duplicado.md) |
| #4 | /noticias force-dynamic → ISR + fallback | [04-noticias-isr-fallback.md](04-noticias-isr-fallback.md) |
| #5 | datePublished ausente no JSON-LD | [05-datepublished-jsonld.md](05-datepublished-jsonld.md) |
| #6 | Unificar WebSite/Organization no JSON-LD | [06-unificar-website-organization.md](06-unificar-website-organization.md) |

## Phase 2 · Structural

| Issue | Title | Playbook |
|-------|-------|----------|
| #7 | Arquivo paginado por hub e Recentes | [07-arquivo-paginado.md](07-arquivo-paginado.md) |
| #8 | Rota de busca indexável /busca?q= | [08-rota-busca-indexavel.md](08-rota-busca-indexavel.md) |
| #9 | Revalidate-on-publish tag-based | [09-revalidate-on-publish.md](09-revalidate-on-publish.md) |
| #10 | Autor como entidade (E-E-A-T) | [10-autor-entidade-eeat.md](10-autor-entidade-eeat.md) |
| #11 | Rebalancear hubs de 1 cluster | [11-rebalancear-hubs.md](11-rebalancear-hubs.md) |
| #12 | lastModified em hubs/autores no sitemap | [12-sitemap-lastmodified.md](12-sitemap-lastmodified.md) |
| #13 | Resiliência fallback local nos hubs | [13-fallback-local-hubs.md](13-fallback-local-hubs.md) |

## Phase 3 · Refinement

| Issue | Title | Playbook |
|-------|-------|----------|
| #14 | Array image NewsArticle (16:9/4:3/1:1) | [14-array-image-newsarticle.md](14-array-image-newsarticle.md) |
| #15 | max-image-preview:large em hub/home | [15-max-image-preview.md](15-max-image-preview.md) |
| #16 | Paridade breadcrumb JSON-LD × visual | [16-breadcrumb-paridade.md](16-breadcrumb-paridade.md) |
| #17 | Badge de tipo + reading time no card | [17-badge-reading-time.md](17-badge-reading-time.md) |
| #18 | Limpar CLUSTER_TO_HUB (chaves fantasma) | [18-limpar-cluster-to-hub.md](18-limpar-cluster-to-hub.md) |
| #19 | Log de cluster desconhecido | [19-log-cluster-desconhecido.md](19-log-cluster-desconhecido.md) |
| #20 | Ordenar Recentes por publishedAt | [20-ordenar-recentes-publishedat.md](20-ordenar-recentes-publishedat.md) |
| #151 | Sprint Quick-Wins GSC (Otimização On-Page em 3 Fases) | [151-sprint-quick-wins-gsc.md](151-sprint-quick-wins-gsc.md) |
| #153 | Sprint Expansão Evergreen (Bloco 2: 4 Novas Pautas) | [153-novas-pautas-evergreen-bloco-2.md](153-novas-pautas-evergreen-bloco-2.md) |
| #152 | Otimização BoFu e Conversão GSC do Pilar /blog/curriculo-com-ia | [152-otimizacao-curriculo-com-ia-gsc.md](152-otimizacao-curriculo-com-ia-gsc.md) |

## Dependency order

- **#8 unblocks the `SearchAction` part of #6** — do the search route (#8) before finalizing the WebSite `SearchAction` in #6, or wire #6's `SearchAction` to point at `/busca?q=` once #8 lands.
- **#4 depends on #9 for the ideal end-state** — #4 can ship ISR + local fallback standalone, but the complete freshness story needs tag-based revalidate-on-publish from #9. Do #9 before/with #4 for the final design, or ship #4 first and tighten it when #9 lands.
- **#18 relates to #11** — both touch hub taxonomy in `src/lib/editorial/hubs.ts`. Resolve the ghost `CLUSTER_TO_HUB` keys (#18) in a way that is consistent with the hub rebalancing decision (#11); coordinate so they do not conflict.
- **#19 relates to #18** — the unknown-cluster warning/validation (#19) complements cleaning `CLUSTER_TO_HUB` (#18); once #18 removes ghost keys, #19 catches future typos.
- **#20 interacts with #7** — recent ordering (#20) feeds the paginated archive (#7); keep the `publishedAt` ordering consistent between the "Recentes" section and any new archive routes.
- **#12 interacts with #7** — sitemap `lastModified` (#12) and the new paginated archive routes (#7) should agree on how hub freshness is derived.

Suggested execution: Phase 1 (#3, #5 first — independent; then #8 → #6 → #9 → #4), then the rest of Phase 2, then Phase 3 (#18 → #19 after #11).

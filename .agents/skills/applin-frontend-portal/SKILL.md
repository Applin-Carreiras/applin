---
name: applin-frontend-portal
description: Padrões arquiteturais, engenharia de software com Next.js 16 (App Router) + React 19, Server Components, fronteiras de cliente, ISR com tags semânticas, gestão de deployments na Cloudflare Workers (OpenNext) e quality gates de CI do portal Applin.
---

# Applin Frontend Portal & Next.js 16 Architecture Standard

Guia canônico de arquitetura de software, padrões de engenharia e gestão de ciclo de vida de deploys para o portal **Applin** (`https://applin.com.br`).

---

## 1. Stack Tecnológica & Padrões Arquiteturais

* **Framework:** Next.js 16 (App Router) com React 19
* **Estilização:** Tailwind CSS v4 + componentes shadcn/ui
* **Testes Automatizados:** Vitest (`npm test`)
* **Gerenciador de Pacotes:** npm (`npm ci`)
* **Runtime Node:** `>= 20.9.0` (definido em `.nvmrc`)

### 1.1 Server Components (RSC) por Padrão
No Applin, toda página, layout e componente de renderização textual é um **Server Component por padrão**:
* **Zero Bundle JS para Conteúdo:** O HTML do artigo e as marcações JSON-LD chegam pré-renderizados do servidor para o Googlebot e leitores de tela sem sobrecarregar a CPU do cliente.
* **Segurança Total:** Segredos de API, credenciais AWS e chamadas de banco nunca vazam para o bundle do navegador.
* **Performance Web Vitals:** Menor Time-to-First-Byte (TTFB) e Largest Contentful Paint (LCP < 1.2s).

### 1.2 Fronteiras de Cliente nas Folhas (Leaf-Only `'use client'`)
Aplique a diretiva `'use client'` **estritamente nos nós-folha da árvore** que exigem interatividade do navegador:

```text
[src/app/(pt)/(editorial)/blog/[slug]/page.tsx] (Server Component)
      │
      ├─► [BlogArticleLayout.tsx] (Server Component)
      │      ├─► [BlogTableOfContents.tsx] ('use client' - toggle mobile e scroll ativo)
      │      └─► [BlogBlockRenderer.tsx] (Server Component)
      │
      └─► [LeadCaptureCard.tsx] ('use client' - estado de formulário e inputs)
```

**Regras Inegociáveis:**
1. **NUNCA marque rotas (`page.tsx`) ou layouts (`layout.tsx`) com `'use client'`.** Isso destrói o streaming de HTML e prejudica a indexação orgânica.
2. **Passe dados serializados do Server Component para o Client Component via props.** Evite disparar requisições adicionais de `useEffect` no cliente para dados que o servidor já possui.

### 1.3 Padrão Visual de Hubs & Mini-Header Sticky (`StickySectionHero`)
Os hubs temáticos (`/ferramentas`, `/podcasts`, `/noticias`, `/indicadores`) e suas páginas internas compartilham a mesma arquitetura visual:
* **Hero `#0A2540` com Mini-Header no Scroll ([StickySectionHero.tsx](file:///c:/Users/GenildoBurgosBarros/Desktop/bitbucket/teste/applin/src/components/editorial/StickySectionHero.tsx)):** Renderiza o Hero completo no servidor e, quando sai da viewport ao rolar, fixa uma faixa compacta (`z-40`) logo abaixo do `RootHeader` medindo a altura real do `<header>` via `ResizeObserver` (desktop e mobile).
* **Layout de Hub:** Container `max-w-7xl`, barra de busca client-leaf, grade simétrica `lg:grid-cols-4 gap-6` e seção final de flywheel `ToolsGuidesFeed` (`Últimos Guias e Artigos`).
* **Player Global Persistente ([GlobalPodcastProvider.tsx](file:///c:/Users/GenildoBurgosBarros/Desktop/bitbucket/teste/applin/src/components/editorial/GlobalPodcastProvider.tsx)):** Envolve o layout `(pt)` mantendo a faixa fixa de áudio colada ao rodapé (`bottom-0 inset-x-0 z-50`) entre navegações, deslocando o `FloatingAction` automaticamente quando visível.

### 1.3 Arquitetura Visual Applin 3.0 (Padrão Editorial Estilo InfoMoney)
* **Navegação (`RootHeader.tsx` + `EditorialSectionContext.tsx` + `IndicatorsTickerBar.tsx`):**
  * Barra superior fixa (`sticky top-0`) em 3 colunas simétricas: menu drawer (mobile + desktop) + busca à esquerda, logo centralizada e CTA `Ferramentas Grátis` à direita.
  * Sub-barra editorial centralizada (9 pilares: `Início`, `Últimas Notícias`, `Carreira`, `Mercado & Dados`, `Ofícios & Currículo`, `Maturidade 50+`, `Negócios & MEI`, `Direitos & Dinheiro`, `Podcasts`) com destaque dinâmico via `EditorialSectionSync` em artigos `/blog/<slug>`, e faixa animada `IndicatorsTickerBar` que rolam naturalmente com a página para liberar espaço de leitura.
* **Home (`InstitutionalLandingClient.tsx`):**
  * `HomeEditorialHero` (3 colunas: Manchete + `Tempo real` + `Mais Lidos`) &rarr; `HomeIndicatorsPanel` (gráfico SVG SSR + tabelas) &rarr; `HomeEmAltaPodcastBand` (`Em alta` + `Podcast Applin Lê`) &rarr; `HomeToolsStrip` &rarr; `EditorialSpotlightBand` (faixa full-bleed `#F7F8FA`) &rarr; Clusters & Últimos Guias &rarr; `HomeVideosSection` &rarr; `WebStoriesStripSection` (até 5 itens; também exibido em `/[section]` com até 4 itens e com link contextual em `BlogArticleLayout.tsx`).
* **Indicadores Econômicos e do Trabalho (`/indicadores` e `/indicadores/[slug]`):**
  * `src/lib/editorial/indicators.ts` lê prioritariamente `https://cdn.applin.com.br/editorial/indicators.json` (cache 24h + On-Demand ISR, atualizado 2x/dia por `applin-editorial/.github/workflows/sync-editorial-feeds.yml` via `npm run indicators:sync`), com fallback para BCB SGS e snapshot estático. Gráficos renderizados em SVG puro SSR via `IndicatorSparklineChart.tsx` (zero JS no cliente).
* **Contrato Compartilhado S3/CDN (`applin` ↔ `applin-editorial`):**
  * Qualquer alteração em chaves S3 ou payloads (`EditorialCdnIndexEntry`, `WebStoryCdnIndexEntry`, `MostReadCdnPayload`) deve manter `contracts/editorial-cdn.contract.json` sincronizado entre os dois repositórios; `src/lib/editorial/cdnContract.test.ts` valida a conformidade no CI.

---

## 2. Data Fetching, Cache & On-Demand ISR

O acervo editorial opera sob **Incremental Static Regeneration (ISR)** dinâmico com DynamoDB e fallback estático local:

1. **Camada de Busca (`src/lib/editorial/articleService.ts`):**
   * Em runtime de produção, busca os artigos ao vivo via AWS SDK (`src/lib/db/dynamo.ts`).
   * Em caso de falha de rede ou modo offline, recorre ao snapshot tipado de fallback (`src/lib/editorial/registry.generated.ts`).
2. **Revalidação On-Demand de Cache (`/api/revalidate`):**
   * As páginas utilizam tags semânticas de cache (`blog-feed`, `blog-post-${slug}`, `web-stories-feed`).
   * Ao publicar ou editar um artigo via CLI (`npm run blog:save` ou `npm run blog:publish`), a purga é disparada imediatamente:
     ```typescript
     revalidatePath(`/blog/${slug}`);
     revalidatePath("/blog");
     revalidateTag(`blog-post-${slug}`, "default");
     ```
   * Ao publicar ou atualizar um Web Story (`/web-stories/<slug>` ou tag `web-stories-feed`), `/api/revalidate` purga `/`, `/[section]`, `/web-stories` e `/sitemap.xml`.

---

## 3. Topologia de Domínios & Ciclo de Deploy (Cloudflare Workers / OpenNext)

### 3.1 Hierarquia de Ambientes
* **Produção (Branch `main` — Cloudflare Workers `applin-web`):**
  * Domínio canônico público: **`https://applin.com.br`** (Custom Domain no Worker + Redirect Rule **301** na Cloudflare de `www.applin.com.br/*` → `https://applin.com.br/$1`).
  * Deploy automático via **Cloudflare Workers Builds** (`Build command: npm run cf:build`, `Deploy command: npx opennextjs-cloudflare deploy`).
  * Cache ISR: **Workers KV** (`NEXT_INC_CACHE_KV`) + **Durable Objects** (`DOQueueHandler`, `DOShardedTagCache`) em `open-next.config.ts` e `wrangler.jsonc`.
* **Staging / Preview (`*.workers.dev`):**
  * `src/proxy.ts` aplica automaticamente `X-Robots-Tag: noindex, nofollow` em hosts `*.workers.dev`, `*.vercel.app` e `dev.*`.
* **Vercel (Fallback Manual):**
  * Mantida apenas via `workflow_dispatch` em `.github/workflows/vercel-deploy.yml` (auto-deploy desativado em `vercel.json`).

### 3.2 Como Disparar Deploy Manual / Preview Local
```bash
npm run cf:build     # Compila Next.js + empacota Worker OpenNext (.open-next/worker.js)
npm run cf:preview   # Build + preview local no Wrangler (localhost:8787)
npm run cf:deploy    # Build + deploy direto para Cloudflare Workers
```

### 3.3 Testes de Cabeçalhos no Edge via `curl -I`
Valide o comportamento das rotas na borda da Cloudflare:

* **Artigo Ativo (HTTP 200 OK):**
  ```bash
  curl -I https://applin.com.br/blog/<slug-ativo>
  ```
  *Esperado:* `HTTP/2 200`, `content-type: text/html`.

* **Conteúdo Podado (HTTP 410 Gone):**
  ```bash
  curl -I https://applin.com.br/blog/<slug-podado>
  ```
  *Esperado:* `HTTP/2 410`, `x-robots-tag: noindex, nofollow`.

* **Redirecionamento Permanente (HTTP 301 Moved Permanently):**
  ```bash
  curl -I https://applin.com.br/servicos
  ```
  *Esperado:* `HTTP/2 301`, `location: https://applin.com.br/`.

---

## 4. Mapa de Diretórios Relevantes

```text
src/app/(pt)/(editorial)/        # Rotas editoriais (blog, busca; /noticias tem 301 permanente)
  blog/page.tsx                  # Home unificada do blog com abas de categoria (ISR)
src/app/(pt)/autor/[author]/     # Páginas de autor (E-E-A-T)
src/app/api/revalidate/route.ts  # Endpoint de revalidação On-Demand ISR
src/app/sitemap.ts               # Geração dinâmica do sitemap enriquecido com imagens
src/components/
  blog/BlogBreadcrumb.tsx        # Breadcrumb visual
  blog/BlogArticleLayout.tsx     # Layout mestre de artigo (conteúdo + fontes + autor)
  editorial/                     # ArticleCard, HeroFeatureSection, ThemeSection
  seo/StructuredData.tsx         # JSON-LD builders (Article, Breadcrumb, FAQ, Org)
  layout/RootHeader.tsx          # Header editorial com SearchOverlay
src/lib/
  editorial/hubs.ts              # BLOG_HUBS, CLUSTER_TO_HUB
  editorial/hubFaq.ts            # Dataset de FAQ dos hubs
  editorial/articleService.ts    # Camada de fetch e resolução de artigos
  editorial/registry.generated.ts # GENERATED — NUNCA EDITAR MANUALMENTE
```

---

## 5. Regras Inegociáveis & Quality Gates de CI

### Guardrails Estritos:
1. **Zero Rota de Drafts na UI & Escopo Estrito de Middleware:** A rota legada `/drafts` permanece descontinuada. `src/middleware.ts` opera exclusivamente para emissão de HTTP 410 Gone nas URLs de `PRUNED_ARTICLE_SLUGS`.
2. **Zero Dependências Pesadas de UI:** Proibido instalar `react-slick`, `slick-carousel` ou `@radix-ui/react-accordion`. Carrosséis usam CSS nativo Tailwind (`overflow-x-auto snap-x`) e FAQs usam HTML nativo `<details>`/`<summary>`.
3. **Registro Gerado (`registry.generated.ts`):** Nunca edite manualmente. Use sempre `npm run blog:sync`.
4. **Higiene de Arquivos Voláteis (`next-env.d.ts`):** O Next.js frequentemente reescreve caminhos de tipos em `next-env.d.ts`. Antes de commits de release, execute `git checkout next-env.d.ts`.

### Comandos de Validação de CI:
```bash
npm run typecheck              # Checagem estrita de tipos TypeScript
npm run lint                   # ESLint
npm test                       # Vitest (58 suítes / 330+ testes)
npm run blog:sync -- --check   # Integridade do registro estático gerado
npm run blog:validate          # Validação de manifestos e linter anti-IA
npm run validate:links         # Validação de links internos (zero 404s)
npm run validate:redirects     # Validação de redirecionamentos (zero chains/loops)
```
*(Atalho geral: `npm run verify` roda typecheck + lint + validate:links + validate:redirects + test).*

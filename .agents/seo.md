# SEO Técnico — Applin (Portal Editorial)

Diretrizes obrigatórias de SEO técnico para o portal editorial Applin (`https://applin.com.br`). Este documento reflete a arquitetura real do repositório em `src/...`.

---

## 1. Domínio Canônico e Metadados Globais

* **Domínio Canônico Público:** estritamente `https://applin.com.br` (com barra final na raiz: `https://applin.com.br/`).
* **Domínios Proibidos em Metadados:** NUNCA usar `app.applin.com.br`, subdomínios legados ou URLs com protocolo HTTP.
* **`metadataBase`:** Centralizado exclusivamente em `src/app/AppRootLayout.tsx`. Nunca duplicar `metadataBase` em `src/app/layout.tsx` ou em layouts de rotas filhas.
* **Open Graph e Twitter Cards:** Todas as páginas indexáveis emitem `openGraph` completo (`title`, `description`, `url`, `type`, `images`) e `twitter:card: "summary_large_image"`.
* **Titles e Meta Descriptions:**
  * Title: usar texto descritivo, claro e conciso, com o tema principal cedo. Não aprovar ou rejeitar apenas por contagem de caracteres; preservar a intenção e a coerência com o conteúdo.
  * Description: escrever resumo único, específico e útil para a escolha do leitor. Não há faixa rígida de caracteres nem garantia de exibição como snippet; confirmar a tag HTML publicada antes de alterar.

---

## 2. Governança de Rastreamento e Indexação (Robots)

* **Páginas Indexáveis (`robots: { index: true, follow: true }`):**
  * Home editorial (`/`)
  * Editoria de Notícias (`/noticias` e `/noticias/<publishedSection>/<slug>`, além de `/news-sitemap.xml`)
  * Central de Indicadores (`/indicadores` e `/indicadores/[slug]`)
  * Central de Ferramentas (`/ferramentas` e `/ferramentas/[slug]`)
  * Hub de Podcasts (`/podcasts`)
  * Artigos e guias publicados (`/blog/[slug]`) e arquivo paginado (`/blog/recentes`)
  * Páginas de autor (`/autor/[author]`, incluindo `/autor/applin-editorial`) e sua paginação canônica
  * Páginas de tópicos com densidade suficiente (>= 3 artigos publicados)
  * Páginas institucionais de transparência (`/quem-somos`, `/politica-editorial`, `/politica-de-correcoes`, `/contato-redacao`, `/termos`, `/privacidade`, `/ajuda`)
* **Páginas com Noindex Permanente (`robots: { index: false, follow: true }`):**
  * Rota de busca interna (`/busca?q=...`) para prevenir conteúdo ralo (thin content) e loops de crawl.
  * Área de artigos salvos (`/salvos`) para proteger o crawl budget e focar o bot em conteúdo editorial público.
  * Tópicos com menos de 3 artigos (governança de densidade textual em `src/lib/seo/noindex.ts`).
  * Rotas privadas ou endpoints de API (`/api/*`, `/v1/*`). Rotas legadas `/drafts/*` foram eliminadas e constam apenas como `disallow` preventivo no `robots.txt`.

---

## 3. Dados Estruturados Schema.org (JSON-LD)

Centralizados em `src/components/seo/StructuredData.tsx`. O Applin opera estritamente sob entidades editoriais e indexação ontológica internacional (Entity-First SEO & GEO):

1. **`WebSite` e `Organization`:**
   * Grafo canônico com IDs estáveis (`#website` e `#organization`).
   * `SearchAction` apontando para a rota de busca indexável `/busca?q={search_term_string}`.
   * **Entidade no Wikidata:** Conectado ao item oficial **`Q142264642`** (`https://www.wikidata.org/wiki/Q142264642`).
   * **Distribuição Multicanal (`sameAs`):** Wikidata, YouTube (`@ApplinCarreiras`), YouTube Music, Spotify (*Applin Lê*), Amazon Music Podcast e LinkedIn (Instagram e Facebook desativados).
   * **Nó `founder` (`Person`):** Conecta o perfil do fundador (`Genildo Burgos`) com suas publicações e perfis externos de autoridade (Medium, Substack, X, Jusbrasil, LinkedIn, GitHub e Grupo TopRH).
2. **`WebPage` / `CollectionPage` / `Dataset` / `WebApplication`:**
   * Home, `/noticias`, `/indicadores` (`CollectionPage` + `Dataset`), `/podcasts` (`CollectionPage` + `PodcastSeries`/`PodcastEpisode`) e `/ferramentas` (`CollectionPage` + `WebApplication` gratuita, sem `AggregateOffer` comercial).
   * **PROIBIDO:** Nós de `AggregateOffer`, preços ou checkout.
3. **`BlogPosting` e `NewsArticle`:**
   * Inclusão de `author` (`Person`), `publisher` (`Organization`), `image` (array de capas WebP CDN), `isAccessibleForFree: true`.
   * **Entity-First Indexing & GEO (`about`):** O nó `about` é resolvido automaticamente pelo motor taxonômico `src/lib/seo/wikidataTaxonomy.ts`, vinculando tags para entidades globais do Wikidata via `sameAs` (ex: Currículo `Q186649`, ATS `Q738983`, CLT `Q4886861`, Porteiro `Q1414436`, CNH `Q1108253`, etc.).
   * Nós complementares automáticos: `HowTo` (quando o artigo possui passos sequenciais ou checklist), `FAQPage` (quando possui FAQ estruturada) e `VideoObject` (quando possui vídeo do ecossistema *Applin Lê* via `src/lib/editorial/applinLeVideos.ts`).
4. **`BreadcrumbList`:**
   * Trilha unificada com paridade 1:1 com o breadcrumb visual: Início &rarr; seção editorial explícita &rarr; Título do Artigo.
   * A seção primária é o campo `section` do artigo; `cluster` e tags não classificam hubs nem URLs.
5. **`Comment` (UGC & Interação de Leitores):**
   * Artigos com comentários aprovados emitem nós Schema.org `Comment` com autor `Person`, `dateCreated`, `text` sanitizado e entidade `interactionStatistic` com contagem agregada de `UserComments` para qualificar o artigo em snippets de discussão sem sobrecarregar o orçamento de rastreamento.

---

## 4. Protocolo CDN de Mídia (Regra 12)

* **Zero binários no repositório git:** Nunca comitar imagens (`.webp`, `.png`, `.jpg`) em pastas do repositório.
* **Entrega via Cloudflare CDN:** Capas e ilustrações são servidas a partir de:
  `https://cdn.applin.com.br/blog/articles/<slug>/<imagem>.webp`
* **Google Images SEO:** Todo artigo no catálogo DEVE ter `coverAlt` rico e descritivo em português.

---

## 5. Redirecionamentos 301 e Silos Internos

* **Redirects Permanentes (em `src/lib/seo/redirects.ts` e `next.config.ts`):**
  * `/servicos` e `/servicos/:path*` &rarr; `/` (pivot editorial)
  * `/reembolso` &rarr; `/termos`
  * `/categoria/<section>` &rarr; `/<section>` para as seis seções canônicas (`carreira`, `mercado-e-dados`, `oficios-e-curriculo`, `maturidade-50`, `negocios-e-mei`, `direitos-e-dinheiro`).
  * `/topico/<topic>` não gera páginas públicas; somente redirects históricos semanticamente equivalentes são mantidos.
  * `/noticias` e `/noticias/<publishedSection>/<slug>` são rotas canônicas ativas (não possuem redirect para `/blog`).
* **Links Internos e Silos:**
  * No mínimo 5 links internos contextuais em cada artigo apontando para guias correlatos.
  * Ao final dos artigos, a caixa de recomendação temática direciona o leitor para a seção explícita do artigo para reter o usuário e circular PageRank.

---

## 6. Telemetria Comportamental e UX (Microsoft Clarity & PostHog)

A experiência do usuário (UX) e o tempo de permanência são fatores determinantes para o ranqueamento sustentável e sinais de utilidade (Helpful Content):

* **Microsoft Clarity (`zbmzcblxka`):**
  * Instrumentado via `src/app/AppRootLayout.tsx` e `src/components/providers/ClarityTracker.tsx`.
  * Utilitário tipado em `src/lib/analytics/clarity.ts` (`setClarityTag`, `captureClarityEvent`, `identifyClarityUser`).
  * Bloqueio automático em ambientes de desenvolvimento (`localhost`, `127.0.0.1`, `dev.applin.com.br`) para poupar cota e evitar ruído.
  * Monitora Core Web Vitals reais de campo (LCP, CLS, FID), mapas de calor (heatmaps), gravações de sessão, *rage clicks* em botões de modelos e taxa de rolagem (scroll depth).
  * **MCP Oficial no AGY:** O servidor MCP `@microsoft/clarity-mcp-server` (`ServerName="clarity"`) permite que agentes consultem métricas de engajamento (`query-analytics-dashboard`) e gravações (`list-session-recordings`) diretamente em linguagem natural.


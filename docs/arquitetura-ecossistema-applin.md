# Arquitetura Técnica do Ecossistema Applin (`applin`, `applin-editorial`, `applin-dados`)

> **Escopo:** Documentação de referência da arquitetura distribuída do portal **Applin** (`https://applin.com.br`), cobrindo a separação entre **produção de dados**, **esteira editorial**, **barramento S3 + Cloudflare CDN**, **persistência transacional no DynamoDB**, **renderização Next.js 16 na Vercel** e **auditoria de gargalos e oportunidades de automação**.

---

## 1. Visão Geral & Topologia Multi-Repo

O ecossistema Applin opera em um modelo **CQRS pragmático** (*Command Query Responsibility Segregation*) distribuído em **3 repositórios** e **3 provedores de nuvem**:

| Repositório | Runtime Principal | Papel na Arquitetura | Nuvem / Destino |
| :--- | :--- | :--- | :--- |
| **`applin-dados`** | Python 3 + BigQuery / APIs públicas | Coleta, normalização (Medallion) e geração de séries Gold e gráficos PNG | AWS S3 (`/dados/*`) |
| **`applin-editorial`** | Node.js 20 + AWS SDK + `sharp` | Validação editorial, mídia, Web Stories AMP, publicação e reindexação | AWS DynamoDB + AWS S3 + Vercel + IndexNow |
| **`applin`** | Next.js 16 (App Router) + React 19 | Motor de renderização SSR/ISR, SEO semântico, Edge `proxy.ts` e BFF autenticado | Vercel (lendo `cdn.applin.com.br` + DynamoDB) |

![Topologia do Ecossistema Applin](./assets/01-topologia-ecossistema-applin.png)

### Princípio Central
* **Escrita e processamento pesado** ficam isolados na retaguarda (`applin-dados` e `applin-editorial`).
* **Leitura pública** no portal (`applin`) consome prioritariamente objetos pré-processados na borda via **`https://cdn.applin.com.br`** (S3 + Cloudflare Worker), usando o **DynamoDB** como fonte transacional, auditoria de revisões e fallback de leitura.
* **Resultado operacional:** publicar uma notícia, guia, Web Story, episódio de podcast ou indicador econômico **não exige rebuild nem deploy de código** no Next.js.

---

## 2. A Mecânica do Amazon S3 como Pilar de Entrega

O bucket S3 **`gb-core-blog-images-public-prod-genildoburgos`** (`us-east-2`) não funciona apenas como "pasta de imagens". Ele atua como **barramento público de estado materializado** (*materialized view* em object storage) para quase todas as superfícies do portal.

![Mecânica Interna do S3 e Borda Cloudflare](./assets/02-mecanica-s3-cloudflare-cache.png)

### 2.1. Anatomia de Prefixos no Bucket S3

| Prefixo S3 | Conteúdo | Produtor | Consumidor no `applin` |
| :--- | :--- | :--- | :--- |
| `editorial/index.json` | Índice mestre de artigos e notícias publicados (`slug`, `cluster`, `contentHash`, `payloadPath`) | `applin-editorial` (`cdnStore.ts`) | `fetchCdnEditorialIndex()` em `src/lib/editorial/cdnStore.ts` |
| `editorial/published/<slug>.<hash8>.json` | Payload completo e imutável (AST de blocos, metadados SEO, fontes, takeaways) | `applin-editorial` (`publishArticleToCdn`) | `fetchCdnArticleBySlug()` em `src/lib/editorial/cdnStore.ts` |
| `editorial/inbox/`, `drafts/`, `revisions/` | Pautas autônomas de IA, rascunhos e snapshots históricos | Automação / `applin-editorial` | **Bloqueado na borda (`403`)** — uso exclusivo CLI/AWS SDK |
| `web-stories/index.json` | Catálogo mestre de Google Web Stories publicados | `applin-editorial` (`web-stories-cdn-sync.mjs`) | `fetchCdnWebStoriesIndex()` em `src/lib/editorial/cdnStore.ts` |
| `web-stories/published/<slug>.<hash8>.json` | Slides, `posterPortraitUrl`, `outlinkUrl` e metadados AMP | `applin-editorial` (`publishWebStoryToCdn`) | `src/app/web-stories/[slug]/route.ts` |
| `dados/indicadores.json` | Séries econômicas e trabalhistas (BCB SGS, IBGE, Salário Mínimo, Selic, IPCA) | `applin-editorial` (`sync-indicators-cdn.mjs`) | `fetchWorkerIndicators()` em `src/lib/editorial/indicators.ts` |
| `dados/videos.json` | Índice sincronizado de vídeos e Shorts do YouTube (`@ApplinCarreiras`) | `applin-editorial` (`sync-videos-cdn.mjs`) | `fetchLiveEditorialVideos()` em `src/lib/editorial/videos.ts` |
| `dados/most-read.json` | Ranking de artigos mais lidos ("Em Alta") | `applin-editorial` (`sync-most-read.mjs`) | `fetchCdnMostRead()` em `src/lib/editorial/cdnStore.ts` |
| `dados/<estudo>/latest.json` & `manifesto.json` | Camada Gold do `applin-dados` (CAGED 45+, PNAD, Google Trends, Querido Diário) | `applin-dados` (`publicar_s3.py`) | Pautas de Digital PR, notícias rápidas e automações |
| `dados/charts/*.png` | Gráficos PNG gerados a partir das séries Gold | `applin-dados` (`publicar_s3.py`) | Incorporação visual em artigos e notícias |
| `podcast/feed.xml` & `podcast/rss.xml` | Feed RSS proprietário do podcast *Applin Lê* | `applin-editorial` (`podcast-sync.mjs`) | `/podcasts`, Spotify, Amazon Music, Apple Podcasts |
| `blog/*.webp` & `brand/*` | Capas 16:9 e 1:1 processadas com `sharp` e ativos visuais | `applin-editorial` (`editorial-upload-cover.mjs`) | `BlogArticleCover`, `WebStories` |

### 2.2. Por que *Content-Addressing* (`<slug>.<hash8>.json`) + Índice Leve Funciona Tão Bem

O maior problema de servir JSONs em CDN é o **cache obsoleto (*stale cache*)**: se você sobrescreve `editorial/published/meu-artigo.json` no mesmo caminho, a borda pode continuar entregando a versão antiga até o TTL expirar.

O Applin resolve isso em `src/lib/editorial/cdnStore.ts` com duas peças acopladas:

1. **Payload imutável endereçado por conteúdo (`<slug>.<hash8>.json`):**
   * `computeContentHash(payload)` calcula um hash SHA-256 truncado para 8 caracteres sobre o conteúdo normalizado.
   * Qualquer alteração no texto, título ou bloco gera um **novo arquivo** no S3 (`meu-artigo.a1b2c3d4.json` → `meu-artigo.e5f60718.json`).
   * Por ser imutável, esse objeto pode receber `Cache-Control: public, max-age=31536000, immutable` (1 ano) na AWS e na Cloudflare, e `revalidate: 31536000` no `fetch()` do Next.js.

2. **Ponteiro mutável leve (`index.json`) com trava otimista (`ETag`):**
   * O arquivo `editorial/index.json` (e `web-stories/index.json`) guarda apenas os metadados de listagem e o `payloadPath` atual de cada slug.
   * Ao atualizar o índice, `cdnStore.ts` faz:
     1. `GET` do `index.json` atual capturando o `ETag` do objeto no S3;
     2. *Upsert* da entrada do slug publicado no array `items`;
     3. `PUT` condicional enviando `IfMatch: currentETag`;
     4. *Retry* automático em caso de `PreconditionFailed` / `412` (se dois processos publicarem ao mesmo tempo).
   * Esse padrão dá ao S3 um comportamento equivalente a um **commit atômico de índice** sem precisar de banco SQL.

---

## 3. A Ponte DynamoDB ↔ S3 ↔ Next.js

O S3 **não substitui** o DynamoDB; os dois exercem papéis complementares dentro do mesmo fluxo:

### 3.1. O que vive no DynamoDB (`src/lib/db/dynamo.ts` e `dynamoWebStories.ts`)
* **Ciclo de vida editorial e auditoria:** `ARTICLE#<slug>`, `REVISION#<slug>` (snapshots de revisão) e `WEB_STORY#<slug>` (rascunhos, arquivados e publicados).
* **Interação e estado do leitor:**
  * `COMMENT#<id>` — comentários UGC moderados (`fetchApprovedArticleComments` em `src/app/(pt)/(editorial)/blog/BlogRouteViews.tsx`);
  * `USER#<userId>` e `SAVED#<slug>` — perfil e artigos salvos (`/api/user/profile`, `/api/user/saved`);
  * Tokens OTP de 6 dígitos (`dynamoOtp.ts`) e Magic Links (`/api/auth/*`);
  * Leads e eventos de funil (`/api/leads/*`);
  * Fonte primária de escrita do ranking `most-read` antes da projeção em `dados/most-read.json`.

### 3.2. Fallback Automático em Tempo de Execução
Em `src/lib/editorial/articleService.ts` e `src/app/web-stories/[slug]/route.ts`, a leitura segue uma cascata resiliente:
1. **CDN S3 (`cdn.applin.com.br`)** — caminho padrão (`isCdnEditorialFirst()`);
2. **DynamoDB** — acionado automaticamente se a CDN estiver indisponível ou `EDITORIAL_SOURCE=dynamo-first`;
3. **`registry.generated.ts`** — snapshot local gerado em build-time (`npm run blog:sync`) como última linha de defesa offline.

---

## 4. Borda Cloudflare (`cdn.applin.com.br` / Worker `bold-glade-347d`)

O Cloudflare Worker fica na frente do bucket S3 (`gb-core-blog-images-public-prod-genildoburgos.s3.us-east-2.amazonaws.com`) com 5 responsabilidades claras:

1. **Segurança na borda (`403 Forbidden` + `no-store`):** Bloqueia acesso público a prefixos internos antes mesmo de chegar ao S3.
2. **Cache-busting automático para índices vivos:** Para `/editorial/index.json`, aplica `max-age=30, s-maxage=30, stale-while-revalidate=120` e rotaciona `?_cb=${Math.floor(Date.now() / 30000)}` na requisição à origem S3.
3. **Cache intermediário para dados e feeds (`300s`):** `/dados/*.json` e feeds RSS (`/podcast/feed.xml`, `/podcast/rss.xml`) recebem TTL de 5 minutos.
4. **Cache imutável (`1 ano`) + cabeçalhos de Core Web Vitals:** Injeta `Access-Control-Allow-Origin: *`, `Timing-Allow-Origin: *` e `X-Content-Type-Options: nosniff`.
5. **Proteção contra cache negativo e suporte a crawlers:** Respostas `4xx/5xx` da origem recebem `Cache-Control: no-store` (`cacheTtlByStatus: { "400-599": 0 }`), e `/robots.txt` libera `User-agent: * / Allow: /` para indexação de imagens pelo `Googlebot-Image`.

---

## 5. O Motor Next.js (`applin` na Vercel)

Embora o **ISR On-Demand** seja o mecanismo que conecta a publicação no S3 à atualização imediata das páginas, o Next.js 16 (App Router) cumpre 5 papéis que um bucket S3 estático sozinho não entrega:

![Fluxo Ponta a Ponta: Escrita -> S3/CDN -> Next.js ISR -> Reindex](./assets/03-fluxo-publicacao-isr-reindex.png)

1. **ISR On-Demand (`POST /api/revalidate`):**
   * Protegido por `REVALIDATION_SECRET`, purga tags semânticas (`blog-feed`, `news-feed`, `videos-feed`, `most-read`, `web-stories-feed`, `sitemap-news`) e rotas específicas (`/noticias/[slug]`, `/blog/[slug]`, `/web-stories/[slug]`, `/sitemap.xml`, `/news-sitemap.xml`, `/feed.xml`).
   * Permite manter `revalidate: 86400` (24h) nas leituras em `cdnStore.ts` para economizar *Fluid Active CPU* na Vercel sem sacrificar frescor na publicação.
2. **Server Components (AST → HTML Semântico):**
   * Converte os blocos AST salvos no JSON do S3 em HTML completo no servidor, com largura de leitura editorial, tipografia (`Source Serif 4` / `Source Sans 3`) e zero bibliotecas pesadas no bundle do cliente.
3. **SEO Semântico, Schema.org & Wikidata (`StructuredData.tsx`):**
   * Gera JSON-LD estruturado por rota (`WebSite`, `WebPage`, `Organization` `Q142264642`, `BlogPosting`, `NewsArticle`, `Dataset`, `Comment` UGC e mapeamento ontológico via `wikidataTaxonomy.ts`) diretamente no HTML inicial para Googlebot, Bing e LLMs (GEO).
4. **Agregação Multi-Fonte no Servidor:**
   * Uma mesma rota agrega em paralelo o payload do artigo (S3/CDN), comentários aprovados (DynamoDB), vídeos/podcasts/indicadores (CDN) e ranking Em Alta.
5. **Edge (`src/proxy.ts`), AMP & BFF no mesmo deploy:**
   * `src/proxy.ts` devolve `410 Gone` imediato no Edge para `PRUNED_ARTICLE_SLUGS`.
   * `/web-stories/[slug]` (`route.ts`) renderiza HTML AMP válido (`renderAmpStoryHtml`) com `s-maxage=86400`.
   * `/api/auth/*`, `/api/user/*` e `/api/articles/[slug]/comments` operam como BFF autenticado integrado ao DynamoDB e Amazon SES.

---

## 6. Engenharia de Dados (`applin-dados`) & Esteira Editorial (`applin-editorial`)

### 6.1. `applin-dados` (Arquitetura Medallion)
* **Bronze (`02_dados_brutos/`):** Extrações brutas imutáveis (Base dos Dados/BigQuery, SIDRA/IBGE, BCB SGS, Google Trends, Querido Diário).
* **Silver (`03_dados_tratados/`):** Séries históricas normalizadas por `codigo_ibge` e chave idempotente `registro_id` (`<estudo_id>|<indicador>|<periodo_referencia>|<codigo_ibge>`).
* **Gold (`04_gold_api/`):** JSONs enxutos (`latest.json`, `manifesto.json`, `noticias_rapidas_querido_diario.json`) e gráficos PNG (`charts/*.png`) com travas temporais anti-notícia-velha (`fresco_noticia_rapida`, `evergreen_digital_pr`, `expirado_revalidar`).
* **Entrega:** `publicar_s3.py` envia toda a camada Gold para `s3://<bucket>/dados/` (`max-age=300` para JSONs e `86400` para PNGs).

### 6.2. `applin-editorial` (Esteira de Escrita e Publicação)
* **Scripts principais:** `blog:save`, `blog:upload-cover`, `blog:publish`, `news:*`, `editorial:process-inbox`, `story:generate`, `story:publish`, `podcast:sync`, `videos:sync`, `indicators:sync`, `seo:reindex`.
* **Workflows ativos (`.github/workflows/`):** `editorial-ci.yml`, `sync-indicators.yml`, `sync-videos.yml`, `sync-most-read.yml`.
* **Reindexação push:** Após publicar, `editorial-publish.mjs` e `seo-reindex.mjs` purgam o ISR na Vercel e notificam o **IndexNow** (`api.indexnow.org` para Bing, Yandex, Seznam e Naver). A descoberta pelo Google ocorre via atualização imediata dos sitemaps (`/sitemap.xml`, `/news-sitemap.xml`) e consultas/submissões ao GSC.

---

## 7. Auditoria Técnica: Gargalos Reais & Oportunidades de Automação

Sem falsos positivos — abaixo estão os pontos reais de atrito, acoplamento e oportunidade de melhoria identificados diretamente nos 3 repositórios:

![Matriz de Cache e Pontos de Atenção](./assets/04-matriz-gargalos-ttl.png)

### 7.1. Desacoplamento entre `applin-dados` e o Next.js / `applin-editorial`
* **O que acontece hoje:** O workflow `pipeline_applin.yml` no `applin-dados` roda `publicar_s3.py` e atualiza `/dados/*` no S3, mas **não dispara** `POST /api/revalidate` na Vercel nem cria pauta automática em `editorial/inbox/`.
* **Impacto:** Como os JSONs no Next.js usam `revalidate: 86400` (ou `1800` em vídeos), páginas que consumam séries do `applin-dados` podem demorar até o próximo ciclo de revalidação para refletir atualizações, e a transformação de gatilhos `fresco_noticia_rapida` em notícias ainda depende de acionamento externo.
* **Automação recomendada:** Adicionar ao final do `pipeline_applin.yml` (ou em um webhook pós-`publicar_s3.py`) uma etapa condicional que:
  1. Dispare `POST /api/revalidate` para as tags afetadas;
  2. Quando `manifesto.json` acusar `status_frescor === "fresco_noticia_rapida"`, notifique ou gere rascunho em `editorial/inbox/`.

### 7.2. Duplicação de Contratos e Clientes entre `applin` e `applin-editorial`
* **O que acontece hoje:** Ambos os repositórios mantêm cópias separadas de `src/lib/editorial/cdnStore.ts`, `src/lib/aws/s3.ts` e `src/lib/db/dynamo.ts` (com risco de divergência silenciosa quando um dos lados evolui primeiro).
* **Impacto:** Qualquer mudança de schema no payload S3 (ex.: novo campo obrigatório em `EditorialCdnIndexEntry` ou `WebStoryCdnIndexEntry`) exige espelhamento manual entre os dois repositórios.
* **Automação recomendada:** Definir um contrato versionado (`schemaVersion` + JSON Schema validado no CI dos dois repositórios) ou extrair o núcleo compartilhado (`cdnStore` + `s3` + tipos AST) para um pacote interno compartilhado.

### 7.3. Ingestão Autônoma de `editorial/inbox/` Ainda Depende de Disparo CLI
* **O que acontece hoje:** O script `npm run editorial:process-inbox` (`editorial-cdn-sync.mjs --process-inbox`) já valida AST, bloqueia clichês de IA (`BANNED_AI_PATTERNS`), projeta no S3 e limpa o inbox, mas ainda não possui um workflow agendado no `.github/workflows/` do `applin-editorial` (ao contrário de `sync-indicators`, `sync-videos` e `sync-most-read`).
* **Automação recomendada:** Criar `.github/workflows/process-inbox.yml` com `schedule` (ex.: a cada 15–30 min) + `workflow_dispatch` para tornar o pipeline `IA/Automação -> S3 inbox -> Publicação -> Vercel ISR -> IndexNow` 100% autônomo.

### 7.4. Ambiente Único de Bucket S3 (`prod` vs `dev`) e Acúmulo de Versões `<hash8>.json`
* **O que acontece hoje:**
  * `applin` (`main` e `developer`) e os scripts apontam para o mesmo bucket S3 de produção (`gb-core-blog-images-public-prod-genildoburgos`). Testes de escrita em `developer` podem afetar índices ou arquivos públicos se não usarem `--dry-run`.
  * A cada edição de artigo ou Web Story, um novo `<slug>.<hash8>.json` é criado no S3 sem rotina automática de limpeza (*garbage collection*) dos hashes antigos que não são mais referenciados em `index.json`.
* **Automação recomendada:**
  * Usar prefixo isolado ou bucket de staging para `developer` quando houver testes de escrita;
  * Adicionar uma política de ciclo de vida no S3 ou um passo periódico de GC em `editorial-cdn-sync.mjs` preservando apenas o hash ativo e os últimos *N* snapshots (já que o histórico completo vive em `REVISION#` no DynamoDB).

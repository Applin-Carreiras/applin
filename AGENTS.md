# AGENTS.md — Context primer for dev agents

Applin is an editorial career/employability portal built with **Next.js 16 (App Router) + React 19 + Tailwind v4 + shadcn/ui**, tested with **Vitest**. Node `>= 20.9.0` (see `.nvmrc`). Package manager is **npm** (`npm ci`). The editorial surface (blog hubs, article pages, author pages, structured data, sitemap) is the active area of work. This file is the single source of truth for conventions; trust it and the actual code over any other doc.

## Invariantes do Pivot Editorial (Anti-Alucinação para Agentes)

O Applin passou por um pivot estratégico definitivo de consolidação como **Portal Editorial Enxuto de Alta Performance e SEO**:
- **O que o Applin É:** Um portal de autoridade focado em guias práticos de carreira, tutoriais de formatação de currículo para sistemas ATS (Gupy, Kenoby, Workable), análises salariais (CBO/MTE/IBGE) e tendências do mercado de trabalho.
- **O que o Applin NÃO É (Estritamente Proibido Reintroduzir no Portal Editorial):**
  - **Checkout & Pagamentos (Exceção Isolada para `/servicos/analisar-curriculo` ↔ `applin-api`):** O portal editorial (`applin`) NÃO hospeda regras de checkout, secrets de pagamento ou webhooks de pedidos. **Única exceção aprovada:** o funil de análise e otimização de currículo na rota `/servicos/analisar-curriculo` (com redirect permanente de `/analise`), cujo processamento, pagamento **Pix via Mercado Pago**, análise assíncrona via **Cloudflare Queues**, persistência em tabela DynamoDB própria (`applin_funil`, IAM exclusivo) e UI de revisão humana (protegida por **Cloudflare Access**) operam isolados no repositório/Worker privado **`applin-api`** (`applin.com.br/api/funil/*`). Proibido reintroduzir Stripe, checkout espalhado pelo portal ou secrets do funil no `applin`.
  - **Formulários de Upload (Exceção Isolada para `/servicos/analisar-curriculo`):** O gerador gratuito de currículo ATS (`/ferramentas`) permanece 100% local no navegador. O envio de currículo (PDF/DOCX até 5 MB) para bucket S3 privado e análise por IA é permitido **exclusivamente** no fluxo `/servicos/analisar-curriculo` ↔ `applin-api` mediante consentimento LGPD explícito. Entrada no menu restrita ao Drawer + Ferramentas, atrás de feature flag.
  - **Zero Painel de Drafts & Escopo Estrito de Proxy/Edge:** A rota de rascunhos `/drafts` permanece permanentemente descontinuada. A esteira editorial opera 100% via AWS SDK e scripts CLI (`npm run blog:publish`, `npm run blog:upload-cover`, `npm run blog:list`). O arquivo `src/proxy.ts` opera exclusivamente para retorno acelerado de HTTP 410 Gone no Edge para URLs podadas (`PRUNED_ARTICLE_SLUGS`). Proibido reintroduzir rotas de UI interna para drafts ou regras de autenticação no proxy.
  - **Zero Botões Comerciais de WhatsApp:** Proibido reintroduzir botões flutuantes ou links de cabeçalho do tipo "Falar no WhatsApp" ou "Contratar pelo WhatsApp". O botão flutuante (`FloatingAction.tsx`) opera exclusivamente como rolagem suave "Voltar ao topo".
  - **Zero Dependências Pesadas de UI:** O portal não utiliza `react-slick`, `slick-carousel` ou `@radix-ui/react-accordion`. Carrosséis usam CSS Tailwind nativo (`overflow-x-auto snap-x`) e FAQs usam `<details>` e `<summary>` HTML nativos (Server Components puros).
  - **Zero Preços em Schema.org:** Proibido reintroduzir nós de `SoftwareApplication` com `AggregateOffer` ou campos de preços. Toda a marcação estruturada reflete entidades editoriais (`WebPage`, `WebSite`, `Organization`, `BlogPosting`, `NewsArticle`).
  - **Vertical Comercial `/servicos` e Rotas Legadas:** `/servicos/analisar-curriculo` é a landing comercial canônica (com redirect permanente de `/analise` e redirect temporário de `/servicos` até o segundo serviço existir). `/servicos/retorno` redireciona 301 para `/servicos/analisar-curriculo` e `/reembolso` possui 301 permanente para `/termos` (onde a política de reembolso é mantida). A editoria de notícias opera no modelo dual: `/noticias` (hub) e `/noticias/<publishedSection>/<slug>` para `type === "news"`, enquanto guias/artigos permanecem em `/blog/<slug>`.

## Identidade Visual, Tipografia & Branding (Applin Carreiras 2.0)

O Applin opera sob a identidade visual e posicionamento de **Revista Editorial Brasileira Contemporânea, Acolhedora e Especializada em Trabalho e Empregabilidade**:
- **O que a Identidade É:** Uma publicação acolhedora, humana e com alta autoridade visual (equilíbrio entre sobriedade institucional e proximidade com o trabalhador 45+ e ofícios essenciais).
- **O que a Identidade NÃO É:** Proibido retornar a estéticas de "SaaS genérico de tecnologia" (fundos frios abstratos, ícones de documento com checkmark amarela) ou cair no extremo oposto de parecer um "jornal hermético de Wall Street".
- **A Tríade Oficial de Logos:**
  - **1. Logo Master (em bloco):** `applin` + `CARREIRAS` + `■` (alinhamento *flush-right* exato do quadrado vermelho carmim `#BA2221` com a perna direita do `n`). Uso em rodapé, capas e materiais institucionais. Proibido utilizar versões horizontais compridas (lado a lado).
  - **2. Logo Compacto:** Para cabeçalhos fixos (*sticky header*) e espaços de navegação móvel reduzidos.
  - **3. Símbolo:** **`a ■`** (letra humanista `a` com ponto vermelho na linha de base) para Favicon, PWA e avatares sociais.
- **Paleta Oficial de Cores:**
  - Azul Marinho Editorial: `#0A2540` (contraste WCAG AAA 13.8:1 sobre branco).
  - Vermelho Carmim Editorial: `#BA2221` (ponto de atração e assinatura).
  - Branco Papel: `#FFFFFF` (fundo principal).
  - Deep Navy Canvas: `#061526` (modo escuro institucional).
- **Sistema Tipográfico de Autoridade Oficial:**
  - **Títulos e Manchetes (`--font-heading`):** **`Source Serif 4`** (Google Fonts). Elegância editorial clássica e acolhedora.
  - **Corpo de Texto, Menus e Interface (`--font-sans`):** **`Source Sans 3`** (Google Fonts). Legibilidade superior para leitura profunda no celular para a persona 45+.
- **Diretrizes de Interface (Header, Footer e Artigos):**
  - **Header:** O visitante é um leitor, não um usuário de software. Navegação limpa (`Início`, `Guias`, `Temas`), busca sutil e login discreto (`Entrar ou Cadastrar`). O botão `Salvos` opera como ícone marcador discreto.
  - **Footer:** Fundo Azul Marinho (`#0A2540`), 4 blocos de links, e-mail institucional no domínio (`redacao@applin.com.br`), aviso explícito de IA com apuração humana E-E-A-T e botão circular flutuante unicamente como "Voltar ao topo".
  - **Artigos:** Kicker temático, título em `Source Serif 4`, caixas práticas com borda azul e vermelho carmim, largura de leitura controlada (680–720px).
- **Acervo Master:** Consultar `brand-kit-applin-carreiras/` (`svg/`, `png/`, `favicons/`, `react/` e `layout-editorial-blueprint/`).

## Quality-gate commands (run from repo root)

These are the exact commands CI (`.github/workflows/applin-ci.yml`, workflow name **"Front SEO CI"**, triggers on push/PR to `main` and `developer`) runs:

```bash
npm run typecheck
npm run lint
npm test                      # vitest run
npm run blog:sync -- --check
npm run blog:validate
npm run validate:links
npm run validate:redirects
```

Umbrella shortcut: `npm run verify` runs `typecheck + lint + validate:links + validate:redirects + test` (it does NOT run `blog:sync --check` or `blog:validate`, so run those separately when you touch editorial data).

## Arquitetura Multi-Repositório (applin + applin-editorial + applin-dados)

O ecossistema Applin é dividido em **3 repositórios desacoplados** que se comunicam via **AWS S3 + Cloudflare CDN (`https://cdn.applin.com.br`)** e **On-Demand ISR (`POST /api/revalidate`)**:

1. **`applin` (este repo — Front-end Web / Cloudflare Workers via OpenNext):**
   - Next.js 16 App Router (`@opennextjs/cloudflare`), UI, ferramentas (`/ferramentas`), SEO runtime, auth/comentários/salvos.
   - Cache ISR distribuído em **Cloudflare Workers KV** (`NEXT_INC_CACHE_KV`) + **Durable Objects** (`DOQueueHandler` e `DOShardedTagCache`) para `/api/revalidate`.
   - Lê conteúdo editorial e feeds exclusivamente de `https://cdn.applin.com.br/editorial/` (`editorial/index.json`, `editorial/published/*`, `editorial/indicators.json`, `editorial/videos.json`, `editorial/most-read.json`) e `web-stories/`.
   - **Contrato Compartilhado:** [contracts/editorial-cdn.contract.json](contracts/editorial-cdn.contract.json) (espelhado de `applin-editorial`) é validado em todo `npm test` via `src/lib/editorial/cdnContract.test.ts` para impedir *schema drift* em `cdnStore.ts`.
2. **`applin-editorial` (Esteira Editorial & Borda CDN):**
   - Scripts CLI de publicação, podcast, Web Stories, outreach e sincronização de feeds.
   - Workflows autônomos: `sync-editorial-feeds.yml` (2x/dia: indicadores, vídeos e mais lidas para `/editorial/*.json`) e `process-inbox.yml` (a cada 2h: ingere e publica `editorial/inbox/`).
   - Mantém o código versionado e testado do Cloudflare Worker em `infra/cloudflare/cdn-worker.js`.
3. **`applin-dados` (Pipeline Python Medallion):**
   - Coleta IBGE/PNAD, CAGED/BigQuery, Google Trends e Querido Diário, publicando a camada Gold em `s3://<bucket>/dados/` (`pipeline_applin.yml`).
   - Etapa pós-publicação (`pos_publicacao_applin.py`) dispara `POST https://applin.com.br/api/revalidate` e grava triggers em `s3://<bucket>/editorial/triggers/` quando `manifesto.json` acusa `status_frescor === "fresco_noticia_rapida"`.

## Editorial Architecture — AWS Serverless & Headless CMS

Applin operates on a **Serverless Headless CMS** architecture:
- In production, Next.js dynamically fetches published articles directly from AWS DynamoDB via ISR (`fetchLiveEditorialPosts` in `src/lib/editorial/articleService.ts` and `src/lib/aws/dynamo.ts`) with on-demand cache revalidation via `/api/revalidate`.
- Content creation, SEO optimization, media uploading, revisions, and publishing are executed directly via the **AWS SDK** and dedicated CLI scripts:
  - `npm run blog:list`: Consultar e filtrar artigos do acervo no terminal.
  - `npm run blog:save`: Validação estrutural de blocos AST, categorias e gravação/publicação atômica no DynamoDB.
  - `npm run blog:upload-cover`: Processamento de capa com `sharp` para WebP 16:9 e 1:1, upload para o bucket S3 público (`gb-core-blog-images-public-prod-genildoburgos`) e distribuição via Cloudflare CDN (`https://cdn.applin.com.br`).
  - `npm run blog:publish`: Promoção para `published` no DynamoDB, snapshot de auditoria em `REVISION#slug`, purga On-Demand ISR no Cloudflare Workers e notificação instantânea ao IndexNow.
  - `npm run seo:reindex`: Despacho em lote para IndexNow e purga On-Demand ISR no Cloudflare Workers das páginas ativas e sitemap.
  - `npm run indicators:sync`: (no repo `applin-editorial`) sincroniza séries do Banco Central (PNAD/IBGE, Salário Mínimo, IPCA, Selic) para `editorial/indicators.json` no S3/Cloudflare CDN (automatizado 2x/dia via `applin-editorial/.github/workflows/sync-editorial-feeds.yml`).
  - `npm run docs:generate`: Geração e auditoria automatizada de Whitepapers em PDF vetorial para Document Stacking (Scribd DR 90+) e GEO.
- `src/lib/editorial/registry.generated.ts` is a build-time and offline fallback snapshot for when DynamoDB or remote APIs are unreachable.
- Never write SQL migrations or manual JSON files in the frontend repository for editorial publications.
- **Autoria Híbrida (Padrão Editorial 3.0):**
  - Use **`Applin Editorial`** (`/autor/applin-editorial`, `Organization`) para notícias rápidas (`/noticias`), boletins IBGE/Caged/BCB e calendários.
  - Use autores nominais (`Person`, ex.: `Genildo Burgos`, `Marina Vieira`, `Camila Rocha`) para análises aprofundadas, legislação trabalhista (CLT/INSS) e comparações estratégicas.
- **Entidade Ontológica no Wikidata & SEO Semântico (Entity-First / GEO):**
  - O portal possui identidade verificada no **Wikidata: `Q142264642`** (`https://www.wikidata.org/wiki/Q142264642`).
  - O Schema canônico `Organization` (`#organization`) declara o Wikidata e a distribuição multicanal ativa (YouTube, YouTube Music, Spotify *Applin Lê*, Amazon Music e LinkedIn) em `sameAs` (Instagram e Facebook foram desativados do portal).
  - O Schema `Person` do fundador (`Genildo Burgos`) conecta no `sameAs` sua autoridade autoral externa (Medium, Substack, X, Jusbrasil, TabNews, LinkedIn, GitHub e Grupo TopRH).
  - O módulo `src/lib/seo/wikidataTaxonomy.ts` resolve automaticamente tags e tópicos dos artigos para nós ontológicos mundiais do Wikidata (`about` com `sameAs`), eliminando ambiguidades conceituais para robôs do Google e LLMs (ChatGPT Search, Perplexity e Gemini).
- **As Skills Estratégicas do Applin (Consulte em `.agents/skills/`):**
  - `applin-editorial-pipeline`: Esteira completa de produção de conteúdo, Notion backlog, geração de imagem, AWS DynamoDB/S3 e publicação.
  - `applin-editorial-briefing`: Padrão e especificação para concepção de esqueletos e briefings editoriais 2.0 no Notion (SEO técnico, fontes oficiais E-E-A-T e escrita humanizada para a persona 45+).
  - `applin-seo-growth`: Governança de SEO técnico, 10 módulos de aquisição, GSC MCP, Microsoft Clarity MCP (`clarity`), indexação independente Brave Search/GEO, Schema.org JSON-LD e revisão pré-merge de diffs.
  - `applin-strategic-titles`: Engenharia de títulos estratégicos de alto CTR, limites estritos de caracteres (50-60 chars), palavra-chave à esquerda e neurocopywriting factual (zero clickbait).
  - `applin-editorial-images`: Curadoria visual, fotojornalismo (Agência Brasil, Wikimedia Commons), conformidade de direitos autorais, esteira CLI de upload no S3/CDN com créditos E-E-A-T.
  - `applin-humanized-content`: Protocolo de linguagem acolhedora, erradicação de jargões técnicos em inglês de RH/ATS e foco na persona madura (45+) e operacional.
  - `applin-frontend-portal`: Arquitetura Next.js 16 (App Router), React 19, Server Components, On-Demand ISR, Cloudflare Workers (OpenNext) lifecycle e CI.
  - `applin-design-system`: Padrão visual com Tailwind v4, acessibilidade WCAG 2.2 AAA para público sênior (50+), IHC e ritmo editorial.
  - `applin-backlinks-outreach`: Esteira de aquisição de backlinks de alta autoridade (DR 35-75+), prospecção institucional (.gov.br/.edu.br), broken link building, parcerias editoriais (TopRH/guest posting), distribuição técnica (TabNews, Jusbrasil, Scribd), integração com Gmail API (OAuth 2.0 Desktop) e CRM no Google Sheets.
  - `applin-medium-syndication`: Master skill e esteira de sindicação de artigos com tag canônica oficial (`rel="canonical"`) no Medium (DR 95), integrando importação nativa (`/p/import`), protocolo anti-desync do editor ProseMirror e auditoria pública de transferência de autoridade para o blog do Applin.
  - `applin-authority-distribution`: Master skill e esteira de distribuição externa, autoridade de marca (Authority Stacking), co-citação e GEO (Generative Engine Optimization) em plataformas DR 50-98 (TabNews, Scribd, LinkedIn Pulse, Medium, Jusbrasil, Substack, Quora, Portal Contábeis e Reddit).
  - `applin-video-intelligence`: Arquitetura audiovisual in-article, player facade de alta performance (Zero CLS/Zero JS inicial), integração com YouTube (Applin Lê), SEO semântico Schema.org VideoObject e retenção de leitura (dwell time).
  - `applin-podcast-le`: Master skill de podcast, infraestrutura de Feed RSS proprietário no S3/Cloudflare CDN, Audio SEO (ASO), distribuição multicanal (Spotify, Amazon Music/Alexa, Apple Podcasts), esteira CLI de upload/sync e flywheel editorial com o Blog.
  - `applin-editorial-tools`: Guia definitivo para criação, SEO técnico, marcação estruturada Schema.org (WebApplication + Wikidata/GEO) e interlinkagem contextual das ferramentas gratuitas do Applin (/ferramentas) ao longo dos artigos do portal.
  - `applin-adsense-monetization`: Master skill e governança de monetização via Google AdSense, auditoria via AdSense Management API (v2 CLI), engenharia de blocos de anúncios, estabilidade de layout (CLS zero) e estratégias de alto RPM.

## User Identity, Authentication & Profile Architecture

O Applin possui uma arquitetura de autenticação sem senhas (passwordless) desenhada para atrito zero, privacidade e acessibilidade para o público 45+:
- **Dual-Mode Passwordless:**
  - **OTP de 6 dígitos via Amazon SES:** `src/lib/auth/otp.ts`, `src/lib/db/dynamoOtp.ts`, `POST /api/auth/otp` e `POST /api/auth/otp/verify`.
  - **Magic Link:** `src/lib/auth/magicLink.ts`, `POST /api/auth/magic-link`, `GET /api/auth/verify` e página `/auth/confirm`.
  - **Google Identity Services (GSI) OAuth 2.0 Oficial:** `src/lib/auth/googleAuth.ts`, `POST /api/auth/google`, `AuthModal.tsx`. Utiliza `NEXT_PUBLIC_GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`.
- **Zero Anonymous Storage & Artigos Salvos:**
  - A rota `/salvos` e o botão de salvar artigos exigem autenticação ativa.
  - Artigos salvos sincronizam com o DynamoDB (`USER#<userId>`, `SAVED#<slug>`). Se o usuário não estiver logado, o clique no bookmark abre o `AuthModal` contextualmente.
- **Gerenciamento de Perfil:**
  - O perfil do leitor armazena Nome, Estado (`state`) e Cidade (`city`) em `GET/PUT /api/user/profile`.
  - Edição de perfil via `ProfileEditModal.tsx` acessível pelo menu do usuário no cabeçalho (`UserMenuButton.tsx`).

## UGC Comments & Engagement SEO

O sistema de comentários de artigos opera como Serverless Headless com benefícios diretos de SEO:
- **Persistência & Moderação:** Gravados no DynamoDB (`COMMENT#<id>`) com moderação automática contra links maliciosos, ofensas e spam (`src/lib/editorial/comments.ts`, `POST /api/articles/[slug]/comments`).
- **Schema.org Comment UGC:** O arquivo `src/components/seo/StructuredData.tsx` emite nós `Comment` com autor `Person` e entidade `interactionStatistic` (`UserComments`) para enriquecer snippets de busca sem inflar o crawl budget.
- **On-Demand ISR Purge:** Ao enviar um novo comentário aprovado, a rota dispara `revalidatePath('/blog/[slug]')`, atualizando o cache ISR no Cloudflare Workers imediatamente.

## Multi-Environment Deployment Pipeline (Cloudflare Workers — Principal / Vercel — Fallback)

- **Produção (`main` — Cloudflare Workers via `@opennextjs/cloudflare`):**
  - Worker: **`applin-web`** (plano **Workers Paid** — limite 10 MiB gzip / 30s CPU / 10M req/mês / bandwidth ilimitado).
  - Domínio canônico: **`https://applin.com.br`** (Custom Domain no Worker) com Redirect Rule **301** na Cloudflare de `www.applin.com.br/*` → `https://applin.com.br/$1`.
  - Deploy automático via **Cloudflare Workers Builds** conectado à branch `main` (`Build command: npm run cf:build`, `Deploy command: npx opennextjs-cloudflare deploy`).
  - Cache ISR: **Workers KV** (`NEXT_INC_CACHE_KV`) + **Durable Objects SQLite** (`DOQueueHandler`, `DOShardedTagCache`), configurado em `open-next.config.ts` e `wrangler.jsonc`.
  - Comandos locais: `npm run cf:build`, `npm run cf:preview` e `npm run cf:deploy`.
  - **Restrição OpenNext Cloudflare:** Não utilizar `export const runtime = "edge"` em rotas/pages (todas rodam no runtime unificado do Worker com `nodejs_compat`).
- **Vercel (Fallback Manual / Plano B Reverso):**
  - Deploy automático desativado em `vercel.json` (`main: false`, `developer: false`) e `.github/workflows/vercel-deploy.yml` restrito a `workflow_dispatch` para não consumir cota Hobby.
- **Google OAuth Origins:**
  - Origens autorizadas no GCP: `https://applin.com.br`, `https://dev.applin.com.br`, `http://localhost:3000`.

## Generated files — DO NOT hand-edit

`src/lib/editorial/registry.generated.ts` is **generated** (its header says `This file is generated by \`npm run blog:sync\`. Do not edit manually.`). CI runs `npm run blog:sync -- --check` and **fails** if the file was hand-edited or is out of sync. This is the #1 trap. To change its contents, edit the source data and regenerate:

```bash
npm run blog:sync
```

## Canonical domain & metadata

- Canonical public domain is **`https://applin.com.br`**. Never use `app.applin.com.br`.
- `metadataBase` lives in **`src/app/AppRootLayout.tsx`** (NOT `src/app/layout.tsx`).

## Commit convention

**Conventional Commits** (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, ...). Documentation changes use `docs:`.

## Editorial directory map (only the relevant paths)

```text
src/app/(pt)/(editorial)/        editorial routes (noticias, indicadores, indicadores/[slug], ferramentas, podcasts, busca; /blog redirects 301 to /)
  blog/[slug]/page.tsx           article pages (ISR + DynamoDB)
  noticias/page.tsx              news hub (/noticias, /noticias/<publishedSection>/<slug>, /news-sitemap.xml)
  indicadores/page.tsx           Brazil labor & economic indicators hub + /indicadores/[slug] (CDN-first 24h + BCB SGS)
src/app/(pt)/(institutional)/    institutional & editorial home routes
  page.tsx                       editorial home page (Applin Carreiras — InfoMoney-inspired layout)
  InstitutionalLandingClient.tsx composition of Hero, IndicatorsPanel, EmAlta+Podcast, ToolsStrip, SpotlightBand & Clusters
  quem-somos/, ajuda/, termos/, privacidade/  institutional & legal pages
  politica-editorial/            editorial transparency & methodology guidelines
  politica-de-correcoes/         factual correction policy and report channel
  contato-redacao/               editorial newsroom contact channel
src/app/(pt)/autor/[author]/     author pages (Applin Editorial + specialists, E-E-A-T and pagination)
src/app/(pt)/topico/[topic]/     topic taxonomy pages with density guard
src/app/api/revalidate/route.ts  on-demand revalidation endpoint
src/app/sitemap.ts               sitemap generation (Google Images enriched + /indicadores + /podcasts)
src/components/
  blog/BlogBreadcrumb.tsx        visual breadcrumb
  blog/BlogArticleLayout.tsx     article & news layout (compact header + 4 manual AdSense blocks)
  editorial/                     HomeEditorialHero, HomeIndicatorsPanel, HomeEmAltaPodcastBand,
                                 EditorialSpotlightBand, IndicatorSparklineChart, EditorialClusterSection, ...
  seo/StructuredData.tsx         ALL JSON-LD builders (WebSite, WebPage, Dataset, Organization, Article)
  layout/RootHeader.tsx          3-column centered header + scrolling editorial sub-bar
  layout/IndicatorsTickerBar.tsx animated labor & economic ticker bar (CDN-first 24h)
  layout/Footer.tsx              editorial footer (Spotify, YouTube, LinkedIn, RSS)
src/lib/
  editorial/hubs.ts              BLOG_HUBS, CLUSTER_TO_HUB, getBlogHubForCluster
  editorial/indicators.ts        fetchWorkerIndicators (CDN -> BCB SGS -> static fallback)
  editorial/hubFaq.ts            hub FAQ data
  editorial/homeData.ts          home/recent aggregation + date parsing
  editorial/articleService.ts    editorial fetch layer (fetchLiveEditorialPosts)
  editorial/searchArticles.ts    search logic
  editorial/media.ts             media/image proportions
  editorial/registry.generated.ts GENERATED — do not edit (see above)
  seo/blog.ts                    blog metadata builders, author slug helpers
  seo/wikidataTaxonomy.ts        Wikidata ontology mapping (Entity-First / GEO)
  seo/redirects.ts               permanent 301 redirect map
scripts/blog-sync.mjs            regenerates the registry
scripts/sync-indicators-cdn.mjs  syncs BCB SGS indicators to S3/CDN (dados/indicadores.json)
scripts/validate-blog-articles.mjs blog:validate
```

## Reference on `.agents/seo.md`

`.agents/seo.md` has been fully refreshed to match the real architecture in `src/...`. Trust **this AGENTS.md + `.agents/seo.md` + the actual code** as canonical sources of truth.

## Before you start an issue

1. Read the issue's playbook in `.agents/editorial-issues/NN-slug.md` (index: `.agents/editorial-issues/README.md`).
2. Read ONLY the files the playbook lists in its `## Scope` — do not re-explore the whole repo.
3. Make the change, honoring the playbook's `## Do NOT` guardrails.
4. Run the exact validator subset in the playbook's `## Verification`.
5. If you touched editorial data, also run `npm run blog:sync -- --check` (regenerate with `npm run blog:sync` if needed).
6. Commit with a Conventional Commit message.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

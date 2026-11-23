---
name: applin-seo-growth
description: Especificação proprietária de crescimento orgânico, SEO técnico e governança do Applin. Implementa os 10 módulos de aquisição e proteção (intenção prática, patterns escaláveis, 9 tipos de páginas, SERPs vencíveis, anti-canibalização estrita via GSC, top 3 + diferencial único, templates Next.js com Schema.org JSON-LD, cadência editorial, poda/reapontamento e revisão pré-merge de diffs) utilizando AWS SDK, Google Search Console MCP, Playwright MCP e scripts de auditoria.
---

# Applin Editorial & SEO Growth Engine (Serverless AWS + GSC + Technical SEO Spec)

Esta especificação define o padrão proprietário do **Applin** (`https://applin.com.br`) para governança, planejamento, criação, otimização, validação técnica de Schema.org/metadados e proteção contra regressões de SEO em Pull Requests e deploys.

Ela opera através da união do ecossistema serverless: **AWS SDK nativo** (DynamoDB + S3/CDN), **Google Search Console MCP** (`gsc`), **Playwright MCP** (`playwright`), motor **Next.js 16 (App Router)** e validadores de CI do repositório.

---

## 1. Topologia da Arquitetura & Ferramentas

```mermaid
flowchart LR
    subgraph Brain["1. Inteligência & Auditoria"]
        GSC["MCP 'gsc' (Search Console Oficial)"]
        BROWSER["MCP 'playwright' (Scraping Visual & DOM)"]
        CLOUDFLARE["MCP 'cloudflare' (Edge Rules e Purga)"]
        SCRIPTS["Scripts Locais (.agents/skills/applin-seo-growth/scripts/)"]
    end

    subgraph Core["2. Persistência & Mídia"]
        DYNAMO["DynamoDB (applin_editorial)"]
        S3["AWS S3 Bucket (gb-core-blog-images)"]
        CDN["Cloudflare CDN (cdn.applin.com.br)"]
    end

    subgraph Hands["3. CI & Validação Técnica"]
        CLI_PUB["npm run blog:publish"]
        CLI_REINDEX["npm run seo:reindex --revalidate"]
        VALID["Quality-Gates (verify, blog:validate, validate:links, validate:redirects)"]
    end

    Brain --> Hands
    Hands --> Core
```

### Matriz de Ferramentas e Capacidades:

| Ferramenta | Responsabilidade Primária | Capacidades Utilizadas |
|---|---|---|
| **`gsc` (MCP)** | Performance e Rastreamento Oficial | `quick_wins`, `ctr_opportunities`, `cannibalization_check`, `traffic_drops`, `content_decay`, `site_snapshot`, `submit_url`, `submit_batch`, `submit_sitemap` |
| **`clarity` (MCP)** | Auditoria de UX, CRO & Gravações de Sessão | `query-analytics-dashboard`, `list-session-recordings`, `query-documentation-resources` |
| **`playwright` (MCP)** | Inspeção DOM & Auditoria Visual ao Vivo | `browser_navigate`, `browser_snapshot`, `browser_find`, `browser_evaluate` |
| **Scripts Locais (`scripts/`)** | Auditoria de Sinais de Página e Hreflangs | `page-signals.mjs` (extração de canonical, robots, OG, schema), `hreflang-check.mjs` |
| **Esteira CLI (`npm run`)** | Orquestração & Quality Gates | `npm run blog:validate`, `npm run validate:links`, `npm run validate:redirects`, `npm run seo:reindex`, `npm run seo:bofu` |

---

## 2. Invariantes Técnicas de SEO (Technical SEO Core)

### 2.1 Domínio Canônico & `metadataBase`
* **Domínio Canônico Único:** Estritamente **`https://applin.com.br`**. Jamais use `app.applin.com.br` ou domínios de preview/staging em tags canonical, sitemaps ou schemas.
* **`metadataBase` Centralizado:** Vive exclusivamente em `src/app/AppRootLayout.tsx`. Proibido redeclarar `metadataBase` em layouts filhos.
* **Alternates Canonical:** Toda rota dinâmica deve declarar seu canonical absoluto em `generateMetadata`:
  ```typescript
  alternates: {
    canonical: `https://applin.com.br/blog/${slug}`,
  }
  ```

### 2.2 Marcação Estruturada Schema.org (JSON-LD)
Toda entidade estruturada deve ser montada via `src/components/seo/StructuredData.tsx` ou helpers em `src/lib/seo/`:
1. **`Organization` Canônica & Identidade Ontológica:**
   * Entidade verificada no Wikidata: **`https://www.wikidata.org/wiki/Q142264642`** (`Q142264642`).
   * Distribuição multicanal e presenças em `sameAs`: Wikidata, YouTube (`@ApplinCarreiras`), YouTube Music, Spotify (*Applin Lê*), Amazon Music Podcast, Instagram, LinkedIn e Facebook.
   * `founder` (`Person`): Conectado no `sameAs` com publicações autorais (Medium, Substack, X, Jusbrasil, LinkedIn, GitHub e Grupo TopRH).
2. **`Article` (ou `BlogPosting` / `NewsArticle`):**
   * Campos obrigatórios: `headline`, `description`, `image` (array de URLs da CDN), `datePublished`, `dateModified`, `author` (objeto `Person` com nome e credenciais E-E-A-T), `publisher` (`Organization`).
   * **Entity-First Indexing & GEO (`about`):** Tags e tópicos são enriquecidos automaticamente pelo resolvedor `src/lib/seo/wikidataTaxonomy.ts`, vinculando cada termo ao seu nó oficial no Wikidata via `sameAs`.
3. **`BreadcrumbList`:**
   * Renderizado em hubs, artigos e páginas institucionais com posições 1-indexadas e URLs absolutas.
4. **`FAQPage`:**
   * Aplicado em Hubs (`src/lib/editorial/hubFaq.ts`) e artigos longos com seções de perguntas frequentes.
5. **`Person` (Perfil de Autor):**
   * Declarado em `/autor/[author]` com bio, links sociais e ocupação técnica para satisfazer diretrizes E-E-A-T.
6. **Zero Nós de `SoftwareApplication` / `AggregateOffer`:**
   * Proibido reintroduzir schemas comerciais ou precificações no portal.

### 2.3 Protocolo de Mídias e CDN Cloudflare
1. **Zero Binários no Git:** Proibido comitar arquivos `.webp`, `.png`, `.jpg` no repositório.
2. **Distribuição via CDN:** Todas as imagens devem ser entregues por:
   `https://cdn.applin.com.br/blog/articles/<slug>/<arquivo>.webp`
3. **Proporções Obrigatórias & Alt Text:**
   * Horizontal (16:9 - 1200×675): `cover-horizontal.webp`
   * Quadrada (1:1 - 800×800): `cover-square.webp`
   * Toda imagem de capa exige `coverAlt` descritivo em português para busca de imagens no Google.

---

## 3. Os 10 Módulos Estratégicos de SEO do Applin

### Módulo 1: Intenção Alta de Ação (Anti-Ego Traffic)
- Descartar termos puramente enciclopédicos (*"o que é currículo"*).
- Focar em intenção prática: *"modelo de currículo para primeiro emprego pronto"*, *"como colocar resultados no currículo sem números"*, *"como formatar currículo para passar na gupy"*.

### Módulo 2: Padrões Escaláveis (Patterns)
Estruturar em matrizes programáticas:
1. `[Modelo de Currículo] para [Profissão / Cargo]` (Porteiro, Auxiliar de Produção, Vendedor, Mecânico).
2. `[Ferramenta Legada] vs ATS` ou `Alternativa ao [Canva / Word] para ATS`.
3. `Como passar na entrevista da [Empresa / ATS: Gupy / Kenoby / Workable]`.
4. `Habilidades e palavras-chave para currículo de [Área]`.

### Módulo 3: Matriz dos 9 Tipos de Página
Ordem estrita de priorização de aquisição:
1. **Alternativa** | 2. **Comparação** | 3. **Compatibilidade ATS** | 4. **Acesso Livre/Sem Cadastro** | 5. **Salário & Mercado** | 6. **Caso de Uso** | 7. **Páginas de Problema** | 8. **Métricas & Score** | 9. **Nível de Experiência**.
> 📄 Playbook canônico de execução: `.agents/skills/applin-seo-growth/references/bofu-conversion-playbook.md`

### Módulo 4: SERPs Vencíveis
Evitar disputar head-terms generalistas. Atacar caudas longas de alta relevância e menor concorrência onde concorrentes possuem guias rasos ou desatualizados.

### Módulo 5: 1 Keyword = 1 Página & Anti-Canibalização via GSC
Antes de produzir qualquer artigo:
1. Executar `call_mcp_tool(ServerName="gsc", ToolName="cannibalization_check", Arguments={"query": "palavra-chave"})`.
2. Se já existir URL ranqueando: **Não crie novo artigo**. Otimize o conteúdo existente.

### Módulo 6: Top 3 + 1 Diferencial Único Proprietário (Spam Defense)
Todo novo guia deve conter ao menos 1 recurso prático exclusivo:
* Tabela comparativa antes/depois ou dados salariais (CBO/MTE/IBGE).
* Checklist estruturado pré-candidatura.
* Script realista de entrevista via Método STAR.

### Módulo 7: Template Rígido Next.js 16 + Diff Gate
* Manter Server Components por padrão. Folhas interativas apenas com `'use client'`.
* Preservar formulários, FAQs, tabelas e links internos existentes em qualquer refatoração.
* Zero jargões de IA proibidos no linter (`scripts/validate-blog-articles.mjs`).

### Módulo 8: Cadência Editorial Controlada
* Teto diário mandatório: 3 a 5 artigos/dia (`EDITORIAL_DAILY_GENERATION_LIMIT`).
* Ritmo contínuo: 2 a 3 publicações semanais com consistência ininterrupta.

### Módulo 9: Auditoria Contínua da Base (Podar, Consolidar e Reapontar)
1. **Podar (HTTP 410 Gone):** Slugs podados permanecem registrados em `PRUNED_ARTICLE_SLUGS` em `src/middleware.ts` retornando HTTP 410 Gone com `X-Robots-Tag: noindex, nofollow`, omitidos do `sitemap.xml`.
2. **Consolidar (301 Permanente):** URLs secundárias fundidas na URL líder devem ter 301 cadastrado em `src/lib/seo/redirects.ts` e `next.config.ts`. Zero redirect chains ou loops (`npm run validate:redirects`).
3. **Reapontar (Quick Wins GSC):** Páginas nas posições 8 a 15 ganhando impressões devem ter `H1`, `title` e `heroAnswer` ajustados para a consulta premiada.

---

### Módulo 10: Pre-Merge SEO Diff Review (Auditoria Preventiva de PRs)

Antes de aprovar ou mergear Pull Requests, avalie o impacto das alterações conforme os critérios de risco (consulte `references/criteria.md`):

#### Matriz de Risco SEO:
| Classificação | Impacto | Exemplos de Regressão Crítica |
|---|---|---|
| **CRITICAL** | Bloqueante | `noindex` acidental em produção, remoção de Server Components em rotas de conteúdo, alteração de URL sem redirect 301, canonical apontando para domínio errado. |
| **HIGH** | Bloqueante | Gaps no mapa de redirecionamento, quebra na geração do `sitemap.xml`, perda de links internos em templates compartilhados. |
| **MEDIUM** | Alerta | Alteração em templates de title/meta, perda de propriedades secundárias em JSON-LD, quebra de breadcrumb visual. |
| **LOW** | Informativo | Pequenos ajustes de cópia em parágrafos, melhorias aditivas de schema. |

#### Checklist Rápido de Pré-Merge:
- [ ] O domínio canônico continua sendo `https://applin.com.br`?
- [ ] Nenhuma imagem binária foi adicionada ao git?
- [ ] As rotas de conteúdo continuam como Server Components (sem `'use client'` em `page.tsx`)?
- [ ] Os redirects foram validados com `npm run validate:redirects`?
- [ ] Os links internos foram checados com `npm run validate:links`?
- [ ] O arquivo `registry.generated.ts` está sincronizado com `npm run blog:sync -- --check`?
- [ ] URLs podadas retornam HTTP 410 no Edge Middleware?

---

## 4. Sub-Rotinas Operacionais com Ferramentas

### 1. Auditoria Semanal de Oportunidades com GSC MCP
```json
call_mcp_tool(
  ServerName="gsc",
  ToolName="quick_wins",
  Arguments={}
)
```

### 2. Notificação e Indexação Imediata
* **Google Indexing API (MCP `gsc`):**
  ```json
  call_mcp_tool(
    ServerName="gsc",
    ToolName="submit_url",
    Arguments={ "action": "URL_UPDATED", "url": "https://applin.com.br/blog/<slug>" }
  )
  ```
* **IndexNow em Lote e Purga ISR:**
  ```bash
  npm run seo:reindex -- --revalidate
  ```

### 3. Execução de Scripts de Auditoria Local
```bash
# Analisa sinais da página (canonical, meta, robots, schema)
node .agents/skills/applin-seo-growth/scripts/page-signals.mjs --url https://applin.com.br/blog/<slug>

# Verifica integridade de links e sitemaps
node .agents/skills/applin-seo-growth/scripts/hreflang-check.mjs --file <pages.json>
```

### 4. Mineração de Fundo de Funil & Decisão (Método BOFU 2.0 GSC)
Identifica termos comparativos e de alta intenção com sistema de pontuação ponderada (Score de Oportunidade) para priorizar as páginas com maior potencial de ganho de cliques:
```bash
# Relatório de oportunidades priorizadas por URL (BOFU 2.0)
npm run seo:bofu -- --opportunities

# Analisar todas as URLs do site ranqueadas por Score
npm run seo:bofu -- --opportunities --all --limit 10

# Varredura detalhada por consulta (Query level)
npm run seo:bofu -- --days 28 --min-impressions 3

# Saída pura em JSON
npm run seo:bofu -- --opportunities --json
```


---

## 5. Protocolo de Descoberta Evergreen & Benchmark Internacional

Quando o objetivo for **descobrir novas ideias ricas e perenes (evergreen)** de conteúdo, minerar dados no Google Search Console ou buscar referências em concorrentes internacionais para alimentar o Notion, siga este protocolo:

### 5.1 O Filtro Canônico da Persona (Tese de Negócio UFAPE / Sequoia)
> 📄 Documento de referência: `.agents/skills/applin-seo-growth/references/business-problem-thesis.md`

Toda ideia de conteúdo deve atender à **massa de trabalhadores maduros (45-65 anos), operacionais e informais brasileiros**:
* **Dores Centrais:** Filtro etarista de robôs ATS, incapacidade de traduzir "bicos" em experiência no currículo e bloqueio na abordagem por WhatsApp.
* **Ponto Cego do Mercado:** Grandes players (como a Maturi) focam exclusivamente em B2B multinacional e cargos executivos de escritório. O Applin atende os 59M de maduros e 39M de informais de ofícios práticos que usam apenas o smartphone.

### 5.2 Mineração de Pautas via Concorrentes Internacionais ("Tropicalização")
Portais de carreira nos EUA e Europa (AARP Work & Jobs, Indeed Career Guide, Zety US, Jobscan, Ladders) possuem bibliotecas ricas de conteúdo evergreen sobre longevidade e transição, mas são 100% voltados ao mercado anglo-saxão.

**Como fazer a tropicalização:**
1. **Identificar o Padrão Internacional:** Localizar frameworks fortes lá fora (ex.: *"Functional resume for older workers"*, *"How to list gig work on a resume"*, *"Overcoming ageism in applicant tracking systems"*, *"Salary negotiation scripts"*).
2. **Converter para a Realidade Fática Brasileira:**
   * Substituir plataformas americanas por ATS locais (Gupy, Kenoby, Senior, Catho).
   * Incorporar normas oficiais do Brasil: Classificação Brasileira de Ocupações (CBO), Ministério do Trabalho (MTE), CLT e Normas Regulamentadoras (NR-10, NR-12, NR-35).
   * **Adicionar o componente WhatsApp:** Inserir mensagens e modelos prontos de abordagem direta no WhatsApp (canal onde 40% das oportunidades operacionais acontecem no Brasil).

### 5.3 Mineração de Pautas via GSC MCP
Utilize o Search Console para encontrar termos em que o Google já vê autoridade no Applin:
```json
// 1. Oportunidades de alto volume com posições 8 a 20 (Quick Wins)
call_mcp_tool(
  ServerName="gsc",
  ToolName="quick_wins",
  Arguments={}
)

// 2. Gaps de conteúdo baseados em consultas reais
call_mcp_tool(
  ServerName="gsc",
  ToolName="content_gaps",
  Arguments={}
)
```
* **Filtros de Ouro no GSC:**
  - Consultas com `"whatsapp"` (*"mensagem para enviar currículo..."*).
  - Consultas de cargos práticos (*"porteiro"*, *"eletricista"*, *"serviços gerais"*, *"cuidador"*).
  - Consultas de recolocação e idade (*"50 anos"*, *"autônomo"*, *"bico"*, *"carteira não assinada"*).

### 5.4 Do Insight ao Backlog do Notion
Assim que a pauta for validada e filtrada contra canibalização:
1. Registre o novo card no Notion Database `cc159d98-f5a4-4980-854d-3649297a3c04` com `Status: Backlog` e `Prioridade atual: A — agora`.
2. Acione o **`/applin-editorial-pipeline`** para criar o rascunho com o briefing aprofundado, gerar a capa, gravar no DynamoDB e publicar.

---

## 6. OpenSEO MCP — Inteligência de Mercado, Auditoria Técnica & AI Visibility

O **OpenSEO MCP** (`ServerName="openseo"`) atua como a ferramenta de mercado aberto do Applin, cobrindo o que o Google Search Console interno não enxerga (dados competitivos externos, auditoria completa de rastreamento e presença em IAs generativas).

* **Project ID Configurado:** `13b13e68-b7b0-47cf-9a4f-282a32542340` (Applin)
* **Memória Compartilhada / Contexto:** Já sincronizado com a Tese de Negócio UFAPE, persona madura/operacional, concorrentes (Maturi, Catho, Gupy, Zety) e páginas centrais.

### 6.1 Pesquisa de Palavras-Chave e Raio-X da SERP
Antes de escrever um artigo ou ao planejar pautas no Notion, utilize o OpenSEO para mapear volumes reais e a estrutura dos líderes da busca:

```json
// 1. Pesquisar volume, intenção e palavras-chave relacionadas
call_mcp_tool(
  ServerName="openseo",
  ToolName="research_keywords",
  Arguments={
    "projectId": "13b13e68-b7b0-47cf-9a4f-282a32542340",
    "query": "curriculo para profissional maduro"
  }
)

// 2. Extrair o Top 10 da SERP com títulos, descrições e URLs concorrentes
call_mcp_tool(
  ServerName="openseo",
  ToolName="get_serp_results",
  Arguments={
    "projectId": "13b13e68-b7b0-47cf-9a4f-282a32542340",
    "query": "como colocar trabalho autonomo no curriculo"
  }
)

// 3. Mapear concorrentes orgânicos diretos
call_mcp_tool(
  ServerName="openseo",
  ToolName="find_serp_competitors",
  Arguments={
    "projectId": "13b13e68-b7b0-47cf-9a4f-282a32542340"
  }
)
```

### 6.2 AI Visibility & GEO (Generative Engine Optimization) — Métricas de Citação por IA
O tráfego de busca evoluiu para mecanismos generativos de IA (SearchGPT, ChatGPT Search, Perplexity, Claude Web Search, Google Gemini e Google AI Overviews). 

> **A Invariante Definitiva de GEO:**  
> *"GEO é SEO. A única diferença real é que você precisa ranquear nos rankings dos outros, não apenas nos seus próprios."*  
> Os LLMs constroem respostas por síntese de consenso da web. Se múltiplos domínios independentes e de autoridade citam o Applin, a IA consolida a recomendação.

#### 1. A Dinâmica de "Fan-Outs" (Sub-Consultas Paralelas dos LLMs)
Quando um usuário digita um prompt em linguagem natural (ex: *"Qual o melhor formato de currículo para passar na Gupy?"*), os motores generativos não fazem uma busca simples. Eles realizam um **Fan-out**, decompondo o prompt em 5 a 15 sub-consultas paralelas na web:
* Sub-query 1: *"melhor formato curriculo gupy word ou pdf"*
* Sub-query 2: *"gupy reprova curriculo canva em duas colunas"*
* Sub-query 3: *"teste do bloco de notas curriculo ats"*
* Sub-query 4: *"erros que reprovam na gupy"*

**Diretriz Operacional do Applin:**
* Escolha de 5 a 10 prompts-alvo prioritários por cluster temático. Cada um desdobra ~10 sub-queries, gerando 50 a 100 intenções a serem atendidas.
* Audite a trilha de busca (*search trail*) da IA e garanta que haja uma resposta direta no artigo (ou em parceiros externos) para cada ramo do fan-out.
* **Ranquear #1 no Google Clássico para as sub-consultas:** A IA extrai o contexto dos primeiros resultados orgânicos. Se o Applin estiver no topo do Google para a sub-query, a IA o cita como fonte primária no RAG.

#### 2. Os 5 Formatos Prediletos que os LLMs Mais Raspam e Citam:
1. **Comparações Diretas e Superlativos Práticos:** Artigos e blocos com *"Melhor X para Y"* (ex: *Melhor formato para ATS: Word ou PDF*).
2. **Guias Práticos Aprofundados Passo a Passo:** Tutoriais long-form (>2.000 palavras) com etapas numeradas e respostas atômicas logo sob o H2.
3. **Estudos de Caso e Avaliações Reais:** Demonstrações práticas (ex: *teste de leitura ATS no Bloco de Notas*, *exemplos reais de CBO*).
4. **Fóruns e Comunidades:** Tópicos do Reddit, comunidades de candidatos e discussões reais citadas como evidência.
5. **Imprensa, Pesquisa e Portais de Notícias:** Dados oficiais (MTE, IBGE, CBO) que validam factualmente a tese.

#### 3. Erradicação de Listicles Autoindulgentes & Foco em Digital PR:
* **Zero autoelogio vazio:** A IA identifica viés de domínio (*self-serving bias*). Artigos próprios que se auto-elegem "a melhor solução nº 1" sem diferenciais metodológicos são descartados pelos LLMs.
* **Metodologias Proprietárias:** Crie termos e frameworks próprios protegidos por autoria clara (ex: *Teste do Bloco de Notas*, *Método STAR narrativo*, *Regra das 4 Mensagens de WhatsApp*).
* **Auditoria de Concorrentes Citados:** Inspecione quem a IA cita nas consultas-alvo. Esses domínios são a lista prioritária de parcerias editoriais e outreach (veja skill `applin-backlinks-outreach`).

#### 4. Métrica Real de GEO: Share of Voice (Taxa de Citação)
* No GEO não existe "posição 1 fixa", pois as respostas dos LLMs variam conforme o contexto do usuário.
* Meça a **Taxa de Citação (Share of Voice)**: em 10 execuções do mesmo prompt, em quantas o Applin é citado nominalmente como fonte recomendada.
* Registre as rodadas de teste no relatório versionado `reports/geo-baseline-YYYY-MM-DD.csv`.

#### 5. Diretrizes Sintáticas e Métricas de Redação para GEO:
1. **Voz Passiva $\le$ 10% (Voz Ativa $\ge$ 90%):** O sujeito executa a ação diretamente (*"O recrutador analisou o documento"*, nunca *"O documento foi analisado"*). Aumenta a velocidade de processamento dos modelos e evita lentidão burocrática.
2. **Palavras de Transição $\ge$ 25% (Ideal 30% a 40%):** Pelo menos 1 a cada 4 frases deve conter conectivos lógicos (*além disso*, *por isso*, *dessa forma*, *portanto*, *no entanto*, *por exemplo*), criando um fluxo contínuo sem solavancos.
3. **Média de 18 a 25 Palavras por Frase:** Frases acima de 30 palavras são penalizadas em legibilidade e desestruturam o resumo de IA. Alternar frases curtas de impacto com frases médias.
4. **Hero Answer Atômica (35 a 55 palavras):** Resposta imediata sob o H2 sem introduções ocas (*"No mercado de trabalho atual..."*), pronta para extração direta como *Featured Snippet* ou citação de IA.
5. **Entidades Nominais e Fontes Primárias:** Citação obrigatória de códigos da CBO (MTE), normas regulamentadoras (NRs) e artigos da CLT.
6. **Entidade Única e Consistência Global:** Mesma identidade de marca em Schema.org (`Organization`), perfil do autor (`Person`), links sociais e páginas institucionais.
7. **Ineditismo Absoluto & Zero Menção Comercial:** Conteúdo 100% original, focado na dignidade e orientação do trabalhador, sem qualquer viés comercial disfarçado.

> 📄 **Consulte o Manual Completo de Legibilidade e GEO:**  
> `.agents/skills/applin-humanized-content/references/editorial-readability-geo-metrics.md`

#### Monitoramento de Visibilidade com OpenSEO:

```json
// 1. Pesquisar prompts e tópicos onde IAs respondem dúvidas de carreira
call_mcp_tool(
  ServerName="openseo",
  ToolName="research_ai_visibility_prompts",
  Arguments={
    "projectId": "13b13e68-b7b0-47cf-9a4f-282a32542340",
    "topic": "como mandar curriculo por whatsapp para vagas operacionais"
  }
)

// 2. Consultar se o domínio applin.com.br aparece como fonte citada
call_mcp_tool(
  ServerName="openseo",
  ToolName="get_ai_visibility_sources",
  Arguments={
    "trackerId": "<tracker_id_retornado>"
  }
)
```

### 6.3 Auditoria Técnica Contínua de Qualidade do Portal (Site Audit)
Para auditar a saúde de rastreabilidade, links quebrados (404), problemas de renderização e canibalizações:

```json
// 1. Disparar auditoria completa do portal Applin
call_mcp_tool(
  ServerName="openseo",
  ToolName="run_site_audit",
  Arguments={
    "projectId": "13b13e68-b7b0-47cf-9a4f-282a32542340"
  }
)

// 2. Consultar problemas detectados (erros críticos, avisos de SEO)
call_mcp_tool(
  ServerName="openseo",
  ToolName="get_audit_issues",
  Arguments={
    "auditId": "<audit_id_retornado>"
  }
)

// 3. Inspecionar URL recém-publicada na esteira editorial
call_mcp_tool(
  ServerName="openseo",
  ToolName="inspect_urls",
  Arguments={
    "projectId": "13b13e68-b7b0-47cf-9a4f-282a32542340",
    "urls": ["https://applin.com.br/blog/artigo-recem-publicado"]
  }
)
```

---

## 7. Microsoft Clarity MCP — Auditoria Comportamental de UX, CRO & Gravações de Sessão

O **Microsoft Clarity MCP** (`ServerName="clarity"`) conecta o AGY diretamente à telemetria comportamental de usuários reais no portal Applin (heatmaps, gravações de tela, *rage clicks*, *dead clicks* e profundidade de rolagem).

* **Project ID Oficial:** `zbmzcblxka`
* **Painel Web:** `https://clarity.microsoft.com/projects/view/zbmzcblxka`
* **Finalidade no AGY:** Diagnosticar se a diagramação, densidade de texto e botões de modelos estão funcionando para o público sênior (45+) e leitores móveis sem fricção tecnológica.

### 7.1 Consultas de Métricas no Dashboard (Linguagem Natural)
Utilize `query-analytics-dashboard` com perguntas focadas em uma única métrica ou período:

```json
call_mcp_tool(
  ServerName="clarity",
  ToolName="query-analytics-dashboard",
  Arguments={
    "query": "Page views count for the last 3 days"
  }
)
```

Outros exemplos práticos:
* `"Average scroll depth on mobile devices this week"`
* `"Top javascript errors on PC in the last 3 days"`
* `"Session duration for users from Google search this week"`

### 7.2 Inspecionar Gravações de Sessão e Comportamento Real
Utilize `list-session-recordings` para recuperar links de player (`clarity.microsoft.com/player/...`) e a linha do tempo de eventos (cliques em botões de modelo, seleção de texto, tempos de leitura):

```json
call_mcp_tool(
  ServerName="clarity",
  ToolName="list-session-recordings",
  Arguments={
    "filters": {
      "date": {
        "start": "2026-11-09T00:00:00.000Z",
        "end": "2026-11-12T23:59:59.999Z"
      },
      "deviceType": ["Mobile"]
    },
    "count": 5,
    "sortBy": "SessionStart_DESC"
  }
)
```

### 7.3 Verificação de Heurísticas de Usabilidade para a Persona 45+
1. **Dead Clicks:** Se um elemento textual ou card não clicável recebe cliques repetidos, transforme-o em link ou destaque sem ambiguidade.
2. **Rage Clicks:** Identifica frustração em botões de "Copiar Modelo" ou links externos. Avalie tempo de resposta e feedback visual instantâneo.
3. **Scroll Depth < 40% em Artigos Longos:** Sinal de que a Hero Answer ou introdução está prolixa. Aplicar corte editorial e adiantar o sumário navegável.

---

## 8. Indexação Independente & GEO no Brave Search

Para distribuição além dos motores tradicionais (Google/Bing) e para alimentar respostas em tempo real de assistentes de IA (a **Anthropic / Claude API** e outros agentes utilizam o Brave Search como motor de busca primário):

* **Crawler Oficial:** `Bravebot` possui autorização irrestrita explícita em `src/app/robots.ts`.
* **Guia Operacional & Submissão Direta:** Consulte o playbook completo em [brave-search-submission.md](references/brave-search-submission.md).
* **Automação via Playwright MCP:** Novos artigos publicados ou atualizações de grande impacto podem ser submetidos diretamente em `https://search.brave.com/submit-url` via Playwright MCP (`browser_run_code_unsafe` / `browser_fill_form`) para indexação sem fricção.




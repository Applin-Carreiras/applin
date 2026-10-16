---
name: seo-mcp-orchestration
description: Orquestrador tripartite de SEO e Esteira Editorial do Applin. Define quando e como acionar de forma sinérgica e sem falsos positivos os servidores MCP GSC (telemetria fática de 1ª parte), OpenSEO (inteligência de mercado, concorrentes e GEO) e GB Core MCP (execução transacional, CMS, RAG e CDN).
---

# SEO MCP Orchestration & Intelligence Routing (Applin Ecosystem)

Guia operacional definitivo e matriz de decisão técnica para agentes de IA (Antigravity, Cursor, Claude) orquestrarem os servidores MCP **`gsc`**, **`openseo`** e **`gb`** com tolerância zero a falsos positivos e sem desperdício de créditos ou chamadas desalinhadas.

---

## 1. Topologia Tripartite & Segregação de Responsabilidades

```mermaid
flowchart TD
    subgraph Camada1["1. Telemetria de 1ª Parte (O que REALMENTE acontece)"]
        GSC["MCP 'gsc' (Search Console Oficial)\n• Cliques Reais e Impressões Fáticas\n• Posição Média Ponderada por Impressão\n• URL Inspection (Googlebot Canonical & Index)\n• Canibalização Real entre URLs Nossas\n• Decaimento Efetivo de Tráfego"]
    end

    subgraph Camada2["2. Inteligência Externa de Mercado & IA (O que o MUNDO busca)"]
        OPENSEO["MCP 'openseo' (Market, SERP & GEO)\n• TAM & Pesquisa de Novas Palavras (Volume Estimado)\n• Espionagem de Concorrentes na SERP (Zety, Canva, Gupy)\n• Content Gaps & KD (Keyword Difficulty)\n• Perfil de Backlinks Externos (Referring Domains)\n• GEO: Citações em Motores de IA (ChatGPT, Perplexity, Gemini)"]
    end

    subgraph Camada3["3. Execução Transacional & Plataforma (COMO aplicar no ar)"]
        GB["MCP 'gb' (Applin Backend, CMS & Edge)\n• RAG Semântico no Acervo de Artigos\n• Criação de Pautas (Seeds) com Anti-Canibalização 72h\n• Atualização de Artigos (AST Blocks + Histórico de Revisões)\n• Upload de Capas WebP no S3 Público / Cloudflare CDN\n• Auditoria & Reparo de Links (audit_applin_link_health)\n• Revalidação On-Demand de Cache ISR & IndexNow Pings"]
    end

    Camada1 -->|Identifica Gaps e Oportunidades Fáticas| Camada2
    Camada2 -->|Hidrata com Volume, SERP e Concorrentes| Camada3
    Camada3 -->|Publica, Indexa e Notifica| Camada1
```

---

## 2. Matriz de Decisão Rápida (Qual Ferramenta Chamar?)

| Pergunta / Objetivo Técnico | Servidor MCP | Ferramenta Recomendada | Justificativa Técnica |
|---|:---:|---|---|
| *"Quais termos estão em striking distance (posições 8-20) prontos para virar Top 3?"* | **`gsc`** | `quick_wins` | Telemetria real de impressões e cliques do Googlebot no domínio Applin. |
| *"Qual é o volume total mensal e dificuldade (KD) de uma palavra que não ranqueamos?"* | **`openseo`** | `research_keywords` / `get_keyword_metrics` | O GSC só vê termos que já exibem snippets; o OpenSEO mede a demanda de mercado. |
| *"Duas URLs do Applin estão disputando a mesma intenção no Google?"* | **`gsc`** | `cannibalization_check` | Medição exata da divisão de impressões reais entre páginas da propriedade. |
| *"Quem são os top 3 concorrentes ranqueados hoje para essa query e quais seus H2/H3?"* | **`openseo`** / **`gb`** | `find_serp_competitors` (OpenSEO) ou `analyze_applin_serp_competitor_gap` (GB) | Varredura ao vivo da SERP e engenharia reversa de tópicos concorrentes. |
| *"O Googlebot já indexou a nova URL? Qual canonical ele escolheu?"* | **`gsc`** | `inspect_url` | Somente a URL Inspection API oficial informa `googleCanonical` vs `userCanonical`. |
| *"O ChatGPT Search, Perplexity ou Gemini estão recomendando o Applin?"* | **`openseo`** | `get_ai_visibility_tracker` / `get_ai_visibility_sources` | O GSC não possui telemetria de LLMs; o OpenSEO rastreia citações em IA (GEO). |
| *"Quais artigos do Applin perderam cliques nos últimos 90 dias?"* | **`gsc`** | `content_decay` / `traffic_drops` | Diagnóstico de decaimento histórico comprovado por logs reais. |
| *"Como atualizar o conteúdo, meta tags e registrar no log de auditoria?"* | **`gb`** | `update_blog_article` | Persiste alterações, registra snapshot em `applin.blog_article_revisions` e purga ISR. |
| *"Como subir uma nova capa WebP sem comitar binários no Git?"* | **`gb`** | `upload_article_media` | Converte via Sharp (1200x675 e 800x800), salva no S3 público, entrega via CDN e injeta `coverAlt`. |
| *"Existem links internos ou externos quebrados em um artigo?"* | **`gb`** | `audit_applin_link_health` | Valida HTTP HEAD e auto-repara links via RAG semântico. |
| *"Quem editou o artigo e quais versões anteriores existem?"* | **`gb`** | `get_article_revisions` | Consulta o histórico auditado de versões (`applin.blog_article_revisions`). |
| *"Como desfazer uma alteração com alucinação ou erro de SEO?"* | **`gb`** | `rollback_blog_article` | Reverte o estado dos blocos AST para uma revisão passada e purga o cache ISR. |

---

## 3. Anti-Patterns Estritos (Tolerância Zero a Falsos Positivos)

> [!CAUTION]
> **O que NUNCA fazer em futuras execuções de agentes:**

1. **NUNCA crie SQL migrations para criar, atualizar ou publicar artigos (Regra 3):**
   - Todo o ciclo editorial é gerenciado exclusivamente via MCP `gb`. Migrations SQL em `platform/database/migrations/` são estritamente reservadas para **DDL/Schema** (tabelas, colunas, índices).
2. **NUNCA abra Pull Requests de conteúdo editorial no repositório `applin`:**
   - O portal opera em arquitetura **Remote-First Headless CMS**. Artigos são persistidos via `gb:submit_hybrid_editorial_draft`, editados via `gb:update_blog_article` e publicados via `gb:publish_blog_article` com purga ISR imediata.
3. **NUNCA tente descobrir volume de busca de novas palavras usando o GSC:**
   - O GSC retorna **0 impressões** para consultas que o Applin ainda não ranqueou. Isso gera a falsa impressão de que a palavra "não tem busca". Para palavras novas, **sempre use o `openseo`**.
4. **NUNCA use ferramentas de 3ª parte para atestar indexação real do Google:**
   - Softwares como Semrush ou OpenSEO apenas inferem indexação se virem a URL na SERP coletada. O único veredito fático de indexação é `gsc:inspect_url` (`coverageState: INDEXED`).
5. **NUNCA comite binários de imagens no repositório Git (Regra 12):**
   - Imagens devem sempre transitar pelo S3 e Cloudflare CDN via `gb:upload_article_media`.
6. **NUNCA crie artigos duplicados para a mesma intenção de busca:**
   - Se `gsc:cannibalization_check` ou `gb:list_blog_articles` encontrar um artigo correlato na janela de 72h ou posicionado no Top 30, **não crie uma nova página**. Enriqueça a página existente via `gb:update_blog_article`.
7. **NUNCA dispare lotes no OpenSEO acima de 2.000 créditos sem autorização:**
   - Respeite o orçamento de créditos indicado em `instructions.md` do OpenSEO.
8. **NUNCA use IDs de projetos Cloud no OpenSEO (Regra de Instância Self-Hosted):**
   - A plataforma OpenSEO de produção é self-hosted em `https://openseo.genildoburgos.tech`. O ÚNICO Project ID válido e real do Applin é **`450d700c-93d2-4661-9943-eeff948d559e`**. NUNCA utilize IDs obsoletos de nuvem (como `fc74ea11-6be9-42ad-9a51-22f0b13b54b6`).

---

## 4. Workflows Integrados (Closed-Loop Operational Recipes)

### Receita 1: "Caça a Quick Wins & Otimização de CTR"
1. **Passo 1 (GSC):** Chamar `gsc:quick_wins` para listar consultas entre as posições 8 e 20 com mais de 500 impressões.
2. **Passo 2 (OpenSEO):** Hidratar as queries com `openseo:get_keyword_metrics` para confirmar intenção comercial e volume de mercado.
3. **Passo 3 (GB):** Usar `gb:get_blog_article` para analisar a estrutura atual da página.
4. **Passo 4 (GB):** Disparar `gb:update_blog_article` ajustando o `seoTitle` (termo exato no início), `meta description` (foco em clique) e `heroAnswer` (primeiros 100 caracteres).
5. **Passo 5 (GB):** Disparar `gb:revalidate_blog_cache` para aplicar a mudança imediatamente no Next.js.

---

### Receita 2: "Resgate de Content Decay (Artigos Decaídos)"
1. **Passo 1 (GSC):** Identificar páginas com declínio de tráfego via `gsc:content_decay`.
2. **Passo 2 (GB):** Consultar os dados do artigo via `gb:get_blog_article` (inspecionar `updatedAt` e `latestRevision`).
3. **Passo 3 (GB):** Rodar `gb:analyze_applin_serp_competitor_gap` para comparar o artigo com quem tomou a posição no Top 3 do Google.
4. **Passo 4 (GB):** Gerar novo corpo atualizado com dados frescos e disparar `gb:update_blog_article` com `changeSummary: "Atualização de Content Decay com novas seções e tabela comparativa"`.
5. **Passo 5 (GSC/GB):** Validar a integridade técnica com `gsc:inspect_url` e notificar via `gb:publish_indexing_url`.

---

### Receita 3: "Planejamento e Lançamento de Nova Pauta Comercial (Headless CMS)"
1. **Passo 1 (OpenSEO):** Descobrir oportunidade comercial via `openseo:research_keywords` com foco nos padrões escaláveis do Applin (ex: `Modelo de Currículo para [Cargo]`).
2. **Passo 2 (GSC):** Rodar `gsc:cannibalization_check` para garantir que nenhuma URL existente já cobre o tema.
3. **Passo 3 (GB):** Cadastrar a pauta preliminar no status `draft` via `gb:create_editorial_seed` (garantindo trava temporal de 72h).
4. **Passo 4 (GB):** Fazer upload da capa em WebP com `coverAlt` em pt-BR via `gb:upload_article_media`.
5. **Passo 5 (GB):** Redigir e submeter o rascunho com links internos contextuais via `gb:submit_hybrid_editorial_draft`.
6. **Passo 6 (GB):** Publicar oficialmente via `gb:publish_blog_article(articleId, reviewerName)` (purga o cache ISR do Next.js instantaneamente).
7. **Passo 7 (GB):** Notificar o Googlebot para indexação rápida via `gb:publish_indexing_url`.

---

### Receita 4: "Auditoria de Versões & Rollback de Emergência"
1. **Passo 1 (GB):** Chamar `gb:get_article_revisions(slugOrId: "<slug>")` para obter a linha do tempo com ID, autor, data e número de blocos.
2. **Passo 2 (GB):** Identificar a revisão estável prévia e chamar `gb:rollback_blog_article(slugOrId: "<slug>", revisionId: "<uuid>", reason: "Motivo")`.
3. **Passo 3 (GB/Next.js):** O rollback grava uma nova revisão linear e purga o cache ISR automaticamente.

---

## 5. Matriz de Governança e Tetos Operacionais

- **Teto Diário de Produção (Regra 14):** 3 a 5 artigos/dia (`EDITORIAL_DAILY_GENERATION_LIMIT`).
- **Slugs:** Exclusivamente em português (`pt-BR`), minúsculos e separados por hífen.
- **Créditos OpenSEO:** Máximo de 2.000 créditos por execução automatizada.
- **Revalidação de Cache:** Obrigatória após qualquer mutação em artigo publicado.
- **Proteção do Pipeline de CI:** Todo deploy e alteração estrutural segue os quality gates estritos (`npm run verify`, `npm run validate:di`, `npm run mcp:test`).

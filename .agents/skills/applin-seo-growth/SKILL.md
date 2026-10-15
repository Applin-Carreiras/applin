---
name: applin-seo-growth
description: Especificação proprietária de crescimento orgânico e SEO editorial do Applin. Implementa os 9 módulos essenciais de aquisição (intenção comercial, patterns escaláveis, 9 tipos de páginas, SERPs vencíveis, anti-canibalização estrita via GSC, top 3 + diferencial único, templates Next.js com Diff Gate, cadência editorial controlada e poda/reapontamento/silos) utilizando a infraestrutura multi-MCP nativa (openseo, gsc, gb, playwright e db-vps) e os validadores de CI do portal.
---

# Applin Editorial & SEO Growth Engine (Multi-MCP Spec)

Esta especificação define o padrão proprietário do **Applin** (`https://applin.com.br`) para governança, planejamento, criação, otimização e proteção contra regressões de SEO e aquisição orgânica de tráfego.

Ela opera de forma 100% autônoma e soberana através da união sinérgica de múltiplos servidores MCP nativos (`openseo`, `gsc`, `gb`, `playwright`, `db-vps`), integrada ao motor Next.js 16 (App Router) e aos validadores de CI do repositório.

---

## 1. Topologia da Arquitetura Multi-MCP

A esteira opera sob um modelo de três camadas com segregação estrita de responsabilidades:

```mermaid
flowchart LR
    subgraph Brain["1. O Cérebro (Inteligência & Auditoria Multi-MCP)"]
        OPENSEO["MCP 'openseo' (SERP ao Vivo, Volumes, Backlinks, GEO)"]
        GSC["MCP 'gsc' (Search Console Oficial da Propriedade)"]
        GB["MCP 'gb' (Clusters, Link Health, Pipeline Editorial)"]
        BROWSER["MCP 'playwright' (Scraping Visual & DOM ao Vivo)"]
        DB["MCP 'db-vps' (PostgreSQL / pgvector Embeddings 768)"]
    end

    subgraph Hands["2. As Mãos (Agente Autônomo)"]
        AST["Redação AST & Manifestos pt-BR"]
        DIFF["Diff Gate & Proteção de Widgets"]
        LINKS["5+ Links Internos Contextuais"]
        VALID["Quality-Gates (blog:validate, links)"]
    end

    subgraph Approver["3. O Aprovador (Humano / Genildo)"]
        PR["Revisão de PR e Diff"]
        PUB["Promoção 'draft' -> 'published'"]
        GATE["Veto de Deletes e Redirects"]
    end

    Brain --> Hands
    Hands --> Approver
```

### Matriz de Ferramentas por Servidor MCP:

| Servidor MCP | Responsabilidade Primária | Ferramentas Chave Utilizadas |
|---|---|---|
| **`openseo`** | Inteligência Externa de Mercado, SERP, Volumes e IA | `research_keywords`, `get_keyword_metrics`, `get_serp_results`, `find_serp_competitors`, `get_backlinks_overview`, `get_backlinks_profile`, `get_ai_visibility_tracker`, `get_ai_visibility_sources`, `run_site_audit` |
| **`gsc`** | Performance Primária da Propriedade Applin | `quick_wins`, `ctr_opportunities`, `cannibalization_check`, `traffic_drops`, `content_decay`, `site_snapshot`, `inspect_url` |
| **`gb`** | Backend da Plataforma & Headless CMS Editorial | `create_editorial_seed`, `submit_hybrid_editorial_draft`, `update_blog_article`, `rollback_blog_article`, `get_article_revisions`, `upload_article_media`, `publish_blog_article`, `publish_indexing_url`, `revalidate_blog_cache`, `audit_applin_link_health`, `get_applin_cluster_graph`, `analyze_applin_serp_competitor_gap` |
| **`playwright`** | Inspeção DOM & Auditoria Visual em Tempo Real | `browser_navigate`, `browser_snapshot`, `browser_find` |
| **`db-vps`** | Persistência Relacional e Vetorial | `execute_query` (pgvector 768, `platform.runtime_config`) |

> [!NOTE]
> **Governança de Créditos do OpenSEO:** Consultas e pesquisas focadas rodam normalmente. Caso um lote planejado exceda 2.000 créditos, o agente deve solicitar confirmação explícita ao usuário antes da execução.

---

## 2. A Especificação dos 9 Módulos do Applin

### Módulo 1: Intenção Comercial com Cartão na Mão (Anti-Ego Traffic)
- **O que rejeitar:** Tráfego puramente informacional e acadêmico (*"o que é RH"*, *"origem do recrutamento"*). Traz impressões vazias no Search Console, eleva custo de crawl e converte zero usuários nos produtos de carreira.
- **O que priorizar:** Consultas com forte intenção de ação imediata ou contratação de serviço:
  - *"modelo de currículo para primeiro emprego pronto"*
  - *"como formatar currículo para passar na gupy"*
  - *"gerador de currículo ats com inteligência artificial"*
  - *"alternativa ao canva para currículo compatível com ats"*
- **Validação de Intenção via `openseo`:** Executar `research_keywords` e `get_keyword_metrics`. Se o top 3 da SERP retornado por `get_serp_results` for dominado por páginas de dicionário/Wikipédia, a pauta é descartada. Se contiver ferramentas interativas, modelos para download, simuladores ou serviços, é prioridade máxima.

### Módulo 2: Padrões Escaláveis (Patterns) de Empregabilidade
Não criar artigos soltos. Estruturar a aquisição em matrizes programáticas onde uma variável muda mantendo a mesma intenção comercial:
1. `[Modelo de Currículo] para [Profissão / Cargo]` *(ex: Desenvolvedor Júnior, Advogado, Enfermeiro, Jovem Aprendiz)*.
2. `[Concorrente] vs Applin` ou `Alternativa ao [Zety / Canva / Vagas.com]`.
3. `Como passar na entrevista da [Empresa / Plataforma ATS: Gupy / Kenoby / Workable]`.
4. `Habilidades e palavras-chave para currículo de [Área de Atuação]`.

### Módulo 3: Matriz dos 9 Tipos de Página do Applin (Ordem Estrita de Produção)
A produção deve seguir rigorosamente a ordem abaixo (da maior taxa de conversão comercial para a menor):

| Ordem | Tipo de Página | Exemplo no Applin | Justificativa de Prioridade |
|:---:|---|---|---|
| **1** | **Páginas de Alternativa** | *Alternativa ao Zety*, *Alternativa ao Canva para ATS* | Máxima intenção de troca. O incumbente não cria páginas para ajudar o usuário a sair dele. |
| **2** | **Páginas de Comparação** | *Applin vs Zety*, *PDF vs Word para leitura em ATS* | Decisão de compra imediata. Transparência nos pontos fortes e fracos constrói credibilidade. |
| **3** | **Páginas de Compatibilidade / Integração** | *Currículo formatado para Gupy*, *Como exportar para LinkedIn* | Empresta o volume de busca das maiores plataformas de vagas do país. |
| **4** | **Páginas de Restrição** | *Gerador de currículo sem cadastro de cartão*, *Modelo ATS leve* | Filtros binários que atraem usuários frustrados com paywalls abusivos. |
| **5** | **Páginas de Preço** | *Quanto custa revisão profissional de currículo*, *Preço de kit ATS* | O usuário já decidiu comprar e está cotando valores. |
| **6** | **Páginas de Caso de Uso** | *Currículo para transição de carreira*, *Currículo para retorno 50+* | Atende momentos de vida específicos e gera forte conexão emocional. |
| **7** | **Páginas de Problema** | *Meu currículo é rejeitado na Gupy*, *Objetivo para quem não tem experiência* | Resolve o bloqueio imediato do candidato antes dele conhecer a plataforma. |
| **8** | **Páginas de Funcionalidade** | *Pontuação de compatibilidade com a vaga por IA*, *Otimizador de cartas* | Atrai usuários que já buscam a tecnologia específica que oferecemos. |
| **9** | **Páginas por Nível de Experiência** | *Currículo Estágio*, *Currículo Executivo / Diretoria* | Segmentação por senioridade. |

### Módulo 4: SERPs Vencíveis e Autoridade Realista
- **Anti-Head-Term:** É proibido tentar disputar termos genéricos (*"currículo"*, *"empregos"*) enquanto o domínio consolida autoridade.
- **Filtro de Viabilidade via `openseo`:** Utilizar `find_serp_competitors` e `get_serp_results` para identificar termos de cauda longa onde os concorrentes atuais possuem autoridade compatível e conteúdo desatualizado.

### Módulo 5: 1 Keyword = 1 Página & Anti-Canibalização via GSC
Antes de criar qualquer slug ou manifest:
1. Executar `call_mcp_tool(ServerName="gsc", ToolName="cannibalization_check", ...)` para a keyword primária.
2. **Protocolo:**
   - Se já existe URL do Applin posicionada (mesmo em posições 8 a 30): **NÃO CRIAR NOVA PÁGINA**. Otimizar a URL existente, enriquecendo seções, FAQs e metadados.
   - Se nenhuma URL ranqueia: Criar nova página.
3. **Regra de Título e Meta:**
   - O `<title>` deve conter a palavra-chave primária no início, respeitando o limite de 60 caracteres.
   - A `meta description` deve focar 100% no clique (CTR), respondendo a dor do usuário em até 155 caracteres.

### Módulo 6: Top 3 + 1 Diferencial Único Proprietário (Spam Defense)
Em conformidade com as diretrizes contra *Scaled Content Abuse* do Google:
- Analisar as páginas top 3 na SERP via `openseo:get_serp_results` ou `gb:analyze_applin_serp_competitor_gap`.
- **Exigência Inegociável no Applin:** Toda nova página DEVE conter **pelo menos 1 componente interativo ou dado exclusivo do produto**:
  - Simulador de pontuação de compatibilidade ATS (*widget de teste de currículo*).
  - Tabela ou calculadora de dados salariais reais do mercado brasileiro.
  - Checklist interativo de checagem pré-candidatura.
  - Exemplos práticos reais de antes/depois de currículos com aprovação comprovada.
- **Se a página for puramente texto opinativo/reescrita de concorrentes, o build deve ser barrado.**

### Módulo 7: Template Rígido Next.js 16 + Diff Gate
Todo conteúdo editorial segue os contratos do Applin (`src/lib/editorial/config.ts` e `src/components/editorial/`):

#### 1. Invariantes de Código e Estrutura:
* Zero binários no git (Regra 12): Imagens hospedadas no S3 e servidas via CDN:
  `https://cdn.applin.com.br/blog/articles/<slug>/cover-horizontal.webp`
* Slugs estritamente em português (Regra 14): minúsculos, separados por hífen.
* No mínimo 5 links internos contextuais inseridos no corpo do texto de artigos correlatos já existentes.
* Bloqueio rigoroso de jargões de IA proibidos no linter (`scripts/validate-blog-articles.mjs` - `BANNED_AI_PATTERNS`).
* Schema.org padronizado (`StructuredData.tsx`): `Article`, `BreadcrumbList`, `FAQPage`.

#### 2. O DIFF GATE (Proteção de Componentes):
Ao atualizar qualquer página existente, o agente deve gerar um relatório comparativo listando:
* Todos os formulários, calculadoras, tabelas, rankings, FAQs e links internos que existiam na versão anterior.
* Se a versão nova omitir qualquer componente sem justificativa expressa, a alteração é **REJEITADA AUTOMATICAMENTE**.

### Módulo 8: Cadência Editorial e Anti-Content Bomb
* Disparar dezenas de páginas de uma vez e estagnar por semanas é sinalizador de automação não confiável.
* **Governança Estrita (Regra 14):**
  - Teto diário mandatório: 3 a 5 artigos/dia (`EDITORIAL_DAILY_GENERATION_LIMIT`).
  - No fluxo orgânico contínuo: 2 a 3 publicações semanais com consistência ininterrupta.
  - Cada variação de pattern deve conter dados verdadeiramente únicos (nunca mera substituição de strings de profissões).

### Módulo 9: Auditoria Contínua do Existente (Podar, Reapontar e Silos)
Tráfego rápido reside na otimização da base já indexada:
1. **Podar (Poda Cirúrgica):**
   - Identificar páginas com 0 cliques e < 50 impressões nos últimos 90 dias via `gsc:content_decay` ou `openseo:run_site_audit`.
   - *Veto por Código:* Páginas com mais de 600 palavras NUNCA podem ser excluídas automaticamente; encaminhar para consolidação ou redirecionamento 301.
2. **Reapontar (Repointing via GSC):**
   - Identificar páginas nas posições 8 a 15 ganhando impressões para consultas secundárias de alta relevância via `gsc:quick_wins`.
   - Ajustar `H1`, `title`, `meta description` e a resposta rápida nos primeiros 100 caracteres (`heroAnswer`) para bater exatamente na consulta premiada pelo Google.
3. **Silos e Hierarquia de Hubs:**
   - Toda página deve ter papel definido (`manifest.editorial.contentRole`: `pillar` ou `satellite`).
   - Mapear para o grafo de clusters em `gb:get_applin_cluster_graph` e garantir conexão bidirecional com os Hubs em `src/lib/editorial/hubs.ts`.

---

## 3. Módulos Avançados: Autoridade e IA Search (GEO)

### Módulo 10: Rastreamento de Visibilidade em IA (GEO - Generative Engine Optimization)
O tráfego de busca por IA (ChatGPT Search, Perplexity, Gemini) não depende de meta tags especiais, mas de ser citado pelas fontes que os modelos consultam.
* Usar `openseo:get_ai_visibility_tracker`, `openseo:get_ai_visibility_sources` e `openseo:get_ai_visibility_trend` para monitorar se a marca Applin é citada para queries de carreira.
* Identificar quais listicles e referências o ChatGPT cita e mapear oportunidades de inclusão ou parcerias editoriais.

### Módulo 11: Auditoria de Autoridade e Perfil de Backlinks
* Usar `openseo:get_backlinks_overview` e `openseo:get_backlinks_profile` para inspecionar novos links recebidos e identificar domínios com links quebrados ou menções sem link.

---

## 4. Comandos e Sub-Rotinas Operacionais

### 1. `money-keywords` (Mapeamento de Oportunidades Comerciais)
1. Chamar `openseo:research_keywords` e `openseo:get_keyword_metrics`.
2. Cruzar com `gsc:quick_wins` e `gb:get_seo_opportunities`.
3. Filtrar oportunidades que se encaixam nos 9 tipos de página comerciais do Applin.
4. Mapear o padrão escalável (`[Pattern]`).
5. Exportar para `docs/seo/oportunidades-comerciais.md` com volume real do OpenSEO/GSC.

### 2. `page-brief` (Briefing com Checagem de Canibalização e SERP ao Vivo)
1. Rodar `gsc:cannibalization_check` para a keyword alvo.
2. Se já existir URL posicionada, travar criação e emitir plano de otimização da URL existente.
3. Chamar `openseo:get_serp_results` e `gb:analyze_applin_serp_competitor_gap` para analisar os 3 primeiros colocados.
4. Definir o **diferencial único obrigatório** (widget, simulador, dados proprietários).
5. Gerar o brief em `docs/seo/briefs/<slug-pt-br>.md`.

### 3. `ship-page` (Redação, Mídia CDN e Publicação via Headless CMS)
1. Reservar a pauta via `gb:create_editorial_seed` (ativa trava anti-canibalização de 72h).
2. Subir capas WebP via `gb:upload_article_media` (1200x675 e 800x800 no S3 CDN, Regra 12) com `coverAlt` descritivo em pt-BR.
3. Submeter rascunho com blocos AST e 5+ links internos contextuais via `gb:submit_hybrid_editorial_draft`.
4. Otimizar meta tags, FAQs estruturadas e H2s de alto CTR via `gb:update_blog_article`.
5. Promover para publicado chamando `gb:publish_blog_article(articleId, reviewerName)` (dispara purga On-Demand ISR imediata no Next.js).
6. Notificar o Googlebot para indexação expressa via `gb:publish_indexing_url`.
7. *Nota estrita*: NUNCA crie migrations SQL nem PRs de conteúdo manual no frontend para artigos do blog.

### 4. `weekly-seo` (Rotina Semanal de Segunda-feira)
1. Consultar `gsc` para comparar os últimos 28 dias com os 28 anteriores.
2. Chamar `openseo:get_ai_visibility_trend` para verificar rotação de citações de IA.
3. Páginas com queda de cliques:
   - Queda de posição: demanda enriquecimento de conteúdo / novo diferencial.
   - Posição estável e queda de CTR: demanda novo `<title>` magnético ou indica presença de AI Overview.
4. Páginas que subiram impressões recentemente: priorizar para otimização de CTR imediata.
5. Páginas alteradas há menos de 60 dias: rotular como "EM OBSERVAÇÃO" (não alterar antes de 60 dias).
6. Gerar relatório resumido com 5 ações táticas de alto valor comercial.

---

## 5. Tabela de Políticas e Guardrails (Matriz de Governança)

| Ação | Nível de Acesso | Política |
|---|---|---|
| Consultar métricas GSC, OpenSEO e gaps | **Livre (ALLOW)** | Execução contínua pelos agentes. |
| Pesquisas no OpenSEO (< 2.000 créditos) | **Livre (ALLOW)** | Execução normal de research. |
| Lotes no OpenSEO (> 2.000 créditos) | **Requer Confirmação** | Perguntar antes de disparar. |
| Criar rascunhos em branch / draft | **Livre (ALLOW)** | Status sempre `draft`. |
| Publicar ou atualizar página em produção | **Requer Aprovação** | Exige aprovação de PR por Genildo. |
| Mudar URL/slug com tráfego existente | **Requer Aprovação** | Exige mapeamento de redirect 301. |
| Alterar tags canonical | **Requer Aprovação** | Manter sempre `https://applin.com.br`. |
| Deletar qualquer artigo do portal | **BLOQUEADO** | Apenas decisão manual humana. |
| Comitar binários de imagem no repositório | **BLOQUEADO** | Violação da Regra 12 (usar S3/CDN). |
| Exceder o teto diário de geração | **BLOQUEADO** | Violação da Regra 14 (`EDITORIAL_DAILY_GENERATION_LIMIT`). |

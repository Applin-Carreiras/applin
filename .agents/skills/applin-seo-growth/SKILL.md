---
name: applin-seo-growth
description: Especificação proprietária de crescimento orgânico e SEO editorial do Applin. Implementa os 9 módulos essenciais de aquisição (intenção prática, patterns escaláveis, 9 tipos de páginas, SERPs vencíveis, anti-canibalização estrita via GSC, top 3 + diferencial único, templates Next.js com Diff Gate, cadência editorial controlada e poda/reapontamento/silos) utilizando a esteira serverless nativa (AWS SDK DynamoDB + S3 CDN, Google Search Console MCP e Playwright MCP) e os validadores de CI do portal.
---

# Applin Editorial & SEO Growth Engine (Serverless AWS + GSC Spec)

Esta especificação define o padrão proprietário do **Applin** (`https://applin.com.br`) para governança, planejamento, criação, otimização e proteção contra regressões de SEO e aquisição orgânica de tráfego.

Ela opera de forma autônoma e enxuta através da união do ecossistema serverless: **AWS SDK nativo** (DynamoDB + S3/CDN + SES), **Google Search Console MCP** (`gsc`), **Playwright MCP** (`playwright`), motor **Next.js 16 (App Router)** e validadores de CI do repositório.

---

## 1. Topologia da Arquitetura Editorial

A esteira opera sob um modelo de três camadas com segregação estrita de responsabilidades:

```mermaid
flowchart LR
    subgraph Brain["1. O Cérebro (Inteligência & Auditoria)"]
        GSC["MCP 'gsc' (Google Search Console Oficial)"]
        BROWSER["MCP 'playwright' (Scraping Visual & DOM ao Vivo)"]
        CLOUDFLARE["MCP 'cloudflare' (Edge Rules, DNS e Purga)"]
    end

    subgraph Core["2. Persistência & Mídia (AWS Serverless)"]
        DYNAMO["DynamoDB (applin_editorial / Free Tier)"]
        S3["AWS S3 Bucket (gb-core-blog-images)"]
        CDN["Cloudflare CDN (cdn.applin.com.br)"]
    end

    subgraph Hands["3. As Mãos (CLI & Agentes de IA)"]
        CLI_LIST["npm run blog:list"]
        CLI_MEDIA["npm run blog:upload-cover"]
        CLI_PUB["npm run blog:publish (ISR + IndexNow)"]
        VALID["Quality-Gates (verify, blog:validate)"]
    end

    Brain --> Hands
    Hands --> Core
```

### Matriz de Ferramentas e Camadas:

| Camada / Ferramenta | Responsabilidade Primária | Capacidades Utilizadas |
|---|---|---|
| **`gsc` (MCP)** | Performance Primária da Propriedade Applin | `quick_wins`, `ctr_opportunities`, `cannibalization_check`, `traffic_drops`, `content_decay`, `site_snapshot`, `inspect_url` |
| **`playwright` (MCP)** | Inspeção DOM & Auditoria Visual em Tempo Real | `browser_navigate`, `browser_snapshot`, `browser_find` |
| **`src/lib/aws/` (SDK)** | Persistência Serverless & Processamento de Mídia | `@aws-sdk/client-dynamodb` (CRUD artigos e revisões), `@aws-sdk/client-s3` + `sharp` (WebP 16:9 e 1:1), `@aws-sdk/client-ses` |
| **Esteira CLI (`scripts/`)** | Automação e Orquestração Editorial | `npm run blog:list`, `npm run blog:upload-cover`, `npm run blog:publish` |
| **BFF Next.js (`/api/`)** | Endpoints Serverless Seguros | `/api/editorial/articles`, `/api/editorial/articles/[slug]/publish`, `/api/revalidate`, `/api/editorial/indexnow` |

---

## 2. A Especificação dos 9 Módulos do Applin

### Módulo 1: Intenção Alta de Ação e Solução Real (Anti-Ego Traffic)
- **O que rejeitar:** Tráfego puramente informacional enciclopédico (*"o que é RH"*, *"origem do recrutamento"*). Traz impressões vazias no Search Console, eleva custo de crawl e gera alta taxa de rejeição.
- **O que priorizar:** Consultas com forte intenção prática, solução de problemas reais e alta retenção:
  - *"modelo de currículo para primeiro emprego pronto"*
  - *"como formatar currículo para passar na gupy"*
  - *"estrutura de currículo compatível com ats"*
  - *"alternativa ao canva para currículo sem erro de parsing"*
- **Validação de Intenção:** Se as buscas no Google forem dominadas por páginas de dicionário/Wikipédia, a pauta é descartada. Se contiver tutoriais práticos, templates, checklists ou guias aprofundados, é prioridade máxima.

### Módulo 2: Padrões Escaláveis (Patterns) de Empregabilidade
Não criar artigos soltos. Estruturar a aquisição em matrizes programáticas onde uma variável muda mantendo a mesma intenção prática:
1. `[Modelo de Currículo] para [Profissão / Cargo]` *(ex: Desenvolvedor Júnior, Advogado, Enfermeiro, Jovem Aprendiz)*.
2. `[Ferramenta Legada] vs ATS` ou `Alternativa ao [Zety / Canva / Word] para ATS`.
3. `Como passar na entrevista da [Empresa / Plataforma ATS: Gupy / Kenoby / Workable]`.
4. `Habilidades e palavras-chave para currículo de [Área de Atuação]`.

### Módulo 3: Matriz dos 9 Tipos de Página do Applin (Ordem Estrita de Produção)
A produção deve priorizar páginas com maior potencial de retenção e resolução de dores do usuário:

| Ordem | Tipo de Página | Exemplo no Applin | Justificativa de Prioridade |
|:---:|---|---|---|
| **1** | **Páginas de Alternativa** | *Alternativa ao Zety*, *Alternativa ao Canva para ATS* | Alta intenção de busca. Usuários procurando formatos livres de erro de parsing. |
| **2** | **Páginas de Comparação** | *Applin vs Modelos Tradicionais*, *PDF vs Word para leitura em ATS* | Decisão informada. Transparência técnica constrói autoridade de marca. |
| **3** | **Páginas de Compatibilidade / ATS** | *Currículo formatado para Gupy*, *Como exportar para LinkedIn* | Empresta o volume de busca das maiores plataformas de recrutamento. |
| **4** | **Páginas de Restrição / Acesso Livre** | *Modelos de currículo sem cadastro*, *Templates ATS limpos* | Atrai usuários frustrados com paywalls abusivos da concorrência. |
| **5** | **Páginas de Salário e Mercado** | *Quanto ganha desenvolvedor júnior*, *Faixa salarial operador de caixa CBO* | Alta demanda por dados reais de remuneração e atrai tráfego qualificado de contratação. |
| **6** | **Páginas de Caso de Uso** | *Currículo para transição de carreira*, *Currículo para retorno 50+* | Atende momentos de vida específicos e gera forte conexão editorial. |
| **7** | **Páginas de Problema** | *Meu currículo é rejeitado na Gupy*, *Objetivo para quem não tem experiência* | Resolve o bloqueio imediato do candidato antes dele desanimar na busca. |
| **8** | **Páginas de Métricas e ATS** | *Como sistemas ATS calculam score de aderência*, *Taxa de aprovação na Gupy* | Atrai usuários que buscam decifrar o funcionamento técnico dos robôs de RH. |
| **9** | **Páginas por Nível de Experiência** | *Currículo Estágio*, *Currículo Executivo / Diretoria* | Segmentação por senioridade e momento profissional. |

### Módulo 4: SERPs Vencíveis e Autoridade Realista
- **Anti-Head-Term:** É proibido tentar disputar termos genéricos (*"currículo"*, *"empregos"*) enquanto o domínio consolida autoridade.
- **Filtro de Viabilidade:** Priorizar termos de cauda longa onde os concorrentes atuais possuem autoridade compatível e conteúdo desatualizado.

### Módulo 5: 1 Keyword = 1 Página & Anti-Canibalização via GSC
Antes de criar qualquer slug ou artigo:
1. Executar `call_mcp_tool(ServerName="gsc", ToolName="cannibalization_check", ...)` para a keyword primária.
2. **Protocolo:**
   - Se já existe URL do Applin posicionada (mesmo em posições 8 a 30): **NÃO CRIAR NOVA PÁGINA**. Otimizar a URL existente, enriquecendo seções, FAQs e metadados.
   - Se nenhuma URL ranqueia: Criar nova página.
3. **Regra de Título e Meta:**
   - O `<title>` deve conter a palavra-chave primária no início, respeitando o limite de 60 caracteres.
   - A `meta description` deve focar 100% no clique (CTR), respondendo a dor do usuário em até 155 caracteres.

### Módulo 6: Top 3 + 1 Diferencial Único Proprietário (Spam Defense)
Em conformidade com as diretrizes contra *Scaled Content Abuse* do Google:
- Analisar as páginas concorrentes do top 3.
- **Exigência Inegociável no Applin:** Toda nova página DEVE conter **pelo menos 1 componente interativo ou dado exclusivo**:
  - Tabela comparativa ou dados salariais reais do mercado brasileiro (CBO/MTE/IBGE).
  - Checklist estruturado de checagem pré-candidatura para ATS.
  - Exemplos práticos reais de antes/depois de currículos com aprovação comprovada.
- **Se a página for puramente texto opinativo/reescrita de concorrentes, o build deve ser barrado.**

### Módulo 7: Template Rígido Next.js 16 + Diff Gate
Todo conteúdo editorial segue os contratos do Applin (`src/lib/editorial/` e `src/components/editorial/`):

#### 1. Invariantes de Código e Estrutura:
* Zero binários no git (Regra 12): Imagens hospedadas no S3 e servidas via CDN:
  `https://cdn.applin.com.br/blog/articles/<slug>/cover-horizontal.webp`
* Slugs estritamente em português: minúsculos, separados por hífen.
* No mínimo 5 links internos contextuais inseridos no corpo do texto de artigos correlatos já existentes.
* Bloqueio rigoroso de jargões de IA proibidos no linter (`scripts/validate-blog-articles.mjs` - `BANNED_AI_PATTERNS`).
* Schema.org padronizado (`StructuredData.tsx`): `Article`, `BreadcrumbList`, `FAQPage`, `HowTo`.
* Busca e Navegação: Toda funcionalidade de pesquisa (`SearchOverlay.tsx`, `/busca` e `searchArticles.ts`) DEVE filtrar estritamente por `status === "published"`, impedindo o vazamento de artigos arquivados ou podados para os usuários.

#### 2. O DIFF GATE (Proteção de Componentes):
Ao atualizar qualquer página existente, o agente deve garantir:
* Todos os formulários, calculadoras, tabelas, rankings, FAQs e links internos que existiam na versão anterior continuam preservados.
* Se a versão nova omitir qualquer componente sem justificativa expressa, a alteração é **REJEITADA AUTOMATICAMENTE**.

### Módulo 8: Cadência Editorial e Anti-Content Bomb
* Disparar dezenas de páginas de uma vez e estagnar por semanas é sinalizador de automação não confiável.
* **Governança Estrita:**
  - Teto diário mandatório: 3 a 5 artigos/dia (`EDITORIAL_DAILY_GENERATION_LIMIT`).
  - No fluxo orgânico contínuo: 2 a 3 publicações semanais com consistência ininterrupta.
  - Cada variação de pattern deve conter dados verdadeiramente únicos (nunca mera substituição de strings de profissões).

### Módulo 9: Auditoria Contínua do Existente (Podar, Reapontar, Consolidar e Silos)
Tráfego rápido reside na otimização da base já indexada:
1. **Podar (Poda Cirúrgica com HTTP 410 Gone):**
   - Identificar páginas anti-persona (fora do público maduro 45+ ou tech corporativo) ou sem tração após ciclos de teste.
   - **Protocolo de HTTP 410 (Issue #147):**
     - O catálogo ativo é mantido em **45 artigos publicados** no nicho de trabalhadores maduros e ofícios práticos.
     - Artigos podados são marcados no DynamoDB com `status: "archived"`, removendo-os do índice de busca, do `sitemap.xml` e da busca interna (`searchArticles`).
     - A rota é interceptada pelo Edge Middleware (`src/middleware.ts`), emitindo status **HTTP 410 (Gone)** com `X-Robots-Tag: noindex, nofollow` e página semântica de aviso.
2. **Consolidar (Merge & 301 Redirect - Protocolo Issue #148):**
   - Quando o GSC (`gsc:cannibalization_check`) detectar duas ou mais URLs disputando as mesmas palavras-chave na página 2 da SERP (posições 11-25):
     - **Definir a URL Líder:** A URL com melhor histórico de impressões/ranking ou maior intenção de conversão se torna o destino definitivo.
     - **Diff Gate Estrito:** Todo o conteúdo de valor da URL secundária (tabelas comparativas, modelos práticos, dados salariais e FAQs exclusivas) DEVE ser transferido e incorporado na URL líder antes de descontinuar a secundária.
     - **Redirecionamento 301 Permanente:** Cadastrar o par secundário -> líder em `next.config.ts` e `src/lib/seo/redirects.ts`. Proibido gerar chains ou loops (`npm run validate:redirects`).
     - **Higienização de Links Internos:** Atualizar todas as âncoras e `relatedArticleIds` no DynamoDB para apontar diretamente para a URL líder.
3. **Reapontar (Repointing via GSC):**
   - Identificar páginas nas posições 8 a 15 ganhando impressões para consultas secundárias de alta relevância via `gsc:quick_wins`.
   - Ajustar `H1`, `title`, `meta description` e a resposta rápida nos primeiros 100 caracteres (`heroAnswer`) para bater exatamente na consulta premiada pelo Google.
4. **Silos e Hierarquia de Hubs:**
   - Toda página deve ter papel definido (`contentRole`: `pillar` ou `satellite`).
   - Mapear para o grafo de clusters e garantir conexão bidirecional com os 5 Hubs temáticos em `src/lib/editorial/hubs.ts`.

---

## 3. Sub-Rotinas Operacionais com AWS SDK

### 1. Pesquisa & Anti-Canibalização
1. Rodar `gsc:cannibalization_check` para a keyword alvo.
2. Se já existir URL posicionada, travar criação e planejar otimização da URL existente.
3. Analisar o top 3 da SERP e definir o **diferencial único obrigatório** (dados CBO/MTE, comparativos práticos, checklist).

### 2. Upload de Imagem de Capa (S3 + Cloudflare CDN)
1. Salvar a imagem temporária localmente (`.png` ou `.jpg`).
2. Executar o script de upload com descrição SEO:
   ```bash
   npm run blog:upload-cover -- --slug <slug-do-artigo> --file <caminho-da-imagem> --alt "Descrição rica para o Google Imagens"
   ```
3. O script gera os WebPs 16:9 (`cover-horizontal.webp`) e 1:1 (`cover-square.webp`), envia para o bucket S3 e vincula os metadados no DynamoDB.

### 3. Publicação, Purga ISR e IndexNow
1. Executar a publicação pelo script oficial:
   ```bash
   npm run blog:publish -- <slug-do-artigo> --reviewer "Genildo Burgos"
   ```
2. O script:
   - Altera o status para `published` no DynamoDB;
   - Salva o snapshot histórico de revisão (`REVISION#<slug>`);
   - Purga o cache ISR na Vercel (`/blog/<slug>`, `/blog`, `/sitemap.xml`);
   - Envia o ping automático para o IndexNow (Google/Bing/Yandex).

### 4. Protocolo de Reindexação e Desindexação em Lote (IndexNow & Google Indexing API)
Após fusões de artigos (301) ou podas técnicas (410):
1. Executar o script de reindexação e purga em lote:
   ```bash
   npm run seo:reindex -- --revalidate
   ```
2. O script:
   - Despacha o lote de URLs ativas e o `sitemap.xml` para a API do IndexNow (`https://api.indexnow.org/IndexNow`);
   - Realiza purga On-Demand de cache ISR na Vercel (tags `blog-feed`, `news-feed`, `sitemap-news` e paths individuais);
   - Suporta flags como `--dry-run`, `--host <custom_host>`, `--target <prod|dev|all>` e URLs customizadas.
3. Submeter lote via MCP `gsc` (`submit_batch` com `URL_UPDATED` para páginas enriquecidas e `URL_DELETED` para URLs podadas).
   > [!NOTE] As ferramentas `submit_batch`, `submit_url`, `submit_sitemap` e `cannibalization_check` possuem autorização direta para a propriedade do Applin. A ferramenta `inspect_url` exige escopo OAuth de inspeção individual específico.
4. Auditar o sitemap ao vivo via MCP `playwright`:
   - Navegar para `https://dev.applin.com.br/sitemap.xml` (ou produção).
   - Executar `browser_evaluate` com `{ function: "() => ({ totalUrls: (document.body.innerText.match(/<loc>/g) || []).length, hasPruned: document.body.innerText.includes('slug-podado') })" }` para garantir contagem exata e ausência de resíduos.

### 5. Auditoria Semanal via GSC
1. Consultar `gsc:quick_wins` para comparar os últimos 28 dias com os 28 anteriores.
2. Páginas com queda de cliques:
   - Queda de posição: demanda enriquecimento de conteúdo / novo diferencial.
   - Posição estável e queda de CTR: demanda novo `<title>` magnético ou indica presença de AI Overview.
3. Páginas que subiram impressões recentemente: priorizar para otimização de CTR imediata.

---

## 4. Tabela de Políticas e Guardrails (Matriz de Governança)

| Ação | Nível de Acesso | Política |
|---|---|---|
| Consultar métricas GSC e inspeção de URLs | **Livre (ALLOW)** | Execução contínua pelos agentes. |
| Criar rascunhos em DynamoDB / draft | **Livre (ALLOW)** | Status sempre `draft`. |
| Publicar ou atualizar página em produção | **Requer Aprovação** | Exige revisão e aprovação por Genildo. |
| Mudar URL/slug com tráfego existente | **Requer Aprovação** | Exige mapeamento de redirect 301. |
| Alterar tags canonical | **Requer Aprovação** | Manter sempre `https://applin.com.br`. |
| Deletar qualquer artigo do portal | **BLOQUEADO** | Apenas decisão manual humana. |
| Comitar binários de imagem no repositório | **BLOQUEADO** | Violação da Regra 12 (usar S3/CDN). |
| Exceder o teto diário de geração (3-5/dia) | **BLOQUEADO** | Previne penalização por conteúdo automatizado. |

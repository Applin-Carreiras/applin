---
name: applin-editorial-pipeline
description: Pipeline de produção editorial ponta a ponta do Applin. Orquestra backlog do Notion, pesquisa de gaps de concorrentes via web, redação aprofundada (>2.000 palavras, blocos AST, sem jargões de IA), geração de imagem de capa e upload WebP no S3/CDN, persistência no DynamoDB com auditoria de revisões, sincronização de esteira e quality gates (CI), deploy na Vercel e indexação imediata via GSC Indexing API e IndexNow.
---

# Applin Editorial Pipeline (Runbook de Alta Performance & AWS Serverless)

Este skill define o **fluxo operacional padrão e acelerado** para criação, ilustração, auditoria, publicação, deploy e indexação de artigos editoriais no portal **Applin** (`https://applin.com.br`).

Ele unifica a esteira editorial ao ecossistema **AWS Serverless Headless CMS** (DynamoDB + S3 público + Cloudflare CDN) em **8 etapas determinísticas**.

### Posicionamento Editorial 3.0 & Autoria Híbrida
* **Escopo Temático:** além de guias práticos de currículo/ATS/WhatsApp/Ofícios, o Applin Carreiras cobre **Carreira, Mercado & Dados do Brasil (IBGE/Caged/BCB), Negócios & MEI e Direitos & Dinheiro (CLT/INSS/FGTS)** em tom sóbrio, conservador e sem anglicismos.
* **Autoria Híbrida:** use **`Applin Editorial`** (`Organization`) para notícias rápidas e boletins; use autores nominais (`Person`: `Genildo Burgos`, `Marina Vieira`, `Camila Rocha`) para análises aprofundadas, legislação e comparações estratégicas.
* **Interlinkagem 3.0:** sempre que o guia tratar de salário, desemprego, inflação ou MEI, inclua links contextuais para `/indicadores/[slug]` e `/ferramentas/[slug]`.

---

## ⚡ 1. Infraestrutura Serverless & Credenciais

### Recursos AWS em Produção:
* **Tabela DynamoDB Principal:** `applin_editorial` (ou `gb-core-editorial-posts-prod-genildoburgos` dependendo da região).
* **Bucket S3 Público (Imagens/Mídias):** `gb-core-blog-images-public-prod-genildoburgos`.
* **CDN Pública Global:** `https://cdn.applin.com.br`.
* **Single-Table Design & Chaves DynamoDB:**
  * Partition Key (`PK`): `ARTICLE#<slug>` (ou legado `POST#<slug>`).
  * Sort Key (`SK`): `METADATA`.
  * Snapshot de Auditoria: `PK: ARTICLE#<slug>`, `SK: REV#<timestamp>#<uuid>`, `GSI1_PK: REVISION#<slug>`.
  * Índice de Status: `GSI1_PK: STATUS#published | STATUS#archived | STATUS#draft`, `GSI1_SK: <ISO_TIMESTAMP>`.
  * Índice de Cluster: `GSI2_PK: CLUSTER#<cluster>`, `GSI2_SK: <ISO_TIMESTAMP>`.

### One-Liner de Sincronização de Credenciais:
Se o ambiente local não tiver as variáveis da AWS no `.env.local`, execute o comando abaixo para puxar as credenciais de produção da Vercel:

```bash
npx --yes vercel env pull .env.local --yes --environment=production
```

---

## 🗺️ 2. Mapa das 8 Etapas do Pipeline Editorial

```mermaid
flowchart TD
    A["1. Notion Backlog & GSC Check"] --> B["2. Pesquisa de Gaps na Web (Top 3)"]
    B --> C["3. Redação Long-Form (>2.000 palavras)"]
    C --> D["4. Imagem de Capa & Upload S3/CDN"]
    D --> E["5. Gravação no DynamoDB (npm run blog:save)"]
    E --> F["6. Quality Gates & Sincronização Local"]
    F --> G["7. Deploy Vercel Produção"]
    G --> H["8. Indexação Imediata (GSC & IndexNow)"]
```

---

## 📋 3. Execução Passo a Passo

### Etapa 1: Consulta ao Backlog no Notion, Validação de Palavra e Anti-Canibalização
* **Database do Notion:** `cc159d98-f5a4-4980-854d-3649297a3c04` ("Controle Editorial — Plano de 50 Artigos").
* **Consulta via MCP Notion:**
  ```json
  call_mcp_tool(
    ServerName="notion-mcp-server",
    ToolName="API-post-search",
    Arguments={
      "query": "termo ou número do artigo",
      "filter": { "value": "page", "property": "object" }
    }
  )
  ```
* **Validação de Demanda Real via OpenSEO (MCP `openseo`):**
  ```json
  call_mcp_tool(
    ServerName="openseo",
    ToolName="research_keywords",
    Arguments={
      "projectId": "13b13e68-b7b0-47cf-9a4f-282a32542340",
      "query": "palavra-chave primária"
    }
  )
  ```
* **Checagem Anti-Canibalização no Search Console (MCP `gsc`):**
  ```json
  call_mcp_tool(
    ServerName="gsc",
    ToolName="cannibalization_check",
    Arguments={ "query": "palavra-chave primária" }
  )
  ```
  * Se já houver URL do Applin posicionada na SERP para a consulta: **Não crie novo artigo**. Otimize a URL existente.
  * Se não houver: Prossiga com o novo slug.

---

### Etapa 2: Pesquisa de Dados Próprios (CDN), Concorrentes na SERP (OpenSEO) e Análise de Gaps
Antes de buscar estatísticas genéricas na web, acione a skill **`applin-data-intelligence`** para consultar `https://cdn.applin.com.br/dados/manifesto.json` e verificar se já existem estudos próprios, séries históricas e gráficos PNG prontos na CDN para enriquecer o artigo com dados originais e links oficiais E-E-A-T.

Em seguida, use o MCP do OpenSEO para extrair o Top 10 da SERP e identificar lacunas dos concorrentes:

```json
call_mcp_tool(
  ServerName="openseo",
  ToolName="get_serp_results",
  Arguments={
    "projectId": "13b13e68-b7b0-47cf-9a4f-282a32542340",
    "query": "palavra-chave primária"
  }
)
```

**O que mapear nos concorrentes:**
1. O que eles cobrem bem (estrutura padrão, definições básicas).
2. **O que eles NÃO escreveram (Gaps Críticos)**:
   - Falta de exemplos para cargos operacionais, chão de fábrica, transporte, atendimento ou serviços (CBO).
   - Como os algoritmos ATS (Gupy, Kenoby, Workable) realmente pontuam o texto (substantivos e ferramentas técnicas vs adjetivos de autoavaliação).
   - Scripts de abordagem direta e envio de currículo por WhatsApp prontos para copiar e colar.
   - Scripts de entrevista comportamental (Método STAR) sem números fictícios.
   - Normas técnicas e regulatórias do mercado brasileiro (NR-10, NR-12, NR-35, CLT).

---

### Etapa 3: Redação Long-Form e Diretrizes de Qualidade (>2.000 Palavras)
Todo artigo deve atingir entre **2.000 e 3.500 palavras**, estruturado com a seguinte anatomia padrão de 12 seções:

1. **Resposta Rápida (Hero Answer):** 35 a 60 palavras, dados objetivos sem rodeios (otimizado para *Featured Snippet*).
2. **O Grande Mito do Mercado:** Desconstrução de conselhos rasos da internet com argumentos éticos e práticos.
3. **Mecânica Técnica de Algoritmos ATS / IA:** Explicação sobre densidade de palavras-chave, substantivos de processos e ferramentas.
4. **Framework Proprietário Applin:** Metodologia própria nomeada (ex: *As 5 Moedas Não Numéricas*, *Matriz de 3 Pilares*).
5. **Fórmula Sintática Prática:** Regra gramatical de escrita de tópicos para o candidato aplicar.
6. **Matriz Exaustiva Antes vs. Depois:** Comparativo prático em pelo menos 6 setores (Administrativo, Logística, Atendimento, Serviços Gerais, Técnico/Manutenção, Vendas).
7. **Defesa em Entrevista (Método STAR):** Script realista com diálogo simulado entre recrutador e candidato.
8. **5 Perguntas de Autodiagnóstico:** Perguntas reflexivas para destravar experiências invisíveis.
9. **Erros Fatais a Evitar:** 4 armadilhas comuns explicadas com profundidade.
10. **Checklist Pré-Envio:** Caixa de checagem prática com itens claros.
11. **FAQ Estruturado:** Mínimo de 4 perguntas com respostas completas.
12. **Fontes Oficiais:** CBO/MTE, Harvard FAS Career Services, ABRH Brasil e normas regulamentadoras.

**Guardrails de Redação:**
* **Métricas Editoriais de Legibilidade & GEO (Padrão Yoast / Semrush / RH Pra Você):**
  * **Voz Passiva $\le$ 10% (Voz Ativa $\ge$ 90%):** Frases diretas com o sujeito executando a ação.
  * **Palavras de Transição $\ge$ 25% (Ideal 30% a 40%):** Conectivos lógicos amarrando as frases (*portanto, além disso, dessa forma, no entanto, por exemplo*).
  * **Ritmo Médio de Frases (18 a 25 palavras):** Proibido frases labirínticas acima de 30 palavras que asfixiam o leitor no celular.
  * **GEO (Generative Engine Optimization):** Hero Answer atômica (35-55 palavras), código CBO oficial e frameworks nomeados para citação direta por ChatGPT, Perplexity e Gemini.
  * **Ineditismo Absoluto & Zero Menção Comercial:** Conteúdo 100% exclusivo e focado em utilidade pública.
  *(Consulte o manual: `.agents/skills/applin-humanized-content/references/editorial-readability-geo-metrics.md`)*
* **Zero Jargões de IA:** O linter (`scripts/validate-blog-articles.mjs`) bloqueia frases como *"no cenário atual"*, *"divisor de águas"*, *"de suma importância"*, *"navegar pelas complexidades"*, *"sem mais delongas"*.
* **Categoria Válida (Obrigatória):** `'Carreira & Nichos'`, `'Currículo ATS'`, `'Experiência profissional'`, `'Formatação & Modelos'`, `'Formatação e legibilidade'`, `'Gupy & Plataformas'`, `'Otimização & IA'`, `'Palavras-chave'`, `'Profissões e ofícios'`, `'Profissionais 50+''`, `'Retorno ao mercado'`.
* **Zero IDs Órfãos em `relatedArticleIds`:** Todo ID deve ser um UUID ativo e existente no acervo.
* **Interlinkagem Natural com Ferramentas Gratuitas:** Sempre que o artigo abordar rescisão/CLT, salário/holerite, envio por WhatsApp ou objetivo de currículo, insira **1 link inline natural** (`[texto âncora](/ferramentas/<slug>)`) em um parágrafo explicativo onde a intenção de uso acontece (máximo 2 em guias longos; nunca dentro de `heading` ou caixas copiáveis).
* **Sincronização no Notion:** Atualize o Briefing do Notion via `API-update-page-markdown` com o conteúdo completo aprovado.

---

### Etapa 4: Curadoria Visual, Imagem de Capa e Upload S3/CDN
> Consulte o manual detalhado em `.agents/skills/applin-editorial-images/SKILL.md`.

1. **Busca de Fotojornalismo Aberto (Agência Brasil, EBC, Wikimedia Commons):**
   ```bash
   npm run blog:search-image -- "<termo de busca>" --slug "<slug-do-artigo>" --limit 5
   ```
2. **Upload Automatizado no S3 + Cloudflare CDN (com Metadados E-E-A-T):**
   * Usando URL remota encontrada pela busca:
     ```bash
     node scripts/editorial-upload-cover.mjs \
       --slug "<slug-do-artigo>" \
       --url "<url-da-foto-em-alta>" \
       --alt "<Descricao rica para SEO e acessibilidade>" \
       --photographer "<Nome do Fotografo>" \
       --provider "<Agência Brasil | Wikimedia Commons>" \
       --source-url "<Link da pagina oficial da foto>"
     ```
   * Ou usando arquivo local:
     ```bash
     npm run blog:upload-cover -- --slug <slug-do-artigo> --file "<caminho-local-da-imagem>" --alt "<Descricao>"
     ```
   * O script processa a imagem com `sharp` para WebP 16:9 (1200×675) e 1:1 (800×800), envia diretamente para o bucket S3 público `gb-core-blog-images-public-prod-genildoburgos` e atualiza o DynamoDB com créditos clicáveis.
   * URLs canônicas resultantes:
     - `https://cdn.applin.com.br/blog/articles/<slug>/cover-horizontal.webp`
     - `https://cdn.applin.com.br/blog/articles/<slug>/cover-square.webp`

3. **Geração por IA (Apenas quando não houver foto de arquivo aberta):**
   * Use o subagente `image-generator` com prompt documental realista (veja template em `applin-editorial-images`). Proibido visual 3D plastificado ou cartazes com texto.

---

### Etapa 5: Gravação no DynamoDB via CLI (`npm run blog:save`)
Crie um arquivo JSON com a estrutura do artigo (veja o modelo em `references/article-template.json`) e execute:

```bash
npm run blog:save -- <caminho-do-json> --publish --reviewer "Genildo Burgos"
```

O comando:
* Valida todas as regras de categorias, clusters, URLs e jargões de IA.
* Grava o registro principal com `PK: ARTICLE#<slug>` e `SK: METADATA`.
* Cria o snapshot auditado em `PK: ARTICLE#<slug>` e `SK: REV#...` com GSI `REVISION#<slug>`.
* Dispara revalidação On-Demand de cache ISR na Vercel e notifica IndexNow.

---

### Etapa 6: Quality Gates e Sincronização da Esteira Local
Após a gravação no DynamoDB, atualize o snapshot local e valide todos os contratos de CI:

```bash
# 1. Atualizar registro local
npm run blog:sync

# 2. Executar checagens de integridade
npm run blog:sync -- --check
npm run blog:validate
npm run validate:links
npm run validate:redirects
npm test
npm run typecheck
npm run lint
```
> [!IMPORTANT]
> `registry.generated.ts` é gerado automaticamente pelo `npm run blog:sync`. Nunca edite esse arquivo manualmente.

---

### Etapa 7: Deploy em Produção na Vercel & Verificação Edge
1. **Commit e Push:**
   ```bash
   git add .gitignore scripts/ src/lib/editorial/registry.generated.ts
   git commit -m "feat(editorial): publica artigo <slug-do-artigo>"
   git push origin developer
   ```
2. **Deploy Imediato na Vercel (Produção):**
   ```bash
   npx --yes vercel deploy --prod
   ```
3. **Verificação da Página ao Vivo:**
   * Validar HTTP 200: `fetch("https://applin.com.br/blog/<slug>")`.
   * Validar inclusão no sitemap: `fetch("https://applin.com.br/sitemap.xml")`.

---

### Etapa 8: Indexação Imediata e Fechamento no Notion
1. **Notificação ao Google via Indexing API (MCP `gsc`):**
   ```json
   call_mcp_tool(
     ServerName="gsc",
     ToolName="submit_url",
     Arguments={
       "action": "URL_UPDATED",
       "url": "https://applin.com.br/blog/<slug-do-artigo>"
     }
   )
   ```
2. **Atualização do Card no Notion (MCP `notion-mcp-server`):**
   ```json
   call_mcp_tool(
     ServerName="notion-mcp-server",
     ToolName="API-patch-page",
     Arguments={
       "page_id": "<notion-page-id>",
       "properties": {
         "Status": { "select": { "name": "Publicado" } },
         "Próxima ação": { "select": { "name": "Monitorar" } },
         "URL publicada": { "url": "https://applin.com.br/blog/<slug-do-artigo>" }
       }
     }
   )
   ```

3. **Inspeção de URL e Envio IndexNow via OpenSEO (MCP `openseo`):**
   ```json
   call_mcp_tool(
     ServerName="openseo",
     ToolName="inspect_urls",
     Arguments={
       "projectId": "13b13e68-b7b0-47cf-9a4f-282a32542340",
       "urls": ["https://applin.com.br/blog/<slug-do-artigo>"]
     }
   )
   ```

---

## 🎯 4. Matriz de Comandos da Esteira Editorial

| Ação | Comando CLI / MCP |
|---|---|
| Puxar credenciais da AWS/Vercel | `npx --yes vercel env pull .env.local --yes --environment=production` |
| Listar artigos do acervo DynamoDB | `npm run blog:list -- --status published --limit 20` |
| Pesquisar palavra e concorrência na SERP | `call_mcp_tool(ServerName="openseo", ToolName="research_keywords" \| "get_serp_results", ...)` |
| Upload e conversão WebP de capa | `npm run blog:upload-cover -- --slug <slug> --file <arquivo> --alt "<alt>"` |
| Salvar e publicar artigo no DynamoDB | `npm run blog:save -- <payload.json> --publish` |
| Regenerar registro local de fallback | `npm run blog:sync` |
| Validação completa de CI | `npm run blog:sync -- --check && npm run blog:validate && npm test` |
| Deploy direto em produção | `npx --yes vercel deploy --prod` |
| Submissão ao Google Search Console | `call_mcp_tool(ServerName="gsc", ToolName="submit_url", ...)` |
| Auditoria e Inspeção de URL | `call_mcp_tool(ServerName="openseo", ToolName="inspect_urls", ...)` |

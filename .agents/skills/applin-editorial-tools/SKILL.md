---
name: applin-editorial-tools
description: Guia definitivo para criação, SEO técnico, marcação estruturada Schema.org (WebApplication + Wikidata/GEO) e interlinkagem contextual das ferramentas gratuitas do Applin (/ferramentas) ao longo dos artigos do portal. Ative ao adicionar citações de ferramentas em artigos, criar novas ferramentas ou auditar JSON-LD, Wikidata e interlinkagem.
---

# Applin Editorial Tools: Interlinkagem, Wikidata & SEO Técnico

Especificação canônica para integrar as **ferramentas gratuitas do Applin** (`/ferramentas/*`) ao ecossistema editorial do portal (`https://applin.com.br`), maximizando tempo de permanência, páginas por sessão e autoridade semântica (Entity-First SEO / GEO) sem comprometer a legibilidade do artigo.

---

## 1. Inventário Canônico das Ferramentas Ativas

Definidas em `src/lib/editorial/tools.ts` (`EDITORIAL_TOOLS`):

| Slug (`/ferramentas/<slug>`) | Nome | Categoria | Artigo Pilar (`targetArticleSlug`) |
|---|---|---|---|
| `gerador-curriculo-ats` | Gerador de Currículo ATS Grátis (PDF e Word) *(Destaque)* | `curriculo-ats` | `curriculo-para-servicos-gerais` |
| `analisador-curriculo` | Analisador de Currículo Grátis | `curriculo-ats` | `alternativa-ao-canva-para-curriculo-ats` |
| `calculadora-rescisao-clt` | Calculadora de Rescisão Trabalhista CLT | `direitos-trabalhistas` | `guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt` |
| `calculadora-seguro-desemprego` | Calculadora de Seguro-Desemprego Grátis | `direitos-trabalhistas` | `seguro-desemprego-2027-regras-valores-como-pedir` |
| `calculadora-salario-liquido-clt` | Calculadora de Salário Líquido CLT | `direitos-trabalhistas` | `guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt` |
| `gerador-mensagem-whatsapp` | Gerador de Mensagem de WhatsApp para Vagas | `comunicacao-whatsapp` | `como-enviar-curriculo-pelo-whatsapp` |
| `gerador-objetivo-curriculo` | Gerador de Objetivo Profissional | `curriculo-ats` | `curriculo-para-servicos-gerais` |

---

## 2. Protocolo de Inserção nos Artigos (UX + SEO)

A arquitetura do Applin combina **duas camadas complementares** de exposição sem poluir a leitura corrida (WCAG 2.2 AAA):

### 2.1 Camada 1 — Citação Inline no Corpo do Artigo (Maior CTR)
* **Onde inserir:** Exclusivamente dentro de blocos `paragraph` (`contentBlocks`) no exato momento em que o leitor entende um conceito e surge a intenção prática de uso (ex.: após explicar como calcular verbas ou como escrever o objetivo do currículo).
* **Formato AST:** Markdown padrão `[texto âncora descritivo](/ferramentas/<slug>)`, que o `BlogBlockRenderer` converte automaticamente em `BlogInlineLink`.
* **Quantidade:** **1 link natural por artigo** (máximo 2 em guias longos acima de 2.500 palavras que cubram duas ferramentas distintas).
* **Proibições estritas:**
  * **Nunca** inserir links dentro de `heading` (`H2`/`H3`).
  * **Nunca** inserir links dentro de caixas copiáveis (`BlogExampleBox` ou `WhatsAppMessageCopyBox`), pois o leitor copia o texto para colar no currículo ou WhatsApp.
  * **Nunca** injetar cards flutuantes (`contextualToolSlot`) no meio dos parágrafos do `BlogBlockRenderer`.
  * **Nunca** usar jargões em inglês no texto âncora (*"tool"*, *"app"*, *"template"*). Use português claro e acolhedor (*"use nosso gerador gratuito de objetivo profissional"*, *"simule os valores na calculadora de rescisão CLT"*).

### 2.2 Camada 2 — Callout Contextual no Rodapé do Artigo (Pós-Leitura)
* Gerenciado automaticamente por `BlogArticleLayout.tsx` via `getContextualLinks(post, []).tool` (`src/lib/editorial/interlinking.ts`) + `<ContextualArticleCallout variant="tool" />`.
* Fica posicionado **após o texto principal e antes de `RelatedBlogPosts`**, acompanhado do link *"Ver todas as ferramentas gratuitas →"* (`/ferramentas`).
* **Regras de resolução em `resolveContextualTool`:**
  * `rescisao|demissao|aviso-previo|fgts|clt|trabalhista` → `calculadora-rescisao-clt`
  * `salario|liquido|inss|irrf|holerite|contracheque|desconto` → `calculadora-salario-liquido-clt`
  * `whatsapp|mensagem|recrutador|entrevista|contato|abordagem` → `gerador-mensagem-whatsapp`
  * Revisão, erros ou legibilidade do currículo → `analisador-curriculo` em guias, sem duplicar um link existente.
  * Fallback padrão (currículo/objetivo) → `gerador-objetivo-curriculo`

### 2.3 Camada 3 — Loop de Ferramentas Pós-Resultado (`ToolNextStepsCard`)
* Configurado de forma centralizada em `TOOL_NEXT_STEPS` (`src/lib/editorial/tools.ts`) e renderizado por `src/components/editorial/tools/ToolNextStepsCard.tsx` logo abaixo do resultado gerado nas ferramentas ativas.
* Exibe **2 botões contextuais** (1 ferramenta complementar + 1 guia 2027) e, na `calculadora-rescisao-clt`, um link discreto complementar para abertura gratuita de MEI no Gov.br.

---

## 3. Schema.org JSON-LD & Ontologia Wikidata (GEO)

Toda marcação estruturada das ferramentas vive em `src/components/seo/StructuredData.tsx` e `src/lib/seo/wikidataTaxonomy.ts`.

### 3.1 Entidades Wikidata Canônicas (`TOOL_WIKIDATA_ABOUT`)
O portal Applin possui identidade verificada no Wikidata (**`Q142264642`**). Cada ferramenta e artigo relacionado deve declarar suas entidades em `about` com `sameAs`:

| Ferramenta / Tópico | Entidade (`Thing`) | Wikidata QID | URL `sameAs` |
|---|---|---|---|
| Hub `/ferramentas` | Currículo, CLT, Emprego | `Q186649`, `Q5163172`, `Q656365` | `https://www.wikidata.org/wiki/Q186649` (etc.) |
| `calculadora-rescisao-clt` | Consolidação das Leis do Trabalho; Direito do trabalho | `Q4886861`, `Q29485` | `https://www.wikidata.org/wiki/Q4886861`, `.../Q29485` |
| `calculadora-salario-liquido-clt` | Consolidação das Leis do Trabalho; Direito do trabalho | `Q4886861`, `Q29485` | `https://www.wikidata.org/wiki/Q4886861`, `.../Q29485` |
| `gerador-mensagem-whatsapp` | WhatsApp; Emprego | `Q28913988`, `Q650462` | `https://www.wikidata.org/wiki/Q28913988`, `.../Q650462` |
| `gerador-objetivo-curriculo`, `gerador-curriculo-ats` e `analisador-curriculo` | Curriculum vitae; Applicant Tracking System | `Q186649`, `Q4781462` | `https://www.wikidata.org/wiki/Q186649`, `.../Q4781462` |

* **Para os artigos que citam as ferramentas:** Garanta que `tags` do artigo no DynamoDB incluam os termos mapeados em `WIKIDATA_TOPIC_TAXONOMY` (ex.: `clt`, `direitos-trabalhistas`, `whatsapp`, `curriculo`, `curriculo-ats`), para que `buildBlogPostingStructuredData` gere automaticamente o `about` do `BlogPosting` alinhado às entidades da ferramenta.

### 3.2 Regras Rígidas de JSON-LD (`buildToolSchema` e `buildToolsHubSchema`)
* **Hub `/ferramentas`:** `CollectionPage` (`#collection`) + `BreadcrumbList` + `Organization` + `WebSite`.
* **Página da ferramenta `/ferramentas/[slug]`:**
  * `WebPage` (`#webpage`) com `mainEntity: { "@id": "...#app" }` e `about` (Wikidata).
  * `WebApplication` (`#app`) com `applicationCategory: "BusinessApplication"`, `operatingSystem: "All"`, `isAccessibleForFree: true`, `publisher: { "@id": "https://applin.com.br/#organization" }`, e `about` (Wikidata).
  * `BreadcrumbList` de 3 níveis (`Início` → `Ferramentas Gratuitas` → `<Nome da Ferramenta>`).
  * `FAQPage` (`#faq`) quando `getToolFaqItems(tool.slug)` retornar perguntas.
* **Invariante Proibida (Zero Comercial):** Jamais emitir `SoftwareApplication` com `AggregateOffer`, `offers`, `price` ou `priceCurrency`. O validador `src/components/seo/StructuredData.tools.test.ts` bloqueia qualquer regressão comercial.

---

## 4. Checklist para Publicar Nova Ferramenta ou Atualizar Artigos

### Ao atualizar artigos com links de ferramentas:
1. Edite os `contentBlocks` no DynamoDB e publique via `node scripts/editorial-save-article.mjs <payload.json> --publish --summary "..."`.
2. Sincronize o snapshot local: `npm run blog:sync`.
3. Valide links internos e integridade:
   ```bash
   npm run blog:sync -- --check
   npm run blog:validate
   npm run validate:links
   ```

### Ao criar uma nova ferramenta em `/ferramentas/[slug]`:
1. Cadastre a ferramenta em `EDITORIAL_TOOLS` (`src/lib/editorial/tools.ts`) apontando `targetArticleSlug` para o guia pilar correspondente.
2. Mapeie o `slug` em `TOOL_WIKIDATA_ABOUT` (`src/components/seo/StructuredData.tsx`) com QIDs reais verificados do Wikidata.
3. Atualize `resolveContextualTool` em `src/lib/editorial/interlinking.ts` para que artigos relacionados passem a exibir a nova ferramenta no rodapé.
4. Garanta canonical absoluto `https://applin.com.br/ferramentas/<slug>` e inclusão no `src/app/sitemap.ts`.
5. Rode os testes específicos e de SEO:
   ```bash
   npx vitest run src/components/seo/StructuredData.tools.test.ts src/lib/editorial/interlinking.test.ts src/lib/editorial/tools.test.ts src/app/\(pt\)/\(editorial\)/ferramentas/ferramentas.test.tsx
   npm run validate:links
   ```

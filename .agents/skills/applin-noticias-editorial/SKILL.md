---
name: applin-noticias-editorial
description: Pipeline dedicado à editoria de Notícias (/noticias e /noticias/[slug], type="news", /news-sitemap.xml) na branch feat/noticias-editorial-hub. Orquestra descoberta via applin-data-intelligence (CDN), conferência de PDF oficial e LGPD, fotojornalismo real via applin-editorial-images, links E-E-A-T, flywheel para guias do /blog e publicação no DynamoDB.
---

# Applin Notícias Editorial (`type: "news"` — `/noticias`)

Este guia complementa o [`applin-editorial-pipeline`](../applin-editorial-pipeline/SKILL.md) (focado em guias *long-form* `/blog`) e define o fluxo oficial da editoria **`/noticias`**, **`/noticias/[slug]`** e **`/news-sitemap.xml`**.

---

## 1. Quando Usar Esta Skill vs. `/blog`

* **Use `applin-noticias-editorial` (`type: "news"`):**
  * Processos seletivos, editais municipais, mutirões de emprego, cursos gratuitos de qualificação (via Querido Diário ou órgãos oficiais).
  * Variações recentes de busca ou mercado de trabalho com `status_frescor: "fresco_noticia_rapida"` na CDN.
  * Atualizações datadas de salário mínimo, CLT, INSS, seguro-desemprego, PIS/PASEP e MEI.
* **Use `applin-editorial-pipeline` (`type: "article"` / `/blog`):**
  * Guias aprofundados evergreen (>2.000 palavras) e estudos completos de Digital PR.

---

## 2. Fluxo Operacional em 6 Etapas

### Etapa 1: Descoberta & Trava Temporal (`applin-data-intelligence`)
1. Consulte `https://cdn.applin.com.br/dados/manifesto.json` e `https://cdn.applin.com.br/dados/noticias_rapidas_querido_diario.json`.
2. Valide `status_frescor === "fresco_noticia_rapida"` e `hoje < valido_para_noticia_ate`.
3. Se a pauta vier do Querido Diário, **abra e confira o `url_pdf_oficial`** para confirmar:
   * Se o prazo de inscrição ou convocação ainda está aberto;
   * Requisitos, cidade/órgão, quantidade de vagas/cargos e onde se inscrever.

### Etapa 2: Engenharia de Título, SEO & Redação Factual (`applin-strategic-titles` + `applin-seo-growth`)
* **Título & SEO (obrigatório seguir `applin-strategic-titles`):**
  * **52 a 60 caracteres** (máximo 63, para não truncar no Google News/Discover);
  * **Palavra-chave/entidade principal à esquerda** (ex.: cidade/órgão ou termo de busca + dado real);
  * **Zero clickbait:** todo número, prazo ou região no título deve estar comprovado no lide.
* **Anti-Canibalização (`applin-seo-growth`):** cheque via `gsc:cannibalization_check` se já existe notícia/guia idêntico ranqueando antes de criar novo slug.
* **Formato objetivo (500 a 1.000 palavras):**
  1. **Lide direto (40–60 palavras):** *o quê, quem, onde, quando e prazo* logo no primeiro parágrafo.
  2. **Serviço prático:** requisitos, documentos necessários e passo a passo oficial de inscrição/consulta.
  3. **Dados e Gráfico (quando aplicável):** incorpore o PNG de `https://cdn.applin.com.br/dados/charts/...` se a notícia se apoiar em estudo da CDN.
  4. **Bloco de Fontes Oficiais (E-E-A-T obrigatório):** link clicável para `url_pdf_oficial` / `.gov.br` / `rastreabilidade.fontes_links` + atribuição **CC BY 4.0** quando usar Querido Diário.
* **Proibições:** nunca copiar texto jurídico bruto do Diário Oficial sem contextualizar e nunca publicar nomes completos ou documentos pessoais (LGPD).

### Etapa 3: Imagem de Capa Obrigatória (`applin-editorial-images`)
Toda notícia precisa de fotojornalismo real (nunca use capa de IA plástica, card roxo com texto ou Pinterest):
```bash
npm run blog:search-image -- "<termo brasileiro, ex: atendimento trabalhador brasil>" --slug "<slug-da-noticia>" --limit 5
```
Suba a foto aprovada com `npm run blog:upload-cover` informando `--photographer`, `--provider` (Agência Brasil / EBC / Wikimedia Commons) e `--source-url`.

### Etapa 4: Flywheel Interno — Matriz de Interlinkagem (Ferramentas + Evergreen)
Toda notícia deve conter **2 links internos contextuais** (1 ferramenta + 1 guia evergreen do `/blog`), conforme o tema da pauta:

| Tema da Notícia | Ferramenta para Linkar | Guia Evergreen `/blog` para Linkar |
| :--- | :--- | :--- |
| **Vagas de emprego, salário, CLT** | Calculadora de Salário Líquido CLT | Como enviar currículo por WhatsApp / Currículo 45+ |
| **Processos seletivos, editais, PSS** | Calculadora de Salário Líquido CLT | Como passar no currículo ATS/Gupy / Modelos de currículo |
| **MEI, autônomo, trabalho informal** | Ferramentas trabalhistas do portal | Como colocar trabalho autônomo/informal no currículo |

*(Sempre consulte `npm run blog:list` para pegar os slugs exatos publicados antes de inserir os links internos.)*

### Etapa 5: Salvar, Validar (`applin-seo-growth`) e Publicar como `type: "news"`
* Salve com **`type: "news"`** e **`locale: "pt-BR"`** (`npm run blog:save` / `npm run blog:publish`) para aparecer em `/noticias`, `/noticias/[slug]` e `/news-sitemap.xml`.
* Rode `npm run blog:validate` antes do deploy/publicação final.

### Etapa 6: Verificação & Indexação Imediata (Google + Bing/IndexNow)
Após o `npm run blog:publish` (que já notifica IndexNow e revalida `news-feed` / `sitemap-news`):
1. **Validar rotas:** confirme HTTP 200 em `https://applin.com.br/noticias/<slug>` e presença do slug em `https://applin.com.br/news-sitemap.xml`.
2. **Google (GSC MCP):**
   * Chame `gsc:submit_url` com `"url": "https://applin.com.br/noticias/<slug>"` e `"action": "URL_UPDATED"`.
   * Garanta que `https://applin.com.br/news-sitemap.xml` esteja submetido via `gsc:submit_sitemap`.
3. **Bing / IndexNow:** rode `npm run seo:reindex -- --url https://applin.com.br/noticias/<slug>` (ou `npm run seo:reindex` completo para revalidar `/noticias`, `/news-sitemap.xml` e notificar o Bing).

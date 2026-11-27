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

### Etapa 2: Redação Factual (Anti-Spam & LGPD)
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

### Etapa 4: Flywheel Interno (Notícia → Guia Evergreen / Ferramentas)
Toda notícia deve conter **1 a 2 links internos contextuais** conectando o leitor à solução prática no portal:
* Ex.: guia de como enviar currículo por WhatsApp, modelo de currículo 45+/operacional, ou a calculadora de salário líquido CLT.

### Etapa 5: Salvar e Publicar como `type: "news"`
* Garanta que o registro salvo no DynamoDB (`npm run blog:save` / `npm run blog:publish`) tenha **`type: "news"`** e **`locale: "pt-BR"`** para aparecer automaticamente em `/noticias`, `/noticias/[slug]` e `/news-sitemap.xml`.

### Etapa 6: Verificação & Indexação
* Confirme que a URL aparece em `/noticias` e `/news-sitemap.xml` após o deploy/revalidação e dispare indexação imediata via GSC / IndexNow.

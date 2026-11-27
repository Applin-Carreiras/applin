---
name: applin-news-pipeline
description: Esteira rápida e escalável para criar, validar, subir capa, publicar e indexar notícias (`type: "news"`) no portal Applin (`/noticias` e `/noticias/<slug>`).
---

# Applin News Pipeline — Guia Operacional para Agentes

Use esta skill sempre que precisar criar, validar ou publicar uma **notícia** (`type: "news"`) no Applin.

---

## 1. Fluxo Rápido (5 Comandos)

```bash
# 1. Gerar rascunho em .tmp/noticias/<slug>.json
npm run news:new -- <slug-da-noticia> --title "Título factual da notícia"

# 2. Validar offline (AST, 450+ palavras, fontes oficiais, zero clichês de IA)
npm run news:validate -- .tmp/noticias/<slug-da-noticia>.json

# 3. Subir imagem de capa no S3/CDN com créditos E-E-A-T
npm run blog:upload-cover -- \
  --slug "<slug-da-noticia>" \
  --url "<url-da-foto>" \
  --alt "Descrição acessível da foto" \
  --photographer "Nome do Fotógrafo" \
  --provider "Agência Brasil" \
  --source-url "https://agenciabrasil.ebc.com.br/..."

# 4. Gravar no DynamoDB e publicar (purga ISR + IndexNow em /noticias/<slug>)
npm run news:save -- .tmp/noticias/<slug-da-noticia>.json --publish

# (Opcional) Se salvou como draft e quer publicar depois:
npm run news:publish -- <slug-da-noticia>
```

---

## 2. Regras de Redação e SEO para Notícias (`type: "news"`)

- **Extensão:** entre **450 e 750 palavras** (mínimo técnico obrigatório: 450 palavras).
- **Autoria & Tom:** use **`authorName: "Applin Editorial"`** para boletins, editais e notícias factuais do dia; mantenha tom sóbrio, conservador e sem anglicismos, focado no impacto real para trabalhadores 45+, CLT, autônomos e MEI.
- **Teste do WhatsApp (Valor Prático):** antes de publicar, pergunte *"Se o Google não existisse, alguém mandaria este link para um colega no WhatsApp?"*. Sempre responda ao impacto prático (ex.: *"quanto vou receber?"* com exemplo numérico real, prazos e o que fazer se atrasar).
- **Estilo:** lead direto respondendo *o quê, quem, quanto, quando e como* logo no primeiro parágrafo. Zero clickbait e zero clichês de IA.
- **Título SEO (`seoTitle`):** 50–60 caracteres, palavra-chave principal à esquerda.
- **Data e Janela Google News:** `factDate` (`YYYY-MM-DD`) e `publishedAt` (ISO UTC) obrigatórios para entrada na janela de 48h de `/news-sitemap.xml`.
- **Fontes Primárias (`sources`):** obrigatório incluir ao menos 1 fonte oficial (`title`, `publisher`, `url` e `isPrimary: true` de MTE, Planalto, INSS, Caixa, IBGE ou Agência Brasil).

---

## 3. Interlinkagem Interna Obrigatória

Toda notícia deve transferir autoridade e reter o leitor conectando-se ao acervo perene:
- **Mínimo 1 link** para um guia evergreen em `/blog/<slug>` (ex.: `/blog/guia-completo-curriculo-ats`).
- **Mínimo 1 link** para uma ferramenta ou indicador aderente:
  - `/ferramentas/calculadora-salario-liquido-clt` (salário mínimo, INSS, IRRF, holerite)
  - `/ferramentas/calculadora-rescisao-clt` (rescisão, FGTS, aviso prévio)
  - `/ferramentas/gerador-mensagem-whatsapp` (contato com recrutadores/entrevistas)
  - `/ferramentas/gerador-objetivo-curriculo` (currículo e vagas)
  - `/indicadores` (ou `/indicadores/desemprego`, `/indicadores/salario-minimo`, `/indicadores/caged`, `/indicadores/ipca-12m`, `/indicadores/selic` — dados sincronizados em `https://cdn.applin.com.br/dados/indicadores.json`)

---

## 4. Imagens e Créditos E-E-A-T

- Use apenas acervos públicos/licenciados (Agência Brasil, EBC, Wikimedia Commons). **Proibido Pinterest ou bancos sem licença.**
- `coverAlt` deve descrever objetivamente a cena para leitores de tela.
- Sempre preencha `photographer`, `provider` e `sourcePageUrl`.

---

## 5. Tags e Entidades Wikidata (`NewsArticle.about`)

Inclua tags em kebab-case que ativam entidades oficiais no JSON-LD `NewsArticle` via `src/lib/seo/wikidataTaxonomy.ts`:
- `salario-minimo`, `inss`, `irrf`, `imposto-de-renda`, `fgts`, `seguro-desemprego`, `pis-pasep`, `rescisao`, `clt`, `mte`, `caged`, `ibge`, `mei`, `mercado-de-trabalho`, `direitos-trabalhistas`.

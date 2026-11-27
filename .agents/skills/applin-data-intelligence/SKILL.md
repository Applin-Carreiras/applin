---
name: applin-data-intelligence
description: Guia oficial para agentes do Applin consultarem os dados estruturados próprios na CDN (https://cdn.applin.com.br/dados/) — IBGE, Google Trends, Querido Diário e Base dos Dados — com travas anti-notícia-velha, citações E-E-A-T com links oficiais e incorporação de gráficos PNG nos artigos.
---

# Applin Data Intelligence — Consumo Oficial da CDN de Dados

Esta skill define o contrato obrigatório para qualquer agente ou redator do portal **Applin** (`https://applin.com.br`) utilizar os dados próprios hospedados em `https://cdn.applin.com.br/dados/`.

---

## 1. Pontos de Entrada da CDN (Fonte Única de Verdade)

Antes de buscar estatísticas genéricas na internet, consulte nesta ordem:

1. **Catálogo Mestre:**
   `https://cdn.applin.com.br/dados/manifesto.json`
2. **Estudo Estatístico Específico** (para cada item listado em `manifesto.json`):
   `https://cdn.applin.com.br/dados/<caminho_latest_json>`
3. **Radar de Diários Oficiais Municipais (Querido Diário):**
   `https://cdn.applin.com.br/dados/noticias_rapidas_querido_diario.json`

---

## 2. Trava Anti-"Notícia Velha" (Obrigatória)

Antes de propor ou redigir qualquer conteúdo, verifique `controle_temporal`:

| `status_frescor` | Regra de Uso |
| :--- | :--- |
| **`fresco_noticia_rapida`** | Pode virar matéria na editoria `/noticias` (`type: "news"`) **somente se** a data atual for anterior a `valido_para_noticia_ate`. |
| **`evergreen_digital_pr`** | **Proibido** publicar como notícia de última hora. Use apenas como estudo de contexto, comparativo histórico ou pauta de Digital PR no `/blog`. |
| **`expirado_revalidar`** | **Bloqueado** para publicação. Avise que a coleta em `applin-dados` precisa ser atualizada antes de usar. |

---

## 3. Regras de E-E-A-T, Citação com Links & LGPD

1. **Zero alucinação numérica:** use exclusivamente os números, UFs, códigos IBGE e variações percentuais presentes no JSON. Nunca extrapole ou arredonde dados fora do arquivo.
2. **Links oficiais obrigatórios (E-E-A-T):**
   * Em estudos estatísticos, incorpore os links oficiais listados em `rastreabilidade.fontes_links` (ex.: Google Trends Brasil, IBGE) junto de `rastreabilidade.citacao_pronta` e do `periodo_referencia`.
   * No radar do Querido Diário, **sempre** cite o Diário Oficial do município + `Querido Diário / Open Knowledge Brasil (CC BY 4.0)` com link para `https://queridodiario.ok.org.br` e confira o documento original em `url_pdf_oficial`.
3. **LGPD e Anti-Spam (Google Scaled Content Abuse):**
   * Nunca publique trechos brutos de Diário Oficial sem interpretação prática.
   * Nunca exponha nomes completos, CPFs ou RGs de candidatos/servidores presentes em portarias ou homologações.

---

## 4. Gráficos Prontos da CDN (`ativos_visuais`)

Os estudos em `latest.json` já entregam gráficos PNG prontos com fonte e data de referência impressas no rodapé:
* URL final: `https://cdn.applin.com.br/dados/<caminho_relativo>` (ex.: `charts/trends_vaga_emprego_ranking_uf.png`).
* Incorpore como bloco de imagem no artigo usando o `alt_text` fornecido no JSON.

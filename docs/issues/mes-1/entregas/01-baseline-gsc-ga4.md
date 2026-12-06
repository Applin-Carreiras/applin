# Semana 1 — Linha de Partida Real (GSC + GA4) e Curva Recalculada

**Data da auditoria:** 2026-12-06  
**Período analisado (90 dias):** `2026-09-07` a `2026-12-05`  
**Propriedade GSC:** `sc-domain:applin.com.br`  
**Propriedade GA4:** Stream `14991401961` (`G-B0S4QDQJFR` — `https://applin.com.br`)

---

## 1. Resumo Executivo (Dados Reais — Sem Estimativas)

| Métrica | Período Atual (90d) | Período Anterior (90d) | Variação |
|---|---:|---:|---:|
| **Cliques orgânicos (GSC)** | **91** | 20 | +355,0% |
| **Impressões orgânicas (GSC)** | **24.461** | 5.819 | +320,4% |
| **CTR médio (GSC)** | **0,37%** | 0,34% | +0,03 p.p. |
| **Posição média (GSC)** | **11,4** | 17,8 | -6,4 posições |
| **Sessões orgânicas (GA4)** | **58** | 41 | +41,5% |
| **Usuários ativos orgânicos (GA4)** | **49** | 21 | +133,3% |
| **Sessões engajadas (GA4)** | **13** (22%) | 19 (46%) | -24 p.p. |

### Tendência Semanal Recente no GA4 (Aceleração Orgânica)
- **Semana 2026-45:** 2 sessões (2 usuários)
- **Semana 2026-46:** 8 sessões (7 usuários)
- **Semana 2026-47:** 13 sessões (13 usuários)
- **Semana 2026-48:** 16 sessões (12 usuários, 31% engajamento)
- **Semana 2026-49:** 19 sessões (16 usuários, 32% engajamento)

> **Achado Técnico Crítico no GA4 (Etapa 3):** `50 de 58` sessões orgânicas registraram `landingPage = (not set)` porque `AppRootLayout.tsx` configurava `send_page_view: false` com `<Script strategy="lazyOnload" />`, fazendo o `GoogleAnalyticsTracker` executar antes de `window.gtag` estar disponível na carga inicial. Correção incluída na Etapa 3 desta Semana 1.

---

## 2. Desempenho GSC por Cluster (90 dias, excluindo `/noticias`)

*Nota: `/noticias` (30 URLs, 4 cliques, 334 impressões) foi excluído da linha de partida evergreen conforme regra da Issue #01.*

| Cluster | Páginas com Impressão | Cliques | Impressões | CTR |
|---|---:|---:|---:|---:|
| **Profissões** (`/blog/curriculo-*`) | 35 | 33 | 9.658 | 0,34% |
| **ATS / Gupy / Palavras-chave** | 16 | 24 | 6.253 | 0,38% |
| **Currículo Geral (WhatsApp, foto, IA, etc.)** | 59 | 10 | 4.777 | 0,21% |
| **Direitos, CLT & MEI / Autônomo** | 6 | 10 | 2.776 | 0,36% |
| **Maturidade 45+ / 50+** | 5 | 6 | 446 | 1,35% |
| **Ferramentas** (`/ferramentas/*`) | 5 | 1 | 257 | 0,39% |
| **WhatsApp & Entrevista** | 4 | 1 | 93 | 1,08% |
| **Salário / CBO / CAGED** | 3 | 2 | 47 | 4,26% |
| **Web Stories** | 2 | 0 | 32 | 0,00% |
| **Indicadores** (`/indicadores/*`) | 4 | 0 | 23 | 0,00% |

---

## 3. Sitemaps Declarados no GSC (Antes da Separação — Issue #04)

| Sitemap | Enviadas (Web) | Imagens | Erros / Avisos | Observação |
|---|---:|---:|---:|---|
| `/sitemap.xml` | 127 | 191 | 0 / 0 | Mistura `/blog`, `/indicadores`, `/ferramentas`, `/web-stories` e estáticas |
| `/news-sitemap.xml` | 2 | 6 | 0 / 0 | Notícias recentes |
| `/feed.xml` | 51 | — | 0 / 0 | Feed RSS |

---

## 4. Curva de Crescimento Recalculada (Base Real vs Estimativa Externa)

A estimativa externa do plano original (~900 sessões/mês) **não corresponde à realidade atual**:
- **Média dos últimos 90 dias no GA4:** `58 sessões / 3 meses ≈ 19 sessões/mês`
- **Ritmo atual (Semana 49 — 19 sessões/semana):** `~76 a 80 sessões/mês` (linha de partida operacional de dezembro/2026)

| Mês | Estimativa Antiga (Externa) | Meta Realista Recalculada (Sessões Orgânicas/Mês) | Alavanca Principal |
|---|---:|---:|---|
| **Mês 0 (Linha de Partida — Dez/2026)** | 900 | **~80** (ritmo atual Sem 49) | Correção GA4 `(not set)` + Sitemaps + Schema |
| **Mês 1 (Final)** | 1.150 | **130 – 160** | 8 pilotos + 15 reescritas de CTR (`0,37% → 1,2%+`) |
| **Mês 2** | 1.600 | **250 – 350** | +25 profissões + 6 páginas-mãe linkadas |
| **Mês 3** | 2.400 | **500 – 750** | +27 profissões (60 completas) + consolidação |
| **Mês 4** | 3.500 | **950 – 1.400** | Escala para posições 1–5 em ofícios |
| **Mês 5** | 5.000 | **1.600 – 2.300** | Autoridade temática + backlinks/distribuição |
| **Mês 6** | 7.000 | **2.500 – 3.500** | Maturação do cluster de 60+ profissões |

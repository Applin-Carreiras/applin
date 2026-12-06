# Semana 1 — Auditoria Mobile Core Web Vitals (10 URLs Principais — Issue #03)

**Data da auditoria:** 2026-12-06  
**Método:** Lighthouse Mobile (`--chrome-flags="--headless=new"`, emulação mobile padrão) após `429 Quota exceeded` na API pública do PageSpeed Insights.

---

## 1. Tabela de Linha de Base (Mobile)

| # | URL | Tipo | Score | FCP | LCP (Meta < 2,5s) | TBT (Proxy INP) | CLS (Meta < 0,1) |
|---:|---|---|---:|---:|---:|---:|---:|
| 1 | `/` | Homepage | 64 | 1,7s | **2,6s** ⚠️ | **3.260ms** 🔴 | **0** ✅ |
| 2 | `/blog/como-enviar-curriculo-pelo-whatsapp` | Guia (Top #1 GSC) | 69 | 1,8s | **1,8s** ✅ | **2.250ms** 🔴 | **0** ✅ |
| 3 | `/blog/curriculo-para-servicos-gerais` | Profissão (Top #2) | 68 | 1,4s | **1,4s** ✅ | **2.320ms** 🔴 | **0** ✅ |
| 4 | `/blog/como-colocar-trabalho-autonomo-no-curriculo` | Guia (Top #3) | 67 | 1,4s | **1,4s** ✅ | **3.560ms** 🔴 | **0** ✅ |
| 5 | `/blog/curriculo-para-auxiliar-de-limpeza` | Profissão (Piloto #12) | 67 | 1,6s | **1,6s** ✅ | **4.310ms** 🔴 | **0** ✅ |
| 6 | `/blog/curriculo-para-porteiro` | Profissão (Piloto #07) | 71 | 1,2s | **1,2s** ✅ | **1.940ms** 🔴 | **0** ✅ |
| 7 | `/blog/curriculo-para-vigilante` | Profissão (Piloto #08) | 70 | 1,4s | **1,4s** ✅ | **2.250ms** 🔴 | **0** ✅ |
| 8 | `/ferramentas/gerador-curriculo-ats` | Ferramenta 1 | 67 | 1,2s | **1,2s** ✅ | **3.810ms** 🔴 | **0** ✅ |
| 9 | `/ferramentas/calculadora-salario-liquido-clt` | Ferramenta 2 | 68 | 1,2s | **1,2s** ✅ | **3.930ms** 🔴 | **0** ✅ |
| 10 | `/indicadores/desemprego` | Indicador | 69 | 1,9s | **1,9s** ✅ | **2.280ms** 🔴 | **0** ✅ |

---

## 2. Diagnóstico Consolidado

- **Pontos Fortes:**
  - **CLS = `0` em 100% das URLs** (excelente estabilidade visual; WebP + containers dimensionados).
  - **LCP < 2,0s em 9 de 10 URLs** (`1,2s` a `1,9s` em artigos, ferramentas e indicadores).
- **Gargalo Principal (Afeta todas as páginas via Template):**
  - **TBT elevado (`1.940ms` a `4.310ms`)** com oportunidade recorrente `unused-javascript`, derrubando o Score Mobile para `64–71`.
  - **Homepage (`/`) com LCP `2,6s`:** 100ms acima da meta de `2,5s`.

---

## 3. Lista Priorizada de Correções no Template (Mês 2)

| Prioridade | Ação no Template | Impacto Esperado |
|---|---|---|
| **P0** | Adiar/condicionar carregamento de scripts de terceiros não críticos (AdSense após interação/scroll ou `requestIdleCallback`, além de revisar peso de hydration de `GlobalPodcastProvider` e trackers) | Reduzir TBT de `2.200–4.300ms` para `< 600ms` (Score `85–90+`) |
| **P1** | Preload / `fetchPriority="high"` na imagem hero principal da Homepage (`/`) | Baixar LCP da Home de `2,6s` para `< 2,0s` |
| **P2** | Code-splitting mais agressivo em widgets client-side de `/ferramentas/*` (`dynamic(() => ..., { ssr: false })` para exportadores DOCX/PDF pesados) | Reduzir TBT das ferramentas (`3.810–3.930ms`) |

**Meta para o Mês 2:** 100% das 10 URLs principais com `LCP < 2,5s`, `CLS = 0` mantido e `TBT < 600ms` (Score Mobile `>= 85`).

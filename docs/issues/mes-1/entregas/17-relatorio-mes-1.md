# Relatório de Fechamento — Mês 1 (Plano de SEO Applin Carreiras)

**Período:** Dezembro/2026 (Semanas 1 a 4 executadas)  
**Domínio:** `https://applin.com.br`

---

## 1. Linha de Partida Real (Baseline Oficial 90 dias)
- **GSC (`2026-09-07` a `2026-12-05`):** `91` cliques (`+355%`), `24.461` impressões (`+320,4%`), CTR médio `0,37%`, posição média `11,4`.
- **GA4 (`G-B0S4QDQJFR` via OpenSEO):** `58` sessões orgânicas em 90 dias, em aceleração semanal (`2 → 8 → 13 → 16 → 19` sessões/semana, ritmo operacional de `~80 sessões/mês`).
- **Curva recalculada:** Substituída a estimativa externa de 900 sessões/mês pela base real (~80/mês), projetando `130–160` no final do Mês 1 e `2.500–3.500` no Mês 6.

---

## 2. Entregas Técnicas Concluídas (`applin` & `applin-editorial`)
1. **Separação de Sitemaps:** `/sitemap.xml` convertido em **Sitemap Index** apontando para `/sitemap-blog.xml` (evergreen sem `/noticias`), `/sitemap-indicadores.xml`, `/sitemap-ferramentas.xml`, `/sitemap-institucional.xml` e `/sitemap-web-stories.xml` (submetido no GSC).
2. **Correção Crítica GA4 `(not set)` + Evento `cta_ferramenta_click`:** Eliminado o atraso `lazyOnload` + `send_page_view: false` em `AppRootLayout.tsx` (que gerava `landingPage = (not set)` em `50/58` sessões) e implementado `TrackedToolCtaLink` nos artigos.
3. **Schema.org:** Refinado `buildHowToNode` em `StructuredData.tsx` para não gerar `HowTo` artificial em checklists de conferência final.
4. **Página-Mãe de Cluster:** Seção **Guias por Profissão** ativada em `/oficios-e-curriculo` com os 8 pilotos e linkagem cruzada para `/negocios-e-mei`.
5. **Auditoria Mobile (10 URLs):** `CLS = 0` em 100% das URLs, `LCP` `1,2s–1,9s` em 9/10 URLs; gargalo de `TBT` (`1.940–4.310ms`) mapeado como P0 do Mês 2.
6. **Quality Gate (`applin-editorial`):** Validação `profissao-8-blocos` em `curadoria-rules.mjs` e correção do limite DeepSeek (`45.000` chars) em `curadoria-gate.mjs`.

---

## 3. Entregas Editoriais Concluídas (`applin-conteudos` + Project #2)
- **8/8 Pilotos no padrão de 8 blocos (`> 2.000 palavras`):** Porteiro (#36), Vigilante (#37), Cuidador (#38), Diarista (#39), Motorista (#44), Auxiliar de Limpeza (#45), Cozinheira (#46 — criação nova) e Recepcionista (#47).
- **Top 4 Reescritas CTR + Fusão:** WhatsApp (`5.762` imp), Serviços Gerais (`3.840` imp), Trabalho Autônomo (`2.291` imp, absorvendo `trabalho-informal` com 301 ativo) e Foto no Currículo (`1.717` imp) submetidos à curadoria.

---

## 4. Decisões para o Mês 2
- Atacar imediatamente o **P0 de TBT/Lighthouse** no template do `applin`.
- Finalizar as **5 reescritas restantes** da lista de 15 páginas (com destaque para `como-colocar-cnh-no-curriculo` — `2.042` imp).
- Escalar as **25 profissões do Lote Mês 2** (`19-mapa-60-profissoes.md`) usando o template validado.

# Semana 1 — Auditoria de Páginas Órfãs e Canibalização (Issue #05)

**Data:** 2026-12-06  
**Fontes:** Registro editorial (`src/lib/editorial/registry.generated.ts`, 47 slugs publicados), mapa de seções (`src/lib/editorial/taxonomy.ts`) e GSC (`cannibalization_check`, 90 dias, `min_impressions >= 50`).

---

## 1. Auditoria de Páginas Órfãs

### Resultado no Registro Editorial Atual
- **Total de slugs publicados no snapshot:** `47`
- **Slugs de profissão (`curriculo-*`):** `16`
- **Páginas órfãs (0 links internos em outros artigos ou seções):** **`0`**
  - Todos os `47` slugs estão referenciados em `relatedSlugs`/links internos e vinculados a uma das 6 seções-mãe em `LEGACY_SECTION_BY_SLUG` (`taxonomy.ts`).
- **Atenção para URLs novas (Pilotos e Mês 2):** A criação de `/blog/curriculo-para-cozinheira` (Issue #13) exige inclusão imediata na seção-mãe `/oficios-e-curriculo` e em `relatedSlugs` de profissões vizinhas para manter **0 órfãs**.

---

## 2. Casos de Canibalização Detectados no GSC (13 consultas, `>= 50` impressões)

### Grupo A — Sobreposição de Intenção (Ação: **Fundir via 301 na Semana 4**)

| Consulta (GSC) | Imp. Totais | URL Líder (Manter) | URL Secundária (Redirecionar 301) | Decisão |
|---|---:|---|---|---|
| `como colocar no curriculo bicos` | 80 | `/blog/como-colocar-trabalho-autonomo-no-curriculo` (pos 6,4 / 2.291 imp totais) | `/blog/como-colocar-trabalho-informal-no-curriculo` (pos 14,5 / 414 imp totais) | **Fundir:** incorporar exemplos de "bicos/trabalho informal" no artigo de `trabalho-autonomo` e aplicar 301 na Semana 4. |

### Grupo B — Intenções Próximas mas Distintas (Ação: **Diferenciar Title/H1 + Linkagem Cruzada**)

| Consulta (GSC) | Imp. | URL 1 | URL 2 | Ação de Diferenciação |
|---|---:|---|---|---|
| `currículo serviços gerais` / `currículo serviços gerais limpeza` | 76 + 68 | `/blog/curriculo-para-servicos-gerais` (pos 24,2–26,9) | `/blog/curriculo-para-auxiliar-de-limpeza` (pos 19,6–44,3) | Focar `servicos-gerais` em manutenção predial, zeladoria e apoio amplo; focar `auxiliar-de-limpeza` (CBO 5143-20) em higienização técnica, EPIs e conservação. Linkar uma na outra. |
| `curriculo eletricista` / `currículo eletricista` / `curriculo de eletricista` | 66 + 54 + 52 | `/blog/curriculo-para-eletricista` (pos 17,7–20,8) | `/blog/curriculo-eletricista-industrial-predial` (pos 19,9–23,6) | Posicionar `curriculo-para-eletricista` como guia-mãe geral/residencial; especializar `industrial-predial` em alta tensão, NR-10, CLP e manutenção fabril (ou avaliar fusão no Mês 2 se não descolar). |

### Grupo C — Web Story vs Artigo Longo vs Motorista (Ação: **Canônico / Linkagem Contextual — Sem 301**)

| Consultas (GSC) | Imp. Totais | URL Principal | URLs Secundárias | Decisão |
|---|---:|---|---|---|
| `cnh no curriculo`, `como colocar cnh no curriculo`, `onde colocar cnh no currículo`, `como colocar informação de cnh no curriculo`, `curriculo com cnh` | 93 + 72 + 72 + 65 + 57 + 53 + 51 | `/blog/como-colocar-cnh-no-curriculo` | `/web-stories/como-colocar-cnh-no-curriculo` e `/blog/curriculo-para-motorista` | **Manter separados:** Web Story é formato AMP Discover (1–4 imp); `curriculo-para-motorista` deve linkar para `como-colocar-cnh-no-curriculo` como detalhe de CNH geral, evitando competir na keyword de tutorial genérico. |

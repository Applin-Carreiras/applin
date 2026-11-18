# Podas Executadas — Fase 1 (Redução Editorial Applin)

**Data de Execução:** 18 de novembro de 2026  
**Responsável Técnico:** Pipeline Editorial Applin (`.agents/skills/applin-editorial-pipeline`)  
**Estratégia SEO:** Desindexação acelerada no Edge via HTTP 410 Gone (`src/middleware.ts`) e remoção do `sitemap.xml` (`src/lib/seo/noindex.ts`).

---

## 1. Critérios Aplicados para as Podas

Cada um dos 9 artigos selecionados atendeu cumulativamente a pelo menos **2 condições obrigatórias**:
- **C1:** Posição média no Google Search Console > 25 E 0 cliques
- **C2:** Impressões no GSC < 50 E Posição > 15
- **C3:** CTR 0% E Impressões > 100
- **C5:** Tema sem demanda no mercado brasileiro (< 10 impressões totais no período)

---

## 2. Relação Detalhada das 9 Podas Executadas

| Nº | URL Descontinuada | Slug | Métricas GSC | Condições Atendidas | Motivo Editorial & Técnico |
|:---|:---|:---|:---:|:---:|:---|
| 1 | `https://applin.com.br/blog/perguntas-comportamentais-entrevista-metodo-star` | `perguntas-comportamentais-entrevista-metodo-star` | 0 imp / 0 cli / pos 999.0 | C1, C2, C5 | **Zero tração orgânica e desalinhamento de público:** O Método STAR corporativo/executivo afasta a persona foco madura (45+) e profissões essenciais. |
| 2 | `https://applin.com.br/blog/curriculo-auxiliar-manutencao-predial` | `curriculo-auxiliar-manutencao-predial` | 0 imp / 0 cli / pos 999.0 | C1, C2, C5 | **Canibalização interna:** Conteúdo absorvido pelo guia de maior autoridade `curriculo-mecanico-tecnico-manutencao` (#32). |
| 3 | `https://applin.com.br/blog/curriculo-para-zelador-predial` | `curriculo-para-zelador-predial` | 0 imp / 0 cli / pos 999.0 | C1, C2, C5 | **Sobreposição temática e baixa demanda:** Funções de portaria e serviços gerais já são amplamente supridas pelos artigos líderes #24 e #29. |
| 4 | `https://applin.com.br/blog/curriculo-recepcionista-hospitalar-clinica` | `curriculo-recepcionista-hospitalar-clinica` | 0 imp / 0 cli / pos 999.0 | C1, C2, C5 | **Fragmentação de tráfego:** Consultas de recepção foram centralizadas no guia pilar `curriculo-para-recepcionista` (#37). |
| 5 | `https://applin.com.br/blog/entrevistas-video-ia-processos-seletivos` | `entrevistas-video-ia-processos-seletivos` | 26 imp / 0 cli / pos 43.19 | C1, C2 | **Baixa conversão e posição degradada:** Posição 43.2 sem cliques. Tema de IA em vídeo focado em multinacionais tech, fora do escopo operacional 45+. |
| 6 | `https://applin.com.br/blog/palavras-chave-mais-buscadas-para-curriculo-administrativo` | `palavras-chave-mais-buscadas-para-curriculo-administrativo` | 0 imp / 0 cli / pos 999.0 | C1, C2, C5 | **Redundância:** Canibalizava palavras com o guia pilar `curriculo-auxiliar-administrativo` (#5) e `como-escolher-palavras-chave-da-vaga` (#42). |
| 7 | `https://applin.com.br/blog/curriculo-auxiliar-de-producao` | `curriculo-auxiliar-de-producao` | 0 imp / 0 cli / pos 999.0 | C1, C2, C5 | **Zero volume de buscas qualificadas:** Sobreposição operacional com `curriculo-para-servicos-gerais` (#29). |
| 8 | `https://applin.com.br/blog/curriculo-vendedor-de-loja` | `curriculo-vendedor-de-loja` | 0 imp / 0 cli / pos 999.0 | C1, C2, C5 | **Zero tração:** Sem impressões e sem aderência nas buscas orgânicas de varejo no período. |
| 9 | `https://applin.com.br/blog/curriculo-para-vigilante-seguranca-patrimonial` | `curriculo-para-vigilante-seguranca-patrimonial` | 0 imp / 0 cli / pos 999.0 | C1, C2, C5 | **Canibalização:** Sobreposição de rotinas e termos com o guia de alta performance `curriculo-para-porteiro` (#24). |

---

## 3. Configurações Técnicas Aplicadas

1. **Edge Middleware (`src/middleware.ts`):** Slugs inseridos no conjunto `PRUNED_ARTICLE_SLUGS` retornando `HTTP/1.1 410 Gone` e cabeçalho `X-Robots-Tag: noindex, nofollow`.
2. **Exclusão de Sitemap (`src/lib/seo/noindex.ts`):** Slugs inseridos no conjunto `NOINDEX_SLUGS`, impedindo sua inclusão em `sitemap.xml`.
3. **Persistência AWS DynamoDB:** Registros atualizados com `status: 'archived'` e snapshot de revisão.
4. **Registro Local:** Removidos de `src/lib/editorial/registry.generated.ts` via `npm run blog:sync`.

# Fase 1 Concluída

**Artigos iniciais:** 46  
**Artigos finais:** 34  
**Eliminados:** 12 (9 podas + 3 fusões)

---

## Podas (9)
- `https://applin.com.br/blog/perguntas-comportamentais-entrevista-metodo-star` — Zero tração (0 imp / pos 999), método STAR corporativo distante do público maduro 45+ operacional (Critérios C1, C2, C5).
- `https://applin.com.br/blog/curriculo-auxiliar-manutencao-predial` — Zero tração (0 imp / pos 999), canibalizado e absorvido pelo guia #32 `curriculo-mecanico-tecnico-manutencao` (Critérios C1, C2, C5).
- `https://applin.com.br/blog/curriculo-para-zelador-predial` — Zero tração (0 imp / pos 999), sobreposição direta de rotinas com Porteiro (#24) e Serviços Gerais (#29) (Critérios C1, C2, C5).
- `https://applin.com.br/blog/curriculo-recepcionista-hospitalar-clinica` — Zero tração (0 imp / pos 999), canibalização e centralização de buscas no guia #37 `curriculo-para-recepcionista` (Critérios C1, C2, C5).
- `https://applin.com.br/blog/entrevistas-video-ia-processos-seletivos` — Posição 43.19 degradada com 0 cliques em 26 impressões, pauta de IA em vídeo fora da demanda operacional (Critérios C1, C2).
- `https://applin.com.br/blog/palavras-chave-mais-buscadas-para-curriculo-administrativo` — Zero tração (0 imp / pos 999), sobreposição com Auxiliar Administrativo (#5) e Palavras-Chave (#42) (Critérios C1, C2, C5).
- `https://applin.com.br/blog/curriculo-auxiliar-de-producao` — Zero tração (0 imp / pos 999), sobreposição operacional com `curriculo-para-servicos-gerais` (#29) (Critérios C1, C2, C5).
- `https://applin.com.br/blog/curriculo-vendedor-de-loja` — Zero tração (0 imp / pos 999), ausência de tráfego orgânico qualificado de varejo no período (Critérios C1, C2, C5).
- `https://applin.com.br/blog/curriculo-para-vigilante-seguranca-patrimonial` — Zero tração (0 imp / pos 999), sobreposição temática de rotinas com o guia líder `curriculo-para-porteiro` (#24) (Critérios C1, C2, C5).

---

## Fusões (3 pares)

### Par 1: Eletricista
- **Principal:** `https://applin.com.br/blog/curriculo-para-eletricista`
- **Secundário:** `https://applin.com.br/blog/profissao-que-mais-cresceu-com-ia-eletricistas`
- **Redirect:** 301 configurado (`/blog/profissao-que-mais-cresceu-com-ia-eletricistas` → `/blog/curriculo-para-eletricista`)
- **Migração:** Seção sobre alta demanda de eletricistas em Data Centers, inteligência artificial e subestações industriais migrada para o pilar #27 (66 blocos AST).

### Par 2: ATS/Canva
- **Principal:** `https://applin.com.br/blog/alternativa-ao-canva-para-curriculo-ats`
- **Secundário:** `https://applin.com.br/blog/curriculo-ats-o-que-e`
- **Redirect:** 301 configurado (`/blog/curriculo-ats-o-que-e` → `/blog/alternativa-ao-canva-para-curriculo-ats`)
- **Migração:** Tabela comparativa técnica de Word (.docx) vs PDF e o Teste do Bloco de Notas para validação de leitura em robôs ATS integrados ao pilar #7 (37 blocos AST).

### Par 3: Motorista Profissional
- **Principal:** `https://applin.com.br/blog/curriculo-para-motorista`
- **Secundário:** `https://applin.com.br/blog/curriculo-motorista-de-caminhao`
- **Redirect:** 301 configurado (`/blog/curriculo-motorista-de-caminhao` → `/blog/curriculo-para-motorista`)
- **Migração:** Seção de transporte de carga pesada, conjuntos (toco, truck, carreta, bitrem), cursos MOPP, sistemas de rastreamento e telemetria integrados ao pilar #25 (63 blocos AST).

---

## Validação
- [x] 34 artigos ativos confirmados no DynamoDB e no `registry.generated.ts`
- [x] Redirects testados e funcionando sem chains (`npm run validate:redirects`)
- [x] Links internos atualizados e validados com 100% de sucesso (`npm run validate:links`)
- [x] Sitemap.xml atualizado (exclusão dos 9 podados via `NOINDEX_SLUGS` em `src/lib/seo/noindex.ts`)
- [x] Artigos protegidos (#29 Serviços Gerais, #34 Currículo 50+, #43 Trabalho Autônomo, #44 WhatsApp) 100% preservados
- [x] Backups completos em HTML preservados em `backups/` para auditoria
- [x] Documento master do acervo (`Catálogo Editorial Applin — 46 Pautas e Matérias.md`) atualizado com o cenário da Fase 1
- [x] Quality gates de CI (`typecheck`, `lint`, `test`, `blog:sync --check`, `blog:validate`) 100% aprovados

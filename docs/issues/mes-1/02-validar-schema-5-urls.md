# Semana 1 — Validar Schema.org estruturado em 5 URLs-modelo

## Tipo
SEO técnico

## Semana
1

## Prioridade
🟡 Alta — bloqueia escala dos pilotos com schema correto

## Descrição
Validar a presença e correção dos schemas estruturados (`FAQPage`, `Article`, `BreadcrumbList`, `HowTo`) em 5 URLs-modelo do site usando o Teste de Resultados Ricos do Google.

O FAQ é visível no texto de alguns guias (vigilante, diarista/faxineira), mas a presença do schema estruturado no código precisa ser confirmada. A correção deve ser feita **no template, não página por página**.

## Objetivo
Garantir que os schemas `FAQPage`, `Article`, `BreadcrumbList` e `HowTo` estejam implementados corretamente antes de escalar para 60 páginas de profissão.

## Tarefas

### Selecionar 5 URLs-modelo
Escolher URLs representativas de cada tipo de conteúdo **diretamente do sitemap atual** (`https://applin.com.br/sitemap.xml`):
- [ ] 1 guia de profissão existente (ex.: `/blog/curriculo-para-vigilante`)
- [ ] 1 guia com FAQ visível (ex.: `/blog/curriculo-para-diarista-e-faxineira`)
- [ ] 1 página de indicador (consultar sitemap para confirmar URL)
- [ ] 1 ferramenta (consultar sitemap para confirmar URL)
- [ ] 1 página institucional (consultar sitemap para confirmar URL)

⚠️ **Não assumir URLs — validar no sitemap antes de testar.**

### Validar schemas no Teste de Resultados Ricos
Para cada URL:
- [ ] Testar no [Teste de Resultados Ricos do Google](https://search.google.com/test/rich-results)
- [ ] Verificar presença de `Article` (BlogPosting ou NewsArticle)
- [ ] Verificar presença de `FAQPage` onde houver perguntas frequentes
- [ ] Verificar presença de `BreadcrumbList`
- [ ] Verificar presença de `HowTo` onde houver passo a passo
- [ ] Registrar erros e avisos para cada schema

### Corrigir template (não página por página)
- [ ] Identificar o componente/template responsável pela marcação estruturada
- [ ] Corrigir erros críticos que impedem a leitura do schema
- [ ] Validar correções nas mesmas 5 URLs
- [ ] Documentar o padrão correto para novas páginas

## Critério de pronto
✅ 5 URLs testadas no Teste de Resultados Ricos  
✅ Schemas `Article`, `FAQPage`, `BreadcrumbList` validados (zero erros críticos)  
✅ Correções aplicadas no template (não manualmente em cada página)  
✅ Documento de padrão de schema criado para referência da equipe

## Fora do escopo
❌ Corrigir schema página por página (deve ser corrigido no template)  
❌ Adicionar schemas que não existem no código atual (apenas validar e corrigir os existentes)  
❌ Validar todas as páginas do site (apenas 5 URLs-modelo)

## Dependências
Nenhuma — pode ser executada em paralelo com outras issues da Semana 1

## Referências
- Documento: Mês 1, página 4 (Auditoria técnica inicial - parte 2)
- Item: "Schema estruturado" (status: Pendente)

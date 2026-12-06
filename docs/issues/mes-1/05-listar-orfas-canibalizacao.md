# Semana 1 — Listar páginas órfãs e canibalização

## Tipo
SEO técnico / Arquitetura de conteúdo

## Semana
1

## Prioridade
🟡 Alta — impacta indexação e autoridade temática

## Descrição
Listar páginas órfãs (sem link interno) e casos de canibalização (duas ou mais páginas disputando a mesma busca) usando dados do Search Console e rastreamento do site.

**Meta: zero página órfã entre as de profissão.**

## Objetivo
Garantir que todas as páginas importantes tenham linkagem interna correta e que não haja páginas disputando a mesma intenção de busca.

## Tarefas

### Identificar páginas órfãs
- [ ] Exportar cobertura de páginas indexadas do Search Console
- [ ] Cruzar com sitemap atual e identificar páginas sem link interno
- [ ] Listar páginas órfãs priorizadas por:
  - Impressões > 0 (aparecem na busca mas sem navegação interna)
  - Tipo de conteúdo (profissões têm prioridade máxima)
- [ ] Propor linkagem interna para cada página órfã identificada

### Identificar canibalização
- [ ] Exportar desempenho por consulta no Search Console (últimos 90 dias)
- [ ] Identificar consultas com 2+ URLs ranqueando
- [ ] Priorizar casos onde:
  - Ambas as URLs têm impressões significativas (> 100)
  - As URLs têm title/H1 muito similares
  - Ambas estão em posição 4-20 (disputam sem vencer)
- [ ] Registrar pares de URLs canibalizando e a consulta disputada

### Propor soluções
Para cada caso de canibalização:
- [ ] Decidir: **fundir** (redirecionar uma para outra) ou **diferenciar** (ajustar títulos/foco)
- [ ] Se fundir: definir qual URL mantém e qual redireciona
- [ ] Se diferenciar: propor novos títulos/H1 que separem as intenções

### Documentar decisões
- [ ] Criar planilha de páginas órfãs com linkagem proposta
- [ ] Criar planilha de canibalização com ação definida (fundir ou diferenciar)
- [ ] Priorizar correções para o Mês 1 vs. Mês 2

## Critério de pronto
✅ Lista de páginas órfãs gerada com linkagem interna proposta  
✅ Lista de casos de canibalização com ação definida (fundir ou diferenciar)  
✅ Zero página órfã identificada entre as de profissão  
✅ Plano de correção priorizado com responsável e prazo

## Fora do escopo
❌ Implementar todas as correções imediatamente (apenas mapear e priorizar)  
❌ Excluir páginas do índice sem análise de tráfego  
❌ Criar redirects sem decisão documentada

## Dependências
Issue #01 (Search Console/GA4) — para acessar dados de cobertura e desempenho

## Referências
- Documento: Mês 1, página 4 (Auditoria técnica inicial - parte 2)
- Item: "Indexação, órfãs e canibalização" (status: Pendente)
- Resumo para o agente: "listar páginas órfãs e canibalização" na Semana 1

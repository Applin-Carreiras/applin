# Semana 1 — Gerar lista das 15 páginas a reescrever (método de 5 passos)

## Tipo
Priorização de conteúdo

## Semana
1

## Prioridade
🔴 BLOQUEANTE — a lista das 15 páginas NÃO está no PDF e não pode ser chutada

## Descrição
Gerar a lista das 15 páginas a reescrever na Semana 4 usando o método de 5 passos descrito no PDF do Mês 1 (página 15). **A lista não existe neste documento porque ela só pode ser criada com dados reais do Search Console.**

Inventar a lista seria repetir o erro da estimativa de tráfego do plano de 6 meses.

## Objetivo
Identificar as 15 páginas com maior potencial de ganho rápido (alta impressão + baixo CTR + posição 4-20) para reescrita na Semana 4.

## Tarefas

### Passo 1: Exportar desempenho do Search Console
- [ ] Abrir Search Console > Desempenho
- [ ] Configurar período: **últimos 90 dias**
- [ ] Agrupar por: **Páginas**
- [ ] Incluir colunas: Impressões, Cliques, CTR, Posição média
- [ ] Exportar para planilha (CSV ou Google Sheets)

### Passo 2: Excluir /noticias
- [ ] Filtrar a exportação para remover todas as URLs que começam com `/noticias`
- [ ] Justificativa: notícia datada não entra na fila de reescrita evergreen

### Passo 3: Filtrar por posição média entre 4 e 20
- [ ] Aplicar filtro: `Posição média >= 4 AND Posição média <= 20`
- [ ] Justificativa: páginas que já aparecem e estão a um ajuste de entrar no topo (posições 1-3)

### Passo 4: Filtrar por CTR abaixo de 2% e ordenar por impressões
- [ ] Entre as páginas restantes, filtrar: `CTR < 2%`
- [ ] Ordenar por: **Impressões** (da maior para a menor)
- [ ] Justificativa: demanda provada (impressão alta) com clique fraco é o critério de prioridade

### Passo 5: Fechar lista em 15 páginas e registrar tipo de reescrita
- [ ] Selecionar as primeiras 15 páginas da lista ordenada
- [ ] Para cada página, registrar o **tipo de reescrita**:
  - **Título/meta**: ajustar title e meta description para melhorar CTR
  - **Resposta direta**: adicionar bloco de resposta de 3 linhas no topo
  - **Dado atualizado**: atualizar salário, CBO, lei ou dado desatualizado
  - **FAQ**: adicionar ou expandir seção de perguntas frequentes com schema
  - **Fusão por canibalização**: fundir com outra página que disputa a mesma busca

### Documentar lista final
- [ ] Criar planilha com as 15 páginas incluindo:
  - URL
  - Impressões (últimos 90 dias)
  - Cliques
  - CTR atual
  - Posição média
  - Tipo de reescrita
  - Prioridade (1-15)
- [ ] Anexar ao documento de planejamento do Mês 1

## Critério de pronto
✅ Lista de 15 páginas gerada pelo método de 5 passos (não inventada ou chutada)  
✅ Cada página tem tipo de reescrita definido (título/meta, resposta direta, dado atualizado, FAQ ou fusão)  
✅ Lista ordenada por impressões (maior para menor) dentro dos filtros aplicados  
✅ Planilha documentada e pronta para execução na Semana 4

## Fora do escopo
❌ Inventar ou chutar a lista de páginas  
❌ Incluir páginas de `/noticias`  
❌ Usar estimativas de impressão (apenas dados reais do Search Console)  
❌ Criar issues individuais das 15 páginas agora (isso só acontece depois que a lista existir)

## Dependências
Issue #01 (Search Console/GA4) — para acessar dados de desempenho dos últimos 90 dias

## Referências
- Documento: Mês 1, página 15 (As 15 páginas a reescrever: método, não chute)
- Correção aplicada, página 2: "Lista das 15 páginas a reescrever apresentada como lista fechada" — corrigido para "método em 5 passos"
- Resumo para o agente: "não invente a lista", "método de 5 passos"

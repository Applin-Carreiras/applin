# Semana 1 — Validar Search Console e Google Analytics 4 (GA4)

## Tipo
Configuração técnica

## Semana
1

## Prioridade
🔴 BLOQUEANTE — Nenhuma issue de piloto pode ser marcada como pronta antes desta

## Descrição
Validar e configurar o Google Search Console e o Google Analytics 4 (GA4) para o domínio `applin.com.br`, registrando a linha de partida real de tráfego orgânico dos últimos 90 dias.

A base de **cerca de 900 sessões/mês do plano de 6 meses é uma estimativa externa, NÃO o tráfego real do site**. Esta issue estabelece a linha de partida verdadeira antes de qualquer piloto ser publicado.

## Objetivo
Medir o tráfego orgânico real (sessões, cliques e impressões) por cluster nos últimos 90 dias e recalcular a curva de crescimento do plano a partir desses números reais.

## Tarefas

### Search Console
- [ ] Validar propriedade do domínio `applin.com.br` no Google Search Console
- [ ] Confirmar que todos os sitemaps (`sitemap.xml` e `news-sitemap.xml`) estão declarados e sendo rastreados
- [ ] Exportar relatório de Desempenho dos últimos 90 dias por página, incluindo:
  - Impressões
  - Cliques
  - Taxa de cliques (CTR)
  - Posição média
- [ ] Excluir `/noticias` da análise de linha de partida (notícias datadas não entram na fila de reescrita evergreen)
- [ ] Registrar cliques e impressões por cluster:
  - Profissões
  - ATS/Gupy
  - WhatsApp e entrevista
  - Salário/CBO/CAGED
  - Maturidade 45+
  - Direitos, CLT e MEI

### Google Analytics 4
- [ ] Validar instalação do GA4 no site (código de medição ativo)
- [ ] Confirmar que eventos de navegação estão sendo capturados
- [ ] Configurar dashboard personalizado com métricas por cluster
- [ ] Exportar sessões orgânicas dos últimos 90 dias
- [ ] Registrar linha de partida real de sessões/mês (substituir a estimativa de 900)

### Recalcular curva de crescimento
- [ ] Substituir a estimativa externa de 900 sessões/mês pelo número real do GA4
- [ ] Recalcular as projeções dos Meses 2 a 6 com base na linha de partida real
- [ ] Atualizar documento de planejamento com números reais

## Critério de pronto
✅ Search Console validado e exportação de 90 dias concluída  
✅ GA4 validado e dashboard por cluster configurado  
✅ Documento de linha de partida gerado com números reais (sessões, cliques, impressões) por cluster  
✅ Curva de crescimento do plano recalculada a partir dos dados reais

## Fora do escopo
❌ Usar a estimativa de 900 sessões/mês como tráfego real  
❌ Publicar qualquer piloto antes desta validação estar completa  
❌ Inventar números de tráfego

## Dependências
Nenhuma — esta é a primeira issue do Mês 1

## Referências
- Documento: Mês 1, páginas 3-4 (Auditoria técnica inicial)
- Plano de 6 meses, página 6 (Premissas)
- Resumo para o agente, seção "Semana 1 — medir e destravar"

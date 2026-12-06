# Semana 1 — Rodar PageSpeed Insights nas 10 URLs principais

## Tipo
Performance / Core Web Vitals

## Semana
1

## Prioridade
🟡 Alta — impacta experiência mobile do público 45+

## Descrição
Rodar PageSpeed Insights (mobile) nas 10 URLs de maior tráfego do site e registrar métricas de Core Web Vitals (LCP, INP, CLS). O público do Applin é majoritariamente mobile e 45+, tornando performance crítica para retenção.

## Objetivo
Identificar problemas de performance que bloqueiam ranqueamento e experiência de uso, priorizando correções no template antes de escalar para 60 páginas novas.

## Tarefas

### Identificar as 10 URLs principais
- [ ] Consultar Google Analytics 4 ou Search Console para listar as 10 páginas com maior tráfego orgânico nos últimos 30 dias
- [ ] Incluir pelo menos:
  - 3 guias de profissão
  - 2 páginas de ferramentas
  - 1 página de indicador
  - Homepage

### Rodar PageSpeed Insights (mobile)
Para cada URL:
- [ ] Testar em [PageSpeed Insights](https://pagespeed.web.dev/)
- [ ] Registrar **LCP** (Largest Contentful Paint) — meta: < 2.5s
- [ ] Registrar **INP** (Interaction to Next Paint) — meta: < 200ms
- [ ] Registrar **CLS** (Cumulative Layout Shift) — meta: < 0.1
- [ ] Registrar score geral de Performance (mobile)
- [ ] Capturar oportunidades de melhoria sugeridas

### Priorizar correções no template
- [ ] Identificar problemas recorrentes nas 10 URLs (ex.: imagens sem WebP, CSS/JS bloqueante)
- [ ] Listar correções que podem ser feitas no template (beneficiam todas as páginas)
- [ ] Listar correções específicas por página (menor prioridade)
- [ ] Criar lista de ações com responsável e prazo

### Documentar linha de base
- [ ] Criar tabela com as 10 URLs e suas métricas atuais
- [ ] Definir metas de melhoria para o Mês 2 (ex.: 80% das páginas com LCP < 2.5s)

## Critério de pronto
✅ 10 URLs testadas no PageSpeed Insights (mobile)  
✅ Métricas LCP, INP e CLS registradas para cada URL  
✅ Lista de correções prioritárias no template criada com responsável e prazo  
✅ Linha de base documentada para acompanhamento mensal

## Fora do escopo
❌ Corrigir todos os problemas identificados imediatamente (apenas mapear e priorizar)  
❌ Testar versão desktop (foco é mobile, onde está o público)  
❌ Rodar teste em todas as páginas do site

## Dependências
Issue #01 (Search Console/GA4) — para identificar as 10 URLs de maior tráfego

## Referências
- Documento: Mês 1, página 4 (Auditoria técnica inicial - parte 2)
- Item: "Core Web Vitals (celular)" (status: Pendente)
- Nota: "imagem de capa WebP já ajuda no LCP"

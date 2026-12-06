# Semana 1 — Aprovar mapa de palavras-chave, template e configurar eventos GA4

## Tipo
Planejamento / Configuração

## Semana
1

## Prioridade
🔴 BLOQUEANTE — Sem template aprovado, os pilotos não podem ser produzidos

## Descrição
Quatro entregas críticas da Semana 1 que não estavam em issue dedicada:

1. **Mapa de palavras-chave das 60 profissões** aprovado
2. **Template de página de profissão** aprovado (8 blocos)
3. **6 páginas-mãe de cluster** criadas/adaptadas
4. **Evento no GA4** para cliques nos CTAs configurado

Estas entregas desbloqueiam a produção dos pilotos e a medição de conversão.

## Objetivo
Ter o mapa de keywords, o template validado, as 6 páginas-mãe adaptadas e os eventos de conversão configurados antes de produzir os 8 pilotos.

## Tarefas

### 1. Mapa de palavras-chave das 60 profissões

- [ ] Pesquisar volume de busca das 60 profissões do plano usando:
  - Google Keyword Planner
  - Search Console (consultas existentes)
  - Ubersuggest ou ferramenta similar

- [ ] Para cada profissão, registrar:
  - Palavra-chave principal (ex.: "currículo de porteiro")
  - 2-3 secundárias (ex.: "modelo curriculo porteiro", "curriculo porteiro 12x36")
  - Volume de busca mensal
  - Dificuldade (baixa/média/alta)
  - Intenção de busca (informacional/transacional)
  - URL da SERP real (top 3 resultados atuais)

- [ ] Ordenar profissões por:
  1. Volume de busca (maior primeiro)
  2. Dificuldade (menor primeiro entre as de alto volume)
  3. Relevância para público Applin (ofícios, 45+, essenciais)

- [ ] **Aprovar com Genildo**: ordem de publicação das 60 profissões (Mês 1: 8, Mês 2: 25, Mês 3: 27)

### 2. Template de página de profissão

- [ ] Documentar o template de 8 blocos (do PDF, página 6):
  1. Resposta direta (3 linhas)
  2. Exemplo completo
  3. Passo a passo
  4. Dados da profissão (CBO, salário, certificações)
  5. Palavras-chave ATS
  6. 3 erros que reprovam
  7. FAQ (4-6 perguntas)
  8. CTA único + links

- [ ] Criar documento de template com:
  - Estrutura HTML/componentes
  - Schema.org obrigatórios (Article, FAQPage, BreadcrumbList)
  - Padrão de URL (`/blog/curriculo-para-[cargo]`)
  - Formato de salário (fonte + data obrigatórios)
  - Tom de voz (acolhedor, direto, sem jargão)
  - Linkagem interna padrão (página-mãe + 2-3 vizinhas)

- [ ] **Aprovar com Genildo**: template completo antes de produzir pilotos

- [ ] Criar briefing-padrão (30 min de preenchimento por profissão):
  - Campos fixos (keyword, URL, CBO, salário, status)
  - Campos variáveis (exemplo, ATS, erros, FAQ)
  - Checklist de aprovação

### 3. Evento no GA4 para cliques nos CTAs

- [ ] Configurar evento personalizado no GA4:
  - Nome: `cta_ferramenta_click`
  - Parâmetros:
    - `page_url` (URL de origem)
    - `cta_text` (texto do botão/link)
    - `tool_name` (qual ferramenta: gerador-curriculo, calculadora-rescisao, etc.)
    - `cluster` (Profissões, ATS, Maturidade, etc.)

- [ ] Implementar tracking no código:
  - Adicionar `data-ga-event` nos CTAs de todas as páginas
  - Testar disparo em desenvolvimento
  - Validar recebimento no GA4 (DebugView)

- [ ] Criar relatório no GA4:
  - Conversão visita → início de currículo (por URL de origem)
  - Taxa de conversão por cluster
  - Ferramenta mais clicada por tipo de página

- [ ] Documentar como adicionar tracking em páginas novas

### 4. Criar/Adaptar 6 páginas-mãe de cluster

- [ ] Identificar as 6 páginas de tema existentes que servirão como páginas-mãe:
  - Profissões (cobre ofícios essenciais)
  - ATS (sistemas de triagem)
  - Maturidade (45+, recomeço)
  - Carreira (progressão, mudança)
  - CLT (direitos, rescisão)
  - Currículo (formatos, casos especiais)

- [ ] Para cada página-mãe:
  - Adicionar seção "Guias por Profissão" (ou equivalente)
  - Linkar para os 8 pilotos quando relevantes ao tema
  - Adicionar breadcrumb estruturado (Schema BreadcrumbList)
  - Adicionar Schema CollectionPage ou ItemList para a lista de guias
  - Revisar título/meta para incluir "guia completo" ou "recursos"

- [ ] Validar que cada um dos 8 pilotos:
  - Possui link de volta para sua página-mãe
  - Aparece listado na página-mãe correspondente
  - Tem breadcrumb correto (Home > Cluster > Profissão)

- [ ] **Aprovar com Genildo**: estrutura das 6 páginas-mãe antes de publicar pilotos

## Critério de pronto
✅ Mapa de 60 profissões criado e aprovado (keyword, volume, dificuldade, ordem)  
✅ Template de 8 blocos documentado e aprovado por Genildo  
✅ Briefing-padrão criado (30 min de preenchimento)  
✅ 6 páginas-mãe de cluster criadas/adaptadas e linkando para pilotos  
✅ Evento GA4 configurado, testado e relatório criado  
✅ Documento de template disponível para equipe editorial

## Fora do escopo
❌ Pesquisar keywords fora das 60 profissões do plano  
❌ Produzir os briefings das 60 profissões agora (fazer sob demanda)  
❌ Implementar tracking em páginas antigas (apenas template para novas)

## Dependências
- Issue #01 (Search Console/GA4) — para validar instalação do GA4 antes de configurar eventos

## Referências
- Documento: Mês 1, página 5 (Calendário - Semana 1: "mapa de palavras-chave das 60 profissoes aprovado; template e padrao de URL aprovados")
- Documento: Mês 1, página 4 (Auditoria - "Conversao por pagina: Passo: evento no GA4 para clique nos CTAs de guia")
- Documento: Mês 1, página 6 (Briefing-padrão: 8 blocos)

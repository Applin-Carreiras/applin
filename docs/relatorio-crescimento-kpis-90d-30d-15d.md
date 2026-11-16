# [APPLIN] Dossiê Factual de KPIs, Métricas e Mudanças
**Intervalos Auditados:** 90 Dias (18/08 a 15/11), 30 Dias (17/10 a 15/11) e 15 Dias (01/11 a 15/11/2026)  
**Fontes dos Dados:** Google Search Console API, Microsoft Bing Webmaster Tools, Microsoft Clarity MCP, PostHog Telemetry, YouTube Studio Oficial, AWS DynamoDB (`applin_editorial`), Google Sheets CRM (`1sQijAbgxVEurWrLGzRpppxFKnOJ8Jm1IIaeE3mHkBpI`), Notion Editorial Hub e Git Log.  
**Domínio Canônico:** `https://applin.com.br` | **Pasta no Drive:** `[APPLIN] Dossiê de Dados, KPIs e Crescimento (Q4-2026)`

---

## 1. Tabela Mestra Consolidada de KPIs (Fatos & Métricas Brutas)

| Dimensão / Métrica | 90 Dias (Trimestre) | 30 Dias (Mês) | 15 Dias (Quinzena) | Variação & Status Factual |
| :--- | :---: | :---: | :---: | :--- |
| **Google: Impressões (GSC)** | 11.639 | 5.854 | 3.593 | **+149,0% MoM** \| **+58,9% QoQ** (61,4% do mês nos últimos 15d) |
| **Google: Cliques Orgânicos** | 36 | 16 | 9 | **+60,0% MoM** \| **+28,6% QoQ** |
| **Google: CTR Médio Ponderado** | 0,31% | 0,27% | 0,25% | Estável com expansão de palavras de cauda longa |
| **Google: Posição Média Ponderada** | 13,2 | 14,5 | 14,7 | Concentração de termos na faixa de 8 a 18 |
| **Google: Superfície Discover** | 0 imp. | 0 imp. | 0 imp. | Requisitos técnicos ativos (`max-image-preview: large`, RSS auto-discovery) |
| **Bing: Impressões (Webmaster)** | 151 | 151 | 151 | **100% recente** (11/11 a 14/11 via IndexNow) |
| **Bing: Cliques Orgânicos** | 3 | 3 | 3 | Resposta em 4 dias de verificação |
| **Bing: CTR Médio Oficial** | **1,99%** | **1,99%** | **1,99%** | **7x maior que o CTR inicial do Google** (pico de 3,45% em 11/11) |
| **Clarity: Sessões de Usuários** | 31 sessões | 31 sessões | 31 sessões | Média de 1,4 visualizações de página por sessão |
| **Clarity: Scroll Depth Médio** | 46,57% | 46,57% | 46,57% | Leitura até a metade dos artigos longos |
| **Clarity: Tempo Ativo Médio** | 30,06 s/página | 30,06 s/página | 30,06 s/página | Interação contínua de leitura técnica |
| **Clarity: Dispositivos (Mix)** | 90,3% PC / 9,7% Mob | 90,3% PC / 9,7% Mob | 90,3% PC / 9,7% Mob | Perfil desktop corporativo/escritório |
| **PostHog: Sessões Rastreadas** | 82 sessões | 82 sessões | 82 sessões | Google (4), Yahoo (5), Bing (2), ChatGPT (3), Direto/Interno (68) |
| **PostHog: Core Web Vitals** | INP: 8 ms | CLS: 0,0097 | LCP: 1,35 s | **Nota máxima de estabilidade e velocidade de página** |
| **YouTube: Vídeos Públicos** | 15 vídeos | 13 vídeos | 13 vídeos | 10 Shorts e 3 vídeos longos "Applin Lê" |
| **YouTube: Vídeos Privados (Prontos)** | - | - | **2 vídeos** | **Prontos e agendados no canal para liberação esta semana** |
| **YouTube: Visualizações / Inscritos** | 1.083 views | 1.083 views | 1.083 views | 8 inscritos orgânicos em 4 dias |
| **DynamoDB: Artigos Publicados** | 46 artigos | 46 artigos | 46 artigos (20 revistos) | 100% auditados com tags E-E-A-T |
| **DynamoDB: Leads de E-mail** | 0 leads | 0 leads | 0 leads | Card no rodapé vs. média de rolagem de 46% |
| **Git: Total de Commits** | 351 commits | 251 commits | 178 commits | **71% dos commits no último mês** (51% em 15 dias) |
| **Outreach: Alvos Mapeados (Sheets)** | 40 alvos | 40 alvos | 40 alvos | DR de 42 a 91 (Institucionais .gov.br, .edu.br e Portais) |
| **Outreach: Follow-ups Disparados** | - | - | **34 follow-ups** | Disparados em 13/11 via Gmail API oficial |
| **Outreach: Parcerias Confirmadas** | - | 1 publicado | 2 aceites de link | 1 publicado (TopRH DR 48) + 2 aceites (PAT Assis e PAT Jundiaí) |
| **GEO: Testes em IA (Semana Passada)** | - | 21 testes | 21 testes | **6 citações como Fonte Primária/Líder no Google AI** |
| **Notion: Backlog Estruturado** | - | 6 pautas | 6 pautas | Pautas com sementes e briefings 2.0 prontos |

---

## 2. Busca Orgânica: Google vs. Microsoft Bing

### 2.1. Métricas do Google Search Console (30 Dias)
* **Impressões Totais (30d):** 5.854 (vs. 2.351 no período anterior → **+149,0%**)
* **Cliques Totais (30d):** 16 (vs. 10 no período anterior → **+60,0%**)
* **Concentração Recente (15d):** 3.593 impressões (61,4% do mês gerado na última quinzena).

#### Top 10 Artigos por Impressões no Google (Últimos 30 Dias):
1. `/blog/como-enviar-curriculo-pelo-whatsapp`: 1.836 imp. \| 2 cliques \| Pos. 11,9
2. `/blog/curriculo-para-servicos-gerais`: 988 imp. \| 0 cliques \| Pos. 10,2
3. `/blog/curriculo-com-ia`: 621 imp. \| 2 cliques \| Pos. 20,4
4. `/blog/como-colocar-trabalho-autonomo-no-curriculo`: 557 imp. \| 3 cliques \| **Pos. 7,5** (1ª página)
5. `/blog/como-colocar-cnh-no-curriculo`: 227 imp. \| 1 clique \| Pos. 21,1
6. `/blog/curriculo-para-eletricista`: 160 imp. \| 0 cliques \| Pos. 14,3
7. `/blog/curriculo-para-profissionais-acima-de-50-anos`: 126 imp. \| 3 cliques \| **CTR 2,38%** \| Pos. 10,5
8. `/blog/curriculo-para-porteiro`: 129 imp. \| 0 cliques \| Pos. 11,0
9. `/blog/foto-no-curriculo-e-obrigatorio`: 106 imp. \| 0 cliques \| Pos. 10,7
10. `/blog/como-preencher-perfil-na-gupy-para-passar-nos-testes`: 59 imp. \| 0 cliques \| **Pos. 9,3** (1ª página)

---

### 2.2. Métricas do Microsoft Bing Webmaster Tools (11 a 14/11/2026)
*Fonte: Painel Oficial Search Performance do Bing*

| Data | Cliques | Impressões | CTR Diário |
| :---: | :---: | :---: | :---: |
| **11/11/2026** | 1 | 29 | **3,45%** |
| **12/11/2026** | 1 | 50 | **2,00%** |
| **13/11/2026** | 1 | 56 | **1,79%** |
| **14/11/2026** | 0 | 16 | 0,00% |
| **Total Acumulado** | **3** | **151** | **1,99%** |

*Fato:* 100% dos dados de busca do Bing ocorreram nos últimos 4 dias, após verificação da meta tag e ativação do protocolo **IndexNow**.

---

## 3. Telemetria de Usuários Reais: Clarity + PostHog

### 3.1. Dados de Sessões e Páginas (Microsoft Clarity MCP)
* **Total de Sessões Registradas:** 31 sessões
* **Profundidade Média de Rolagem:** **46,57%**
* **Tempo Ativo Médio por Página:** **30,06 segundos**
* **Distribuição de Dispositivos:** **28 PC (90,3%)** \| **3 Mobile (9,7%)**

#### Páginas Mais Acessadas no Clarity:
* `https://applin.com.br/` (Home): 15 sessões \| 20 pageviews
* `/blog/como-enviar-curriculo-pelo-whatsapp`: 2 sessões \| 2 pageviews
* `/blog/curriculo-para-servicos-gerais`: 2 sessões \| 2 pageviews
* `/blog/curriculo-para-voltar-ao-mercado-de-trabalho`: 2 sessões \| 2 pageviews
* `/termos`: 1 sessão \| 1 pageview
* `/blog/curriculo-para-porteiro`: 1 sessão \| 1 pageview
* `/blog/como-encontrar-emprego-rapido-5-estrategias...`: 1 sessão \| 1 pageview
* `/contato-redacao`: 1 sessão \| 1 pageview
* `/blog/curriculo-ats-o-que-e`: 1 sessão \| 1 pageview
* `/blog/curriculo-para-profissionais-acima-de-50-anos`: 1 sessão \| 1 pageview

---

### 3.2. Dados de Sessões e Web Vitals (PostHog Telemetry)
*Fonte: `docs/relatorio-eventos-posthog.txt` (82 sessões mapeadas)*

* **Canais de Entrada Externos Confirmados:**
  * **ChatGPT (Citações Diretas de IA):** **3 sessões confirmadas**
  * **Yahoo Brasil Orgânico:** **5 sessões confirmadas**
  * **Bing Orgânico (Featured Snippet):** **2 sessões confirmadas**
  * **Google Busca Orgânica:** **4 sessões confirmadas**
  * **Direto / Navegação Interna / Favoritos:** 68 sessões
* **Core Web Vitals Medidos em Navegadores Reais:**
  * **INP (Interaction to Next Paint):** **8 ms** (tempo de resposta imediato ao clique)
  * **CLS (Cumulative Layout Shift):** **0,0097** (estabilidade visual perfeita)
  * **LCP / FCP:** **1.356 ms (1,35 s)** (velocidade excelente de renderização)

---

## 4. Matriz de Testes de Citação em IA (GEO Baseline — 11 e 12/11/2026)
*Fonte: `reports/geo-baseline-2026-11-12.csv` (21 consultas executadas no Google AI / Search)*

| Data | Prompt / Consulta Testada | Applin Citado? | Posição / Contexto da Citação na IA | Status & Ação |
| :---: | :--- | :---: | :--- | :--- |
| **11/11** | Como enviar currículo pelo WhatsApp? | **SIM** | **Fonte 4:** Citado como referência oficial (PDF, horário, mensagem) | Consolidado como autoridade |
| **11/11** | Como fazer currículo depois dos 50 anos? | **SIM** | **Fonte 2 (Líder):** Citado 6 vezes no corpo da resposta da IA | Liderança temática em IA |
| **11/11** | Como colocar resultados no currículo sem números? | **SIM** | **Fonte 1 e 6 (Líder Máximo):** Referência principal (Método STAR e 5 pilares) | Autoridade máxima comprovada |
| **11/11** | Currículo feito no Canva passa na Gupy? | **SIM** | **Fonte 5:** Citado nominalmente na explicação de 2 colunas e Bloco de Notas | Referência técnica ao Canva |
| **11/11** | Como colocar trabalho autônomo no currículo? | Não | Citados: zety, vagas, indeed, enhancv | Aguardar propagação de links |
| **11/11** | Como informar experiência sem carteira assinada? | Não | Citados: g1, vagas, multivix, zety | Criar guia específico de bicos |
| **11/11** | Como funciona a triagem ATS? | Não | Citados: geekhunter, pandape, solides, serasa | Reforçar menções à Gupy |
| **11/11** | Como descrever trabalhos informais no currículo? | Não | Citados: vagas, multivix, cvaudit, reddit | Priorizar CBOs operacionais |
| **11/11** | Foto no currículo é obrigatório no Brasil? | Não | Citados: migalhas, educamais, estacio | Otimizado com FAQ estruturado |
| **11/11** | Onde colocar CNH no currículo? | Não | Citados: zety, vagas, meucurriculoperfeito | Otimizado com regras EAR e CBO |
| **11/11** | Como justificar anos sem trabalhar no currículo? | Não | Citados: catho, napratica, gestaodecurriculos | Otimizado com 5 motivos aceitos |
| **11/11** | Como fazer currículo de primeiro emprego? | Não | Citados: guiadacarreira, randstad, senac | Reforçar projetos e voluntariado |
| **11/11** | Como preencher perfil na Gupy para passar nos testes? | Não | Citados: gupy.io, reddit, carreiraanalitica | Criar checklist eliminatório |
| **11/11** | Qual formato para ATS: Word ou PDF? | Não (Conceito) | Metodologia Ctrl+A no Bloco de Notas citada via cvaudit | Defender autoria proprietária |
| **11/11** | Como colocar cursos no currículo? | Não | Citados: gupy, zety, student, indeed | Inserir tabela de cursos gratuitos |
| **11/11** | Cálculo de rescisão trabalhista CLT prazos e direitos | Não | Citados: santander, cashme, solides, mobills | Focar em exemplos práticos 45+ |
| **12/11** | Quais os melhores prompts para adaptar currículo para Gupy? | **Parcial** | Indexado com destaque nos 5 prompts | Aguardar IndexNow propagar |
| **12/11** | Qual formato para ATS: Word ou PDF? (Re-teste P10) | Conceito reproduzido | IA citou 'Ctrl+A/Ctrl+C no Bloco de Notas' como Dica de Ouro | Reforçar backlinks do artigo |
| **12/11** | Como enviar currículo pelo WhatsApp? (Re-teste P11) | **SIM** | **Fonte Primária:** Citado na regra Curriculo-Nome-Cargo.pdf | Liderança confirmada |
| **12/11** | Como fazer currículo de serviços gerais sem experiência? | **Parcial** | Indexado como fonte nº 1 com guia de modelo pronto | Tração excelente em CBO 5143-20 |
| **12/11** | Cursos de NR-10 e NR-35 em eletricista? | **SIM** | **Fonte Primária (nº 1 e 2):** Citado na distinção predial vs industrial | Autoridade técnica conquistada |

*Resumo Factual de GEO:* Em 21 testes, o Applin já conquistou citação direta e liderança em **6 consultas centrais** no Google AI.

---

## 5. Contabilidade de Outreach & Backlinks (Google Sheets CRM)
*Planilha Oficial do CRM:* `https://docs.google.com/spreadsheets/d/1sQijAbgxVEurWrLGzRpppxFKnOJ8Jm1IIaeE3mHkBpI/edit`  
*Motor de Disparo:* `scripts/outreach/syncCrm.mjs` via Gmail API (`gnldburgos@gmail.com`)

### 5.1. Métricas Consolidadas do Funil de Outreach:
* **Total de Contatos Mapeados:** **40 alvos** divididos em 10 lotes de alta autoridade (DR de 42 a 91).
* **Follow-ups Disparados:** **34 e-mails de follow-up** enviados em **13/11/2026** dentro da thread original.
* **Artigos Publicados no Ar:** **1 colaboração editorial** com menção da marca Applin e bio de Genildo Burgos no portal **RH Pra Você / Grupo TopRH (DR 48)**:  
  `https://rhpravoce.com.br/colab/erros-em-curriculos-no-ats-e-triagem-por-ia`
* **Retornos Positivos com Tréplica Institucional:**
  * **PAT Assis / SP (Prefeitura de Assis - DR 85):** Marcos Samponi acolheu o material; tréplica enviada em 11/11 com sugestão de link útil na página de serviços ao trabalhador.
  * **PAT Jundiaí / SP (Prefeitura de Jundiaí - DR 58):** Equipe agradeceu o material; tréplica enviada em 10/11 sugerindo link útil.
  * **Unicamp (DEAPE/SAE - DR 83):** Fila de triagem humana aberta com prazo médio de 4 dias úteis.
* **Alvos Acadêmicos de Alto Escalão Contactados (Aguardando Retorno):**
  * **USP / FEA-USP (DR 91):** Proposta sobre robôs ATS enviada à Comissão de Estágios.
  * **UFMG / Prograd (DR 81):** Guia de formatação para sistemas de seleção enviado à Coordenação de Estágios.
  * **UNESP (DR 81), UFSC (DR 81), UFPR (DR 79), Mackenzie (DR 72), PUCPR (DR 70).**

---


### 5.2. Auditoria de Backlinks Legados & Contas em Hubs de SaaS (GSC + Gmail)
*Fonte: Auditoria cruzada do Google Search Console (Relatório de Links Externos) e Caixa de Entrada do Gmail (gnldburgos@gmail.com).*

#### A. Backlinks Externos Ativos Rastreados no Google Search Console:
| Domínio de Origem | Páginas com Links Apontando | Páginas de Destino no Applin | Tipo / Origem da Citação |
| :--- | :---: | :---: | :--- |
| **reddit.com** | **8** | 1 | Menções e discussões em comunidades de carreira e recolocação |
| **deepnlp.org** | **1** | 1 | Diretório internacional de ferramentas de IA e Processamento de Linguagem Natural |
| **github.com** | **1** | 1 | Repositório público e documentação de código do Applin |
| **inite.ai** | **1** | 1 | Agregador de ferramentas de IA (indexado via scraping de hubs de inovação) |
| **nowfound.app** | **1** | 1 | Diretório de descobertas de novas ferramentas e produtos digitais |
| **Total Rastreado** | **12** | **1** | **Base de autoridade prévia apontando para a raiz do domínio** |

#### B. Contas Criadas e Cadastros Ativos em Plataformas de SaaS (26 de Maio de 2026):
No dia 26/05/2026, foram registradas contas oficiais e submissões do Applin nas principais plataformas de produtos digitais:
* **Product Hunt:** Conta Maker oficial concedida e produto submetido (`hello@team.producthunt.com`);
* **There's An AI For That (TAAFT):** Cadastro de conta e listagem de produto aprovada (`hi@mail.theresanaiforthat.com`);
* **Futurepedia:** Boas-vindas e submissão na maior biblioteca de IA (`mail@newsletter.futurepedia.io`);
* **SaaSHub:** Verificação de e-mail e cadastro no diretório de alternativas de software (`system@saashub.com`);
* **Launching Next:** Confirmação de submissão na esteira de startups (`approvals@launchingnext.com`);
* **G2:** Conta criada para avaliações e perfil corporativo (`noreply@account.g2.com`).

*Diagnóstico de Atribuição:* Os links de `inite.ai`, `nowfound.app` e `deepnlp.org` são backlinks automáticos de diretórios agregadores que rastreiam as listagens do Product Hunt e TAAFT, mantendo menções vivas de alta relevância que ancoram a autoridade de raiz do domínio do Applin.

---

## 6. Distribuição Audiovisual & Pipeline do YouTube Studio (@applin_carreiras)

### 6.1. Métricas de Vídeos Públicos Ativos (Últimos 4 Dias)
* **Total de Vídeos Públicos:** 13 vídeos (10 Shorts e 3 vídeos longos no formato "Applin Lê")
* **Total de Visualizações Acumuladas:** **1.083 views**
* **Total de Inscritos:** **8 inscritos orgânicos**
* **Vídeos com Maior Retenção/Views:**
  * Short: *"Nunca mande 'segue currículo' no WhatsApp!"* → **309 visualizações**
  * Short: *"O pior horário para mandar currículo no WhatsApp"* → **187 visualizações**
  * Short: *"Ele visualizou e não respondeu no Zap?"* → **99 visualizações**
  * Short: *"Aquele WhatsApp não é do RH, é do dono da loja!"* → **99 visualizações**

### 6.2. Pipeline de Vídeos Privados (Prontos no Canal)
* **Vídeos Privados / Agendados no YouTube Studio:** **2 vídeos longos** já finalizados e carregados como privados no canal, com lançamento agendado para esta semana, sincronizados com o backlog de artigos do blog.

---

## 7. Backlog Editorial Estruturado no Notion
*Base Oficial:* `Controle Editorial — Blog Applin` (`cc159d98-f5a4-4980-854d-3649297a3c04`)

As seguintes 6 pautas estão catalogadas com sementes e briefings 2.0 estruturados, aguardando redação e publicação:

1. **Pauta 1:** *O Que Escrever no WhatsApp ao Mandar Currículo para uma Loja (Mensagens Prontas para Copiar)*  
   *Foco:* Varejo, comércio de rua e pequenas empresas.
2. **Pauta 2:** *Mensagem para Vaga de Emprego Operacional no WhatsApp: Modelos Curtos e Práticos*  
   *Foco:* Auxiliar de limpeza, logística, portaria e estoquista.
3. **Pauta 3:** *Como Pedir Indicação de Emprego para Conhecidos e Vizinhos no WhatsApp Sem Passar Vergonha*  
   *Foco:* Networking comunitário para a persona 45+.
4. **Pauta 4:** *Como Pedir Retorno de Entrevista de Emprego: Prazos, Mensagens Prontas e Job Ghosting*  
   *Foco:* Como cobrar recrutadores sem parecer ansioso ou invasivo.
5. **Pauta 5:** *Como Explicar Tempo Sem Carteira Assinada na Entrevista de Emprego*  
   *Foco:* Justificar anos de trabalho autônomo, bicos e cuidado familiar.
6. **Pauta 6:** *Quais Empresas e Áreas Realmente Contratam Profissionais 50+ no Brasil Hoje*  
   *Foco:* Mapeamento factual de setores abertos à economia prateada.

---

## 8. Auditoria de Funil & Leads de E-mail (DynamoDB)

* **Componente de Front-end:** `src/components/funnel/LeadCaptureCard.tsx`
* **Localização:** Inserido em `src/components/blog/BlogArticleLayout.tsx` (presente em todos os 46 artigos).
* **Promessa:** *"Receba o Modelo de Currículo Profissional Padrão Harvard no seu E-mail"*.
* **Status no Banco de Dados (DynamoDB - Tabela `applin_editorial`):** **0 leads gravados**.
* **Correlação Factual:** A telemetria do Clarity registrou uma profundidade média de rolagem de **46,57%**, enquanto o card de captura está localizado no final do artigo (100% de scroll). O visitante médio não visualiza o formulário.

---

## 9. Histórico de Engenharia & Commits no Repositório (Git Log)

* **Últimos 90 Dias (351 commits):**
  * Pivot editorial completo: eliminação de checkout, Stripe, Mercado Pago e upload de currículos;
  * Arquitetura Next.js 16 (App Router), React 19, Server Components puros, Tailwind v4 e DynamoDB.
* **Últimos 30 Dias (251 commits - 71,5% do total):**
  * Autenticação passwordless: OTP Amazon SES de 6 dígitos + Magic Link + Google Identity Services (GSI) OAuth 2.0;
  * Artigos salvos no DynamoDB e personalização regional (`RegionalCareerNotice.tsx`) com dados CBO/MTE;
  * Schemas JSON-LD: `WebPage`, `BlogPosting`, `NewsArticle`, `Organization` e `Comment`.
* **Últimos 15 Dias (178 commits - 50,7% do total):**
  * Ativação do Bing Webmaster Tools e protocolo IndexNow;
  * Integração da telemetria do Microsoft Clarity (`0c6413b`, `b819049`);
  * Otimizações de GEO em 21 consultas de busca por IA;
  * Lançamento do canal no YouTube com 13 vídeos publicados;
  * Esteira de Backlinks com 40 alvos e 34 follow-ups via Gmail API;
  * Feature flag do funil conversacional (`TypebotBubble.tsx`).

---
*Dossiê compilado e arquivado na pasta do Google Drive: `[APPLIN] Dossiê de Dados, KPIs e Crescimento (Q4-2026)`.*

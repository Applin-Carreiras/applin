---
name: applin-backlinks-outreach
description: Esteira proprietária de aquisição de backlinks gratuitos de alta autoridade (DR 35-75+) e outreach editorial para o Applin (applin.com.br). Ensina agentes a operar as 3 frentes de aquisição (Broken Link Building, Parcerias Institucionais .gov.br/.edu.br e Colaboração Editorial/Guest Posting), cruzar inteligência via OpenSEO e GSC, autenticar e despachar via Gmail API (gnldburgos@gmail.com), sincronizar CRM no Google Sheets em lotes controlados e cumprir diretrizes editoriais rigorosas de SEO/GEO.
---

# Applin Backlinks & Editorial Outreach Engine

Esta especificação define o padrão proprietário do **Applin** (`https://applin.com.br`) para **prospecção, abordagem, conquista de backlinks de alta autoridade (DR 35 a 75+) e parcerias editoriais institucionais 100% gratuitas (White-Hat)**.

Ela documenta o método validado na esteira do Applin, integrando inteligência competitiva com **OpenSEO**, análise de oportunidades no **Google Search Console (GSC)**, envio humanizado via **API oficial do Gmail (OAuth 2.0)** e governança em tempo real no **CRM do Google Sheets**.

---

## 🧭 1. Topologia da Arquitetura & Fluxo Operacional

```mermaid
flowchart TD
    subgraph Inteligencia["1. Inteligência Competitiva & Demanda"]
        GSC["GSC MCP (Páginas do Applin em posições 8 a 18)"]
        OPENSEO["OpenSEO MCP (Links quebrados 404 e perfis de concorrentes)"]
        RESEARCH["Playwright / Web Search (Identificação de editores e coordenações)"]
    end

    subgraph Estrategia["2. Categorização da Abordagem"]
        BROKEN["Broken Link Building (404 em portais de mídia DR 35-50)"]
        GOV["Utilidade Pública (.gov.br / SINEs / PATs municipais)"]
        EDU["Apoio Acadêmico (.edu.br / Centros de Estágio e Universidades)"]
        GUEST["Colaboração Editorial / Guest Post (TopRH / Portais de RH)"]
    end

    subgraph Execucao["3. Automação de Disparo & Motor CLI"]
        TARGETS["targets.mjs (Lotes curtos de 3 a 5 contatos)"]
        GMAIL["gmailClient.mjs (OAuth 2.0 Desktop + gnldburgos@gmail.com)"]
        CLI_DRAFT["npm run outreach:draft (Gera rascunhos no Gmail)"]
        CLI_SEND["npm run outreach:send (Disparo via API aprovado)"]
    end

    subgraph Governanca["4. CRM & Gestão do Funil"]
        CRM["Applin - Backlinks & Outreach CRM (Google Sheets)"]
        SYNC["npm run outreach:sync (Sincronização bidirecional)"]
        FOLLOW["Follow-up de 7 dias (Cordial e pontual)"]
        CLOSING["Entrega de Artigo no Google Docs (Diretrizes SEO/GEO)"]
    end

    Inteligencia --> Estrategia
    Estrategia --> Execucao
    Execucao --> Governanca
```

---

## 🎯 2. Os Três Pilares de Aquisição Gratuita

O Applin não compra backlinks, não utiliza redes de blogs privadas (PBN) e rejeita qualquer prática de spam automatizado que viole as diretrizes do Google Search Essentials. O sucesso baseia-se em **troca genuína de valor editorial**.

> **Digital PR com Dados Próprios (`applin-data-intelligence`):** Para abordagens de imprensa local e portais regionais, consulte `https://cdn.applin.com.br/dados/manifesto.json` e utilize os estudos com `ranking_local` + gráficos PNG prontos (`charts/*.png`) como isca factual exclusiva para conquistar backlinks editoriais.

### Pilar 1: Broken Link Building (Links Quebrados 404)
* **Objetivo:** Encontrar páginas com alta autoridade de domínio (DR > 35) que apontavam para concorrentes que descontinuaram links ou alteraram URLs sem redirecionamento 301.
* **Concorrentes Rastreados:** `onlinecurriculo.com`, `meucurriculoperfeito.com.br`, `geradordecurriculo.com.br`, `zety.com/br`.
* **Como descobrir via OpenSEO MCP:**
  ```json
  call_mcp_tool(
    ServerName="openseo",
    ToolName="get_backlinks_profile",
    Arguments={
      "projectId": "<ID_DO_PROJETO>",
      "target": "onlinecurriculo.com",
      "filters": { "hideBroken": false }
    }
  )
  ```
* **Mecânica da Abordagem:** O agente avisa o editor sobre o link inativo na página dele e sugere, como alternativa de leitura fluida para o usuário, o guia aprofundado e gratuito correspondente do Applin.
* **Exemplos Validados:**
  * **RH Portal (DR 50):** Matéria com link quebrado na âncora *"resumo profissional"* $\rightarrow$ Substituição sugerida por `/blog/como-resumir-muita-experiencia-no-curriculo`.
  * **Porto & Notícias (DR 37):** Artigo de Word com link quebrado $\rightarrow$ Substituição sugerida por `/blog/como-enviar-curriculo-pelo-whatsapp`.

---

### Pilar 2: Parcerias Institucionais (.gov.br e .edu.br)
* **Público-Alvo:** 
  1. **Esfera Pública (.gov.br):** Secretarias Municipais de Trabalho, Postos de Atendimento ao Trabalhador (PAT / CPAT / SEMTRE / CEPAT / FGTAS) e unidades do SINE.
  2. **Esfera Universitária (.edu.br / .br):** Pró-reitorias de graduação, núcleos de apoio à carreira e centrais de estágio (ex: PUCPR, UniCesumar, Mackenzie, Ânima Educação).
* **A Dor Real que o Applin Resolve:** Munícipes e alunos frequentemente caem em plataformas predatórias que prometem currículo grátis, mas cobram assinaturas no momento do download ou enviam arquivos corrompidos que o ATS não consegue ler.
* **A Proposta:** O Applin oferece guias práticos, modelos abertos para download e tutoriais passo a passo **100% gratuitos**, sem necessidade de cadastro com cartão de crédito e sem venda de serviços.
* **Exemplos Validados:**
  * **Campinas/CPAT (DR 58), Londrina/SINE (DR 49), Maringá/SINE (DR 48), SJC/PAT (DR 59), Sorocaba/PAT (DR 56), Santos/CPET (DR 56).**
  * **PUCPR Carreiras (DR 70), UniCesumar (DR 66), Mackenzie (DR 72).**

---

### Pilar 3: Colaboração Editorial Especializada (Guest Post / Grandes Portais)
* **Objetivo:** Conquistar autoria de artigos e colunas de opinião em portais líderes do ecossistema de Recursos Humanos e Negócios.
* **Caso de Sucesso Real:** O **Grupo TopRH / RH Pra Você (DR 48)** aprovou a pauta proposta pelo Applin em menos de 20 minutos de contato inicial.
* **Protocolo de Atendimento a Diretrizes Editoriais:**
  Grandes redações exigem métricas estritas de redação em painéis Yoast / Semrush:
  * **Ineditismo Total:** Conteúdo analítico inédito sem viés publicitário ou comercial.
  * **Voz Passiva:** **Abaixo de 10%** (preferência absoluta por voz ativa direta).
  * **Palavras de Transição (Conectivos):** **Acima de 25%** das frases com conectivos lógicos (*portanto, contudo, consequentemente, nesse sentido, além disso*).
  * **Comprimento de Frase:** Média de **20 a 25 palavras por frase** (máximo de 30).
  * **Extensão:** Entre 600 e 900 palavras estruturadas em formato de ensaio técnico.
  * **Entregáveis Obrigatórios:**
    1. **Google Docs:** Documento com formatação limpa e permissão pública de leitura compartilhada.
    2. **Mini-Bio do Autor (até 500 caracteres):** Credenciamento E-E-A-T do autor (Genildo Burgos, pesquisador e editor do Applin).
    3. **Foto de Perfil:** Arquivo de alta resolução em anexo.

---

### Pilar 4: GEO & Citação por IA ("Rank in Other People's Rankings")
* **A Regra de Ouro do GEO:** Em mecanismos generativos (SearchGPT, ChatGPT Search, Claude, Gemini, Perplexity), a IA valida relevância por **consenso entre múltiplos domínios independentes**.
* **Como montar a lista de prospecção via GEO:**
  1. Consulte o arquivo versionado `reports/geo-baseline-YYYY-MM-DD.csv` na coluna `Concorrentes Citados`.
  2. Os domínios que continuam aparecendo sistematicamente nas respostas da IA para os prompts de carreira (`catho.com.br`, `guiadacarreira.com.br`, `meucurriculoperfeito.com.br`, `gupy.io`, `vagas.com.br`, `cvaudit.com.br`) formam a **lista de inteligência de co-citação**.
  3. Proponha co-produção editorial, oferecimento de estudos com fontes primárias (CBO/MTE) ou parcerias institucionais para que o Applin seja citado dentro desses ecossistemas que os LLMs usam para síntese de RAG.

---

### Pilar 5: Document Stacking em Repositórios Tier 1 (Scribd DR 90+)
* **Conceito & Mecânica:** O Document Stacking consiste em converter os ativos editoriais e pesquisas proprietárias do Applin em relatórios e whitepapers executivos em formato PDF, com texto vetorial e hiperlinks embutidos, hospedando-os em repositórios de autoridade de domínio extrema (DR 90+).
* **Por que o Scribd (DR 90) é uma Alavanca Incomparável:**
  1. **Indexação Profunda de PDFs pelo Googlebot:** O Google rastreia e indexa o texto completo de arquivos PDF hospedados no Scribd, sem depender de OCR imperfeito.
  2. **Hiperlinks Clicáveis Nativos:** Os links inseridos como anotações `/URI` permanecem 100% clicáveis dentro do leitor web do Scribd e são seguidos pelos rastreadores.
  3. **Alimentação Direta de RAG para LLMs:** Motores como Perplexity, SearchGPT e Gemini priorizam documentos estáticos em PDF formatados como referências canônicas para responder a dúvidas técnicas de carreira e direitos trabalhistas.
* **Esteira Técnica e CLI:**
  - Layout editorial padronizado no Applin Design System (`#0A2540`, `#BA2221`, `Source Serif 4`, `Source Sans 3` e Logo Master oficial vetorizado).
  - Geração automatizada via comando oficial:
    ```bash
    npm run docs:generate
    ```
    (Gera o HTML, renderiza via Microsoft Edge Headless com `--print-to-pdf`, valida tamanho < 5MB e audita automaticamente a presença dos hiperlinks clicáveis `/URI`).
  - Repositório local: `documents/` e guia de metadados em `documents/SLIDESHARE_SCRIBD_UPLOAD_GUIDE.md`.
  - Ativo ativo publicado: [Scribd - Guia Prático do Profissional 50+ (DR 90)](https://pt.scribd.com/document/1099992005/Guia-Pratico-do-Profissional-50-Curriculo-ATS-e-Recolocacao-Applin-Carreiras-pdf).

---

### Pilar 6: Comunidades Técnicas & Cultura de Valor Concreto (TabNews DR 50+)
* **Conceito & Filosofia (Manifesto Filipe Deschamps):**
  O **TabNews** (`https://tabnews.com.br`) é o principal hub de tecnologia e desenvolvedores do Brasil, pautado pela regra estrita de *"construir um pedaço de internet mais massa"*. Qualquer tentativa de autopromoção corporativa, post-isca ou clickbait é punida sumariamente com votos negativos (perda de TabCoins) e ocultação pela moderação comunitária.
* **A Estratégia de Alto Valor do Applin:**
  1. **Conteúdo 100% Autocontido:** O leitor adquire conhecimento técnico completo e executável (ex: anatomia do PDF com operadores `BT...ET`, colapso da linearização espacial Y-X em layouts de duas colunas do Canva e modelo de currículo limpo em Markdown) diretamente no corpo do post, sem depender de cliques externos.
  2. **Campo "Fonte" em Branco:** Em posts autorais de engenharia, o campo opcional "Fonte" permanece em branco para reforçar o ineditismo da contribuição técnica e evitar ruído visual de syndication.
  3. **Inserção Ética e Desinteressada de Links:** O Applin Carreiras é citado no final como projeto open-access gratuito (sem paywalls, sem captura predatória de cartão e sem venda de serviços), gerando respeito imediato na comunidade de tecnologia.
  4. **Entidade E-E-A-T Cruzada:** O perfil do autor (`@genildoburgos`) no TabNews é conectado nas propriedades `sameAs` e `socialLinks` do Schema `Person` em `src/lib/editorial/authors.ts`.
* **Publicação Ativa:**
  - Artigo: [A mecânica por trás dos parsers de ATS: por que modelos bonitos do Canva quebram a leitura de currículos (e como resolver)](https://www.tabnews.com.br/genildoburgos/a-mecanica-por-tras-dos-parsers-de-ats-por-que-modelos-bonitos-do-canva-quebram-a-leitura-de-curriculos-e-como-resolver)
  - Ativo versionado: `.agents/distribuicao/curriculo-50-anos/09-tabnews-engenharia-parsers-ats.md`.

---

## ⚙️ 3. A Infraestrutura Técnica Local (`scripts/outreach/`)

A operação de outreach está implementada nativamente no repositório do Applin:

```text
scripts/outreach/
├── targets.mjs       # Matriz de alvos mapeados e filtrados por lote
├── gmailClient.mjs   # Cliente oficial da API do Gmail com OAuth 2.0 e renovação de token
├── runOutreach.mjs   # Disparador CLI (criação de rascunhos ou envio direto)
└── syncCrm.mjs       # Script de atualização da planilha CRM no Google Sheets
```

### 3.1 Comandos de Terminal (`npm run`)
| Comando | O que executa | Quando usar |
| :--- | :--- | :--- |
| `npm run outreach:draft` | Cria rascunhos formatados na pasta **"Rascunhos"** do Gmail | Modo padrão para revisão visual antes do disparo |
| `npm run outreach:send` | Envia todos os e-mails do lote ativo diretamente pela API | Quando o lote estiver aprovado para despacho em massa |
| `npm run outreach:sync` | Sincroniza o status, notas e datas no CRM do Google Sheets | Após cada rodada de rascunhos, disparos ou respostas recebidas |

### 3.2 Autenticação OAuth 2.0 do Gmail
* **Conta Oficial Emissora:** `gnldburgos@gmail.com` (Genildo Burgos).
* **Credenciais no Sistema:** 
  * Chaves da aplicação: `C:\Users\GenildoBurgosBarros\.gmail-mcp\gcp-oauth.keys.json`
  * Tokens de acesso e refresh: `C:\Users\GenildoBurgosBarros\.gmail-mcp\credentials.json`
* **Escopos Requeridos:** `https://www.googleapis.com/auth/gmail.modify` e `https://www.googleapis.com/auth/gmail.settings.basic`.
* **Renovação Automática:** O `gmailClient.mjs` verifica o tempo de expiração (`expiry_date`) e renova silenciosamente o `access_token` usando o `refresh_token` sem demandar novo login manual.

> [!WARNING]
> **Cuidado com a Porta 3000:** Caso seja necessário reautenticar o OAuth do Google via navegador (`npx @klodr/gmail-mcp auth`), garanta que o servidor local do Next.js (`npm run dev`) esteja pausado, pois o callback do Google redireciona para `http://localhost:3000/oauth2callback`.

---

## 📋 4. Governança do CRM no Google Sheets

Todas as interações são registradas na planilha oficial mantida no Google Drive:
* **Nome:** `Applin - Backlinks & Outreach CRM`
* **ID do Arquivo:** `1sQijAbgxVEurWrLGzRpppxFKnOJ8Jm1IIaeE3mHkBpI`
* **URL:** [https://docs.google.com/spreadsheets/d/1sQijAbgxVEurWrLGzRpppxFKnOJ8Jm1IIaeE3mHkBpI/edit](https://docs.google.com/spreadsheets/d/1sQijAbgxVEurWrLGzRpppxFKnOJ8Jm1IIaeE3mHkBpI/edit)

### As 14 Colunas Obrigatórias do CRM:
1. `Data Mapeada` (AAAA-MM-DD)
2. `Lote` (ex: Lote 1, Lote 2...)
3. `Domínio Alvo` (ex: `campinas.sp.gov.br`)
4. `Tipo de Alvo` (Broken Link, Órgão Público, Universidade, Portal de Carreira)
5. `Autoridade (DR)` (Métrica extraída via OpenSEO)
6. `URL da Página Alvo` (Página onde o link deve ser inserido)
7. `URL Quebrada / Referência` (Link morto ou contexto da pauta)
8. `Texto Âncora / Contexto` (Âncora sugerida para o hiperlink)
9. `Artigo Sugerido do Applin` (URL absoluta canônica em `https://applin.com.br/blog/...`)
10. `Contato / E-mail Responsável` (E-mail direto do responsável ou ouvidoria)
11. `Status` (*veja ciclo de vida abaixo*)
12. `Data do Último Contato` (AAAA-MM-DD)
13. `Follow-up Previsto` (Data calculada para +7 dias após o envio)
14. `Notas & Resumo` (Message ID do Gmail, histórico de respostas e próximos passos)

### Ciclo de Vida dos Status no CRM:
```text
[Identificado]
      │
      ▼
[Rascunho Criado no Gmail]
      │
      ▼
   [Enviado] ──(Auto-responder detectado)──> [Auto-resposta Recebida / Arquivado]
      │
      ├───────────────────────┬────────────────────────┐
      ▼                       ▼                        ▼
(Sem resposta em 7 dias)   (Recusa / Sem interesse)  (Aceite / Sinal Verde)
      │                       │                        │
      ▼                       ▼                        ▼
[Follow-up 1 Disparado]   [Declinado]           [PAUTA APROVADA / EM PRODUÇÃO]
      │                                                │
      ├───────────────────────┐                        ▼
      ▼                       ▼                 [Artigo Entregue no Docs]
(Sem resposta após FU)   (Aceite tardio)               │
      │                       │                        ▼
[Encerrado / Sem Retorno]     └───────────────> [Link Publicado / Conquistado] 🏆
```

---

## ✍️ 5. Padrões de Copywriting de E-mails (Anti-Spam)

Cada e-mail deve soar como uma correspondência profissional genuína escrita por um pesquisador que conhece a realidade do destinatário.

### Regras Mandatórias de Redação:
1. **Zero Disparo Cego:** Proibido disparar centenas de e-mails de uma vez. Operar estritamente em **lotes de 3 a 5 contatos**.
2. **Saudação Específica:** Dirigir-se ao órgão ou à equipe pelo nome exato (ex: *"À equipe da SEMTRE de Piracicaba"*, *"À coordenação de Estágios do Mackenzie"*). Nunca use *"Prezado senhor(a)"* ou *"Olá webmaster"*.
3. **Reconhecimento Factual:** Citar a importância do trabalho do portal na região ou setor.
4. **Foco na Dor Social do Trabalhador:** Explicar que munícipes de baixa renda ou profissionais 45+ enfrentam bloqueios em plataformas pagas e erros de formatação no ATS.
5. **Transparência Absoluta:** Declarar explicitamente que o Applin é **100% gratuito, sem taxas ocultas e sem venda de serviços**.
6. **Assinatura Padrão E-E-A-T:**
   ```text
   Genildo Burgos
   Pesquisador de Ergonomia Digital & Editor do Applin
   gnldburgos@gmail.com | https://applin.com.br
   ```

---

## 🚀 6. Playbook Passo a Passo para Próximos Agentes

Quando o usuário pedir para gerar novos lotes de backlinks ou dar sequência ao outreach, o agente deve seguir este checklist:

### Passo 1: Triagem de Alvos & Anti-Canibalização
1. Consultar páginas do Applin com alto volume de impressões no GSC (`posições 8 a 18`).
2. Consultar o OpenSEO para extrair novos domínios com links quebrados de concorrentes ou buscar portais municipais/educacionais de cidades com mais de 100.000 habitantes.
3. Checar a autoridade de domínio (DR) — manter o sarrafo em **DR $\ge$ 35**.

### Passo 2: Estruturação do Lote no Código
1. Abrir `scripts/outreach/targets.mjs`.
2. Substituir o array `OUTREACH_TARGETS` pelos 3 a 4 novos alvos mapeados.
3. Garantir que cada e-mail tenha assunto atraente, destinatário validado e corpo personalizado.

### Passo 3: Geração dos Rascunhos ou Disparo
1. Executar no terminal:
   ```bash
   npm run outreach:draft
   ```
2. Informar ao usuário os IDs dos rascunhos criados e os detalhes dos destinatários.
3. Se o usuário pedir para enviar diretamente, rodar:
   ```bash
   npm run outreach:send
   ```

### Passo 4: Sincronização do CRM
1. Adicionar as novas linhas correspondentes em `scripts/outreach/syncCrm.mjs`.
2. Executar:
   ```bash
   npm run outreach:sync
   ```
3. Fornecer o link da planilha atualizada para o usuário.

### Passo 5: Gestão Ativa de Respostas
1. Se uma resposta chegar no Gmail (verificável via API do Gmail ou print do usuário):
   * **Auto-resposta eletrônica:** Registrar no CRM como `Auto-resposta Recebida`.
   * **Aceite de Pauta / Pedido de Artigo:**
     - Congelar novos disparos e focar no atendimento imediato da oportunidade.
     - Redigir o artigo cumprindo as métricas (Voz Passiva < 10%, Transição > 25%, 20 palavras/frase).
     - Criar o documento no Google Docs com compartilhamento público.
     - Montar a resposta com a mini-bio e anexar a foto de perfil do Genildo (`Genildo_Burgos.png`).
     - Criar o rascunho de resposta na thread do Gmail e avisar o usuário.

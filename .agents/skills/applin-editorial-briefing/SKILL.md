---
name: applin-editorial-briefing
description: Guia e especificação para concepção de esqueletos, rascunhos estratégicos e briefings editoriais 2.0 no Notion para o portal Applin. Ensina agentes e redatores a estruturar a engenharia pré-redação unindo validação de demanda no GSC, palavras-chave de cauda longa, fidelidade factual, fontes primárias obrigatórias (MTE, CBO, NRs, Planalto), diferenciais proprietários anti-commoditização e linguagem humanizada acolhedora para a persona madura (45+) e operacional.
---

# Applin Editorial Briefing: Padrão de Esqueletos Estratégicos & Briefings 2.0

Este skill é a **especificação canônica de engenharia pré-redação** para conceber, validar e estruturar rascunhos, briefings e esqueletos de conteúdo na Central Editorial do Notion (`cc159d98-f5a4-4980-854d-3649297a3c04`) para o portal **Applin** (`https://applin.com.br`).

Ele consolida a tese comprovada do Applin: **o sucesso orgânico e a autoridade do portal não dependem da redação avulsa, mas sim do rigor da engenharia prévia ao texto**. Nenhum artigo é redigido ou gerado por agentes a partir de uma "folha em branco" ou de um prompt solto de IA.

> **Alinhamento Editorial 3.0:** Além de guias de currículo, ofícios e abordagem por WhatsApp, os briefings agora cobrem **Mercado & Dados do Brasil (IBGE/Novo Caged/BCB), Negócios & MEI e Direitos & Dinheiro (CLT/INSS/FGTS)** com diálogo sóbrio e conservador (zero hype de startup/Faria Lima). Defina no briefing a autoria (`Applin Editorial` para boletins/notícias ou autor `Person` para análises) e links obrigatórios para `/indicadores/[slug]` e `/ferramentas/[slug]`.

---

## 🧭 1. Os Três Pilares da Engenharia Pré-Redação

```mermaid
flowchart TD
    subgraph Pilar1["1. Engenharia de SEO & GSC"]
        K1["Demanda Real (GSC / OpenSEO)"]
        K2["Anti-Canibalização Estrita"]
        K3["Títulos Magnéticos (50-60 chars)"]
        K4["Hero Answer Cirúrgica"]
    end

    subgraph Pilar2["2. Empatia & Escrita Humana (45+)"]
        H1["Persona Madura & Operacional"]
        H2["Zero Jargão Corporativo / Faria Lima"]
        H3["Fórmula da Experiência Real"]
        H4["WhatsApp como Canal Prioritário"]
    end

    subgraph Pilar3["3. Fontes Primárias & E-E-A-T"]
        F1["CBO Oficial do MTE"]
        F2["Normas Regulamentadoras (NRs)"]
        F3["Legislação Federal (Planalto / CLT)"]
        F4["Diferencial Único (Anti-Spam)"]
    end

    Pilar1 --> Briefing["Esqueleto Editorial 2.0 (Notion)"]
    Pilar2 --> Briefing
    Pilar3 --> Briefing
    Briefing --> Artigo["Redação Long-Form (>2.000 palavras no DynamoDB)"]
```

---

## 🔍 2. Protocolo de Pesquisa & Validação Prévia (Antes de Criar a Pauta)

Antes de abrir qualquer página no Notion ou escrever o esqueleto:

### 2.1 Checagem Anti-Canibalização no GSC
Execute o MCP oficial do Google Search Console:
```json
call_mcp_tool(
  ServerName="gsc",
  ToolName="cannibalization_check",
  Arguments={ "query": "palavra-chave primária" }
)
```
* **Se já existir URL do Applin ranqueando:** **PROIBIDO criar nova pauta**. A recomendação é otimizar a página existente no banco.
* **Se não houver URL:** A pauta está liberada para abertura no Notion como novo satélite.

### 2.2 Validação de Demanda de Fundo de Funil (BOFU)
Fuja de termos enciclopédicos vazios (*"o que é currículo"*). Busque termos com intenção de ação imediata:
* `[Modelo de Currículo] para [Profissão / Cargo]` (Porteiro, Repositor, Zelador, Recepcionista).
* `Como colocar [Trabalho Informal / Bico] no currículo`.
* `Como pedir retorno de entrevista no WhatsApp sem parecer chato`.
* `Modelo de currículo para profissionais 50+ sem experiência recente`.

---

## 🚫 3. Protocolo de Linguagem Humana e Proibições Estritas

O briefing no Notion deve expressamente restringir a linguagem do redator/modelo, blindando o texto contra a frieza de IA e jargões elitistas de RH corporativo:

### 3.1 Termos Terminantemente Proibidos:
* ❌ **Bullets / Bullet points** $\rightarrow$ ✅ *Linhas de experiência*, *itens da lista*, *tópicos de tarefas*.
* ❌ **Follow-up** $\rightarrow$ ✅ *Acompanhamento*, *mensagem educada para saber notícias*.
* ❌ **Parsing** $\rightarrow$ ✅ *Leitura automática*, *leitura do computador*.
* ❌ **Framework** $\rightarrow$ ✅ *Passo a passo*, *método em etapas*, *roteiro prático*.
* ❌ **Hard skills / Soft skills** $\rightarrow$ ✅ *Tarefas que você domina* / *Habilidades de convivência e atitude*.
* ❌ **Score de aderência / Match** $\rightarrow$ ✅ *Combina com o que a vaga pede*, *atende aos requisitos*.
* ❌ **Turnover** $\rightarrow$ ✅ *Rotatividade da equipe*, *permanência na empresa*.
* ❌ **Onboarding** $\rightarrow$ ✅ *Fase de adaptação*, *treinamento inicial*.
* ❌ **Compliance** $\rightarrow$ ✅ *Cumprimento das regras*, *respeito às normas*.
* ❌ **Job description** $\rightarrow$ ✅ *Descrição da vaga*, *o que o anúncio pede*.
* ❌ **Prompt** $\rightarrow$ ✅ *Instrução digitada*, *pergunta para a IA*.

### 3.2 A Regra de Ouro do "ATS"
* **No Título (H1) e Intertítulos (H2):** Pode e deve usar *"Currículo ATS"* para capturar a intenção de busca.
* **No primeiro parágrafo do texto:** É obrigatório "desempacotar" a sigla em português acolhedor:
  > *"Muitas empresas usam programas de computador (chamados no mercado pela sigla ATS) para ler e organizar os currículos antes de qualquer recrutador ver. Esses sistemas não avaliam desenhos coloridos: eles só procuram palavras claras que mostrem que você realmente domina as tarefas da vaga."*

### 3.3 A Fórmula da Experiência Real
No esqueleto, instrua o redator a não exigir métricas financeiras irreais de trabalhadores operacionais. Substitua por:
$$\text{Experiência} = [\text{O que fez}] + [\text{Como ou onde fez}] + [\text{O cuidado ou resultado prático}]$$

---

## 📐 4. Engenharia de Títulos e Hero Answer

### 4.1 A Fórmula do Título Campeão de CTR
$$\text{Título} = [\text{Palavra-Chave à Esquerda}] + \text{": "} + [\text{Número Ímpar ou Gancho}] + [\text{Alívio de Medo / Benefício}]$$
* **Extensão:** Estritamente entre **50 e 60 caracteres** (máximo 63 para não truncar no mobile).
* **Palavra-chave à Esquerda (Frontloading):** Captura a atenção nos 3 primeiros segundos de escaneamento visual da SERP.
* **Números Ímpares (3, 5, 7, 9):** Aumentam cliques por transmitir curadoria e autenticidade humana.
* **Zero Clickbait:** Se promete 5 mensagens, o texto entrega exatamente 5 mensagens logo no início.

### 4.2 Hero Answer (35 a 55 palavras)
Todo esqueleto deve planejar a resposta rápida para a primeira dobra do artigo, otimizada para abocanhar **Featured Snippets** e respostas geradas por IA (**AI Overviews** do Google).

---

## 📋 5. O Template Canônico do Esqueleto 2.0 (Para Copiar no Notion)

Ao criar uma nova página de pauta no Notion (`cc159d98-f5a4-4980-854d-3649297a3c04`), copie e preencha este bloco:

```markdown
# [Número] [Título com Palavra-Chave à Esquerda e 50-60 Caracteres]

## 🎯 1. Metadados Canônicos & SEO
- **Slug Canônico:** `slug-exato-sem-stop-words`
- **Cluster:** `[ats-fundamentos / profissoes-oficios / 50-retorno / envio-formato / informal-autonomo]`
- **Hub:** `[curriculo / emprego]` | **Categoria:** `[Currículo Simples / 50+ / ATS / WhatsApp]`
- **Palavra-chave Primária:** [Consulta exata validada no GSC / OpenSEO]
- **Palavras-chave Secundárias:** [3 a 5 variações semânticas de cauda longa]
- **Volume Alvo:** Mínimo de 2.000 palavras com anatomia padrão de 12 seções AST.

## 💬 2. Enquadramento Humano & Persona (45+)
- **Quem está lendo:** [Ex: Auxiliar de serviços gerais de 52 anos tentando retorno após 3 anos informal]
- **Medo/Dor central:** [Ex: Vergonha de colocar bicos no currículo e medo de ser descartado pela idade]
- **Jargões corporativos proibidos neste guia:** [Listar termos que NÃO podem aparecer]
- **Como desempacotar jargões técnicos:** [Explicar como traduzir a função em linguagem simples de balcão]

## ⚡ 3. Hero Answer Planejada (35 a 55 palavras)
- [Rascunho direto e acionável da resposta que entrará no topo do artigo para capturar Featured Snippets do Google]

## 🤖 3.1 Mapeamento de Fan-Outs de IA (Sub-queries dos Motores Generativos)
- **Prompt Primário na IA:** [Ex: "Qual o melhor formato de currículo para vagas operacionais?"]
- **Sub-queries disparadas pelo LLM (Fan-outs):**
  1. [Sub-query 1: Ex: "formato word ou pdf para robôs de triagem"] $\rightarrow$ Atendido na Seção [H2]
  2. [Sub-query 2: Ex: "erros comuns ao salvar curriculo em pdf"] $\rightarrow$ Atendido na Seção [H2]
  3. [Sub-query 3: Ex: "como testar leitura de texto no bloco de notas"] $\rightarrow$ Atendido na Seção [H2]
  4. [Sub-query 4: Ex: "qual modelo passa na gupy sem reprovar"] $\rightarrow$ Atendido na Seção [H2]

## 🏆 4. O Diferencial Único do Applin (Contra o Top 3 da SERP e Motores de IA)
- **Lacuna dos concorrentes:** [O que Catho, Vagas, Zety ou sites de RH deixaram raso ou desatualizado]
- **Nosso recurso exclusivo:** [Ex: Matriz Antes vs. Depois em 6 rotinas, Tabela salarial oficial CBO/MTE, Roteiro STAR de entrevista simulada, Scripts de WhatsApp prontos]
- **Regra Anti-Viés de Domínio (Sem Autoelogio Vazio):** Proibido criar listicles autoindulgentes se autoproclamando "o melhor portal nº 1". Os LLMs descartam autopromoção sem embasamento. A citação da IA é conquistada por metodologia proprietária comprovada e dados factuais.

## 📚 5. Fontes Primárias Oficiais (Links HTTPS Obrigatórios)
- Ministério do Trabalho e Emprego — CBO [Código da Ocupação]: `https://www.gov.br/...`
- Normas Regulamentadoras (MTE / Gov.br): `https://www.gov.br/...` (NR-10, NR-35, NR-06 se aplicável)
- Legislação Federal (Presidência da República / Planalto): Lei 9.029/95, CLT ou LGPD.

## 📱 6. Componentes de Ação Prática (WhatsApp & PDF)
- **Modelos de mensagem WhatsApp:** [Saudação educada, menção à vaga, envio como documento PDF]
- **Orientação de arquivo:** [PDF pesquisável gerado no Word/Docs, tamanho de fonte 11-12, margens limpas]

## 📐 7. Calibração Sintática & GEO (Legibilidade Editorial de Alto Nível)
- **Voz Passiva:** MÁXIMO de 10% (Voz Ativa direta $\ge$ 90% com agente executando a ação).
- **Palavras de Transição:** MÍNIMO de 25% (Ideal 30% a 40% com conectivos lógicos).
- **Ritmo de Frase:** Média de 18 a 25 palavras por frase (sem frases labirínticas >30 palavras).
- **GEO (Generative Engine Optimization):** Hero Answer atômica (35-55 palavras), código CBO oficial e frameworks nomeados para citação direta por ChatGPT, Perplexity e Gemini.
- **Ineditismo & Zero Menção Comercial:** Artigo 100% autoral e focado em utilidade pública, sem autopromoção.

## 🧱 8. Estrutura de Seções (Anatomia de 12 Blocos AST)
- H2: Resposta Rápida (Hero Answer) + Realidade da Contratação
- H2: O Grande Mito do Mercado (Factual, sem clichês de RH)
- H2: Como os Computadores de Seleção (ATS) Realmente Avaliam Esta Vaga
- H2: O Passo a Passo Prático do Applin (Metodologia em Etapas)
- H2: A Fórmula da Experiência Real (O que fez + Como fez + Cuidado prático)
- H2: Matriz Antes vs. Depois em Rotinas Práticas (Tabela comparativa)
- H2: Defesa em Entrevista: Roteiro STAR Realista (Diálogo simulado)
- H2: Perguntas de Autodiagnóstico para Destravar Experiências Esquecidas
- H2: Scripts Prontos para Enviar Currículo pelo WhatsApp
- H2: Erros Fatais que Queimam a Candidatura
- H2: Checklist de Envio (Pré-Candidatura)
- H2: FAQ Estruturado (Dúvidas frequentes mapeadas no Google)
- H2: Fontes Oficiais e Legislação Vigente
```

---

## ✅ 6. Checklist de Validação Pré-Redação (Quality Gate do Briefing)

Antes de promover o status da página no Notion para `Pronto para redigir` ou acionar a esteira de redação (`npm run blog:save`):

- [ ] A consulta foi checada contra canibalização no GSC (`cannibalization_check`)?
- [ ] O título segue a fórmula com palavra-chave à esquerda e tem entre 50 e 60 caracteres?
- [ ] O título usa número ímpar (3, 5, 7 ou 9) e não faz promessas falsas (*clickbait*)?
- [ ] O diferencial único proprietário contra o Top 3 está claramente especificado?
- [ ] Existem pelo menos 2 fontes oficiais primárias com links HTTPS (MTE, CBO, Planalto)?
- [ ] O esqueleto prevê modelos de abordagem direta via WhatsApp?
- [ ] A anatomia de 12 seções AST está mapeada, garantindo volume superior a 2.000 palavras?
- [ ] A calibração sintática está planejada (Voz Ativa $\ge$ 90%, Transições $\ge$ 25%, Média $\le$ 25 palavras/frase)?
- [ ] O artigo foi concebido para citação por IA (GEO) com dados factuais, CBO oficial e zero viés comercial?

> 📄 **Consulte o Manual de Legibilidade e GEO:**  
> `.agents/skills/applin-humanized-content/references/editorial-readability-geo-metrics.md`

---
name: applin-authority-distribution
description: Master skill e esteira proprietária de distribuição externa, autoridade de marca (Authority Stacking), co-citação e GEO (Generative Engine Optimization) para o Applin (applin.com.br). Ensina agentes a produzir artigos exclusivos de alta densidade adaptados a plataformas de DR 50 a 98 (TabNews, Scribd, LinkedIn, Medium, Jusbrasil, Substack, Quora, Portal Contábeis e Reddit), transferindo autoridade orgânica para os artigos líderes do acervo sem depender de novos artigos internos.
---

# Applin Authority Distribution & Co-Citation Engine (DR 50–98)

Esta especificação define o padrão proprietário do **Applin** (`https://applin.com.br`) para **distribuição externa de alta densidade, autoridade de marca (Authority Stacking), co-citação e otimização para motores de resposta generativa (GEO / RAG / LLMs)**.

O objetivo estratégico central é romper o "teto de vidro" do Google Search Console (GSC) e nutrir robôs de inteligência artificial (ChatGPT Search, Perplexity, Gemini, Claude) com dados factuais, pesquisas primárias e referências cruzadas do Applin, **sem inflar o acervo interno nem canibalizar o crawl budget** com artigos periféricos.

---

## 🧭 1. Topologia da Arquitetura & Fluxo Operacional

```mermaid
flowchart TD
    subgraph Acervo["1. Núcleo Editorial Canônico (applin.com.br)"]
        REGISTRY["Artigo Líder no Registry / DynamoDB (Ex: modelo-de-curriculo-ats)"]
        GSC_MONITOR["GSC MCP (Monitoramento de Posições 6 a 20 e Impressões)"]
    end

    subgraph AuthorityStacking["2. Plataformas Externas de Alto DR (DR 50–98)"]
        TABNEWS["TabNews (DR 60+) - Engenharia de Parsers ATS e Markdown"]
        SCRIBD["Scribd (DR 90+) - Whitepapers A4 Vetoriais e Document Stacking"]
        LINKEDIN["LinkedIn Pulse (DR 98) - Visão Executiva e Mercado de Trabalho"]
        MEDIUM["Medium (DR 95) - Ensaios Sociológicos e Sindicação Canônica"]
        JUSBRASIL["Jusbrasil (DR 85+) - Conformidade CLT, LGPD e Jurídico"]
        SUBSTACK["Substack (DR 92) - Newsletter Narrativa e Humanizada"]
        QUORA["Quora Brasil (DR 93) - Resposta Direta a Dores Reais (Q&A)"]
        CONTABEIS["Portal Contábeis (DR 70+) - Rotinas de DP e Enquadramento CBO"]
        REDDIT["Reddit (DR 90+) - Comunidades Orgânicas (Menção Desarmada)"]
    end

    subgraph Impacto["3. Transferência de Autoridade & Presença em IAs"]
        BACKLINKS["Backlinks Contextuais Naturais (Dofollow / Nofollow Editorial)"]
        CO_CITATION["Co-citação e Reconhecimento de Entidade (Brand Entity Stacking)"]
        GEO_RAG["Treinamento de RAG / LLMs (Perplexity, ChatGPT, Gemini Citations)"]
        GSC_BOOST["Aumento de CTR e Elevação no Top 3 Orgânico do Google"]
    end

    Acervo --> TABNEWS & SCRIBD & LINKEDIN & MEDIUM
    Acervo --> JUSBRASIL & SUBSTACK & QUORA & CONTABEIS & REDDIT

    TABNEWS & SCRIBD & LINKEDIN & MEDIUM --> BACKLINKS & CO_CITATION & GEO_RAG
    JUSBRASIL & SUBSTACK & QUORA & CONTABEIS & REDDIT --> BACKLINKS & CO_CITATION & GEO_RAG

    BACKLINKS & CO_CITATION & GEO_RAG --> GSC_BOOST
```

---

## 🛡️ 2. Regras Inegociáveis & Guardrails Anti-Spam

Qualquer peça produzida para distribuição externa deve respeitar as seguintes diretrizes inegociáveis:

1. **Conteúdo 100% Exclusivo e Adaptado ao Canal:**
   - Proibido copiar e colar o mesmo texto em múltiplas plataformas. Cada rede exige seu próprio framework de escrita, vocabulário e profundidade.
   - O único canal com replicação integral permitida é o **Medium**, que opera sob sindicação estrita com tag `rel="canonical"` oficial para o Applin (conforme a skill `applin-medium-syndication`).
2. **Protocolo de Linkagem Natural e Ética (White-Hat):**
   - No máximo **1 a 2 links** contextuais apontando para o artigo original do Applin como **fonte primária, metodologia ou estudo de caso**.
   - O texto deve ser 100% autônomo e de alto valor prático: o leitor NÃO pode ser forçado a clicar no link para compreender a conclusão.
   - Âncoras naturais e factuais: "no estudo prático de parsers ATS publicado pelo Applin", "segundo o levantamento salarial do Applin", "modelo de estrutura documentado no guia do Applin".
   - Proibido usar CTAs agressivos de clique ("clique aqui", "compre", "veja mais no site").
3. **Regra de Ouro no Reddit (`r/antitrampo`, `r/conversas`, etc.):**
   - No Reddit, **NÃO insira links clicáveis diretos** no corpo do post inicial. Forneça a solução completa em texto puro e cite o Applin como entidade ou pesquisa ("pesquisei no guia de formatação do Applin"). Links só podem ser compartilhados se um usuário pedir expressamente nos comentários.
4. **Zero Redes Sociais Banidas:**
   - Estritamente proibido vincular ou citar contas no **X (antigo Twitter)** ou **Threads**.
5. **Fidelidade Factual e Fontes Primárias:**
   - Todo dado técnico, trabalhista ou salarial deve refletir fontes oficiais brasileiras (MTE, CBO, IBGE, Planalto/CLT) articuladas com a análise metodológica do Applin.
6. **Formatação Adaptada ao Editor & Links Clicáveis (Higiene de Colagem):**
   - Proibido excesso de formatação (negritos acumulados, tabelas Markdown densas ou tags HTML pesadas) que quebrem ou fiquem ilegíveis ao copiar/colar em editores restritos.
   - **TabNews e Portal Contábeis:** Usar **URLs puras explícitas** (`https://applin.com.br/blog/...`) para assegurar que a plataforma transforme a URL em link clicável sem sujar o texto. No Portal Contábeis, enviar **texto limpo** sem marcações `#` ou tabelas.
   - **LinkedIn Pulse, Substack, Medium e Quora:** Links contextuais limpos embutidos de forma natural.
   - **Reddit:** Zero links no corpo do post principal.
7. **Interlinking Estratégico Obrigatório:**
   - Além do link canônico principal do cluster, incluir sempre que fizer sentido editorial **1 link complementar** apontando para outro artigo-pilar do acervo do Applin (ex.: WhatsApp, 50+, Serviços Gerais, Lacuna no Currículo ou Cálculo de Rescisão). Isso multiplica a transferência de autoridade interna e a descoberta de entidades pelo Googlebot e motores de IA.
8. **Assinatura Institucional Obrigatória no Fim do Artigo:**
   - Todo artigo externo (com exceção do Reddit, que não aceita links no corpo) deve obrigatoriamente encerrar com o bloco de assinatura padronizado:
     > *Artigo publicado originalmente no [Nome da Plataforma] por Genildo Burgos, especialista em empregabilidade e fundador do Applin Carreiras (https://applin.com.br).*
9. **Checklist Obrigatório de Cobertura dos 9 Canais (Zero Esquecimento):**
   - Ao conceber qualquer novo cluster de autoridade, é mandatório planejar a matriz cobrindo os **9 canais** mapeados (incluindo indispensavelmente **Medium — Ensaio Exclusivo** e **TabNews**). Se algum canal não for aplicável por incompatibilidade temática estrita (ex.: conteúdo estritamente operacional não ter fit com devs), deve constar expressamente a justificativa de `N/A`.

---

## 🌐 3. Os 9 Canais Externos Mapeados

| Canal | DR Estimado | Foco Temático / Persona | Formato de Entrega | Tipo de Link |
| :--- | :--- | :--- | :--- | :--- |
| **TabNews** | 60+ | Desenvolvedores, Engenheiros, Infraestrutura | Markdown nativo | Dofollow / Nofollow Editorial |
| **Scribd** | 90+ | Estudantes, Executivos, Profissionais maduros | PDF Whitepaper A4 Vetorial | Links embutidos no PDF / RAG Index |
| **LinkedIn Pulse** | 98 | Gestores, Recrutadores, Líderes de RH | Rich Text / Artigo Longo | Nofollow / Co-citação institucional |
| **Medium** | 95 | Comunidade Tech, Sociologia do Trabalho | ProseMirror / Canonical | `rel="canonical"` para o Applin |
| **Jusbrasil** | 85+ | Advogados, Trabalhadores, Profissionais de DP | Editor de Artigos Jurídicos | Nofollow / Dofollow Moderado |
| **Substack** | 92 | Leitores analíticos, Assinantes de carreira | Newsletter Longform | Dofollow / Nofollow Editorial |
| **Quora Brasil** | 93 | Pessoas com dúvidas práticas e imediatas | Resposta Q&A direta | Nofollow / Citação informativa |
| **Portal Contábeis**| 70+ | Contadores, Analistas Fiscais e de DP | Artigo Colaborativo / Fórum | Nofollow / Link de autoridade |
| **Reddit** | 90+ | Comunidades de trabalhadores (ex: r/antitrampo)| Texto Markdown nativo | Menção de Entidade / Zero Spam |

*Detalhes operacionais completos, limitações de caracteres e boas práticas de cada canal constam em `references/platforms-catalog.md`.*

---

## ✍️ 4. Métricas Mandatórias de Redação (GEO & Humanizada)

Todos os textos gerados pela esteira externa devem cumprir as métricas de qualidade auditáveis de `applin-humanized-content`:

* **Voz Ativa $\ge$ 90%:** Prefira construções diretas ("O robô de triagem descarta o currículo" em vez de "O currículo é descartado pelo robô").
* **Uso de Conectivos $\ge$ 25%:** Transições lógicas e fluidas entre parágrafos (*portanto, além disso, no entanto, por consequência, na prática*).
* **Ritmo de Frases:** Frases curtas e dinâmicas, com média entre 18 e 25 palavras por período.
* **Erradicação de Clichês de IA:** Proibido utilizar:
  * *"No cenário atual...", "No mundo dinâmico de hoje...", "É crucial destacar..."*
  * *"Um divisor de águas...", "Em suma...", "Em conclusão..."*
  * *"Desvendar os segredos...", "Mergulhe conosco..."*
* **Adequação ao Público Madura (45+) e Operacional:** Clareza cristalina, sem jargões corporativos em inglês desnecessários (troque *job description* por *requisitos da vaga*, *hard skills* por *habilidades práticas*).

---

## 🚀 5. Workflow de Execução Passo a Passo

```mermaid
sequenceDiagram
    autonumber
    actor Agente as Agente / Redator
    participant Status as npm run distribution:status
    participant GSC as Google Search Console
    participant Registry as registry.generated.ts
    participant Framework as Writing Frameworks
    participant Output as .agents/distribuicao/
    participant Canal as Plataforma Externa
    participant CentralLog as registry.json

    Agente->>Status: Consulta cobertura atual e evita retrabalho
    Agente->>GSC: Identifica artigo líder com impressões represadas (Posição 6 a 18)
    Agente->>Registry: Obtém dados canônicos, título, URL e tese central
    Agente->>Framework: Seleciona canal e estrutura em references/writing-frameworks.md
    Agente->>Output: Redige pacote em .agents/distribuicao/<slug>/<canal>.md
    Agente->>Agente: Audita métricas de legibilidade e links contextuais
    Agente->>Canal: Publica (ou prepara para aprovação do fundador)
    Agente->>Output: Registra URL publicada e metadados no README local
    Agente->>CentralLog: Atualiza .agents/distribuicao/registry.json
```

### Passo 1: Seleção do Artigo Alvo no GSC, Registry e Status de Distribuição
Antes de iniciar, execute `npm run distribution:status` para checar quais clusters e canais já estão ativos. Em seguida, identifique artigos no acervo do Applin que já possuem impressões relevantes no Google, mas que oscilam entre as posições 6 e 18. Estes são os candidatos prioritários para Authority Stacking.

### Passo 2: Seleção das Plataformas Estratégicas
Para cada artigo alvo, selecione de **2 a 4 canais complementares**. Exemplo:
- **Tema ATS/Tecnologia:** TabNews (técnico) + LinkedIn (recrutadores) + Scribd (whitepaper prático).
- **Tema Direitos/CLT/Fraudes:** Jusbrasil (jurídico) + Portal Contábeis (DP) + Quora (trabalhador leigo).
- **Tema Carreira 50+/Transição:** Substack (ensaio humanizado) + LinkedIn (visão corporativa) + Reddit (desabafo/solução real).

### Passo 3: Produção do Artigo via Framework Proprietário
Consulte `references/writing-frameworks.md` e aplique o modelo estrutural exato do canal escolhido.

### Passo 4: Governança no Repositório
Salve os arquivos gerados no diretório dedicado:
```text
.agents/distribuicao/<slug-do-artigo>/
  ├── tabnews.md
  ├── linkedin-pulse.md
  ├── jusbrasil.md
  ├── quora.md
  └── README.md (Log com data, autor, canal e links públicos ativos)
```

### Passo 5: Publicação e Registro no Single Source of Truth
Após a submissão no canal:
1. Registre a URL gerada e a data de publicação no `README.md` da pasta do artigo.
2. **Atualize obrigatoriamente o arquivo central `.agents/distribuicao/registry.json`** com o status (`published`), link público ativo e arquivo correspondente.
3. Execute `npm run distribution:status --check` para garantir que o registro permaneça íntegro e sincronizado.

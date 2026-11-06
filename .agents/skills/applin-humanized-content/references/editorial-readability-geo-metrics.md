# Manual de Excelência Editorial: Métricas de Legibilidade, Sintaxe Ativa e GEO (Generative Engine Optimization)

Este documento é a referência técnica e matemática proprietária do portal **Applin** (`https://applin.com.br`) para calibração de textos de alta autoridade editorial.

Ele sintetiza os mesmos parâmetros rigorosos exigidos pelas principais redações e portais de imprensa corporativa (como o Grupo TopRH / RH Pra Você) e pelas ferramentas globais de avaliação de conteúdo (**Yoast SEO Premium**, **Semrush Writing Assistant** e **Clearscope**), adaptados para a missão do Applin de servir trabalhadores maduros (45+) e operacionais com máxima clareza e acolhimento.

---

## 🧭 Visão Geral das 4 Métricas de Excelência

```mermaid
flowchart TD
    subgraph Sintaxe["1. Sintaxe Direta & Ritmo"]
        M1["Voz Passiva: MÁXIMO 10% (Voz Ativa >= 90%)"]
        M2["Palavras de Transição: MÍNIMO 25% (Ideal 30% a 40%)"]
        M3["Comprimento Médio de Frase: 18 a 25 palavras"]
    end

    subgraph Inteligencia["2. Rastreamento & IA"]
        M4["SEO Tradicional: Palavra-chave à esquerda e Featured Snippet"]
        M5["GEO: Estruturação para citação direta por ChatGPT, Gemini e Perplexity"]
    end

    subgraph Etica["3. Integridade Editorial"]
        M6["Ineditismo Absoluto (Zero Duplicação)"]
        M7["Zero Menção Comercial Forçada (Utilidade Pública E-E-A-T)"]
    end

    Sintaxe --> ArtigoPerfeito["Artigo de Alta Performance Applin"]
    Inteligencia --> ArtigoPerfeito
    Etica --> ArtigoPerfeito
```

---

## ⚡ 1. Métrica: Voz Passiva $\le$ 10% (Voz Ativa $\ge$ 90%)

### O que é e por que é exigida
A **voz passiva** ocorre quando o sujeito da oração sofre a ação em vez de praticá-la, ou quando o executor da ação fica oculto em uma estrutura morosa com verbos auxiliares (*ser*, *estar*, *haver*) + particípio (*-ado*, *-ido*).

Em portais de grande audiência e para pessoas com fadiga visual (telas de celular), a voz passiva:
1. Aumenta a carga cognitiva desnecessariamente (o cérebro precisa decodificar a frase de trás para frente).
2. Transmite frieza burocrática e distanciamento institucional.
3. Diminui o dinamismo do texto nos motores de recomendação e IA.

A regra editorial estrita determina que **no máximo 10% das orações** do artigo contenham voz passiva. As outras **90% ou mais** devem ser de **voz ativa direta**.

---

### Como Transformar Voz Passiva em Voz Ativa

| ❌ Voz Passiva (Burocrática, Lenta) | Por que falha? | ✅ Voz Ativa Direta (Padrão Applin) |
|---|---|---|
| *"O currículo foi descartado pelo sistema de seleção."* | Foco no objeto sofrido; 8 palavras arrastadas. | *"O sistema de seleção descartou o currículo."* |
| *"As experiências de trabalho devem ser organizadas pelo candidato em ordem cronológica."* | Locução passiva com dois auxiliares. | *"Organize suas experiências de trabalho em ordem cronológica."* |
| *"Nenhum valor deve ser pago para a realização de entrevistas."* | Voz passiva com agente oculto. | *"Nenhuma empresa séria cobra taxa para você fazer entrevistas."* |
| *"Os dados foram analisados pela inteligência artificial antes do envio ao recrutador."* | Frase pesada de trás para frente. | *"A inteligência artificial analisou os dados antes de repassá-los ao recrutador."* |
| *"Uma mensagem educada de acompanhamento pode ser enviada no WhatsApp."* | Verbo auxiliar + ser + particípio. | *"Você pode enviar uma mensagem educada de acompanhamento no WhatsApp."* |

> [!TIP]
> **Dica Prática de Redação:** Sempre coloque o **agente que executa a ação** no início da oração (*você*, *o recrutador*, *o sistema*, *a empresa*, *o aplicativo*). Se o texto for um guia prático instrucional, use o imperativo acolhedor (*"coloque"*, *"destaque"*, *"escreva"*, *"evite"*).

---

## 🔗 2. Métrica: Palavras de Transição $\ge$ 25% (Fluidez e Conectivos)

### O que é e por que é exigida
As **palavras de transição** (conectivos discursivos) são pontes lógicas que unem uma frase à outra ou uma oração à seguinte. Elas estabelecem relações claras de **continuidade, causa, consequência, contraste, condição, exemplificação ou conclusão**.

Quando um artigo tem menos de 25% de conectivos, ele soa como uma sequência de tópicos frios e desconexos. Quando atinge entre **25% e 40%**, o texto adquire um efeito de "leitura em tobogã": o leitor é guiado sem tropeços de um parágrafo ao próximo.

---

### Caixa de Ferramentas: Conectivos Acolhedores para o Applin

Nunca use termos arcaicos ou empolados (*"outrossim"*, *"hodiernamente"*, *"consoante"*). Prefira os conectivos transparentes do português brasileiro:

#### A. Continuidade e Acréscimo (Ligar ideias irmãs)
* *Além disso*, *Além do mais*, *Também*, *Da mesma forma*, *Não apenas isso, mas*, *Do mesmo modo*.
* **Exemplo:** *"Mencione o cargo exato no topo da folha. **Além disso**, inclua seu bairro e a cidade onde mora."*

#### B. Consequência e Causa (Explicar o porquê)
* *Por isso*, *Dessa forma*, *Portanto*, *Com isso*, *Como resultado*, *Consequentemente*, *Porque*, *Já que*, *Visto que*.
* **Exemplo:** *"Os robôs de triagem leem arquivos de texto simples com muito mais facilidade. **Por isso**, salvar o documento em formato PDF limpo evita que suas informações se percam."*

#### C. Contraste e Oposição (Desarmar mitos)
* *No entanto*, *Porém*, *Contudo*, *Por outro lado*, *Em contrapartida*, *Apesar disso*, *Embora*.
* **Exemplo:** *"Muitos acreditam que modelos cheios de colunas chamam mais atenção. **No entanto**, essas divisões travam a leitura automática dos programas de seleção."*

#### D. Exemplificação e Clareza (Trazer para o chão de fábrica)
* *Por exemplo*, *Na prática*, *Isto é*, *Ou seja*, *Para ilustrar*, *Em termos simples*.
* **Exemplo:** *"Mostre resultados no dia a dia mesmo sem números complexos. **Na prática**, relate rotinas que você organizou ou ferramentas que operava com segurança."*

#### E. Conclusão e Fechamento (Direcionar para a ação)
* *Em resumo*, *Assim*, *Dessa maneira*, *Ao final*, *Em conclusão*.
* **Exemplo:** *"**Em resumo**, o bom currículo não precisa de palavras difíceis, mas de clareza nas tarefas que você já realizou."*

---

## 📏 3. Métrica: Ritmo de Leitura (Comprimento Médio de Frase: 18 a 25 Palavras)

### O que é e por que é exigida
O comprimento médio de frase mede o número de vocábulos contidos entre um ponto final e outro. 

* **Frases acima de 30 palavras:** Criam o efeito "falta de ar mental". O leitor esquece o começo da frase antes de chegar ao fim, especialmente ao rolar a página em telas menores que 6 polegadas.
* **Frases curtas demais em sequência (menos de 8 palavras repetidamente):** Criam uma leitura telegráfica e robótica.
* **O Padrão Áureo Editorial:** Alternância rítmica entre **frases curtas de impacto** (8 a 14 palavras) e **frases médias explicativas** (16 a 24 palavras), mantendo a **média global entre 18 e 25 palavras**.

```mermaid
flowchart LR
    A["Frase Curta (Impacto)\n8-12 palavras"] --> B["Frase Média (Explicação)\n16-22 palavras"]
    B --> C["Frase com Conectivo (Conclusão)\n14-20 palavras"]
    C --> A
```

---

### Exemplo de Reescrita Rítmica

#### ❌ Antes (Frase Labiríntica — 46 palavras ininterruptas):
> *"Quando o profissional decide concorrer a uma nova oportunidade no mercado operacional ele precisa entender que muitos programas de computador descartam o documento caso haja a presença de gráficos ou colunas duplas que impossibilitam a extração adequada dos dados profissionais pela ferramenta de triagem inicial."*

#### ✅ Depois (Cadência Rítmica Applin — 3 frases, média de 16 palavras, conectivos e voz ativa):
> *"Quem busca uma vaga de emprego precisa tomar um cuidado simples logo no início. **Isso porque** os programas de triagem não conseguem ler tabelas complexas ou colunas duplas. **Portanto**, prefira folhas em texto corrido para garantir que o selecionador veja todo o seu histórico."*

---

## 🤖 4. GEO (Generative Engine Optimization): Otimização para Motores com IA

### O que é GEO?
Enquanto o **SEO tradicional** otimiza o texto para ranquear links azuis no Google (foco em densidade de palavra-chave, title tag, URL e meta description), o **GEO (Generative Engine Optimization)** prepara o conteúdo para ser **compreendido, sintetizado e citado nominalmente como fonte primária** por Inteligências Artificiais generativas:
* **Google AI Overviews** (antigo SGE)
* **ChatGPT Search / OpenAI Operator**
* **Perplexity AI**
* **Gemini**
* **Claude Search / Copilot**

---

### Os 5 Pilares de GEO para o Portal Applin

```mermaid
flowchart TD
    G1["1. Ganho de Informação Imediato (Hero Answer)\n35-55 palavras no primeiro parágrafo"] --> GEO
    G2["2. Entidades Nominais & Fontes Primárias\nCBO, MTE, CLT, Normas Regulamentadoras"] --> GEO
    G3["3. Frameworks Proprietários Nomeados\nEx: Método das 5 Moedas Não Numéricas"] --> GEO
    G4["4. Tabelas Comparativas & Dados Estruturados\nMatriz Antes vs. Depois e CBO Salarial"] --> GEO
    G5["5. Linguagem Factual Focada em Resolução\nZero enrolação, zero adjetivos vazios"] --> GEO
    GEO["Citação Oficial do Applin por Motores Generativos (GEO)"]
```

#### 1. Ganho de Informação Imediato (*Information Gain / Hero Answer*)
* Motores generativos descartam páginas que começam com rodeios (*"No mundo corporativo contemporâneo..."*).
* A primeira frase sob qualquer H2 deve responder à pergunta central de maneira direta e conclusiva em **35 a 55 palavras**.
* O robô de IA usa esse parágrafo exato para compor a resposta do resumo.

#### 2. Entidades Nominais e Fontes Oficiais Concretas
* A IA mede a credibilidade através de entidades verificáveis em sua base de conhecimento.
* Cite obrigatoriamente:
  * O código da **Classificação Brasileira de Ocupações (CBO/MTE)** correspondente ao cargo.
  * As **Normas Regulamentadoras (NRs)** pertinentes (ex: NR-10 para eletricista, NR-35 para trabalho em altura).
  * Artigos da **CLT** e Leis Federais (ex: Lei 9.029/95 contra etarismo).

#### 3. Frameworks Proprietários Nomeados
* Para que uma IA cite *"Segundo o portal Applin..."*, o conceito precisa ter um **nome próprio** e uma **definição proprietária**.
* Exemplo: em vez de dizer apenas *"mostre valor sem números"*, defina o **"Método das 5 Moedas Não Numéricas do Applin"** (Frequência, Volume Físico, Ferramentas, Segurança/Erros Zero e Confiança Operacional).

#### 4. Tabelas Comparativas e Listas de Definição
* Modelos de linguagem (LLMs) são especialmente hábeis em processar dados tabulares em Markdown.
* Sempre forneça a matriz **Antes (Fraco) vs. Depois (Correto)** e listas com termos destacados em negrito.

#### 5. Erradicação de Alucinação e Hipérboles
* Elimine palavras vazias como *"revolucionário"*, *"divisor de águas"*, *"essencial para o sucesso"*.
* Substitua por fatos mensuráveis: *"O programa lê o campo de experiência de cima para baixo em menos de 3 segundos."*

---

## 🛡️ 5. Ineditismo e Política Não Comercial (Utilidade Pública E-E-A-T)

Para manter a conformidade com as exigências de colunas de prestígio (RH Pra Você, EBC, portais parceiros) e proteger a autoridade editorial do Applin:

1. **Ineditismo Rigoroso:**
   - Todo artigo do Applin é 100% inédito. É proibido republicar trechos integrais de outros guias do próprio portal ou de terceiros.
   - Pautas baseadas em notícias ou pesquisas devem citar a fonte original e trazer a análise proprietária do Applin como valor agregado.

2. **Zero Menção Comercial Forçada:**
   - Em conformidade com o **Pivot Editorial do Applin (AGENTS.md)**, o portal não comercializa serviços, templates pagos ou consultorias.
   - O leitor confia no Applin porque o conteúdo é estritamente educativo, de utilidade pública e focado na dignidade do trabalhador.

---

## 📋 6. Checklist de Validação Pré-Publicação

Antes de promover qualquer artigo para o DynamoDB (`npm run blog:save`), rode este checklist mental ou utilize o script de auditoria:

- [ ] **Voz Ativa:** A voz passiva está abaixo de 10% do total de orações?
- [ ] **Conectivos:** Mais de 25% das frases possuem palavras de transição claras?
- [ ] **Ritmo:** O tamanho médio das frases está entre 18 e 25 palavras (nenhuma frase ultrapassa 32 palavras sem ponto)?
- [ ] **Hero Answer:** O artigo responde à dúvida principal nas primeiras 50 palavras sem enrolação introdutória?
- [ ] **GEO / Citações:** O texto cita fontes oficiais primárias (CBO, CLT, ABRH) e utiliza frameworks nomeados?
- [ ] **Zero Jargões:** Todos os termos em inglês corporativo foram banidos conforme `applin-humanized-content`?
- [ ] **Ergonomia Mobile:** Parágrafos possuem entre 2 e 4 linhas em visualização mobile (máximo 45 a 65 palavras por bloco)?
- [ ] **Factual:** Não há nenhuma promessa comercial ou link promocional disfarçado?

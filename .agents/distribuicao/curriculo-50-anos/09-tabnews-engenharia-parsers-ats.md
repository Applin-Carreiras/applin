# Ativo 09: Artigo Técnico — Engenharia de Parsers de ATS no TabNews

**Status:** ✅ **PUBLICADO E ATIVO NO TABNEWS**  
**Data de Publicação:** 23 de Novembro de 2026  
**Autor:** Genildo Burgos (`@genildoburgos`)  
**Plataforma:** TabNews (Comunidade de Tecnologia e Programação)  
**URL Pública:** [https://www.tabnews.com.br/genildoburgos/a-mecanica-por-tras-dos-parsers-de-ats-por-que-modelos-bonitos-do-canva-quebram-a-leitura-de-curriculos-e-como-resolver](https://www.tabnews.com.br/genildoburgos/a-mecanica-por-tras-dos-parsers-de-ats-por-que-modelos-bonitos-do-canva-quebram-a-leitura-de-curriculos-e-como-resolver)  

---

# A mecânica por trás dos parsers de ATS: por que modelos bonitos do Canva quebram a leitura de currículos (e como resolver)

Se você é desenvolvedor ou trabalha com tecnologia, provavelmente já viveu ou presenciou a seguinte cena: um profissional extremamente competente, com anos de experiência em produção, código limpo no GitHub e arquiteturas sólidas no currículo, é sumariamente descartado em menos de 10 minutos após aplicar para uma vaga em uma média ou grande empresa.

A reação imediata costuma ser culpar "o RH", presumindo má vontade ou falta de critério técnico. No entanto, na esmagadora maioria dos casos com processos seletivos modernos (que utilizam plataformas como Gupy, Kenoby, Workable, Greenhouse ou Lever), **nenhum ser humano sequer abriu o documento**.

O descarte aconteceu muito antes: no pipeline de extração de texto (*parsing*) e reconhecimento de entidades (*Named Entity Recognition - NER*) do ATS (*Applicant Tracking System*).

Neste artigo, quero compartilhar o que descobri ao dissecar o funcionamento desses parsers sob a ótica de engenharia de software e como escolhas puramente visuais — como templates em duas colunas feitos no Canva ou Figma — sabotam a linearização dos dados.

---

## 1. A anatomia do PDF e o operador de renderização

Para entender por que os parsers falham, precisamos primeiro lembrar o que é um arquivo PDF. Diferente de um documento HTML ou Markdown, um PDF não foi projetado para preservar semântica ou hierarquia de texto (títulos, parágrafos, listas). O PDF foi concebido em 1993 pela Adobe como uma especificação visual de impressão baseada em PostScript.

Sob o capô, um PDF é um fluxo contínuo de instruções vetoriais com sistema de coordenadas cartesianas onde a origem `(0, 0)` geralmente fica no canto inferior esquerdo da página.

Quando um gerador visual desenha texto em um PDF, ele emite blocos semelhantes a este:

```postscript
BT
/F1 12 Tf
72 712 Td
(Desenvolvedor Backend Senior) Tj
ET
```

Onde:
* `BT` e `ET` delimitam o bloco de texto (*Begin Text* / *End Text*).
* `Tf` seleciona a fonte e o tamanho.
* `Td` move a matriz de renderização para uma coordenada absoluta `(X, Y)`.
* `Tj` desenha a string de glifos.

Se o documento possui duas colunas ou caixas de texto flutuantes, o software de design não garante que a ordem em que as instruções `BT...ET` são escritas no fluxo de bytes do arquivo corresponda à ordem de leitura lógica humana. Muitas vezes, a coluna da direita foi criada primeiro no DOM do editor e, portanto, é gravada antes no stream bruto do PDF.

---

## 2. Como os parsers de ATS processam o documento

A maioria dos ATSs corporativos utiliza motores consagrados de mercado no backend — como bibliotecas baseadas em Apache PDFBox, Apache Tika, PyMuPDF (`fitz`), Poppler ou soluções proprietárias de parsing semântico (como Sovren ou Textkernel).

O pipeline padrão de ingestão de um currículo segue quatro estágios determinísticos:

```mermaid
flowchart LR
    A["PDF Bruto"] --> B["1. Text Extraction<br/>(Stream de Caracteres)"]
    B --> C["2. Spatial Sorting & Heuristics<br/>(Linearização Y-X)"]
    C --> D["3. Tokenizer & NER<br/>(Extração de Entidades)"]
    D --> E["4. Scoring / Match Engine<br/>(TF-IDF / Embeddings)"]
```

### O problema da linearização espacial (Y-Sorting)

Como o PDF não possui tags de parágrafo, o parser precisa aplicar heurísticas geométricas para reconstruir as linhas. O algoritmo padrão agrupa os blocos de texto por proximidade no eixo vertical `Y` com uma tolerância de variação (delta).

E aqui está o ponto de colapso de **90% dos templates do Canva**:

Imagine um currículo dividido em duas colunas:
* **Coluna Esquerda (Largura 30%):** Habilidades e Idiomas.
* **Coluna Direita (Largura 70%):** Histórico de Experiência Profissional.

Se o parser agrupa blocos com coordenadas `Y` semelhantes para montar o texto linear que alimentará o modelo de NLP, o resultado extraído fica assim:

```text
Habilidades Técnicas:                    Empresa XPTO - São Paulo, SP
Docker, Kubernetes, Go                   Desenvolvedor de Software Pleno
Inglês Avançado                          Arquitetura de microsserviços em Go
```

Para o parser sem segmentação avançada de layout, a linha de texto resultante no stream se torna:

> *"Habilidades Técnicas: Empresa XPTO - São Paulo, SP Docker, Kubernetes, Go Desenvolvedor de Software Pleno Inglês Avançado Arquitetura de microsserviços em Go"*

Quando esse texto passa pelo extrator de entidades (*NER*), o algoritmo procura o padrão `[Cargo] + [Empresa] + [Data]`. Como as strings foram intercaladas na mesma linha de coordenadas, o parser falha em identificar:
1. Em qual empresa a tecnologia "Docker" foi utilizada;
2. Se "Inglês Avançado" é um cargo ou uma competência;
3. Qual foi o tempo real de experiência em cada posição.

O resultado é um perfil no painel do recrutador com campos em branco ou dados truncados, resultando em nota zero de correspondência algorítmica.

---

## 3. Os 3 maiores venenos visuais para parsers

### 1. Barras de progresso e "gráficos de estrelinhas"
Muitos templates visuais trazem gráficos do tipo:
* `Python: [ ■ ■ ■ ■ □ ] (80%)`
* `AWS: ★★★★☆`

No PDF, essas barras e estrelas são tratadas como gráficos vetoriais (`re`, `f` ou polígonos fechados) ou ícones de fontes web proprietárias (FontAwesome). 
* **O que o leitor humano vê:** Um profissional sênior em Python.
* **O que o parser do ATS lê:** Nada. O vetor não gera caractere de texto. Para o motor de busca do recrutador, a palavra "Python" sequer existe ou aparece sem contexto de anos de atuação.

### 2. Caixas de texto independentes (*Floating Text Boxes*)
No Canva ou em editores como o Word sem formatação linear, criar caixas de texto soltas e arrastá-las pela tela faz com que cada caixa seja um bloco z-index isolado. Se o parser ler o stream em ordem cronológica de criação dos elementos, ele pode ler sua escolaridade antes do seu nome.

### 3. Tabelas invisíveis para alinhamento
Usar células de tabelas sem borda para colocar "telefone à esquerda e e-mail à direita" frequentemente faz o parser interpretar os contatos como colunas de dados, mesclando links e números de telefone com os cargos logo abaixo.

---

## 4. A Arquitetura Ideal: Layout Linear de 1 Coluna

A regra de ouro para garantir que qualquer software de triagem (e qualquer leitor de tela para pessoas com deficiência visual) leia seu currículo com 100% de acurácia é simples: **Hierarquia estrita em coluna única, de cima para baixo**.

Aqui está um esqueleto em Markdown que traduz exatamente a ordem esperada pelos motores de NLP corporativos:

```markdown
# [Seu Nome Completo]
[Cidade, Estado] | [Telefone / WhatsApp] | [E-mail Profissional]
[LinkedIn URL] | [GitHub URL] | [Portfólio / Site Pessoal]

## Resumo Profissional
Desenvolvedor de Software com X anos de experiência em arquitetura de 
sistemas distribuídos, microsserviços e APIs de alta disponibilidade. 
Especialista em Go, Node.js, Docker, Kubernetes e bancos PostgreSQL. 
Histórico focado em redução de latência, observabilidade e boas práticas de CI/CD.

## Principais Tecnologias
* **Linguagens:** Go, TypeScript, Python, SQL
* **Infraestrutura & DevOps:** Docker, Kubernetes, AWS (S3, ECS, Lambda), Terraform
* **Bancos de Dados:** PostgreSQL, Redis, DynamoDB
* **Metodologias:** Clean Architecture, TDD, Design de APIs RESTful e gRPC

## Experiência Profissional

### [Nome da Empresa] — [Cidade, Estado ou Remoto]
**Cargo:** Engenheiro de Software Sênior | **Período:** [Mês/Ano] – Atual
* Liderou a refatoração do gateway de pagamentos de microsserviços legados para Go, reduzindo o tempo de resposta p99 em 42%.
* Implementou pipelines de deploy automatizado via GitHub Actions e ArgoCD, mitigando falhas de implantação em produção.
* Modelou esquemas em PostgreSQL com particionamento de tabelas, suportando pico de 8.000 requisições por segundo.

### [Nome da Empresa Anterior] — [Cidade, Estado]
**Cargo:** Desenvolvedor Pleno | **Período:** [Mês/Ano] – [Mês/Ano]
* Desenvolveu rotas de backend em Node.js/TypeScript consumidas por mais de 100 mil usuários ativos mensais.
* Configurou filas assíncronas com Redis e RabbitMQ para processamento em background de relatórios financeiros.

## Formação Acadêmica
* **Bacharelado em Ciência da Computação** — [Nome da Universidade], [Ano de Conclusão]
* **Pós-Graduação / Especialização em Engenharia de Software** — [Instituição], [Ano]

## Certificações & Idiomas
* AWS Certified Solutions Architect – Associate (2025)
* **Inglês:** Avançado (leitura, escrita e conversação técnica)
```

### Por que esse formato funciona em qualquer lugar?
1. **Fluxo Contínuo:** Quando você gera um PDF a partir deste formato (seja via Word, Google Docs ou compiladores de Markdown/LaTeX como Typst/Pandoc), o stream de texto é emitido na ordem exata de leitura.
2. **Contexto Semântico:** As palavras-chave de tecnologia aparecem tanto no resumo quanto diretamente atreladas às realizações práticas de cada cargo, permitindo que algoritmos baseados em BM25 ou BERT computem alta relevância contextual.
3. **Métricas Claras:** O modelo valoriza números quantitativos (`42%`, `8.000 req/s`), que também são fáceis de escanear pelo recrutador humano quando o currículo passa de fase.

---

## 5. Como testar seu próprio currículo em casa (Sem pagar nada)

Antes de enviar seu currículo para uma vaga, você pode rodar testes simples de sanitização de texto no seu próprio terminal:

1. **Teste do `pdftotext` (Poppler):**
   ```bash
   pdftotext -layout meu-curriculo.pdf texto-extraido.txt
   cat texto-extraido.txt
   ```
   *Abra o arquivo de texto gerado. Se as palavras das colunas estiverem emboladas, ou se seus contatos sumiram, o ATS terá exatamente a mesma dificuldade.*

2. **Teste da Seleção Manual (`Ctrl+A` / `Cmd+A`):**
   *Abra seu PDF no navegador (Chrome/Firefox), selecione todo o texto (`Ctrl+A`), copie e cole em um Bloco de Notas simples (`Notepad`). Se a leitura fizer sentido do início ao fim sem saltos malucos, o documento passou na prova de fogo.*

---

## 6. Conclusão & O Projeto Applin

Nos últimos tempos, venho me dedicando intensamente à pesquisa de ergonomia digital, acessibilidade documental e tecnologia aplicada à empregabilidade.

Uma das coisas que mais me incomodava na internet brasileira era ver profissionais competentes caindo em plataformas predatórias que prometem "modelos mágicos" no Canva ou cobram assinaturas automáticas no cartão de crédito apenas para permitir o download de um arquivo corrompido que nem o robô consegue ler.

Por isso, fundei o **[Applin Carreiras](https://applin.com.br)**, onde documento esses padrões técnicos, estudos de usabilidade e disponibilizo modelos de código e layouts abertos 100% gratuitos, sem paywall, sem cadastro obrigatório com cartão e sem venda de serviços.

Para quem quiser se aprofundar nessa engenharia, deixo duas leituras técnicas complementares que publicamos recentemente:
* Um **[estudo sobre formatação de currículo para ATS](https://applin.com.br/blog/alternativa-ao-canva-para-curriculo-ats)**, detalhando testes empíricos de OCR e taxas de rejeição por tipo de layout;
* Um **[guia técnico de preenchimento para plataformas de recrutamento](https://applin.com.br/blog/como-preencher-perfil-na-gupy-para-passar-nos-testes)**, dissecando os algoritmos de triagem e testes comportamentais.

Feedbacks técnicos sobre o pipeline de parsing e experiências pessoais com os sistemas de triagem são muito bem-vindos nos comentários!

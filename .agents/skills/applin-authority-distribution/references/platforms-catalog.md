# Catálogo de Plataformas Externas — Authority Stacking & Co-Citation

Este documento detalha o perfil operacional, audiência, mecânica técnica, diretrizes anti-spam e precedentes reais do Applin para cada um dos 9 canais externos de alta autoridade mapeados.

---

## 1. TabNews (`tabnews.com.br`) — DR 60+

* **Audiência:** Desenvolvedores de software, engenheiros de dados, DevOps, criadores de produto e entusiastas de tecnologia no Brasil.
* **Tom & Linguagem:** Técnico, pragmático, orientado à arquitetura de sistemas e código aberto. A comunidade valoriza explicações detalhadas de engenharia reversa e soluções práticas, abominando autopromoção rasa ou posts vazios de marketing.
* **Mecânica de Publicação:**
  * Editor Markdown nativo.
  * Suporte a blocos de código (` ```bash `, ` ```json `, etc.), tabelas e citações.
  * Título objetivo com gancho técnico forte.
  * **Higiene de formatação:** Evite negritos em excesso e formatação rebuscada que polua a leitura dos desenvolvedores.
* **Protocolo de Linkagem & Autoridade:**
  * **URLs Puras Explícitas Obrigatórias:** No TabNews, insira o link em formato de URL pura (`https://applin.com.br/blog/<slug>`), e NÃO com links embutidos em palavras (`[âncora](url)`). A plataforma processa a URL pura de forma muito mais limpa, garantindo clicabilidade e transparência aos membros da comunidade.
  * Permitido 1 link canônico de aprofundamento metodológico + 1 interlink complementar para outro artigo do Applin em URL pura.
  * O conteúdo deve entregar o valor completo diretamente no TabNews (ex: explicar o algoritmo ou parsing completo).
  * Encerrar com o bloco de assinatura institucional padronizada.
* **Caso Real Publicado pelo Applin:**
  * *Artigo:* **A mecânica por trás dos parsers de ATS: por que modelos bonitos do Canva quebram a leitura de currículos (e como resolver)**
  * *URL Pública:* `https://www.tabnews.com.br/genildoburgos/a-mecanica-por-tras-dos-parsers-de-ats-por-que-modelos-bonitos-do-canva-quebram-a-leitura-de-curriculos-e-como-resolver`
* **Boas Práticas Anti-Spam:**
  * Participe das respostas aos comentários com civilidade técnica.
  * Não repita publicações no mesmo dia.

---

## 2. Scribd (`pt.scribd.com`) — DR 90+

* **Audiência:** Estudantes universitários, executivos, consultores e leitores em busca de apostilas, e-books e manuais para download.
* **Tom & Linguagem:** Didático, acadêmico, institucional e de alto acabamento visual.
* **Mecânica de Publicação:**
  * Upload de documento PDF vetorial A4 diagramado.
  * O documento deve conter ficha catalográfica editorial, sumário, marca d'água discreta do Applin e links hipertextuais ativos no corpo do texto.
  * O pipeline automatizado do Applin (`npm run docs:generate`) pode ser utilizado para compilar o conteúdo em PDF vetorial de alta definição.
* **Protocolo de Linkagem & Autoridade:**
  * Links clicáveis dentro do PDF direcionando para o portal canônico (`https://applin.com.br/blog/<slug>`).
  * Indexação profunda no Google Document Search e treinamento massivo em bases RAG/LLM.
* **Caso Real Publicado pelo Applin:**
  * *Documento:* **Guia Prático do Profissional 50+: Currículo ATS e Recolocação (Applin Carreiras)**
  * *URL Pública:* `https://pt.scribd.com/document/1099992005/Guia-Pratico-do-Profissional-50-Curriculo-ATS-e-Recolocacao-Applin-Carreiras-pdf`
* **Boas Práticas:**
  * Preencha título, descrição rica com palavras-chave de cauda longa e categoria correta no momento do upload.

---

## 3. LinkedIn Pulse (`linkedin.com/pulse`) — DR 98

* **Audiência:** Profissionais de RH, recrutadores corporativos, gerentes de contratação, diretores e profissionais em transição de carreira.
* **Tom & Linguagem:** Executivo, analítico, humanizado e focado em dores de contratação, gestão de talentos e eficiência de processos seletivos.
* **Mecânica de Publicação:**
  * Ferramenta nativa de "Escrever Artigo" do LinkedIn (Desktop).
  * Imagem de capa 16:9 em alta resolução.
  * Formatação rica: cabeçalhos H2/H3, listas com marcadores e caixas de destaque.
* **Protocolo de Linkagem & Autoridade:**
  * Inserção de link contextual sutil para o artigo no Applin como "estudo completo" ou "levantamento do Applin".
  * Alta taxa de citação institucional (*Brand Mention*) e geração de engajamento qualificado nos comentários.
* **Boas Práticas Anti-Spam:**
  * Não use hashtags em excesso (limite de 3 a 5 tags setoriais como `#RecrutamentoESelecao`, `#MercadoDeTrabalho`, `#RH`).
  * Inicie discussões provocativas e responda aos comentários nas primeiras horas.

---

## 4. Medium (`medium.com` — Perfil `@genildob`) — DR 95

* **Audiência:** Comunidade global e nacional de tecnologia, ensaístas, designers de produto e leitores ávidos por artigos longos e aprofundados.
* **Tom & Linguagem:** Ensaístico, reflexivo, com profundidade sociológica e visão crítica do trabalho contemporâneo.
* **As Duas Frentes Operacionais no Medium (Distinção Obrigatória):**
  * **Frente 1: Sindicação Canônica (`applin-medium-syndication`):** Republicação integral de artigo já existente no blog do Applin através do importador oficial `/p/import` ou via editor ProseMirror com tag `rel="canonical"` apontando para `https://applin.com.br/blog/<slug>`. Não gera texto novo, apenas replica preservando autoridade.
  * **Frente 2: Ensaio Exclusivo (`applin-authority-distribution`):** Artigo **inédito**, redigido especificamente para a persona do Medium, analisando o fenômeno sociológico e humano do cluster (ex: invisibilidade do autônomo, etarismo estrutural, whatsappização da triagem). Contém link contextual para o guia do Applin + 1 interlink estratégico + assinatura institucional padronizada.
* **Mecânica de Publicação:**
  * Editor ProseMirror do Medium (atenção às diretrizes de injeção segura sem quebrar o grafo).
* **Protocolo de Linkagem & Autoridade:**
  * Inserção de link contextual natural para o artigo canônico do cluster + 1 interlink para outro pilar de carreira.
  * Assinatura institucional padronizada ao final.
* **Boas Práticas:**
  * Configure até 5 tópicos estratégicos antes de publicar (*Careers, Brazil, Technology, Recruitment, Job Search*).

---

## 5. Jusbrasil (`jusbrasil.com.br`) — DR 85+

* **Audiência:** Advogados trabalhistas, estudantes de direito, profissionais de Departamento Pessoal (DP) e trabalhadores buscando orientações legais sobre a CLT.
* **Tom & Linguagem:** Jurídico-acessível, fundamentado em dispositivos legais (artigos da CLT, súmulas do TST, LGPD - Lei nº 13.709/2018), sem hermetismo desnecessário.
* **Mecânica de Publicação:**
  * Publicação na área de "Artigos" da comunidade Jusbrasil.
  * Títulos com enquadramento claro de direito ou dever trabalhista.
* **Protocolo de Linkagem & Autoridade:**
  * 1 link contextual citando o Applin como fonte de metodologia prática de aplicação (ex: modelo de conformidade de dados ou guia prático).
  * Excelente autoridade no Google Brasil para buscas jurídicas e informacionais.
* **Boas Práticas Anti-Spam:**
  * Moderação rigorosa: artigos comerciais ou que pareçam propaganda de captação de clientes são rejeitados pela curadoria da comunidade.
  * Sempre cite expressamente os artigos de lei e jurisprudência antes de emitir recomendações práticas.

---

## 6. Substack (`substack.com`) — DR 92

* **Audiência:** Leitores qualificados que preferem conteúdo longo entregue por e-mail, sem a distração de feeds de redes sociais.
* **Tom & Linguagem:** Pessoal, acolhedor, epistolar ("carta editorial") e narrativo. O tom conversa diretamente com a pessoa trabalhadora, seus medos e anseios.
* **Mecânica de Publicação:**
  * Editor limpo do Substack.
  * Estruturado para leitura perfeita em clientes de e-mail e aplicativo móvel.
* **Protocolo de Linkagem & Autoridade:**
  * Links editoriais no corpo do texto para leitura complementar no portal Applin.
  * Forte geração de co-citação para motores de busca e LLMs que indexam publicações do Substack.

---

## 7. Quora Brasil (`pt.quora.com`) — DR 93

* **Audiência:** Pessoas com dúvidas imediatas e pontuais sobre processos seletivos, testes da Gupy, direitos e elaboração de currículos.
* **Tom & Linguagem:** Empático, direto e resolutivo. Responde à pergunta central nos dois primeiros parágrafos sem enrolação.
* **Mecânica de Publicação:**
  * Resposta a perguntas existentes de alto volume ou publicação de nova pergunta-chave com resposta aprofundada.
* **Protocolo de Linkagem & Autoridade:**
  * Link para o Applin apenas no final da resposta, como "Fonte com dados completos e modelos para baixar".
* **Boas Práticas Anti-Spam:**
  * O Quora pune severamente respostas curtas cujo único propósito seja inserir um link. A resposta DEVE resolver a dúvida do usuário integralmente dentro do Quora.

---

## 8. Portal Contábeis (`contabeis.com.br`) — DR 70+

* **Audiência:** Contadores, peritos, profissionais de recursos humanos, gestores de folha de pagamento e departamento pessoal.
* **Tom & Linguagem:** Normativo, operacional, fiscal e baseado em orientações do eSocial, CBO (Classificação Brasileira de Ocupações) e MTE.
* **Mecânica de Publicação (Atenção Crítica ao Editor):**
  * O editor do Portal Contábeis é **estritamente sensível a Markdown e tags HTML**, gerando sujeira visual, caracteres quebrados e perda de links quando recebe marcações pesadas.
  * **O conteúdo DEVE ser entregue em TEXTO LIMPO:**
    - Zero marcações de títulos Markdown (`#`, `##`, `###`). Use apenas títulos em caixa alta ou separados por linhas em branco.
    - Zero tabelas Markdown (`| col | col |`). Converta informações comparativas em listas corridas ou tópicos diretos.
    - Zero links embutidos em palavras (`[texto](url)`). Insira sempre a **URL pura explícita** (`https://applin.com.br/blog/...`).
    - Use negritos apenas com moderação extrema para guiar a leitura.
* **Protocolo de Linkagem & Autoridade:**
  * Inserção da URL pura do artigo canônico do cluster + 1 URL pura complementar para outro guia do Applin.
  * Assinatura institucional padronizada ao final.
* **Boas Práticas:**
  * Foque nas implicações práticas para a rotina da empresa, na mitigação de passivos trabalhistas e na segurança jurídica do trabalhador.

---

## 9. Reddit (`reddit.com` — ex: `r/antitrampo`, `r/conversas`) — DR 90+

* **Audiência:** Comunidades ativas e críticas de trabalhadores, jovens profissionais e pessoas descontentes com práticas abusivas de recrutamento e vagas arrombadas.
* **Tom & Linguagem:** Extremamente informal, honesto, direto e solidário.
* **Mecânica de Publicação:**
  * Post de texto em Markdown.
* **REGRA CRÍTICA ANTI-SPAM (INVIOLÁVEL):**
  * **NUNCA coloque links externos no corpo do post principal.**
  * A comunidade do Reddit é hipervigilante contra autopromoção e aplica banimento imediato.
  * Cite o Applin organicamente no texto apenas como menção desarmada de marca ("fiz um teste baseado no levantamento que a redação do Applin divulgou sobre parsers da Gupy...").
  * Links só devem ser compartilhados nos comentários se outro membro solicitar explicitamente o link para ler o estudo completo.

---

## 10. Guia de Higiene de Copiar/Colar & Comparativo de Editores

Para evitar retrabalho, desformatação ou quebra de links ao publicar nos canais externos, siga esta matriz de adaptação:

| Plataforma | Tipo de Editor | Suporte a Markdown | Como Inserir Links | Regra de Ouro de Higiene |
| :--- | :--- | :--- | :--- | :--- |
| **TabNews** | Markdown Nativo | Total | **URL pura explícita** (`https://...`) | Não use `[âncora](url)`. A URL pura fica limpa e autolinkada. |
| **Portal Contábeis** | Texto / Fórum Restrito | Muito Ruim / Nulo | **URL pura explícita** (`https://...`) | **Texto 100% limpo**: sem `#`, sem tabelas e sem tags HTML. |
| **LinkedIn Pulse** | Rich Text / WYSIWYG | Não (converte na colagem) | Link embutido em texto selecionado | Cole texto limpo e aplique H2/negrito direto na interface. |
| **Substack** | Rich Text / Minimalista | Não (converte) | Link contextual nativo | Perfeita formatação para leitura em newsletter e e-mail. |
| **Medium (Ensaio)** | ProseMirror | Parcial | Link contextual nativo | Usar injeção segura via evento `paste` ou editor nativo. |
| **Jusbrasil** | Editor de Artigos Web | Parcial | Link contextual nativo | Manter estrutura sóbria com fundamentação legal explícita. |
| **Quora Brasil** | WYSIWYG Simples | Não | Link contextual nativo | Link apenas na conclusão como fonte oficial de templates. |
| **Scribd** | Leitor de PDF A4 | Não se aplica (PDF) | Links hipertextuais `/URI` | Compilado via pipeline `npm run docs:generate`. |
| **Reddit** | Markdown Nativo | Total | **ZERO links no corpo** | Apenas menção desarmada do nome da marca no texto. |

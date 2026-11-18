# Propostas Detalhadas — Lote 2 de Melhoria Editorial

> **Status:** propostas prontas para revisão editorial; não autoriza implementação imediata  
> **Escopo:** os 9 artigos do Lote 2 (#1 Foto no Currículo, #2 Auxiliar de Limpeza, #6 CNH no Currículo, #15 Porteiro, #18 Técnico de Manutenção, #19 Cuidador de Idosos, #21 Operador de Caixa, #26 Eletricista e #29 Motorista)  
> **Base de governança:** [Plano de Otimização Editorial do Acervo](plano-otimizacao-editorial-acervo.md), [Matriz de Decisões — Acervo Editorial Ativo](matriz-decisoes-acervo-34.md), `AGENTS.md` e `.agents/seo.md`

---

## Como estas propostas foram preparadas

As 9 URLs do Lote 2 foram investigadas individualmente no ambiente publicado em produção (`https://applin.com.br`) por meio de inspeção visual e acessível via Playwright (inclusive em viewport móvel de 375×667 px). Foram extraídos e confrontados diretamente:
- `<title>`, `<h1>`, `<meta name="description">` e canonical;
- lead visual e hero answer;
- hierarquia integral de `<h2>` e `<h3>`;
- blocos de FAQ, exemplos, tabelas, links internos e fontes documentadas;
- auditorias prévias consolidadas em `Downloads/applin.com.br-Performance/` e métricas consolidadas do Google Search Console.

As recomendações históricas de auditorias antigas que sugeriam prefixar "2027" em massa, estipular contagens mecânicas de caracteres ou forçar promessas como "aprovado no ATS" foram **expressamente rejeitadas**, em estrito cumprimento às diretrizes estratégicas do portal.

### Decisões comuns ao Lote 2

1. **Zero adição de ano sem justificativa:** nenhum title, H1 ou H2 recebe "2027" automaticamente. O artigo de Auxiliar de Limpeza (#2), que continha "2026" inserido no title publicado de forma divergente do H1, terá a datação removida para unificação e perenidade editorial.
2. **Zero promessas sem comprovação:** eliminação sumária de termos como "aprovado no ATS", "passa na Gupy", "garante entrevista" ou "robôs descartam seu PDF", substituindo-os por explicações práticas de legibilidade, clareza e aderência aos requisitos da vaga.
3. **Erradicação de jargões técnicos e acadêmicos:** substituição de expressões rebuscadas como "Fórmula sintática", "Matriz dos 4 Eixos", "Framework Applin" e "Método STAR" por orientações simples, diretas e acolhedoras para a persona madura (45+) e operacional.
4. **Correção de vazamentos de templates de IA:** remoção ou renomeação imediata de subtítulos vazados de prompts de redação, como "Contexto e intenção de busca" e "CTA para adaptar sua candidatura", além da correção de duplicações técnicas de blocos de FAQ observadas no DOM publicado.
5. **Rigor e cautela legal:** fundamentação precisa e sem excesso de autoridade em fontes oficiais primárias (CLT art. 373-A, Lei 9.029/95, Estatuto da Pessoa Idosa, LGPD, CTB art. 143 e 147, NR-10, NR-12, NR-35, CBO do MTE, CFT/CRT e COFEN/Lei 7.498/86).
6. **Proteção de privacidade (LGPD):** orientação obrigatória e firme para que nenhum candidato insira números de registro de documentos (como espelho da CNH, RG ou CPF) em currículos abertos distribuídos em PDF, e-mail ou WhatsApp.
7. **Invariantes técnicas:** preservação absoluta de URLs, canonicals, imagens de capa, redirects e estrutura de rotas. Proibição de fusões ou podas neste lote.

---

## 1. Foto no Currículo: É Obrigatório?

**URL:** `https://applin.com.br/blog/foto-no-curriculo-e-obrigatorio`  
**Risco da mudança:** Baixo  
**Decisão:** Preservar title e H1 atuais. Focar a revisão na eliminação de alegações mecânicas sobre sistemas ATS, simplificação de termos de consultoria nos H2s e reforço do amparo legal (CLT, Estatuto da Pessoa Idosa e LGPD).

### 1.1 Elementos atuais publicados
- **Title publicado:** `Foto no Currículo: É Obrigatório? O Que Diz a Lei e o Mercado`
- **H1 publicado:** `Foto no Currículo: É Obrigatório? O Que Diz a Lei e o Mercado`
- **Meta description publicada:** `Descubra se foto no currículo é obrigatório no Brasil segundo a CLT e a Lei 9.029/95, por que os robôs ATS rejeitam e quando a imagem é aceitável.` (154 caracteres)
- **Lead / Hero answer publicado:** `Não, a foto no currículo não é obrigatória no Brasil e a regra geral de RH e recrutamento é não colocar. A legislação trabalhista (CLT Art. 373-A e Lei 9.029/95) veda exigências de imagem e idade para evitar discriminação, e robôs ATS descartam fotos em PDF por erros de leitura. As únicas exceções legítimas ocorrem quando o anúncio da vaga solicita a foto expressamente ou para profissões em que a imagem é parte central da função (como modelos, atores e recepção de eventos), caso em que se deve usar retrato sóbrio estilo 3x4 com fundo neutro.`

### 1.2 O que já funciona e deve ser preservado
- A resposta direta logo no início tranquilizando o leitor de que **não é obrigatório** colocar foto no currículo no Brasil.
- A fundamentação jurídica básica (CLT art. 373-A e Lei 9.029/1995) vedando práticas discriminatórias.
- A explicação das exceções legítimas (vagas artísticas, modelos ou quando o anúncio da vaga solicita expressamente).
- As orientações práticas de como tirar uma foto profissional sóbria com o próprio celular em caso de exigência legítima (fundo neutro, boa iluminação natural, enquadramento do busto para cima, sem boné ou óculos escuros).
- O exemplo de cabeçalho limpo contendo apenas dados essenciais de contato e localização.

### 1.3 Problema editorial confirmado pela página publicada
- Afirmação técnica inverificável no lead e no corpo do texto: *"robôs ATS descartam fotos em PDF por erros de leitura"*. Sistemas de triagem (parsers) extraem texto estruturado; uma imagem embutida não é automaticamente "descartada com erro de leitura", mas sim ignorada para fins de texto, podendo desalinhar colunas ou inflar o peso do arquivo. A razão real pela qual o RH moderno prefere currículo sem foto é a prevenção de vieses inconscientes (idade, etnia, gênero) e a proteção de dados.
- H2s com jargões desnecessários de produto e consultoria corporativa: *"Mecânica dos Sistemas ATS: Por Que Fotos Quebram a Leitura do Currículo"*, *"Framework Applin: A Matriz dos 3 Filtros de Identificação Profissional"* e *"Simulação STAR: Como Responder sobre Idade ou Ritmo na Entrevista"*. Esses títulos intimidam a persona 45+ que busca apenas segurança sobre se deve ou não se fotografar.
- Omissão da LGPD (Lei 13.709/2018, art. 6º, III — princípio da minimização e necessidade) e do Estatuto da Pessoa Idosa (Lei 10.741/2003, art. 27), que reforçam juridicamente que a imagem não deve ser requerida em triagens preliminares.

### 1.4 Proposta de title e H1
- **Title proposto:** `Foto no Currículo: É Obrigatório? O Que Diz a Lei e o Mercado` (**Manter**). É claro, direto, posiciona a palavra-chave à esquerda e responde à dúvida exata. Rejeitar a proposta antiga da auditoria de alterar para *"Foto no Currículo 2027: Quando Colocar (e Quando Evitar)"*.
- **H1 proposto:** `Foto no Currículo: É Obrigatório? O Que Diz a Lei e o Mercado` (**Manter**).

### 1.5 Meta description proposta
- **Texto proposto:** `Descubra se foto no currículo é obrigatória no Brasil. Conheça as regras da CLT, Lei 9.029/95 e LGPD, quando a imagem é exigida e como proteger seus dados.`
- **Motivo editorial:** Remove a alegação técnica não comprovada de que "robôs ATS rejeitam" e introduz o respaldo da LGPD e a proteção contra preconceito na seleção.

### 1.6 Lead e hero answer propostos
- **Lead proposto:** `A foto no currículo não é obrigatória no Brasil e a recomendação padrão de recrutadores e encarregados é não colocá-la. A legislação trabalhista (CLT art. 373-A e Lei 9.029/95) e o Estatuto da Pessoa Idosa proíbem critérios discriminatórios por idade, sexo ou aparência física, enquanto a LGPD orienta que sejam solicitados apenas dados estritamente necessários para a função. A foto só deve ser enviada quando solicitada expressamente no anúncio da vaga ou em profissões onde a imagem é o núcleo do trabalho.`
- **Hero answer proposto:** `Não, a foto no currículo não é obrigatória no Brasil e a regra geral é omiti-la. A CLT (art. 373-A), a Lei 9.029/95 e o Estatuto da Pessoa Idosa vetam exigências discriminatórias de aparência e idade, enquanto a LGPD orienta a compartilhar apenas dados essenciais. As exceções acontecem apenas quando o anúncio da vaga solicitar a imagem de forma explícita ou em ocupações onde a aparência pública é central (como eventos e artes), situação em que se deve utilizar retrato sóbrio estilo 3x4 com fundo neutro.`

### 1.7 Hierarquia de H2
- Manter: `É Obrigatório Colocar Foto ou Idade no Currículo?`
- Manter: `Quando a Foto no Currículo é Aceitável: As Exceções Legítimas`
- Manter: `Boas Práticas: Como Deve Ser a Foto se a Empresa Exigir`
- Manter e ampliar: `O Que Diz a Lei Trabalhista sobre Exigência de Foto e Idade` (incorporar a LGPD e o Estatuto da Pessoa Idosa).
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`
- Simplificar H2 #6: De `Mecânica dos Sistemas ATS: Por Que Fotos Quebram a Leitura do Currículo` para `Por que sistemas de seleção e empresas preferem currículos sem foto` (explicar viés inconsciente, preservação de espaço e formatação limpa).
- Simplificar H2 #7: De `Framework Applin: A Matriz dos 3 Filtros de Identificação Profissional` para `Três perguntas para decidir se você deve incluir foto no currículo`.
- Manter: `Cabeçalho Profissional Seguro: O Que Incluir e o Que Cortar`
- Manter: `Matriz Comparativa: Antes vs Depois na Apresentação de Dados Pessoais`
- Simplificar H2 #10: De `Simulação STAR: Como Responder sobre Idade ou Ritmo na Entrevista` para `Como responder com tranquilidade sobre sua experiência na entrevista`.
- Manter: `Checklist Pré-Envio e Mensagem Profissional de WhatsApp`

### 1.8 Exemplos, FAQ, fontes e links
- **Fontes a revisar/incluir:** Adicionar formalmente Lei 13.709/2018 (LGPD, art. 6º, III — Princípio da Necessidade) e Lei 10.741/2003 (Estatuto da Pessoa Idosa, art. 27).
- **FAQ:** Garantir resposta clara para a pergunta frequente: *"Se a empresa pedir foto no WhatsApp antes da entrevista, sou obrigado a mandar?"* (Orientar postura educada e envio apenas se for canal oficial verificado da empresa).
- **Links internos:** Manter links para `/blog/curriculo-para-profissionais-acima-de-50-anos` e `/blog/como-colocar-trabalho-autonomo-no-curriculo`.

### 1.9 Afirmações a remover ou reescrever
- Remover: *"robôs ATS descartam fotos em PDF por erros de leitura"*.
- Remover referências ao "Framework Applin" e à metodologia técnica "STAR" explicada de forma hermética.
- Reescrever orientações para garantir que o leitor maduro compreenda que a ausência de foto não é falta de cuidado, mas sim a prática padrão mais profissional do mercado atual.

### 1.10 Validações obrigatórias antes da publicação
- **Fontes oficiais com URL, trecho e afirmação exata:**
  - **CLT (Decreto-Lei nº 5.452/1943), art. 373-A, inciso II:**
    - *URL oficial:* `https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm`
    - *Trecho aplicável:* Art. 373-A: *"Ressalvadas as disposições legais destinadas a corrigir as distorções que afetam o acesso da mulher ao mercado de trabalho e certas especificidades próprias do seu trabalho, é vedado: (...) II - recusar emprego, promoção ou motivar a dispensa do trabalho em razão de sexo, idade, cor, situação familiar ou estado de gravidez, salvo quando a natureza da atividade seja notória e publicamente incompatível;"*
    - *Afirmação exata a publicar:* *"A Consolidação das Leis do Trabalho (CLT), em seu artigo 373-A, veda critérios discriminatórios por motivo de sexo, idade, cor ou situação familiar em processos de admissão, salvo quando a natureza da atividade for pública e notoriamente incompatível. Por isso, a regra geral é não solicitar fotografia no currículo em etapas preliminares de seleção."*
    - *Revisão de obrigatoriedade:* Informação jurídica protetiva; não cria nova obrigação para o candidato, apenas confirma a dispensa da foto.
  - **Lei Federal nº 9.029/1995, art. 1º:**
    - *URL oficial:* `https://www.planalto.gov.br/ccivil_03/leis/l9029.htm`
    - *Trecho aplicável:* Art. 1º: *"É proibida a adoção de qualquer prática discriminatória e limitativa para efeito de acesso à relação de trabalho, ou de sua manutenção, por motivo de sexo, origem, raça, cor, estado civil, situação familiar, deficiência, reabilitação profissional, idade, entre outros (...)"*
    - *Afirmação exata a publicar:* *"A Lei Federal nº 9.029/1995 proíbe qualquer prática discriminatória ou limitativa no acesso ao emprego, reforçando que traços de aparência, raça, estado civil ou idade não podem ser utilizados como barreira de contratação."*
    - *Revisão de obrigatoriedade:* Esclarecimento legal protetivo.
  - **Lei Geral de Proteção de Dados (LGPD — Lei Federal nº 13.709/2018), art. 6º, inciso III:**
    - *URL oficial:* `https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm`
    - *Trecho aplicável:* Art. 6º, inciso III: *"princípio da necessidade: limitação do tratamento ao mínimo necessário para a realização de suas finalidades, com abrangência dos dados pertinentes, proporcionais e não excessivos em relação às finalidades do tratamento de dados;"*
    - *Afirmação exata a publicar:* *"Pela LGPD (Lei 13.709/2018, art. 6º, III), vigora o princípio da necessidade e minimização de dados: empresas e recrutadores devem solicitar apenas informações estritamente necessárias para avaliar a capacidade técnica do profissional. A imagem é considerada dado pessoal que não agrega valor à qualificação na grande maioria das funções."*
    - *Revisão de obrigatoriedade:* Orientação de segurança e privacidade alinhada à lei.
  - **Estatuto da Pessoa Idosa (Lei Federal nº 10.741/2003), art. 27:**
    - *URL oficial:* `https://www.planalto.gov.br/ccivil_03/leis/2003/l10.741.htm`
    - *Trecho aplicável:* Art. 27: *"Na admissão da pessoa idosa em qualquer trabalho ou emprego, é vedada a discriminação e a fixação de limite máximo de idade, inclusive para concursos, ressalvados os casos em que a natureza do cargo o exigir."*
    - *Afirmação exata a publicar:* *"O Estatuto da Pessoa Idosa (Lei 10.741/2003, art. 27) proíbe expressamente a fixação de limite de idade e qualquer discriminação na admissão, resguardando o trabalhador experiente e maduro."*
    - *Revisão de obrigatoriedade:* Proteção legal contra etarismo.

---

## 2. Currículo para Auxiliar de Limpeza

**URL:** `https://applin.com.br/blog/curriculo-para-auxiliar-de-limpeza`  
**Risco da mudança:** Baixo  
**Decisão:** Unificar o title eliminando o ano artificial "2026", desmistificar jargões teóricos em H2s e estabelecer demarcação clara de escopo em relação ao artigo de Serviços Gerais (#29).

### 2.1 Elementos atuais publicados
- **Title publicado:** `Currículo para Auxiliar de Limpeza: Modelo Pronto em 5 Passos 2026`
- **H1 publicado:** `Currículo para Auxiliar de Limpeza: Modelo Pronto em 5 Passos`
- **Meta description publicada:** `Modelo pronto de currículo para auxiliar de limpeza em Word e PDF. Exemplos para condomínio, hospital e comércio com rotinas, diluição e EPIs.` (147 caracteres)
- **Lead / Hero answer publicado:** `Para passar na triagem de auxiliar de limpeza, organize seu currículo em uma única página destacando ambientes atendidos (escritórios, condomínios ou clínicas), técnicas de desinfecção, diluição correta de produtos químicos e uso de EPIs. Evite termos genéricos como "dedicado" e comprove sua pontualidade através de rotinas e referências de confiança.`

### 2.2 O que já funciona e deve ser preservado
- Foco em habilidades técnicas observáveis e operacionais reais: diluição de saneantes químicos, tipos de pisos, desinfecção de ambientes clínicos, higienização de banheiros de grande circulação e uso correto de Equipamentos de Proteção Individual (EPIs).
- Segmentação em ambientes reais de trabalho: condomínio residencial, clínica/hospital, escritório, comércio e galpão.
- Orientação honesta contra o uso de adjetivos vagos ("esforçado", "proativo"), ensinando o candidato a traduzir isso em rotinas cumpridas e assiduidade.
- Os modelos de currículo prontos para cópia e download em Word e PDF.

### 2.3 Problema editorial confirmado pela página publicada
- Discrepância de ano: a tag `<title>` contém "2026" colado no final enquanto o `<h1>` não possui. O plano editorial proíbe datação automática.
- Sobrecarga de termos teóricos incompatíveis com a linguagem simples da persona de limpeza: *"Fórmula sintática prática: como escrever tópicos fortes"*, *"A Matriz dos 4 Eixos de Conservação: o método Applin"*, *"Simulação de entrevista com o Método STAR"* e *"Sinônimos para ATS"*.
- Risco de canibalização e sobreposição conceitual com o artigo `/blog/curriculo-para-servicos-gerais` (#29). O artigo de limpeza precisa deixar nítido que o foco do Auxiliar de Limpeza é a **higienização profunda, tratamento de superfícies e conservação**, enquanto Serviços Gerais abrange pequenos reparos, movimentação e apoio operacional multifuncional.

### 2.4 Proposta de title e H1
- **Title proposto:** `Currículo para Auxiliar de Limpeza: Modelo Pronto em 5 Passos` (Remove o "2026" artificial, garantindo paridade 1:1 com o H1 e eliminando datação precoce).
- **H1 proposto:** `Currículo para Auxiliar de Limpeza: Modelo Pronto em 5 Passos` (**Manter**).

### 2.5 Meta description proposta
- **Texto proposto:** `Baixe modelo pronto de currículo para auxiliar de limpeza em Word e PDF. Veja rotinas de higienização, diluição, uso de EPIs e frases de objetivo.` (149 caracteres)
- **Motivo editorial:** Mantém os elementos essenciais procurados pelo leitor e preserva a concisão, substituindo a redação anterior por uma chamada mais ativa e clara.

### 2.6 Lead e hero answer propostos
- **Lead proposto:** `Para montar um currículo de auxiliar de limpeza, organize suas informações destacando os ambientes em que você já trabalhou (como condomínios, escritórios, lojas ou clínicas), as rotinas de higienização e conservação realizadas, o manuseio de equipamentos e o uso seguro de produtos e EPIs. Use um objetivo profissional direto e mostre tarefas reais para comprovar sua responsabilidade e pontualidade.`
- **Hero answer proposto:** `O currículo de auxiliar de limpeza deve destacar rotinas práticas de higienização, ambientes atendidos (condomínios, clínicas, escolas ou comércio), manuseio de equipamentos de limpeza e uso correto de produtos químicos e EPIs. Diferencie sua experiência entre limpeza geral e higienização especializada, evite adjetivos genéricos e liste apenas atividades e referências de trabalho que você realmente domina no dia a dia.`

### 2.7 Hierarquia de H2
- Manter: `O que colocar no currículo de auxiliar de limpeza para passar na triagem rápida`
- Manter e humanizar: `Por que rotinas claras chamam mais atenção do que adjetivos genéricos` (simplifica o H2 #3 sobre "grande mito").
- Simplificar H2 #4: De `Como os robôs de recrutamento (ATS) e encarregados avaliam o currículo de limpeza` para `Como encarregados e recrutadores avaliam o currículo de limpeza`.
- Simplificar H2 #5: De `Tabela Oficial de CBO (MTE), Sinônimos para ATS e Funções de Limpeza` para `CBO oficial de auxiliar de limpeza e nomes comuns da ocupação`.
- Simplificar H2 #6: De `A Matriz dos 4 Eixos de Conservação: o método Applin para organizar suas habilidades` para `Quatro áreas práticas para organizar suas habilidades de limpeza`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`
- Simplificar H2 #8: De `Fórmula sintática prática: como escrever tópicos fortes de experiência` para `Como descrever suas tarefas de limpeza com clareza e honestidade`.
- Manter: `Matriz Comparativa Antes vs. Depois em 6 Ambientes de Trabalho`
- Manter: `3 Modelos Prontos de Currículo de Auxiliar de Limpeza para Copiar`
- Simplificar H2 #11: De `Simulação de entrevista com o Método STAR para vagas de limpeza` para `Como explicar sua rotina de limpeza na entrevista de emprego`.
- Manter: `5 perguntas de autodiagnóstico para destravar experiências no currículo`
- Manter: `4 erros que prejudicam o currículo de limpeza antes da entrevista`
- Manter: `Checklist pré-envio e mensagem pronta para mandar por WhatsApp`
- Criar seção curta de conexão: `Qual a diferença entre currículo para auxiliar de limpeza e serviços gerais?` (com link para `/blog/curriculo-para-servicos-gerais`).

### 2.8 Exemplos, FAQ, fontes e links
- **Fontes a revisar:** CBO oficial do MTE (CBO 5143-20 Faxineiro, 5143-25 Limpador de vidros), Normas de EPI (NR-6) e orientações da ANVISA sobre desinfecção e diluição segura de saneantes.
- **Links internos:** Inserir link contextual recíproco e natural para `/blog/curriculo-para-servicos-gerais` e `/blog/como-enviar-curriculo-pelo-whatsapp`.

### 2.9 Afirmações a remover ou reescrever
- Remover: menções a "robôs ATS que descartam palavras", "fórmula sintática" e o método "STAR" explicado de maneira hermética.
- Eliminar o termo "Sinônimos para ATS", substituindo por "Outros nomes comuns da vaga no mercado".

### 2.10 Validações obrigatórias antes da publicação
- **Fontes oficiais com URL, trecho e afirmação exata:**
  - **CBO 5143-20 (Faxineiro / Auxiliar de limpeza):**
    - *URL oficial:* `http://www.mtecbo.gov.br/cbosite/pages/pesquisas/BuscaPorCodigo.jsf` (Ministério do Trabalho e Emprego)
    - *Trecho aplicável:* CBO 5143-20 (Sinônimos: Auxiliar de limpeza, Servente de limpeza, Auxiliar de conservação). Descrição sumária: *"Executam serviços de limpeza, conservação e manutenção de edifícios, instalações e áreas afins."*
    - *Afirmação exata a publicar:* *"Na Carteira de Trabalho e nos registros do Ministério do Trabalho (MTE), a função costuma ser enquadrada na CBO 5143-20 (Faxineiro). No currículo, você pode usar a nomenclatura solicitada no anúncio da vaga (como 'Auxiliar de Limpeza' ou 'Auxiliar de Conservação e Asseio') para facilitar a leitura imediata do recrutador."*
    - *Revisão de obrigatoriedade:* A citação da CBO é meramente referencial e de orientação profissional; o texto não a impõe como obrigatória no currículo.
  - **Equipamentos de Proteção Individual (NR-6 — MTE):**
    - *URL oficial:* `https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/norma-regulamentadora-no-6-nr-6`
    - *Trecho aplicável:* NR-6, item 6.1: *"considera-se Equipamento de Proteção Individual - EPI todo dispositivo ou produto, de uso individual utilizado pelo trabalhador, destinado à proteção de riscos suscetíveis de ameaçar a segurança e a saúde no trabalho."*
    - *Afirmação exata a publicar:* *"Mencione o uso e cuidado com Equipamentos de Proteção Individual (EPIs), como luvas impermeáveis, botas antiderrapantes, óculos de proteção e avental, demonstrando experiência prática com as normas de segurança do trabalho."*
    - *Revisão de obrigatoriedade:* Recomendação de valorização de experiência prática de segurança, sem transferir ao trabalhador deveres legais do empregador.

---

## 3. Onde Colocar CNH no Currículo: Regras e EAR

**URL:** `https://applin.com.br/blog/como-colocar-cnh-no-curriculo`  
**Risco da mudança:** Baixo  
**Decisão:** Preservar a estrutura de maior sucesso da página (as 3 regras de posição e a explicação de EAR), reforçando as orientações de privacidade (LGPD contra fraudes documentais) e o silo de direcionamento para motoristas profissionais.

### 3.1 Elementos atuais publicados
- **Title publicado:** `Onde Colocar CNH no Currículo: 3 Posições Certas e EAR`
- **H1 publicado:** `Onde Colocar CNH no Currículo: 3 Posições Certas e EAR`
- **Meta description publicada:** `Descubra onde colocar CNH no currículo: regras para cabeçalho, rodapé ou omitir, categoria correta, anotação EAR, veículo próprio e segurança LGPD.` (148 caracteres)
- **Lead / Hero answer publicado:** `Para saber onde colocar a CNH no currículo, siga três regras diretas: 1) Posicione no Cabeçalho (topo) quando dirigir for o requisito principal da função (motorista, entregador, técnico volante); 2) Posicione em Informações Adicionais (rodapé) quando a condução for secundária ou opcional (vendas, administrativo); 3) Omita se a vaga for interna sem deslocamento. Informe apenas a categoria (A, B, C, D ou E), anotação EAR se remunerado e disponibilidade de veículo próprio, nunca inserindo o número do registro por segurança LGPD.`

### 3.2 O que já funciona e deve ser preservado
- O framework prático e claro das 3 posições lógicas (Cabeçalho para função essencial, Informações Adicionais para função de apoio e Omissão para vagas puramente internas).
- A explicação cristalina sobre a sigla EAR (Exerce Atividade Remunerada) prevista no Art. 147, § 5º do CTB.
- A tabela comparativa das categorias de CNH (A até E).
- A advertência preventiva de segurança contra a divulgação do número de registro ou envio de cópia de documento em currículos abertos.
- O H2 dedicado alertando motoristas profissionais a consultarem os artigos de profissão específicos.

### 3.3 Problema editorial confirmado pela página publicada
- O artigo tem alta consistência e clareza, mas precisa blindar o leitor contra conselhos genéricos perigosos: muitos trabalhadores acreditam erroneamente que colocar CNH em qualquer currículo (mesmo administrativo ou de loja de shopping) aumenta suas chances, quando na verdade pode gerar a expectativa de que a pessoa fará viagens ou entregas com veículo próprio sem reembolso adequado.
- Necessidade de reforçar enfaticamente no H2 de LGPD que a CNH contém dados biográficos de altíssimo risco (número de espelho, filiação, data de nascimento e foto) frequentemente utilizados em golpes de falsidade ideológica e abertura de contas fraudulentas quando currículos em PDF vazam na internet.

### 3.4 Proposta de title e H1
- **Title proposto:** `Onde Colocar CNH no Currículo: 3 Posições Certas e EAR` (**Manter**). É específico, tem autoridade e atende à intenção de busca com precisão.
- **H1 proposto:** `Onde Colocar CNH no Currículo: 3 Posições Certas e EAR` (**Manter**).

### 3.5 Meta description proposta
- **Texto proposto:** `Descubra onde colocar CNH no currículo: regras para cabeçalho, rodapé ou omitir, categoria correta, anotação EAR, veículo próprio e segurança LGPD.` (**Manter** a descrição atual de 148 caracteres, que é impecável e exata).

### 3.6 Lead e hero answer propostos
- **Lead proposto:** `A decisão de colocar a CNH no currículo depende do papel da condução na vaga: posicione no cabeçalho quando dirigir for a atividade central do cargo (como motorista ou entregador); inclua em informações adicionais quando for um diferencial secundário (como vendas externas ou supervisão); e omita se o trabalho for exclusivamente interno. Informe a categoria (A, B, C, D ou E), anotação EAR e disponibilidade de veículo próprio, mas nunca insira o número do registro por segurança e privacidade.`
- **Hero answer proposto:** Manter o texto atual publicado, pois é conciso, didático e responde à dúvida de forma incontestável em 4 linhas.

### 3.7 Hierarquia de H2
- Manter: `Onde colocar CNH no currículo: resposta rápida e direta`
- Manter: `O que incluir junto com a CNH e como formatar`
- Manter: `O que é EAR e quando ela deve constar no currículo?`
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`
- Manter: `Atenção motoristas profissionais: quando usar os guias dedicados` (fortalecer links para `/blog/curriculo-para-motorista` e `/blog/curriculo-motorista-de-caminhao`).
- Manter: `Tabela comparativa por categoria de CNH e exigências regulatórias`
- Manter: `Exemplos de redação antes e depois por cargo`
- Manter e reforçar: `O que NUNCA colocar no currículo sobre a CNH: proteção de dados e segurança contra fraudes`
- Manter: `Checklist de conferência da CNH no currículo`
- Manter: `Perguntas frequentes`

### 3.8 Exemplos, FAQ, fontes e links
- **Fontes oficiais:** Código de Trânsito Brasileiro (CTB — Lei 9.503/1997, art. 143 para categorias de habilitação e art. 147, § 5º para exigência de avaliação psicológica e EAR) e Lei 13.709/2018 (LGPD).
- **Links internos:** Silos estruturados para `/blog/curriculo-para-motorista` e `/blog/curriculo-motorista-de-caminhao`.

### 3.9 Afirmações a remover ou reescrever
- Evitar suposições de que "o ATS lê campos de habilitação de uma única forma fixa". Orientar a inserção textual em linhas limpas.

### 3.10 Validações obrigatórias antes da publicação
- Conferir tabela de categorias do CTB (A: motos/triciclos; B: carros e utilitários leves até 3.500 kg de PBT; C: caminhões e carga de 3.500 kg a 6.000 kg; D: passageiros acima de 8 lugares; E: combinações articuladas e carretas acima de 6.000 kg).

---

## 4. Currículo para Porteiro e Controlador de Acesso

**URL:** `https://applin.com.br/blog/curriculo-para-porteiro`  
**Risco da mudança:** Baixo  
**Decisão:** Eliminar vazamentos de jargão editorial ("Contexto e intenção de busca" e "CTA para adaptar"), corrigir duplicação de FAQ no HTML, antecipar os modelos de objetivo profissional e reforçar a barreira legal entre portaria e vigilância armada.

### 4.1 Elementos atuais publicados
- **Title publicado:** `Currículo para Porteiro: 3 Modelos Prontos em PDF e CBO`
- **H1 publicado:** `Currículo para Porteiro: 3 Modelos Prontos em PDF e CBO`
- **Meta description publicada:** `Copie modelos prontos de currículo para porteiro e controlador de acesso em PDF. Veja CBO 5174, escala 12x36, operação de CFTV e frases para copiar.` (149 caracteres)
- **Lead / Hero answer publicado:** `O currículo para porteiro deve destacar o controle de acesso de moradores e visitantes, operação de sistemas de CFTV, registro de correspondências e disciplina em escalas de revezamento. Ao estruturar seu documento, diferencie claramente a portaria da vigilância armada e salve o arquivo em PDF para envio ágil no recrutamento.`

### 4.2 O que já funciona e deve ser preservado
- Abordagem prática e realista da rotina de portaria (registro em livro físico ou sistema informatizado, identificação visual e documental, liberação de prestadores de serviços, triagem e guarda de encomendas).
- Orientação sobre escalas de trabalho habituais do setor, em especial a escala 12x36 (diurna e noturna), transmitindo confiabilidade quanto à assiduidade.
- Diferenciação nítida entre portaria de condomínio residencial, portaria corporativa/comercial e controle de acesso industrial.
- Os modelos copiáveis em formato Word e PDF de 1 página.

### 4.3 Problema editorial confirmado pela página publicada
- Vazamento explícito de jargão de redação de IA em cabeçalhos: `Contexto e intenção de busca` (H2 #2) e `CTA para adaptar sua candidatura` (H2 #11).
- Títulos de seção genéricos e pouco atrativos: `Método passo a passo`, `Exemplos práticos`, `Erros comuns`.
- O objetivo profissional, que é um dos blocos mais buscados por candidatos operacionais, aparece tardiamente no H2 #9, após várias seções teóricas.
- Falha estrutural no HTML publicado com a tag H2 de "Perguntas frequentes" duplicada em sequência.
- Necessidade de rigidez redacional sobre a fronteira legal: deixar incontestável que Porteiro (CBO 5174-10) e Controlador de Acesso (CBO 5174-15) **não são vigilantes**. O candidato não deve sugerir ações de segurança ostensiva armada, confronto ou vigilância privada armada, profissão rigorosamente regulamentada pela Lei 7.102/1983 com controle da Polícia Federal.

### 4.4 Proposta de title e H1
- **Title proposto:** `Currículo para Porteiro: 3 Modelos Prontos em PDF e CBO` (**Manter**). Título sólido, específico e com excelente CTR potencial.
- **H1 proposto:** `Currículo para Porteiro: 3 Modelos Prontos em PDF e CBO` (**Manter**).

### 4.5 Meta description proposta
- **Texto proposto:** `Baixe 3 modelos de currículo para porteiro e controlador de acesso em PDF e Word. Veja frases de objetivo, CBO 5174, rotinas de CFTV e escalas 12x36.` (151 caracteres)
- **Motivo editorial:** Substituição sutil que fortalece o benefício de download em formatos universais e mantém os termos de busca de alta intenção.

### 4.6 Lead e hero answer propostos
- **Lead proposto:** `Para fazer um currículo de porteiro ou controlador de acesso, destaque sua experiência com controle de entrada e saída de pessoas e veículos, operação de interfone e câmeras de monitoramento (CFTV), recebimento de correspondências e cumprimento de regras do condomínio. Indique sua disponibilidade para escalas de revezamento (como 12x36 diurna ou noturna) e use frases diretas para transmitir pontualidade, discrição e postura preventiva.`
- **Hero answer proposto:** `O currículo para porteiro deve demonstrar responsabilidade no controle de acesso, operação de sistemas de interfonia e CFTV, registro de ocorrências e atendimento cortês a moradores e prestadores. Diferencie claramente as rotinas de portaria das funções de vigilância armada, informe sua disponibilidade para escalas de revezamento (12x36) e adapte o objetivo profissional ao perfil residencial ou empresarial da vaga.`

### 4.7 Hierarquia de H2
- Manter: `Resposta direta: como fazer currículo para porteiro`
- Eliminar jargão H2 #2: De `Contexto e intenção de busca` para `Portaria residencial, comercial ou controlador de acesso: qual é o seu perfil?`
- Renomear H2 #3: De `Método passo a passo` para `Como montar o currículo de porteiro em 5 passos práticos`.
- Mover para o topo: Mover `Objetivo profissional para porteiro: modelos prontos para copiar` para a posição 4.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`
- Renomear H2 #5: De `Tabela Oficial de CBO (MTE), Sinônimos para ATS e Portaria` para `CBO de porteiro e controlador de acesso: como citar no currículo`.
- Renomear H2 #6: De `Exemplos práticos` para `Modelos de experiência para portaria residencial e comercial`.
- Renomear H2 #7: De `Erros comuns` para `Erros que você deve evitar no currículo de porteiro`.
- Manter: `Como mostrar confiança, sigilo e postura profissional`
- Manter: `Checklist do currículo antes do envio`
- Eliminar H2 #11: Remover `CTA para adaptar sua candidatura` (incorporar a chamada no checklist final).
- Corrigir a duplicação no DOM do H2 de `Perguntas frequentes`.

### 4.8 Exemplos, FAQ, fontes e links
- **Fontes oficiais:** CBO 5174-10 (Porteiro de edifícios), CBO 5174-15 (Controlador de acesso), CBO 5174-20 (Vigia) e Lei Federal 7.102/1983 (Regulamentação da segurança e vigilância armada).
- **FAQ:** Esclarecer na FAQ a dúvida: *"Posso colocar no currículo de porteiro que fiz curso de vigilante?"* (Orientar que o curso pode ser citado em cursos complementares como evidência de disciplina e segurança, mas o objetivo deve ser estritamente porteiro para a vaga pretendida).

### 4.9 Afirmações a remover ou reescrever
- Remover qualquer termo interno de engenharia de prompt como "intenção de busca" e "CTA".
- Remover sugestões de que o porteiro atua na repressão de crimes, reforçando o papel de observação, acionamento das forças policiais e prevenção de acessos indevidos.

### 4.10 Validações obrigatórias antes da publicação
- **Fontes oficiais com URL, trecho e afirmação exata:**
  - **Diferenciação Legal: Portaria vs Vigilância Armada (Lei Federal nº 7.102/1983):**
    - *URL oficial:* `https://www.planalto.gov.br/ccivil_03/leis/l7102.htm` (Portal da Legislação — Presidência da República)
    - *Trecho aplicável:* Lei nº 7.102/1983, art. 10 e art. 15: *"Art. 10. São considerados como segurança privada as atividades com a finalidade de: I - proceder à vigilância patrimonial das instituições financeiras e de outros estabelecimentos... Art. 15. A atividade de vigilante só poderá ser exercida por profissional registrado no Departamento de Polícia Federal, após conclusão de curso de formação específico."*
    - *CBO aplicável:* CBO 5174-10 (Porteiro de edifícios) e CBO 5174-15 (Controlador de acesso) no Ministério do Trabalho (`http://www.mtecbo.gov.br`).
    - *Afirmação exata a publicar:* *"No Brasil, a função de porteiro ou controlador de acesso (CBO 5174-10 e 5174-15) tem como foco o atendimento, liberação de entradas, recebimento de correspondências e monitoramento preventivo por CFTV. Ela não se confunde com a atividade de segurança patrimonial ou vigilância armada, que é rigorosamente regulamentada pela Lei Federal nº 7.102/1983 e exige curso de formação homologado pela Polícia Federal com registro funcional (CNV). No currículo de portaria, nunca descreva ações de abordagem ostensiva, revista ou vigilância armada caso não possua a habilitação formal e autorização legal para a função."*
    - *Revisão de obrigatoriedade:* O texto previne riscos legais e de segurança ao orientar com rigor o candidato a não prometer nem assumir atribuições privativas de vigilante armado sem a devida formação da Polícia Federal.
  - **Eliminação de nós H2 duplicados:** Remoção do segundo bloco de FAQ no corpo textual para evitar duplicidade de renderização com o componente nativo de layout.

---

## 5. Currículo Técnico de Manutenção e Mecânico

**URL:** `https://applin.com.br/blog/curriculo-mecanico-tecnico-manutencao`  
**Risco da mudança:** Moderado  
**Decisão:** Eliminar jargões de redação ("Contexto e intenção de busca"), resolver o conflito conceitual e regulatório entre mecânico prático e técnico diplomado com CFT/CRT, e enriquecer as seções com diferenciações de manutenção preventiva, corretiva e NR-12.

### 5.1 Elementos atuais publicados
- **Title publicado:** `Currículo Técnico de Manutenção: Modelo Pronto em 5 Passos`
- **H1 publicado:** `Currículo Técnico de Manutenção: Modelo Pronto em 5 Passos`
- **Meta description publicada:** `Modelos prontos de currículo para mecânico e técnico de manutenção em PDF. Destaque manutenção preventiva e corretiva, ferramentas, NR-12 e CBO oficial.` (154 caracteres)
- **Lead / Hero answer publicado:** `O currículo de mecânico ou técnico de manutenção deve mostrar quais equipamentos, processos e ferramentas você realmente conheceu. Organize diagnóstico, manutenção preventiva ou corretiva, ordens de serviço, leitura técnica e segurança por contexto, sem presumir que experiência elétrica ou industrial seja universal.`

### 5.2 O que já funciona e deve ser preservado
- O foco em manutenção preventiva e corretiva estruturada.
- A menção ao preenchimento rigoroso de Ordens de Serviço (OS) e rotinas de apontamento.
- A valorização de ferramentas manuais e instrumentos de medição de precisão (paquímetro, micrômetro, torquímetro, manômetro).
- A menção à NR-12 (Segurança no Trabalho em Máquinas e Equipamentos).
- A orientação para não inventar competências em elétrica pesada ou automação se o profissional for de mecânica pura.

### 5.3 Problema editorial confirmado pela página publicada
- Vazamento de jargão de redação no H2 #2: `Contexto e intenção de busca`.
- Títulos de seção genéricos: `Resposta direta`, `Método passo a passo para escrever`, `Exemplos práticos`, `Erros comuns`.
- Duplicação de H2 de "Perguntas frequentes" no HTML.
- **Risco regulatório crítico de conselho de classe:** O artigo mistura as figuras de "Mecânico de Manutenção" e "Técnico de Manutenção". No Brasil, o cargo de "Técnico" exige diploma de nível médio em curso técnico reconhecido pelo MEC e registro profissional ativo no Conselho Federal dos Técnicos Industriais (CFT / CRT — Lei Federal 13.639/2018). Um profissional com anos de experiência prática em oficina ou fábrica que não possui curso técnico formal é um Mecânico de Manutenção (ou Mecânico Montador/Ajustador); se ele colocar "Técnico de Manutenção" no currículo, será desclassificado sumariamente em empresas industriais de médio e grande porte que exigem o registro do CFT para abertura de ordens e emissão de laudos.

### 5.4 Proposta de title e H1
- **Title proposto:** `Currículo Técnico de Manutenção: Modelo Pronto em 5 Passos` (**Manter**). Preserva a estabilidade da URL e histórico de indexação, resolvendo a distinção regulatória no texto e nos subtítulos.
- **H1 proposto:** `Currículo Técnico de Manutenção: Modelo Pronto em 5 Passos` (**Manter**).

### 5.5 Meta description proposta
- **Texto proposto:** `Modelos prontos de currículo para mecânico e técnico de manutenção em PDF. Destaque manutenção preventiva e corretiva, ferramentas, NR-12 e CBO oficial.` (**Manter** a descrição atual de 154 caracteres, que já abrange ambos os termos com concisão).

### 5.6 Lead e hero answer propostos
- **Lead proposto:** `Para fazer um currículo para manutenção mecânica ou técnica, esclareça logo no início sua formação: mecânico prático de bancada e chão de fábrica ou técnico diplomado com registro no CFT. Destaque as máquinas atendidas, rotinas de manutenção preventiva e corretiva, leitura de manuais e esquemas técnicos, instrumentos de medição e conformidade com normas de segurança como a NR-12.`
- **Hero answer proposto:** `O currículo de mecânico ou técnico de manutenção deve destacar equipamentos atendidos, rotinas de manutenção preventiva ou corretiva, preenchimento de ordens de serviço (OS) e uso de instrumentos de precisão. Especifique com clareza se atua como mecânico de manutenção ou como técnico registrado no CFT, relacionando apenas máquinas, ferramentas e processos que você realmente domina com segurança.`

### 5.7 Hierarquia de H2
- Renomear H2 #1: De `Resposta direta` para `Como fazer um currículo de mecânico e técnico de manutenção`.
- Eliminar jargão H2 #2: De `Contexto e intenção de busca` para `Mecânico de manutenção ou técnico registrado no CFT: como declarar sua qualificação`.
- Renomear H2 #3: De `Método passo a passo para escrever` para `Como estruturar o currículo de manutenção em 5 passos`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`
- Renomear H2 #5: De `Exemplos práticos` para `Exemplos de experiência: mecânica industrial, automotiva e predial`.
- Renomear H2 #6: De `Erros comuns` para `Erros frequentes no currículo de mecânico e técnico`.
- Manter: `Checklist antes de enviar`
- Eliminar H2 #8: `Quer revisar seu currículo para uma vaga?` (remover chamada genérica e consolidar no fechamento).
- Corrigir duplicação de `Perguntas frequentes`.

### 5.8 Exemplos, FAQ, fontes e links
- **Fontes oficiais:** CBO 9113-05 (Mecânico de manutenção de máquinas industriais), CBO 9111-05 (Mecânico de veículos leves), CBO 3141-10 (Técnico mecânico na manutenção de máquinas), Lei Federal 13.639/2018 (Conselho Federal dos Técnicos Industriais — CFT/CRT) e Norma Regulamentadora NR-12 (Segurança em máquinas).
- **FAQ:** Incluir: *"Não tenho curso técnico, posso me candidatar a vagas de técnico de manutenção?"* (Orientar a candidatar-se como Mecânico de Manutenção ou Auxiliar Técnico, verificando se a vaga exige expressamente registro no CFT).

### 5.9 Afirmações a remover ou reescrever
- Remover "Contexto e intenção de busca".
- Remover sugestões de que qualquer mecânico pode assumir a nomenclatura de técnico formal sem diploma.

### 5.10 Validações obrigatórias antes da publicação
- Conferir atribuições do CFT para técnicos industriais em mecânica.
- Validar normas de segurança NR-12 aplicáveis à manutenção.

---

## 6. Currículo para Cuidador de Idosos

**URL:** `https://applin.com.br/blog/curriculo-cuidador-de-idosos`  
**Risco da mudança:** Moderado  
**Decisão:** Remover "Termos ATS" do title e H1, eliminar a falsa exigência de curso de 160h, demarcar estritamente os limites legais da ocupação frente à Enfermagem (Lei 7.498/86) e erradicar jargões de consultoria ("Fórmula sintática", "Método dos 4 Cuidados").

### 6.1 Elementos atuais publicados
- **Title publicado:** `Currículo para Cuidador de Idosos: Modelo Pronto e Termos ATS`
- **H1 publicado:** `Currículo para Cuidador de Idosos: Modelo Pronto e Termos ATS`
- **Meta description publicada:** `Aprenda a fazer um currículo para cuidador de idosos e acompanhante hospitalar: rotinas de AVDs, sinais vitais, escalas 12x36, checklist e modelo pronto.` (154 caracteres)
- **Lead / Hero answer publicado:** `Um currículo eficaz para cuidador de idosos e acompanhante hospitalar deve destacar o domínio de Atividades da Vida Diária (AVDs), monitoramento de sinais vitais, prevenção de quedas e lesões por pressão (LPP), e rigor no cumprimento de prescrições médicas. Apresente cursos de capacitação (mínimo 160 horas), histórico de escalas (12x36 ou diurno) e postura ética, transmitindo confiabilidade técnica e estabilidade emocional para famílias e instituições de saúde.`

### 6.2 O que já funciona e deve ser preservado
- O foco em Atividades da Vida Diária (AVDs): auxílio na alimentação, hidratação, higiene pessoal, banho de leito ou aspersão, troca de fraldas e estímulo à mobilidade segura.
- A prevenção ativa de acidentes domésticos (quedas, queimaduras) e prevenção de lesões por pressão (mudança de decúbito).
- A orientação sobre escalas habituais de atendimento (plantões 12x36, diarista, cuidador residente).
- O tom de respeito, paciência, empatia e discrição com a rotina familiar do assistido.

### 6.3 Problema editorial confirmado pela página publicada
- **Incoerência de persona no Title e H1:** *"Termos ATS"* em um artigo voltado para cuidador de idosos. Cuidadores são contratados por famílias, pequenos lares de idosos (ILPIs) e agências de home care de bairro, que jamais utilizam robôs ATS de triagem algorítmica corporativa. Esse termo transmite frieza, afasta o leitor maduro e prejudica a humanização do guia.
- **Afirmação infundada sobre obrigatoriedade legal:** O lead afirma que o candidato deve apresentar *"cursos de capacitação (mínimo 160 horas)"*. A ocupação de cuidador (CBO 5162-10) **não tem regulamentação profissional federal** que exija carga horária mínima de 160 horas (o projeto de lei federal PL 1385/2007 que previa essa carga horária foi inteiramente vetado pela Presidência da República em 2019). Cursos de 40h, 60h, 80h ou aprendizado prático familiar são plenamente válidos para contratação privada e doméstica. Afirmar "mínimo 160 horas" como pré-requisito universal assusta e desqualifica indevidamente candidatos experientes.
- **Ausência de fronteira legal com a Enfermagem:** Cautela inegociável sobre os limites legais da profissão. O cuidador NÃO é técnico de enfermagem. A Lei Federal 7.498/1986 e as resoluções do COFEN proíbem que pessoas sem registro no COREN realizem atos invasivos privativos da enfermagem (como injeções intramusculares/intravenosas, curativos complexos com necrose, aspiração traqueal e sondagens). O currículo do cuidador deve focar estritamente em **administração de medicação oral previamente separada pela família ou prescrita pelo médico, auxílio de conforto e sinais vitais básicos**.
- Jargões técnicos dispensáveis: *"Fórmula Sintática para Descrição de Experiências"* e *"Defesa em Entrevista: O Método STAR Realista"*.

### 6.4 Proposta de title e H1
- **Title proposto:** `Currículo para Cuidador de Idosos: Modelo Pronto e Rotinas de Cuidado` (Substitui o frio "Termos ATS" por "Rotinas de Cuidado", preservando a palavra-chave à esquerda e o benefício direto).
- **H1 proposto:** `Currículo para Cuidador de Idosos: Modelo Pronto e Rotinas de Cuidado`

### 6.5 Meta description proposta
- **Texto proposto:** `Copie modelos prontos de currículo para cuidador de idosos em Word e PDF. Veja rotinas de AVDs, cursos livres, apoio à medicação oral e escalas 12x36.` (150 caracteres)
- **Motivo editorial:** Remove a sugestão de exigências hospitalares pesadas e foca no dia a dia acolhedor e responsável que as famílias realmente avaliam.

### 6.6 Lead e hero answer propostos
- **Lead proposto:** `Para fazer um currículo de cuidador de idosos, destaque sua experiência no apoio às atividades diárias (alimentação, banho, higiene e locomoção), o zelo com a segurança e a administração de remédios orais sob prescrição médica. Informe os cursos de capacitação que concluiu, sua disponibilidade de horário (como escalas 12x36 ou diárias) e contatos de famílias ou instituições anteriores para comprovar referências de confiança.`
- **Hero answer proposto:** `O currículo de cuidador de idosos deve transmitir paciência, responsabilidade e respeito aos limites da função. Descreva rotinas de apoio à higiene, prevenção de quedas, alimentação e estímulo à autonomia do idoso, sem incluir procedimentos privativos de enfermagem. Apresente cursos de capacitação, histórico de escalas e contatos de referências para gerar tranquilidade e segurança imediata em famílias e contratantes.`

### 6.7 Hierarquia de H2
- Simplificar H2 #1: De `O Grande Mito do Mercado: Cuidador Não É Apenas Companhia Afetiva` para `O que famílias e empresas de cuidado buscam em um cuidador de idosos`.
- Manter: `Como as empresas de home care e famílias avaliam o seu currículo`
- Simplificar H2 #3: De `O Método dos 4 Cuidados da Assistência ao Idoso` para `Quatro áreas essenciais para organizar suas tarefas de cuidador` (higiene/conforto, alimentação/hidratação, mobilidade e rotina de medicamentos).
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`
- Criar H2 de segurança jurídica e ética: `Limites de atuação: o que o cuidador pode e não pode colocar no currículo` (esclarecer que procedimentos médicos/enfermagem invasivos não devem constar).
- Simplificar H2 #5: De `Fórmula Sintática para Descrição de Experiências` para `Como descrever suas experiências de cuidado com clareza`.
- Manter: `Matriz Comparativa: Antes vs. Depois em 6 Áreas de Cuidado`
- Simplificar H2 #7: De `Defesa em Entrevista: O Método STAR Realista` para `Como conversar sobre sua paciência e rotina na entrevista de emprego`.
- Manter: `As 5 Perguntas de Autodiagnóstico para Cuidadores`
- Manter: `Erros que você deve evitar no currículo de cuidador`
- Manter: `Checklist Pré-Envio do Currículo de Cuidador`
- Manter: `Perguntas frequentes`

### 6.8 Exemplos, FAQ, fontes e links
- **Fontes oficiais:** CBO 5162-10 (Cuidador de idosos, acompanhante de idosos), Lei Federal 7.498/1986 (Regulamentação do exercício da Enfermagem), Pareceres do COFEN sobre administração de medicamentos e Estatuto da Pessoa Idosa (Lei 10.741/2003).
- **FAQ:** Inserir resposta obrigatória: *"Posso colocar no currículo que aplico injeções ou troco curativos cirúrgicos?"* (Esclarecer categoricamente que atos invasivos são privativos de técnicos/enfermeiros com registro no COREN; o cuidador deve enfatizar curativos simples e auxílio seguro).

### 6.9 Afirmações a remover ou reescrever
- Remover "Termos ATS" do título, meta e corpo.
- Remover a alegação de "mínimo 160 horas obrigatórias".
- Remover expressões de consultoria corporativa como "Fórmula Sintática" e "Método STAR".

### 6.10 Validações obrigatórias antes da publicação
- Conferir o histórico legal do veto integral ao PL 1385/2007 para garantir exatidão sobre a não obrigatoriedade de diploma formal federal para cuidadores.
- Validar se nenhum modelo sugerido inclui procedimentos de enfermagem hospitalar invasiva.

---

## 7. Currículo de Operador de Caixa

**URL:** `https://applin.com.br/blog/curriculo-operador-de-caixa`  
**Risco da mudança:** Baixo  
**Decisão:** Eliminar jargão de redação ("Contexto e intenção de busca"), corrigir duplicação de FAQ no DOM, antecipar o modelo de objetivo e transformar seções genéricas em orientações práticas sobre sistemas de PDV, conferência e formas de pagamento.

### 7.1 Elementos atuais publicados
- **Title publicado:** `Currículo de Operador de Caixa: Modelo Pronto em 5 Passos`
- **H1 publicado:** `Currículo de Operador de Caixa: Modelo Pronto em 5 Passos`
- **Meta description publicada:** `Copie modelos prontos de currículo para operador de caixa em PDF. Veja abertura e fechamento de caixa, conferência, meios de pagamento e CBO 4211.` (148 caracteres)
- **Lead / Hero answer publicado:** `O currículo de operador de caixa deve mostrar as tarefas que você realmente executou, como abertura e fechamento, pagamentos, conferência, atendimento e uso de PDV. Inclua sangria, prevenção de perdas ou sistemas apenas quando fizeram parte da sua rotina.`

### 7.2 O que já funciona e deve ser preservado
- A valorização de tarefas essenciais de frente de caixa: abertura e fechamento, sangria periódica de numerário, emissão de cupom fiscal, conciliação de pagamentos (dinheiro, cartões, PIX, vouchers/vale-alimentação) e conferência de troco.
- A recomendação de equilíbrio entre habilidade numérica/atenção e cordialidade no atendimento ao cliente em filas.
- A adequação para quem busca o primeiro emprego no comércio ou retorno ao mercado de trabalho.
- O modelo em PDF/Word pronto para cópia.

### 7.3 Problema editorial confirmado pela página publicada
- Vazamento de jargão editorial interno no H2 #2: `Contexto e intenção de busca`.
- Estrutura excessivamente picada com subtítulos genéricos e vazios: `Resposta direta`, `Método passo a passo`, `Como escolher habilidades`, `Objetivo, resumo e estrutura`, `Como falar de resultados sem inventar`, `Erros comuns`, `Checklist antes de enviar`, `Quer adaptar seu currículo?`.
- Duplicação do H2 `Perguntas frequentes` no HTML publicado.
- Desperdício de oportunidade com o candidato sem experiência formal: o texto atual trata pouco de como quem nunca foi operador de caixa registrado pode aproveitar experiências prévias em atendimento de balcão, caixa de feira, comércio de bairro ou trabalhos informais.

### 7.4 Proposta de title e H1
- **Title proposto:** `Currículo de Operador de Caixa: Modelo Pronto em 5 Passos` (**Manter**). Título objetivo, claro e sem datações desnecessárias.
- **H1 proposto:** `Currículo de Operador de Caixa: Modelo Pronto em 5 Passos` (**Manter**).

### 7.5 Meta description proposta
- **Texto proposto:** `Copie modelo de currículo de operador de caixa em Word e PDF. Veja frases de objetivo, rotinas de frente de caixa, formas de pagamento e CBO 4211.` (150 caracteres)
- **Motivo editorial:** Mantém os termos centrais (abertura, fechamento, meios de pagamento, CBO) com texto mais fluido e convidativo.

### 7.6 Lead e hero answer propostos
- **Lead proposto:** `Para fazer um currículo de operador de caixa, destaque sua experiência com atendimento ao público, registro ágil de mercadorias, formas de pagamento (dinheiro, cartões, TEF e PIX) e rotinas de abertura e fechamento de caixa com conferência de valores. Se for seu primeiro emprego no comércio ou retorno ao mercado, valorize sua atenção a detalhes, facilidade com contas básicas e pontualidade.`
- **Hero answer proposto:** `O currículo de operador de caixa deve demonstrar agilidade no atendimento, precisão matemática básica e responsabilidade no manuseio de valores. Descreva rotinas de abertura e sangria de caixa, conferência de troco e operação de sistemas de frente de caixa (PDV). Para quem busca o primeiro emprego no comércio, apresente um objetivo claro, postura cordial e disposição para trabalhar em escalas de comércio e supermercado.`

### 7.7 Hierarquia de H2
- Renomear H2 #1: De `Resposta direta` para `O que colocar no currículo de operador de caixa`.
- Eliminar jargão H2 #2: De `Contexto e intenção de busca` para `Supermercado, farmácia ou comércio: como escolher o foco da sua vaga`.
- Manter: `O que a CBO ajuda a nomear no currículo de caixa` (CBO 4211-25 Operador de caixa).
- Renomear H2 #4: De `Método passo a passo` para `Como estruturar o currículo em 5 passos práticos`.
- Subir para o início: Mover `Objetivo e resumo profissional para operador de caixa: modelos prontos` para a 5ª posição.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`
- Consolidar H2s: Fundir `Como escolher habilidades` e `Como falar de resultados sem inventar` em um único H2 coeso: `Habilidades e resultados reais: como descrever sua rotina de caixa sem inventar números`.
- Renomear H2 #9: De `Erros comuns` para `Erros que prejudicam o currículo de operador de caixa`.
- Manter: `Checklist antes de enviar`
- Eliminar H2 #11: Remover `Quer adaptar seu currículo?` (fundir no fechamento).
- Corrigir a duplicação no DOM do H2 de `Perguntas frequentes`.

### 7.8 Exemplos, FAQ, fontes e links
- **Fontes oficiais:** CBO 4211-25 (Operador de caixa), CBO 4211-05 (Atendente comercial de caixa), regras de prevenção a fraudes no comércio e normas de emissão fiscal (NFC-e / SAT).
- **FAQ:** Incluir: *"Nunca trabalhei com carteira assinada como caixa, o que colocar no objetivo?"* (Ensinar a valorizar honestamente experiência informal em comércios familiares, bazares ou atendimento de balcão).

### 7.9 Afirmações a remover ou reescrever
- Remover "Contexto e intenção de busca".
- Remover sugestões de citar "taxas de retenção de clientes" ou números corporativos complexos que não condizem com a rotina de um operador de frente de caixa de varejo.

### 7.10 Validações obrigatórias antes da publicação
- **Fontes oficiais com URL, trecho e afirmação exata:**
  - **CBO 4211-25 (Operador de caixa) — Ministério do Trabalho e Emprego:**
    - *URL oficial:* `http://www.mtecbo.gov.br/cbosite/pages/pesquisas/BuscaPorCodigo.jsf`
    - *Trecho aplicável:* CBO 4211-25 (Operador de caixa). Descrição sumária: *"Atendem clientes em estabelecimentos comerciais, recebem valores, efetuam troco, conferem mercadorias, emitem comprovantes e efetuam o fechamento diário do caixa."*
    - *Afirmação exata a publicar:* *"A Classificação Brasileira de Ocupações registra essa atividade sob a CBO 4211-25 (Operador de caixa). Essa referência ajuda a identificar as rotinas clássicas do cargo, como abertura e fechamento de terminal, conciliação de meios de pagamento e atendimento cortês a clientes."*
    - *Revisão de obrigatoriedade:* A citação da CBO é estritamente de auxílio terminológico e não transforma o código numérico em menção obrigatória no currículo do candidato.
  - **Eliminação de nós H2 duplicados:** Remoção do bloco redundante de perguntas frequentes do fluxo do artigo para assegurar paridade e integridade no layout.

---

## 8. Currículo de Eletricista: Predial, Industrial e NR-10

**URL:** `https://applin.com.br/blog/curriculo-para-eletricista`  
**Risco da mudança:** Moderado  
**Decisão:** Remover seção oportunista sobre inteligência artificial e data centers, retirar alegações sobre "passar no ATS" da meta description, blindar os limites regulatórios entre eletricista prático e técnico com CFT/CRT e reforçar a validade das certificações NR-10 e NR-35.

### 8.1 Elementos atuais publicados
- **Title publicado:** `Currículo de Eletricista: 3 Modelos Prontos, CBO e NR-10`
- **H1 publicado:** `Currículo de Eletricista: 3 Modelos Prontos, CBO e NR-10`
- **Meta description publicada:** `Modelos prontos de currículo para eletricista predial e industrial em PDF. Veja códigos CBO do MTE, como incluir NR-10 e NR-35 e dicas para passar no ATS.` (154 caracteres)
- **Lead / Hero answer publicado:** `Um currículo para eletricista deve mostrar o tipo de serviço realizado, ambiente de atuação, cursos verdadeiros como NR-10 e NR-35, ferramentas usadas e exemplos de instalação, diagnóstico ou manutenção. O foco é provar experiência real com segurança, clareza e palavras da vaga, sem inventar números ou certificações.`

### 8.2 O que já funciona e deve ser preservado
- A separação nítida entre eletricista residencial/predial (baixa tensão, quadros de distribuição, fiação, tomadas, iluminação) e industrial (painéis de comando, motores, CCMs, inversores de frequência).
- A exigência imperativa de comprovação de cursos de segurança em eletricidade: NR-10 (Básico 40h e SEP quando aplicável) e NR-35 (Trabalho em altura).
- A ênfase no uso correto de instrumentos e ferramentas (multímetro, alicate amperímetro, megômetro, EPIs e EPCs).
- Os 3 modelos prontos de currículo para download.

### 8.3 Problema editorial confirmado pela página publicada
- **Presença de seção oportunista descontextualizada:** O H2 #4 (`Oportunidades em Alta: Por Que a Expansão da IA e dos Data Centers Disparou a Procura por Eletricistas`) aborda tendências de tecnologia global de maneira alienígena para o eletricista operacional brasileiro, que busca emprego em obras prediais, construtoras, instaladoras e indústrias locais. Isso infla o artigo com conteúdo periférico que desvia da intenção prática.
- Promessa de "passar no ATS" na meta description (`...e dicas para passar no ATS`), que viola a política editorial de evitar alegações sobre algoritmos sem comprovação.
- **Risco regulatório sobre responsabilidade técnica:** É mandatório deixar explícito no artigo que o Eletricista Instalador ou Manutentor (CBO 7156) atua na execução e manutenção; ele **não assina projetos elétricos nem emite Termo de Responsabilidade Técnica (TRT) ou Anotação de Responsabilidade Técnica (ART)**, atribuições exclusivas de Técnicos em Eletrotécnica registrados no CFT/CRT ou Engenheiros Eletricistas no CREA. O currículo deve ser transparente quanto à qualificação exata.
- Manter o artigo estritamente autônomo, rejeitando a proposta de fusão com `/blog/curriculo-eletricista-industrial-predial` registrada na auditoria antiga, conforme veto explícito da governança atual.

### 8.4 Proposta de title e H1
- **Title proposto:** `Currículo de Eletricista: 3 Modelos Prontos, CBO e NR-10` (**Manter**). Título forte, direto, focado na maior dúvida regulatória (NR-10) e nos modelos.
- **H1 proposto:** `Currículo de Eletricista: 3 Modelos Prontos, CBO e NR-10` (**Manter**).

### 8.5 Meta description proposta
- **Texto proposto:** `Baixe 3 modelos de currículo para eletricista predial e industrial em Word e PDF. Veja como citar NR-10, NR-35, CBO oficial e serviços elétricos com clareza.` (157 caracteres)
- **Motivo editorial:** Remove a alegação vazia "dicas para passar no ATS" e prioriza a documentação regulatória real (NR-10 e NR-35) e a clareza dos serviços executados.

### 8.6 Lead e hero answer propostos
- **Lead proposto:** `Para montar um currículo de eletricista, especifique sua área de atuação (predial, residencial ou industrial), as rotinas de instalação e manutenção que domina e os cursos de segurança obrigatórios, com destaque para a validade da NR-10 e da NR-35. Apresente apenas certificações, ferramentas e esquemas elétricos que você manuseia com total segurança no dia a dia da obra ou da fábrica.`
- **Hero answer proposto:** `O currículo de eletricista deve comprovar experiência prática com foco rigoroso em segurança. Destaque se suas instalações foram residenciais, prediais ou industriais, mencione os instrumentos de teste utilizados (multímetro, alicate amperímetro) e comprove cursos de qualificação reconhecidos, como NR-10 básica (40h) e reciclagem em dia. Diferencie o trabalho prático de instalação da função técnica com registro no CFT para manter total conformidade legal.`

### 8.7 Hierarquia de H2
- Manter: `O que o recrutador precisa entender sobre o eletricista`
- Manter: `Predial, industrial e manutenção: diferenças que mudam o currículo`
- **Eliminar H2 #4:** Remover a seção de "IA e Data Centers" do fluxo principal, convertendo-a, se necessário, em apenas um parágrafo contextual dentro de setores em crescimento.
- Manter: `Estrutura e informações essenciais do currículo`
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`
- Subir e valorizar: `Cursos obrigatórios: como informar NR-10, NR-35 e reciclagem no currículo` (essencial para triagem técnica).
- Manter: `Objetivo e resumo profissional para eletricista: frases prontas`
- Manter: `Modelos para experiente, iniciante ou retorno ao mercado`
- Manter: `Como descrever experiências profissionais em eletricidade`
- Manter: `Antes e depois: transforme tarefa solta em evidência técnica`
- Manter: `Trabalho autônomo, obras e terceirizadas: como comprovar experiência`
- Manter: `Habilidades técnicas e instrumentos de medição`
- Manter: `Erros frequentes no currículo de eletricista`
- Manter: `Checklist final antes de enviar`
- Manter: `Perguntas frequentes`

### 8.8 Exemplos, FAQ, fontes e links
- **Fontes oficiais:** Norma Regulamentadora NR-10 (Portaria MTE nº 3.214/78, atualizada pela Portaria MTP nº 426/2021 — cursos de 40h e reciclagem obrigatória bienal), Norma Regulamentadora NR-35 (Trabalho em Altura), CBO 7156-15 (Eletricista predial), CBO 7156-10 (Eletricista industrial), CBO 3131-05 (Técnico em eletricidade) e Lei Federal 13.639/2018 (CFT).
- **FAQ:** Incluir: *"Minha NR-10 está vencida, posso colocar no currículo?"* (Orientar a informar a data do último curso e explicitar que está agendado ou apto a fazer a reciclagem de 40h, sem omitir a validade).
- **Links internos:** Manter links cruzados saudáveis com `/blog/como-colocar-trabalho-autonomo-no-curriculo` e `/blog/curriculo-mecanico-tecnico-manutencao`.

### 8.9 Afirmações a remover ou reescrever
- Remover "dicas para passar no ATS".
- Remover a abordagem especulativa de data centers e IA.
- Garantir que o eletricista prático não seja orientado a prometer emissão de laudos que exigem registro de engenharia ou técnico federal.

### 8.10 Validações obrigatórias antes da publicação
- Conferir os requisitos de reciclagem bienal da NR-10.
- Assegurar que nenhuma menção a fusão com outros artigos seja implementada no código ou banco.

---

## 9. Currículo para Motorista com CNH e EAR

**URL:** `https://applin.com.br/blog/curriculo-para-motorista`  
**Risco da mudança:** Moderado  
**Decisão:** Artigo de maior volume orgânico potencial do acervo. Preservar title e H1, separar rigidamente os conceitos de CNH, EAR, categoria e porte de veículo, transformar a seção de caminhão em silo contextual para o artigo dedicado (#25 caminhão) e proteger a privacidade do candidato (LGPD).

### 9.1 Elementos atuais publicados
- **Title publicado:** `Currículo para Motorista com CNH e EAR: 3 Modelos Prontos`
- **H1 publicado:** `Currículo para Motorista com CNH e EAR: 3 Modelos Prontos`
- **Meta description publicada:** `Copie modelos prontos de currículo para motorista (categorias B, C, D e E). Destaque CNH, EAR, rotas, direção defensiva, cuidados com a carga e CBO 7823.` (154 caracteres)
- **Lead / Hero answer publicado:** `Um currículo para motorista deve mostrar categoria da CNH, EAR quando a atividade exigir e você realmente tiver, tipos de veículos conduzidos, rotas atendidas, entregas ou transporte realizado, atendimento ao cliente, histórico de segurança e cursos relevantes. A regra é simples: destaque requisitos da vaga sem inventar qualificações.`

### 9.2 O que já funciona e deve ser preservado
- A exigência imediata de clareza nos requisitos documentais: categoria da CNH (B a E), anotação EAR e validade do exame médico/toxicológico.
- O detalhamento das variáveis operacionais de trânsito: rotas (urbanas, metropolitanas, intermunicipais ou interestaduais), conhecimento de malha viária, uso de Waze/GPS corporativo e rotinas de carga/descarga.
- A menção aos cursos de capacitação regulamentados pelo CONTRAN (Resolução 789/2020): MOPP (Movimentação Operacional de Produtos Perigosos), Transporte Coletivo de Passageiros, Transporte Escolar e Cargas Indivisíveis.
- Os 3 modelos prontos de currículo para download.

### 9.3 Problema editorial confirmado pela página publicada
- **Conflito de segmentação e canibalização interna:** O H2 #19 (`Especialização em Carga Pesada: Currículo para Motorista de Caminhão, Carreta e Bitrem (Categorias D e E)`) tenta criar um "mini-guia de caminhão" dentro do artigo geral de motorista, criando redundância com o artigo específico existente no acervo: `/blog/curriculo-motorista-de-caminhao`.
- **Necessidade de segmentação limpa:** Em conformidade estrita com a instrução do usuário, é obrigatório separar no texto:
  1. **CNH (Categoria):** Habilitação legal física (B, C, D, E) que define o porte e peso do veículo que o motorista pode dirigir por lei;
  2. **EAR (Exerce Atividade Remunerada):** Anotação administrativa obrigatória do Art. 147, § 5º do CTB, obtida após avaliação psicológica no Detran, obrigatória para qualquer pessoa que receba remuneração ao volante;
  3. **Tipo de Veículo:** Automóvel de passeio, utilitário/furgão, van de passageiros, caminhão toco/truck, carreta articulada ou bitrem;
  4. **Cursos Especializados:** Qualificações registradas na CNH digital para cargas perigosas ou passageiros.
- **Proteção de dados do motorista:** O artigo precisa reforçar veementemente que **jamais se deve colocar o número do registro da CNH, o código de segurança do documento ou foto da carteira** no currículo distribuído por WhatsApp ou e-mail, pois são os principais vetores de golpes de frete falso e falsidade ideológica no transporte rodoviário.

### 9.4 Proposta de title e H1
- **Title proposto:** `Currículo para Motorista com CNH e EAR: 3 Modelos Prontos` (**Manter**). Título amplamente consolidado, específico e de alto poder de atração.
- **H1 proposto:** `Currículo para Motorista com CNH e EAR: 3 Modelos Prontos` (**Manter**).

### 9.5 Meta description proposta
- **Texto proposto:** `Copie modelos prontos de currículo para motorista (categorias B, C, D e E). Destaque CNH, EAR, rotas, direção defensiva, cuidados com a carga e CBO 7823.` (**Manter** a descrição atual de 154 caracteres, que sintetiza com perfeição as categorias e intenções de busca).

### 9.6 Lead e hero answer propostos
- **Lead proposto:** `Para fazer um currículo de motorista profissional, informe logo no cabeçalho a categoria da sua CNH (B, C, D ou E), a anotação de atividade remunerada (EAR) e os cursos regulamentados pelo CONTRAN que você possui (como MOPP ou transporte de passageiros). Descreva os tipos de veículos que já conduziu, as rotas atendidas e seu compromisso com a direção defensiva e conservação da frota, sem divulgar o número de registro da sua CNH por segurança.`
- **Hero answer proposto:** `O currículo para motorista deve comprovar regularidade da CNH, anotação EAR ativa e experiência compatível com o porte do veículo exigido pela vaga. Especifique se atuou com entregas urbanas, transporte de passageiros ou rotas rodoviárias de carga, indicando cursos especializados (como MOPP) apenas quando estiverem válidos. Por segurança e privacidade, omita o número de registro da CNH no currículo aberto e apresente o documento apenas na etapa presencial.`

### 9.7 Hierarquia de H2
- Manter: `Comece pelo que a vaga precisa confirmar: categoria, EAR e validade da CNH`
- Simplificar H2 #4: De `Como colocar a CNH e EAR no currículo` para `Como posicionar CNH e EAR no currículo sem expor seus dados pessoais` (enfatizar a LGPD e combate a fraudes).
- Mover para cima: `Escolha um objetivo profissional direto para o seu tipo de veículo` (subir para antes dos detalhes de experiência).
- Manter: `Resumo profissional para motorista: exemplos antes e depois`
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`
- Estruturar claramente a experiência por famílias de veículos:
  - H2: `Como descrever sua experiência: veículo, rota, cuidados com a carga e segurança`
  - Incluir 4 subseções didáticas:
    - *1. Entregas leves e veículos utilitários (CNH B)*
    - *2. Distribuição urbana e caminhões médios (CNH C)*
    - *3. Transporte coletivo de passageiros e vans (CNH D)*
    - *4. Carga pesada e veículos articulados (CNH E)*
- **Transformar H2 #19 em Silo Editorial:** De `Especialização em Carga Pesada...` para `Motoristas de Carga Pesada (Categorias C, D e E): veja o guia dedicado para caminhoneiros e carretas` (inserir chamada editorial proeminente apontando para `/blog/curriculo-motorista-de-caminhao`).
- Manter: `Cursos do CONTRAN (MOPP, Transporte Coletivo e Cargas Indivisíveis): como comprovar`
- Manter: `Segurança, direção defensiva e manutenção preventiva no texto`
- Manter: `Checklist antes de enviar o currículo de motorista`
- Manter: `Perguntas frequentes`

### 9.8 Exemplos, FAQ, fontes e links
- **Fontes oficiais:** Código de Trânsito Brasileiro (CTB — Lei 9.503/1997, arts. 143, 147 § 5º e 148-A sobre exame toxicológico periódico para categorias C, D e E), Resolução CONTRAN nº 789/2020 (Consolidação de normas sobre formação de condutores e cursos especializados) e CBO 7823 (Motoristas de veículos leves), CBO 7824 (Motoristas de ônibus) e CBO 7825 (Motoristas de caminhão).
- **Links internos:** Inserir link prioritário para `/blog/curriculo-motorista-de-caminhao` e `/blog/como-colocar-cnh-no-curriculo`.

### 9.9 Afirmações a remover ou reescrever
- Remover trechos que tentem aprofundar regras exclusivas de carretas pesadas (lei do descanso, diárias de caminhoneiro), delegando essa profundidade para o artigo especializado de caminhoneiro.
- Esclarecer que o exame toxicológico é exigência para renovação e contratação CLT de motoristas C, D e E (Lei 13.103/2015), mas não deve ter laudo anexado ao currículo inicial.

### 9.10 Validações obrigatórias antes da publicação
- Conferir tabela de cursos especializados da Resolução 789/2020 do CONTRAN.
- Validar se os modelos de motorista B, C, D e E não expõem número do espelho ou do RENACH da carteira de habilitação.

---

## Resumo dos Riscos e Decisões do Lote 2

| # | Artigo | URL | Decisão Principal de Title/H1 | Nível de Risco | Fator Crítico de Proteção |
|---|---|---|---|:---:|---|
| 1 | Foto no Currículo | `/blog/foto-no-curriculo-e-obrigatorio` | **Manter title e H1.** Rejeitar ano "2027" da auditoria antiga. | **Baixo** | Remover alegação de "robôs ATS descartam fotos por erro de leitura"; fundamentar em CLT, Estatuto da Pessoa Idosa e LGPD. |
| 2 | Auxiliar de Limpeza | `/blog/curriculo-para-auxiliar-de-limpeza` | **Unificar title sem "2026".** Manter H1. | **Baixo** | Eliminar termos teóricos ("Fórmula sintática", "Método STAR"); diferenciar claramente de Serviços Gerais (#29). |
| 3 | CNH no Currículo | `/blog/como-colocar-cnh-no-curriculo` | **Manter title e H1.** | **Baixo** | Preservar as 3 regras de posição e EAR; reforçar alerta contra fraude e vazamento de número de CNH (LGPD). |
| 4 | Porteiro | `/blog/curriculo-para-porteiro` | **Manter title e H1.** | **Baixo** | Eliminar vazamentos de jargão de redação ("Contexto e intenção de busca"); fixar separação legal estrita com vigilância armada (Lei 7.102/83). |
| 5 | Técnico de Manutenção | `/blog/curriculo-mecanico-tecnico-manutencao` | **Manter title e H1.** Esclarecer distinção no lead. | **Moderado** | Resolver distinção entre mecânico prático e técnico diplomado com registro obrigatório no CFT (Lei 13.639/18). |
| 6 | Cuidador de Idosos | `/blog/curriculo-cuidador-de-idosos` | **Alterar:** Retirar "Termos ATS" e adotar "Rotinas de Cuidado". | **Moderado** | Eliminar falsa exigência de curso de 160h (veto PL 1385/07); fixar limites estritos frente a procedimentos privativos de Enfermagem (Lei 7.498/86). |
| 7 | Operador de Caixa | `/blog/curriculo-operador-de-caixa` | **Manter title e H1.** | **Baixo** | Eliminar jargão de redação; humanizar estrutura fragmentada e subir objetivo profissional para o topo. |
| 8 | Eletricista | `/blog/curriculo-para-eletricista` | **Manter title e H1.** | **Moderado** | Eliminar seção oportunista sobre IA e data centers; remover "passar no ATS"; fixar responsabilidade técnica e validade da NR-10/NR-35. |
| 9 | Motorista | `/blog/curriculo-para-motorista` | **Manter title e H1.** | **Moderado** | Separar rigidamente CNH, EAR, categoria e tipo de veículo; direcionar carga pesada para `/blog/curriculo-motorista-de-caminhao`; proteger dados contra fraudes. |

---

## Próximos Passos
1. Aguardar revisão e aprovação explícita do usuário sobre as propostas detalhadas acima.
2. Nenhuma alteração em fonte editorial, DynamoDB, scripts de publicação ou deploys deve ser executada antes dessa autorização.

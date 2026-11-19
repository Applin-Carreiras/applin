# Propostas Detalhadas — Lote 3 de Melhoria Editorial

> **Status:** propostas prontas para revisão editorial; não autoriza implementação imediata  
> **Escopo:** os 16 artigos do Lote 3 (#5 Canva ATS, #7 LinkedIn, #8 Emprego Rápido, #9 Rescisão CLT, #10 IA e Empregos, #12 Transição 40 Anos, #13 Perfil Gupy, #14 Habilidades ATS, #20 Recepcionista, #22 Descrever Atividades, #23 Resumir Muita Experiência, #25 Transição de Carreira, #27 Lacuna no Currículo, #30 Currículo com IA, #32 Auxiliar Administrativo e #33 Como Passar na Gupy)  
> **Base de governança:** [Plano de Otimização Editorial do Acervo](plano-otimizacao-editorial-acervo.md), [Matriz de Decisões — Acervo Editorial Ativo](matriz-decisoes-acervo-34.md), `AGENTS.md` e `.agents/seo.md`

---

## Como estas propostas foram preparadas

As 16 URLs do Lote 3 foram investigadas individualmente no ambiente publicado em produção (`https://applin.com.br`) e confrontadas com o registro editorial no DynamoDB e no acervo local:
- `<title>`, `<h1>`, `<meta name="description">` e canonical;
- lead visual e hero answer;
- hierarquia integral de `<h2>` e `<h3>`;
- blocos de FAQ, exemplos, tabelas, links internos e fontes documentadas;
- auditorias prévias consolidadas em `Downloads/applin.com.br-Performance/` e métricas consolidadas do Google Search Console.

As recomendações históricas de auditorias antigas que sugeriam prefixar "2027" em massa, estipular contagens mecânicas de caracteres ou forçar promessas como "aprovado no ATS" foram **expressamente rejeitadas**, em estrito cumprimento às diretrizes estratégicas do portal.

### Decisões comuns ao Lote 3

1. **Zero adição de ano sem justificativa:** nenhum title, H1 ou H2 recebe "2027" automaticamente. Artigos que continham "2026" inserido no title publicado de forma artificial (#8 Emprego Rápido, #9 Rescisão CLT, #10 IA e Empregos) terão a datação removida para perenidade editorial.
2. **Zero promessas sem comprovação:** eliminação sumária de termos como "passa na Gupy", "aprovação em testes", "garante entrevista", "emprego rápido em 30 dias", "garantir que qualquer empresa ou sistema leia" ou "robôs rejeitam seu PDF", substituindo-os por explicações práticas de "facilitar a leitura", clareza e aderência aos requisitos da vaga.
3. **Erradicação de jargões técnicos e acadêmicos:** substituição de expressões rebuscadas como "Busca Booleana / Strings de busca", "Método STAR", "Matriz dos 4 Eixos" e "Fórmula sintática" por orientações simples, diretas e acolhedoras para a persona madura (45+) e operacional.
4. **Remoção de vazamentos do produto legado (SaaS pré-pivot):** eliminação de trechos no lead e no corpo que promoviam o Applin como "um gerador de currículos para robôs", reforçando o posicionamento definitivo como portal editorial de carreira que fornece guias e modelos em Word/PDF.
5. **Correção de vazamentos de templates de IA:** remoção imediata de subtítulos vazados de prompts de redação, como "Contexto e intenção de busca" (#20 Recepcionista, #22 Descrever Atividades), além da correção de duplicações técnicas de blocos de FAQ observadas no DOM publicado.
6. **Rigor e cautela legal em rescisão trabalhista:** proibição expressa de publicar regras absolutas sobre multas ou verbas rescisórias sem confirmar todas as condições, exceções e jurisprudência na legislação vigente (CLT art. 477 e 484-A, Lei do FGTS 8.036/90). O tema de cálculo rescisório exige revisão jurídica/factual aprofundada prévia à publicação.
7. **Cautela factual em inteligência artificial:** proibição de afirmar que profissões são "insubstituíveis" ou que estão "em alta" sem respaldo em fonte primária atual e específica (como levantamentos formais do IPEA, OIT ou IBGE).
8. **Fidelidade estrita à documentação oficial de plataformas (LinkedIn, Gupy e ATS):** só afirmar regras de funcionamento, triagem, filtros ou pontuação quando houver suporte explícito em documentação oficial atualizada da própria plataforma (Central de Ajuda do LinkedIn, Suporte ao Candidato da Gupy e manuais de fabricantes de ATS). Proibido reproduzir mitos de redes sociais ou supostos "hacks".
9. **Invariantes técnicas:** preservação absoluta de URLs, canonicals, imagens de capa, redirects e estrutura de rotas. Proibição de fusões ou podas neste lote.

---

## 1. Currículo no Canva: Alternativa e Erros de Formatação

**URL:** `https://applin.com.br/blog/alternativa-ao-canva-para-curriculo-ats`  
**Risco:** Moderado  
**Decisão:** Atualizar (ajuste de title/H1 para remover promessa de "reprovação da Gupy", remoção de auto-promoção de software legado do Applin, foco em boas práticas de formatação no Word/Google Docs e exportação de PDF linear).

### 1.1 Elementos atuais publicados
- **Title publicado:** `Currículo no Canva: 4 Erros que Fazem a Gupy Reprovar seu PDF`
- **H1 publicado:** `Currículo no Canva: 4 Erros que Fazem a Gupy Reprovar seu PDF`
- **Meta description publicada:** `Descubra a melhor alternativa ao Canva para criar currículo compatível com ATS e Gupy. Compare diagramação, veja por que robôs reprovam e crie em PDF limpo.` (156 caracteres)
- **Lead / Hero answer publicado:** `A melhor alternativa ao Canva para currículo compatível com ATS é utilizar um gerador focado em legibilidade de máquina, como o Applin. Enquanto o Canva prioriza estética visual com caixas flutuantes e múltiplas colunas que fragmentam a leitura da Gupy, um modelo ATS utiliza coluna única linear, cabeçalhos padronizados e texto vetorial pesquisável em PDF.`

### 1.2 O que já funciona e deve ser preservado
- A explicação visual dos problemas reais de diagramação gráfica: múltiplas colunas paralelas, caixas de texto flutuantes e gráficos de porcentagem que não são legíveis por leitores digitais e parsers.
- O "Teste do Bloco de Notas" (copiar o texto do PDF e colar no Bloco de Notas para verificar a ordem de leitura das informações).
- A tabela comparativa prática entre Word (.docx) e PDF (quando escolher cada formato).
- O modelo de 1 página em coluna única para download.

### 1.3 Problema editorial confirmado pela página publicada
- **Promessa técnica alarmista e inverificável:** *"4 Erros que Fazem a Gupy Reprovar seu PDF"*. A Gupy ou qualquer sistema ATS não "reprova" automaticamente um candidato por usar Canva; o software de triagem pode desalinhar a extração de texto se houver caixas flutuantes, mas a decisão de aprovação ou reprovação decorre do preenchimento dos requisitos da vaga.
- **Vazamento do produto legado (SaaS pré-pivot):** O hero answer diz textualmente: *"utilizar um gerador focado em legibilidade de máquina, como o Applin"*. O Applin não é mais um gerador ou software de currículos, e sim um portal editorial.
- Jargões sensacionalistas no corpo: "computadores das empresas", "robôs reprovam", "triagem automatizada rejeita".

### 1.4 Title e H1 propostos
- **Title proposto:** `Currículo no Canva: 4 Erros de Formatação que Atrapalham a Leitura do PDF`
- **H1 proposto:** `Currículo no Canva: 4 Erros de Formatação que Atrapalham a Leitura do PDF`
- **Motivo editorial:** Remove o tom de pânico ("reprovar seu PDF") e orienta sobre o real problema: diagramação visual complexa que dificulta a leitura do recrutador e de sistemas de triagem.

### 1.5 Meta description proposta
- **Texto proposto:** `Entenda por que modelos visuais do Canva podem atrapalhar a leitura do currículo por recrutadores e sistemas de seleção. Veja como criar um PDF limpo e legível.` (159 caracteres)
- **Motivo editorial:** Substitui "robôs reprovam" por uma explicação profissional de legibilidade e formato limpo.

### 1.6 Lead e hero answer propostos
- **Lead proposto:** `Modelos de currículo com excesso de desenhos, colunas divididas e caixas flutuantes podem dificultar a leitura tanto de recrutadores humanos quanto de sistemas de triagem. A melhor alternativa é utilizar editores de texto tradicionais (como Word ou Google Docs) estruturados em coluna única linear, com fontes padrão e exportação direta em PDF com texto pesquisável.`
- **Hero answer proposto:** `Modelos de currículo feitos no Canva priorizam estética visual, muitas vezes dividindo o texto em várias caixas e colunas que perdem a ordem de leitura. Para facilitar a leitura do seu currículo por recrutadores e sistemas de seleção, utilize um documento em coluna única linear, com cabeçalhos padronizados e texto pesquisável em PDF gerado diretamente de editores como Word ou Google Docs.`

### 1.7 Hierarquia de H2
- Simplificar H2 #2: De `Por que currículos desenhados no Canva são reprovados pelos computadores das empresas` para `Por que modelos com elementos visuais complexos atrapalham a leitura na seleção`.
- Manter: `Comparativo Prático: Modelos com desenhos vs Modelo limpo em coluna única`.
- Simplificar H2 #4: De `Os 4 erros visuais do Canva que a triagem automatizada rejeita` para `Os 4 erros visuais mais comuns no Canva que dificultam a leitura do currículo`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.
- Simplificar H2 #6: De `Simulação real: o que você vê vs o que a Gupy extrai` para `O que acontece quando um sistema tenta ler um arquivo com muitas colunas`.
- Manter: `Como migrar seu currículo do Canva para uma estrutura compatível`.
- Simplificar H2 #8: De `A inteligência artificial aplicada ao currículo sem perda de formatação` para `Como organizar seu currículo em editores simples (Word e Google Docs)`.
- Manter: `PDF ou Word (.docx): Como Decidir o Formato Técnico Ideal para o ATS`.
- Manter: `O Teste do Bloco de Notas para ATS: Validação Rápida em 3 Etapas`.

### 1.8 Exemplos, FAQ, fontes e links
- **FAQ:** Revisar pergunta *"Por que o currículo feito no Canva costuma ser reprovado na Gupy?"* para *"Por que modelos gráficos do Canva podem ser difíceis de ler na triagem?"*.
- **Fontes:** Diretrizes de acessibilidade de documentos digitais (ISO 14289 / PDF/UA e W3C).
- **Links internos:** Linkar contextualmente para `/blog/como-passar-na-gupy-dicas-curriculo` e `/blog/como-descrever-atividades-no-curriculo`.

### 1.9 Afirmações a remover ou reescrever
- Remover: menção de "gerador como o Applin" no hero answer.
- Remover afirmações taxativas de que a Gupy "reprova automaticamente qualquer PDF do Canva".

### 1.10 Validações obrigatórias antes da publicação
- Normas de acessibilidade de documentos digitais (PDF/UA e ISO 32000-1 para texto vetorial pesquisável).
- Especificações oficiais de upload de arquivos da plataforma Gupy para candidatos (arquivos aceitos até 10MB em PDF ou DOCX).

### 1.11 Escopo exato de futura implementação
- Substituir title e H1 no registro/DynamoDB.
- Reescrever hero answer e o parágrafo inicial do lead.
- Atualizar títulos de H2 e H3 retirando vocabulário alarmista de "reprovação por robôs".
- Revisar a FAQ e atualizar links internos.

---

## 2. Perfil no LinkedIn: Modelos para Ser Encontrado por Recrutadores

**URL:** `https://applin.com.br/blog/como-usar-o-linkedin-para-ser-encontrado-por-recrutadores-e-headhunters`  
**Risco:** Moderado  
**Decisão:** Atualizar (correção gramatical urgente de substituições automáticas de termos, remoção de datação "2026", simplificação de jargões técnicos e desmistificação da suposta integração contínua LinkedIn-ATS).

### 2.1 Elementos atuais publicados
- **Title publicado:** `Perfil no LinkedIn: 3 Modelos para Ser Encontrado por RH`
- **H1 publicado:** `Perfil no LinkedIn: 3 Modelos para Ser Encontrado por RH`
- **Meta description publicada:** `Aprenda a otimizar seu perfil, usar palavras-chave e integrar com ATS para ser encontrado por quem contrata e selecionadores de vagas no LinkedIn. Guia prático 2026.` (165 caracteres)
- **Lead / Hero answer publicado:** `Para ser encontrado por quem contrata e selecionadores de vagas no LinkedIn, otimize o título e a seção 'Sobre' com palavras-chave da sua área, ative o modo 'Aberto a Oportunidades', mantenha o perfil atualizado e integrado a ATS como Gupy e Kenoby, e participe de comunidades do seu setor.`

### 2.2 O que já funciona e deve ser preservado
- As orientações práticas sobre o campo Título (evitar termos genéricos como "Em busca de recolocação" e focar na profissão/área de atuação real).
- A explicação de preenchimento da seção "Sobre" com resumo profissional acolhedor e objetivo.
- A recomendação de configurar a localização geográfica correta para aparecer nas buscas regionais.
- A orientação sobre como ativar a sinalização discreta de busca de emprego ("Aberto a Oportunidades" apenas para recrutadores).

### 2.3 Problema editorial confirmado pela página publicada
- **Erros gramaticais de substituição mecânica:** Frases truncadas como *"O programas de seleção do LinkedIn em 2026: Como os quem contrata Realmente Encontram Você"* (substituição desajeitada de termos gerando sintaxe quebrada).
- **Jargões desnecessários:** *"Busca Booleana para selecionadores de vagas: As Strings que os Caçadores de Talentos Usam (e Como se Posicionar)"*.
- **Datação desnecessária:** "2026" repetido no texto, lead, H2 e meta description.
- **Alegação inverídica sobre ATS:** O texto afirma que o candidato deve "manter o perfil integrado a ATS como Gupy e Kenoby". O LinkedIn não mantém integração contínua de perfil pessoal de candidatos com bancos de dados de ATS externos.

### 2.4 Title e H1 propostos
- **Title proposto:** `Perfil no LinkedIn: 3 Modelos para Ser Encontrado por Recrutadores`
- **H1 proposto:** `Perfil no LinkedIn: 3 Modelos para Ser Encontrado por Recrutadores`
- **Motivo editorial:** Substitui o termo genérico "RH" por "Recrutadores", mantendo alinhamento com a intenção de busca.

### 2.5 Meta description proposta
- **Texto proposto:** `Veja como preencher seu perfil no LinkedIn com clareza e palavras-chave da sua área. Confira 3 modelos de resumo para ser encontrado por quem contrata.` (154 caracteres)
- **Motivo editorial:** Elimina a menção a "integrar com ATS" e o ano "2026", focando no benefício real para o leitor.

### 2.6 Lead e hero answer propostos
- **Lead proposto:** `Para ser encontrado por recrutadores no LinkedIn, preencha o título profissional com o nome exato da sua função, use a seção 'Sobre' para resumir suas principais experiências e ative a opção 'Aberto a Oportunidades'. Recrutadores utilizam palavras-chave de cargos, ferramentas e cidades para localizar candidatos.`
- **Hero answer proposto:** `Para aumentar as chances de ser encontrado por selecionadores no LinkedIn, mantenha seu perfil 100% completo, utilize no título os cargos e especialidades que você realmente exerce e detalhe na seção 'Sobre' as tarefas e sistemas que domina. Configure também sua cidade atual e habilite a sinalização de disponibilidade para novas vagas.`

### 2.7 Hierarquia de H2
- Simplificar H2 #1: De `O programas de seleção do LinkedIn em 2026: Como os quem contrata Realmente Encontram Você` para `Como os recrutadores pesquisam profissionais no LinkedIn`.
- Simplificar H2 #2: De `Integração com ATS Brasileiros (Gupy, Kenoby, Solides): Como Sincronizar seu Perfil e Aumentar suas Chances` para `Como usar seu perfil do LinkedIn ao se candidatar em sites de emprego`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.
- Simplificar H2 #4: De `Busca Booleana para selecionadores de vagas: As Strings que os Caçadores de Talentos Usam (e Como se Posicionar)` para `Quais palavras e termos os selecionadores buscam no seu perfil`.
- Manter: `Plano de Ação Passo a Passo com Prazos e Métricas`.

### 2.8 Exemplos, FAQ, fontes e links
- **Fontes:** Central de Ajuda do LinkedIn (Filtros de Pesquisa do LinkedIn Recruiter e Diretrizes do perfil público).
- **Links internos:** Linkar para `/blog/como-descrever-atividades-no-curriculo` e `/blog/curriculo-para-profissionais-acima-de-50-anos`.

### 2.9 Afirmações a remover ou reescrever
- Remover a alegação de sincronização contínua de dados entre perfil do LinkedIn e softwares ATS externos.
- Eliminar o termo "Strings que os Caçadores de Talentos Usam" e toda formulação truncada.

### 2.10 Validações obrigatórias antes da publicação
- Documentação oficial da Central de Ajuda do LinkedIn para candidatos sobre configuração de visibilidade ("Open to Work") e privacidade de dados.
- Só afirmar regras de busca e visibilidade de recrutadores com base estrita na documentação oficial atual da plataforma (LinkedIn Help / Pesquisa no LinkedIn Recruiter), sendo proibido especular sobre algoritmos internos não documentados.

### 2.11 Escopo exato de futura implementação
- Correção de concordância gramatical em todo o artigo.
- Remoção do ano 2026 e simplificação dos H2s.
- Atualização da meta description e lead.

---

## 3. Como Procurar Emprego: Estratégias Práticas para Organizar sua Busca

**URL:** `https://applin.com.br/blog/como-encontrar-emprego-rapido-5-estrategias-para-acelerar-sua-busca`  
**Risco:** Alto  
**Decisão:** Atualizar (eliminar promessas de "emprego rápido em 30 a 60 dias", retirar "2026", reorganizar a busca em canais reais e incluir orientações firmes de proteção contra golpes de emprego).

### 3.1 Elementos atuais publicados
- **Title publicado:** `Como Encontrar Emprego Rápido: 5 Estratégias para 2026`
- **H1 publicado:** `Como Encontrar Emprego Rápido: 5 Estratégias para 2026`
- **Meta description publicada:** `Descubra 5 estratégias práticas para encontrar emprego rápido em 2026: otimização para ATS, canais certos, direitos CLT e plano de ação. Comece agora!` (150 chars)
- **Lead / Hero answer publicado:** `Para encontrar emprego rápido em 2026, otimize seu currículo para sistemas ATS, diversifique canais de candidatura, prepare-se para entrevistas, ative sua rede de contatos e entenda seus direitos trabalhistas. Um plano de ação com metas diárias e prazos realistas acelera a recolocação.`

### 3.2 O que já funciona e deve ser preservado
- A organização diária da busca (estabelecer horários, acompanhar candidaturas e manter registro das vagas).
- A diversificação entre canais presenciais e digitais (SINE, postos municipais, agências de bairro e plataformas online).
- A orientação para se preparar para entrevistas simples por telefone ou WhatsApp.

### 3.3 Problema editorial confirmado pela página publicada
- **Promessa perigosa e inverificável:** O artigo promete "reduzir o tempo de recolocação para 30 a 60 dias". O tempo de recolocação varia de acordo com setor, região, economia e perfil. Prometer prazo fechado fere o código editorial do Applin e ilude leitores em situação vulnerável.
- **Datação repetida "2026"** no Title, H1, Meta Description e H2s.
- Mistura confusa de temas: introduz "direitos trabalhistas e CLT" no meio de dicas de como procurar vagas, sem aprofundar nem conectar de forma clara.

### 3.4 Title e H1 propostos
- **Title proposto:** `Como Procurar Emprego: 5 Estratégias Práticas para Organizar sua Busca`
- **H1 proposto:** `Como Procurar Emprego: 5 Estratégias Práticas para Organizar sua Busca`
- **Motivo editorial:** Remove a promessa enganosa de "emprego rápido" e a datação, focando em método prático, consistência e organização.

### 3.5 Meta description proposta
- **Texto proposto:** `Aprenda a organizar sua busca de emprego com 5 estratégias práticas: escolha de canais confiáveis, currículo adequado, contatos e proteção contra golpes.` (159 caracteres)
- **Motivo editorial:** Substitui "encontrar emprego rápido em 2026" por direcionamento útil e seguro.

### 3.6 Lead e hero answer propostos
- **Lead proposto:** `Procurar emprego exige rotina, foco e cuidado para não cair em falsas promessas. Em vez de enviar currículos idênticos em massa, escolha os canais certos para a sua profissão, mantenha um currículo limpo e atualizado e reserve horários fixos na semana para acompanhar retornos e se candidatar.`
- **Hero answer proposto:** `Para organizar sua busca de emprego com eficiência, defina uma rotina diária de candidaturas, diversifique entre canais públicos (como Sine) e plataformas confiáveis, adapte seu currículo aos requisitos de cada vaga e desconfie de qualquer exigência de pagamento para participar de processos seletivos.`

### 3.7 Hierarquia de H2
- Simplificar H2 #1: De `O que mudou no mercado de trabalho brasileiro em 2026 e como isso afeta sua busca` para `Onde estão as oportunidades de trabalho hoje e como encontrá-las`.
- Simplificar H2 #2: De `Estratégia 1: Otimize seu currículo para sistemas ATS` para `Estratégia 1: Prepare um currículo claro e voltado para a vaga`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.
- Manter: `Estratégia 2: Diversifique os canais de candidatura`.
- Manter: `Estratégia 3: Prepare-se para entrevistas e testes online`.
- Inserir/fortalecer H2: `Como se proteger de falsas vagas de emprego e cobranças indevidas`.

### 3.8 Exemplos, FAQ, fontes e links
- **Fontes:** Ministério do Trabalho e Emprego (Portal Emprega Brasil / Sine) e Código Penal (art. 171 — estelionato em falsas vagas).
- **Links internos:** Linkar para `/blog/como-enviar-curriculo-pelo-whatsapp` e `/blog/como-explicar-lacuna-no-curriculo`.

### 3.9 Afirmações a remover ou reescrever
- Remover imediatamente a estimativa de recolocação em "30 a 60 dias".
- Remover todas as ocorrências de "2026" em títulos e textos.

### 3.10 Validações obrigatórias antes da publicação
- Dados oficiais do Portal Emprega Brasil e orientações do MTE para o trabalhador em busca de recolocação.

### 3.11 Escopo exato de futura implementação
- Alteração de title e H1 no banco e registro.
- Redação de nova introdução e novo hero answer sem promessas temporais.
- Adição da seção de segurança contra fraudes em processos seletivos.

---

## 4. Cálculo de Rescisão Trabalhista: Guia de Direitos e Prazos CLT

**URL:** `https://applin.com.br/blog/guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt`  
**Risco:** Alto  
**Decisão:** Revisar fato/fonte e atualizar com rigor jurídico estrito (eliminar "2026", retirar enxerto de "ATS/Gupy" no H2, não publicar regra absoluta sobre multas ou verbas sem confirmar todas as condições e exceções legais vigentes, e fundamentar com cautela na CLT e Lei do FGTS).

> [!CAUTION]
> **Aviso de Revisão Jurídica e Factual Mandatória:** O tema de rescisão trabalhista envolve cálculos financeiros e direitos legais de alta sensibilidade. É terminantemente proibido publicar regras absolutas sobre multas (como o art. 477, § 8º da CLT) ou verbas rescisórias sem explicitar as condições e exceções previstas na legislação (por exemplo: a exceção legal em que o empregado, comprovadamente, dá causa à mora; regras de contagem de prazo quando o 10º dia cai em sábado, domingo ou feriado; hipóteses de culpa recíproca; e regras específicas previstas em Acordos ou Convenções Coletivas de Trabalho). Todo o conteúdo deste artigo exige validação jurídica factual prévia à publicação.

### 4.1 Elementos atuais publicados
- **Title publicado:** `Cálculo de Rescisão Trabalhista: Direitos e Prazos CLT 2026`
- **H1 publicado:** `Cálculo de Rescisão Trabalhista: Direitos e Prazos CLT 2026`
- **Meta description publicada:** `Domine o cálculo de rescisão CLT em 2026: tabelas por tipo de desligamento, prazos, multas e exemplos práticos. Garanta todos os seus direitos.` (143 chars)
- **Lead / Hero answer publicado:** `O cálculo da rescisão CLT em 2026 soma saldo de salário, aviso prévio, férias vencidas e proporcionais, 13º proporcional, FGTS e multa de 40% (ou 20% no acordo). O pagamento deve ocorrer em até 10 dias corridos após o desligamento, com homologação eSocial e multa por atraso.`

### 4.2 O que já funciona e deve ser preservado
- A tabela comparativa de direitos por tipo de rescisão (sem justa causa, com justa causa, pedido de demissão, acordo mútuo art. 484-A e término de contrato de experiência).
- A explicação da regra geral do prazo de pagamento: até 10 dias corridos após o término do contrato de trabalho (art. 477, § 6º da CLT).
- A menção pedagógica à multa do artigo 477, § 8º da CLT, deixando claras suas condições de aplicação e exceções legais.
- A diferenciação entre férias simples, vencidas e proporcionais com o terço constitucional.

### 4.3 Problema editorial confirmado pela página publicada
- **Ano "2026" repetido artificialmente:** As normas de rescisão decorrem da CLT e da Reforma Trabalhista (Lei 13.467/2017) e continuam perenes.
- **Fuga grotesca de assunto no H2 #4:** O artigo contém: *"Exemplo Prático Antes e Depois: Da Rescisão à Recolocação com ATS/Gupy"*. Misturar cálculo financeiro rescisório com jargão de software de recrutamento desvia totalmente o foco do leitor.
- **Afirmação de regra absoluta sem condições legais:** O texto trata a aplicação da multa por atraso como automática em qualquer hipótese, omitindo a exceção expressa do § 8º do art. 477 da CLT (*"salvo quando, comprovadamente, o empregado der causa à mora"*), além de desconsiderar regras de contagem de prazo processual/civil (quando o vencimento cai em dia não útil).
- **Expressão imprecisa "homologação eSocial":** O eSocial é sistema digital de transmissão de eventos fiscais/trabalhistas. Desde a Lei 13.467/2017 não há homologação sindical obrigatória como regra geral para validade do pagamento rescisório.

### 4.4 Title e H1 propostos
- **Title proposto:** `Cálculo de Rescisão Trabalhista: Guia de Direitos e Prazos CLT`
- **H1 proposto:** `Cálculo de Rescisão Trabalhista: Guia de Direitos e Prazos CLT`
- **Motivo editorial:** Remove a datação e estabelece o guia como referência perene e confiável de direitos trabalhistas.

### 4.5 Meta description proposta
- **Texto proposto:** `Entenda como funciona o cálculo da rescisão trabalhista pela CLT. Veja as verbas devidas em cada tipo de demissão, o prazo de 10 dias e o que diz a lei sobre atrasos.` (166 caracteres)
- **Motivo editorial:** Esclarece as verbas e o prazo legal de forma ponderada e sem promessas absolutas de multas automáticas.

### 4.6 Lead e hero answer propostos
- **Lead proposto:** `O cálculo da rescisão trabalhista depende da modalidade de encerramento do contrato (demissão sem justa causa, pedido de demissão, justa causa ou acordo mútuo). Como regra geral da Consolidação das Leis do Trabalho (CLT), o empregador tem até 10 dias corridos para quitar as verbas rescisórias incontroversas, prevendo a legislação penalidade de um salário em caso de atraso injustificado, conforme as condições e exceções vigentes na lei.`
- **Hero answer proposto:** `Na rescisão do contrato de trabalho com carteira assinada, as verbas a receber variam conforme o tipo de saída. Na demissão sem justa causa, a lei prevê saldo de salário, aviso prévio, 13º proporcional, férias vencidas e proporcionais (com 1/3), saque do FGTS com multa rescisória e guias de seguro-desemprego. O prazo padrão de quitação é de até 10 dias corridos após o término do contrato, sujeito a regras específicas de contagem e às condições contratuais de cada categoria.`

### 4.7 Hierarquia de H2
- Simplificar H2 #1: De `Tabela Comparativa 2026: Direitos e Verbas por Tipo de Desligamento (CLT)` para `Quais verbas são devidas em cada tipo de demissão (CLT)`.
- Simplificar H2 #2: De `Passo a Passo do Cálculo com Valores Atualizados: Salário Mínimo, INSS, IRRF e FGTS` para `Como calcular as principais verbas rescisórias passo a passo`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.
- Reformular H2 #4: De `Exemplo Prático Antes e Depois: Da Rescisão à Recolocação com ATS/Gupy` para `Exemplo ilustrativo de cálculo de rescisão sem justa causa` (eliminar o jargão de ATS/Gupy).
- Simplificar H2 #5: De `Prazos Legais e Multas: O Que Diz a CLT e o eSocial em 2026` para `Prazo legal de 10 dias, condições de pagamento e regras sobre atraso`.

### 4.8 Exemplos, FAQ, fontes e links
- **Fontes:** CLT (Decreto-Lei 5.452/1943), art. 477 (§§ 6º e 8º), art. 484-A; Lei do FGTS (Lei 8.036/1990, art. 18); Constituição Federal, art. 7º; Súmula 380 do TST (contagem de prazos em dias úteis).
- **Links internos:** Linkar para `/blog/como-explicar-lacuna-no-curriculo` e `/blog/curriculo-para-voltar-ao-mercado-de-trabalho`.

### 4.9 Afirmações a remover ou reescrever
- Remover qualquer afirmação categórica de que a multa do art. 477 é "automática e irrecorrível", explicando as hipóteses de isenção quando o trabalhador comprovadamente der causa ao atraso.
- Remover o enxerto de "Recolocação com ATS/Gupy" da seção de exemplo de rescisão.
- Remover "homologação eSocial" como se fosse procedimento presencial de sindicato.

### 4.10 Validações obrigatórias antes da publicação
- **Revisão jurídica e factual obrigatória:**
  - Texto oficial do art. 477 da CLT no portal do Planalto (`https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm`).
  - Verificação detalhada do § 8º do art. 477 da CLT e jurisprudência pacificada do TST sobre contagem de prazos quando o 10º dia coincide com sábado, domingo ou feriado (Súmula 380/TST e art. 132 do Código Civil).
  - Tabela oficial de alíquotas progressivas do INSS e tabela do IRRF vigentes.
  - Alerta explícito de que Convenções Coletivas de Trabalho (CCT) de categorias profissionais podem estabelecer prazos e condições complementares mais benéficas.

### 4.11 Escopo exato de futura implementação
- Validação jurídica e factual completa do texto antes de qualquer gravação no banco.
- Atualização de title, H1 e meta description no banco.
- Limpeza dos H2s retirando "2026" e "ATS/Gupy".
- Revisão cirúrgica dos números dos exemplos práticos para conferência matemática exata com ressalva expressa de que valores reais variam conforme faltas, adicionais e acordos.

---

## 5. IA Vai Substituir Empregos? Dados e Preparação para o Mercado

**URL:** `https://applin.com.br/blog/ia-vai-substituir-empregos-o-que-os-dados-mostram-e-como-se-preparar-para-o-futuro-do-trabalho`  
**Risco:** Moderado  
**Decisão:** Revisar fato/fonte e atualizar (remover "2026", corrigir afirmações falsas sobre "novas exigências da CLT e do MTE", desmistificar o uso de IA em processos seletivos e focar na valorização de ocupações práticas).

### 5.1 Elementos atuais publicados
- **Title publicado:** `IA Vai Substituir Empregos? O que os Dados Revelam para 2026`
- **H1 publicado:** `IA Vai Substituir Empregos? O que os Dados Revelam para 2026`
- **Meta description publicada:** `Entenda o que os dados mostram sobre IA e empregos no Brasil, o impacto nos ATS e Gupy, exigências da CLT e como se qualificar profissionalmente.` (145 chars)
- **Lead / Hero answer publicado:** `Os dados indicam que a IA não substitui empregos em massa, mas transforma funções: tarefas repetitivas são automatizadas enquanto cresce a demanda por habilidades digitais, socioemocionais e de supervisão de sistemas. A preparação exige requalificação contínua, domínio de ferramentas como ATS e Gupy e adaptação às exigências da CLT e do MTE.`

### 5.2 O que já funciona e deve ser preservado
- O tom realista e sem alarde apocalíptico: a inteligência artificial automatiza tarefas digitais e repetitivas, mas não substitui o trabalho humano prático, os ofícios operacionais e o atendimento acolhedor.
- A ênfase na qualificação contínua acessível (cursos gratuitos, familiaridade com ferramentas digitais básicas do celular).
- A valorização dos trabalhos manuais e de manutenção predial/industrial que não podem ser operados por software.

### 5.3 Problema editorial confirmado pela página publicada
- **Ano "2026" datado no Title e H1.**
- **Afirmações regulatórias sem correspondência na lei:** Menciona *"impactos da IA na CLT e as novas exigências do MTE"*. Não há artigos na CLT nem portarias do MTE impondo exigências de IA sobre trabalhadores comuns.
- **Falsa exigência de "domínio de ATS":** O trabalhador não precisa "dominar ATS"; quem opera softwares ATS são os analistas de RH e recrutadores.

### 5.4 Title e H1 propostos
- **Title proposto:** `A Inteligência Artificial Vai Substituir Empregos? O Que os Dados Mostram`
- **H1 proposto:** `A Inteligência Artificial Vai Substituir Empregos? O Que os Dados Mostram`
- **Motivo editorial:** Remove a datação e transforma a pergunta em uma reflexão fundamentada em dados.

### 5.5 Meta description proposta
- **Texto proposto:** `Entenda como a inteligência artificial afeta as profissões no Brasil. Veja quais tarefas mudam segundo pesquisas, como a tecnologia atua e como se preparar com clareza.` (169 caracteres -> enxugar para 156 chars: `Entenda como a inteligência artificial afeta as profissões no Brasil. Veja quais tarefas mudam segundo pesquisas e como se preparar para o mercado com clareza.`)
- **Motivo editorial:** Substitui jargões regulatórios por um resumo equilibrado de transformações no trabalho, sem prometer listas de profissões "em alta".

### 5.6 Lead e hero answer propostos
- **Lead proposto:** `Pesquisas sobre o mercado de trabalho indicam que a inteligência artificial não tende a eliminar ocupações inteiras da noite para o dia, mas sim a transformar tarefas diárias. Enquanto tarefas mecânicas e textos padronizados tendem a ser automatizados, ocupações que exigem presença física, raciocínio prático e relacionamento interpessoal apresentam menor grau de substituição direta por software, segundo levantamentos do IPEA e da OIT.`
- **Hero answer proposto:** `Os principais estudos sobre o futuro do trabalho mostram que a inteligência artificial altera a execução de tarefas específicas, especialmente rotinas digitais repetitivas. Atividades ligadas a serviços essenciais, manutenção técnica, atendimento e cuidado com pessoas dependem fortemente da presença e do discernimento humano. O caminho para o trabalhador é acompanhar as ferramentas básicas do seu setor e valorizar a qualidade da sua execução prática, sem alarme infundado.`

### 5.7 Hierarquia de H2
- Manter: `O que os dados mostram sobre IA e empregos no Brasil`.
- Simplificar H2 #2: De `IA no recrutamento: como ATS e Gupy estão mudando a seleção de talentos` para `Como os sistemas digitais auxiliam a triagem de vagas nas empresas`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.
- Simplificar H2 #4: De `O futuro do trabalho no Brasil: impactos da IA na CLT e as novas exigências do MTE` para `O que dizem os relatórios oficiais sobre automação e emprego`.
- Manter: `Estudos de caso reais: empresas que transformaram equipes com IA (antes e depois)`.
- Manter: `Matriz comparativa: habilidades essenciais vs. automatizáveis por setor`.

### 5.8 Exemplos, FAQ, fontes e links
- **Fontes:** IPEA (estudos sobre automação ocupacional no Brasil), Organização Internacional do Trabalho (OIT) e Fórum Econômico Mundial (Future of Jobs).
- **Links internos:** Linkar para `/blog/profissao-que-mais-cresceu-com-ia-eletricistas` e `/blog/curriculo-com-ia`.

### 5.9 Afirmações a remover ou reescrever
- Remover qualquer menção a "regras da CLT que exigem IA" ou "portarias do MTE".
- Eliminar a ideia de que o candidato precisa saber operar softwares de ATS para conseguir emprego.
- **Proibição expressa de alegações absolutas:** Não afirmar categoricamente que profissões são "insubstituíveis" ou que certas áreas estão "em alta" sem citar fonte primária atual, metodologicamente confiável e específica (ex.: notas técnicas do IPEA, dados da PNAD Contínua/IBGE ou relatórios da OIT).

### 5.10 Validações obrigatórias antes da publicação
- Dados oficiais do IPEA sobre impacto potencial da IA no emprego formal brasileiro.
- Relatório oficial da OIT (*Generative AI and Jobs: A global analysis of potential effects on job quantity and quality*).
- Checagem estrita para não incluir alegações de mercado sem fontes oficiais primárias com data e recorte definidos.

### 5.11 Escopo exato de futura implementação
- Substituição de title, H1 e meta description.
- Revisão dos H2s corrigindo referências legais inexistentes.
- Atualização do texto do lead e do hero answer.

---

## 6. Transição de Carreira aos 40 Anos: Passo a Passo

**URL:** `https://applin.com.br/blog/transicao-de-carreira-aos-40-anos-passo-a-passo`  
**Risco:** Moderado  
**Decisão:** Avaliar sobreposição e atualizar (delimitar o artigo como a bússola de planejamento de vida e carreira madura, sem sobrepor o artigo #12 focado na redação do currículo, e simplificar os passos para a realidade brasileira).

### 6.1 Elementos atuais publicados
- **Title publicado:** `Transição de Carreira aos 40 Anos: 7 Passos e Modelo Pronto`
- **H1 publicado:** `Transição de Carreira aos 40 Anos: 7 Passos e Modelo Pronto`
- **Meta description publicada:** `Passo a passo para transição de carreira aos 40 anos: diagnóstico, currículo para ATS, prazos e modelos prontos. Comece sua transição hoje.` (139 chars)
- **Lead / Hero answer publicado:** `A transição de carreira aos 40 anos funciona em 7 passos: diagnóstico de habilidades transferíveis, validação de mercado, planejamento financeiro de 6 a 12 meses, requalificação direcionada, currículo otimizado para ATS (Gupy, Kenoby, Catho), rede de contatos profissionais estratégico no LinkedIn e candidatura em vagas-ponte. O segredo é migrar competências, não começar do zero.`

### 6.2 O que já funciona e deve ser preservado
- A mensagem acolhedora e positiva de que ter 40 anos é maturidade profissional, bagagem prática e estabilidade emocional, e não desvantagem.
- O conceito de "habilidades transferíveis": saber que competências de liderança, organização, pontualidade, atendimento e negociação valem em qualquer área.
- A recomendação indispensável de planejamento financeiro com reserva de emergência antes de pedir demissão ou trocar de ocupação.
- A ideia realista de "vagas-ponte" (ocupações intermediárias que aproveitam parte do que a pessoa já sabe).

### 6.3 Problema editorial confirmado pela página publicada
- **Sobreposição com o artigo #12 (`curriculo-para-transicao-de-carreira`):** Este artigo (#6) deve ser o guia mestre de **planejamento de carreira e tomada de decisão aos 40 anos**, enquanto o artigo #12 deve ser a oficina prática de **redação do currículo de transição (objetivo profissional e resumo)**.
- Jargões técnicos excessivos nos passos (ex.: "currículo otimizado para ATS (Gupy, Kenoby, Catho)" como se fosse uma trava).

### 6.4 Title e H1 propostos
- **Title proposto:** `Transição de Carreira aos 40 Anos: Guia Prático em 7 Passos`
- **H1 proposto:** `Transição de Carreira aos 40 Anos: Guia Prático em 7 Passos`
- **Motivo editorial:** Remove a promessa vaga de "modelo pronto" (que é o foco do artigo #12) e consolida a autoridade do guia de planejamento em 7 passos.

### 6.5 Meta description proposta
- **Texto proposto:** `Planeje sua mudança de profissão após os 40 anos com segurança: diagnóstico de habilidades, reserva financeira, qualificação e como valorizar sua experiência.` (160 caracteres)
- **Motivo editorial:** Resume a proposta prática do guia com foco em segurança financeira e maturidade profissional.

### 6.6 Lead e hero answer propostos
- **Lead proposto:** `Mudar de profissão aos 40 anos não significa começar do zero. A experiência acumulada em anos de trabalho formal ou autônomo carrega habilidades valiosas que podem ser aproveitadas em uma nova área. O segredo para uma mudança segura é o planejamento financeiro, a escolha de cursos rápidos e a valorização das competências que você já tem.`
- **Hero answer proposto:** `A transição de carreira aos 40 anos é mais segura quando planejada em etapas: identificar suas habilidades mais fortes, pesquisar a realidade da nova área, organizar uma reserva financeira de suporte, buscar qualificação prática e adaptar seu currículo destacando as competências que você transfere da sua profissão anterior.`

### 6.7 Hierarquia de H2
- Manter: `Por que 40 anos é uma idade estratégica (e não um obstáculo)`.
- Manter: `Passo 1 — Diagnóstico de habilidades transferíveis (semana 1)`.
- Manter: `Passo 2 — Validação de mercado com entrevistas exploratórias (semanas 2 a 4)`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.
- Manter: `Passo 3 — Planejamento financeiro de 6 a 12 meses`.
- Manter: `Passo 4 — Requalificação direcionada (meses 2 a 6)`.
- Simplificar H2 #8: De `Passo 5 — Currículo otimizado para ATS (mês 6)` para `Passo 5 — Como adaptar seu currículo para a nova área`.
- Adicionar encaminhamento claro: `Modelos de texto prontos para o currículo de transição? Veja nosso guia prático de Objetivo Profissional`.

### 6.8 Exemplos, FAQ, fontes e links
- **Fontes:** Pesquisas de mercado sobre longevidade e carreira sênior (FGV Ibre, DIEESE, OIT).
- **Links internos:** Linkar diretamente para `/blog/curriculo-para-transicao-de-carreira` e `/blog/curriculo-para-profissionais-acima-de-50-anos`.

### 6.9 Afirmações a remover ou reescrever
- Evitar sugerir prazos rígidos semana a semana que não correspondam à rotina de quem precisa trabalhar enquanto estuda.

### 6.10 Validações obrigatórias antes da publicação
- Legislação contra discriminação por idade em seleções (Estatuto da Pessoa Idosa e Lei 9.029/95).

### 6.11 Escopo exato de futura implementação
- Atualização de title e H1 no banco e registro.
- Redefinição do H2 do passo 5 para retirar jargão exclusivo de ATS.
- Inserção de link bidirecional para o artigo #12.

---

## 7. Como Preencher Perfil na Gupy sem Erros

**URL:** `https://applin.com.br/blog/como-preencher-perfil-na-gupy-para-passar-nos-testes`  
**Risco:** Alto  
**Decisão:** Avaliar sobreposição e atualizar (eliminar a promessa impossível de "passar nos testes", focar exclusivamente no tutorial correto de preenchimento dos campos do cadastro e delimitar o escopo em relação ao artigo #16).

### 7.1 Elementos atuais publicados
- **Title publicado:** `Perfil na Gupy: 3 Modelos Prontos para Passar nos Testes`
- **H1 publicado:** `Perfil na Gupy: 3 Modelos Prontos para Passar nos Testes`
- **Meta description publicada:** `Aprenda como preencher perfil na Gupy para passar nos testes: campos que o ATS lê, palavras-chave, modelos prontos e checklist final.` (133 chars)
- **Lead / Hero answer publicado:** `Para passar nos testes da Gupy, preencha o perfil com palavras-chave exatas da vaga, dados verificáveis (CNH, CLT, certificações), experiências com verbos de ação e métricas, e mantenha o perfil 100% completo — é isso que o ATS lê antes de liberar a etapa de testes.`

### 7.2 O que já funciona e deve ser preservado
- O passo a passo de preenchimento dos campos de formulário da Gupy (dados básicos, formação, idiomas, experiências profissionais).
- A recomendação de manter o perfil 100% preenchido para não ser bloqueado por filtros eliminatórios básicos (como cidade de residência ou escolaridade).
- O cuidado ao revisar a importação automática de dados do arquivo PDF para conferir se datas e cargos foram alocados nos campos corretos.

### 7.3 Problema editorial confirmado pela página publicada
- **Promessa perigosa e inverídica:** *"para Passar nos Testes"*. Preencher o perfil de cadastro não faz o candidato "passar em testes de raciocínio, português ou conhecimentos específicos". Vender essa ilusão prejudica gravemente a credibilidade do Applin.
- **Sobreposição com o artigo #16 (`como-passar-na-gupy-dicas-curriculo`):** Este artigo (#7) deve focar unicamente no **tutorial prático de preenchimento do formulário da plataforma**, deixando a discussão sobre algoritmo de aderência e critérios de recrutadores para o artigo #16.

### 7.4 Title e H1 propostos
- **Title proposto:** `Como Preencher o Perfil na Gupy: Guia Passo a Passo sem Erros`
- **H1 proposto:** `Como Preencher o Perfil na Gupy: Guia Passo a Passo sem Erros`
- **Motivo editorial:** Elimina a promessa infundada de aprovação em testes e foca no tutorial prático de preenchimento do cadastro.

### 7.5 Meta description proposta
- **Texto proposto:** `Veja como preencher cada campo do seu cadastro na Gupy: dados pessoais, histórico de trabalho e habilidades. Aprenda a evitar erros comuns na candidatura.` (157 caracteres)
- **Motivo editorial:** Comunica com exatidão o que o leitor encontrará no artigo.

### 7.6 Lead e hero answer propostos
- **Lead proposto:** `Preencher o cadastro na Gupy de forma completa e atenta é o primeiro passo para que sua candidatura seja lida por quem está contratando. Manter todas as seções atualizadas, conferir as informações importadas do currículo e utilizar termos alinhados aos requisitos da vaga evita que você seja eliminado por filtros básicos de triagem.`
- **Hero answer proposto:** `Para preencher o perfil na Gupy sem erros, preencha todos os campos obrigatórios e complementares, revise se as datas e cargos importados do seu arquivo estão corretos e descreva suas tarefas com termos claros e verdadeiros. Um cadastro 100% preenchido assegura que seus dados estejam disponíveis para a avaliação da equipe de recrutamento nas etapas seguintes.`

### 7.7 Hierarquia de H2
- Simplificar H2 #2: De `O que o ATS da Gupy lê antes de liberar os testes` para `Como o cadastro na Gupy é organizado e o que os recrutadores avaliam`.
- Reorganizar seções para focar nos campos reais da plataforma:
  - `Passo a passo por campo: Dados Pessoais, Formação e Experiência`.
  - `O que conferir depois de anexar seu currículo em PDF`.
  - `Perguntas frequentes sobre o cadastro na Gupy`.

### 7.8 Exemplos, FAQ, fontes e links
- **Fontes:** Central de Ajuda Oficial da Gupy para Candidatos (`suporte-candidatos.gupy.io`).
- **Links internos:** Linkar para `/blog/como-passar-na-gupy-dicas-curriculo` e `/blog/como-descrever-atividades-no-curriculo`.

### 7.9 Afirmações a remover ou reescrever
- Remover qualquer frase que sugira que preencher o perfil "garante aprovação nos testes" da plataforma ou "garante contratação".

### 7.10 Validações obrigatórias antes da publicação
- Documentação oficial da Central de Ajuda da Gupy para Candidatos (`suporte-candidatos.gupy.io`) e Termos de Uso.
- Só afirmar regras de funcionamento e preenchimento de cadastro quando houver suporte explícito na documentação oficial atual da própria plataforma. Vedada a reprodução de suposições ou mitos não documentados.

### 7.11 Escopo exato de futura implementação
- Troca de title e H1 no banco e registro.
- Eliminação do conceito de "passar nos testes" no lead e em todas as seções.
- Ajuste das seções para um tutorial visual e prático de formulário.

---

## 8. Habilidades no Currículo: Como Organizar com Modelos Prontos

**URL:** `https://applin.com.br/blog/como-estruturar-a-secao-de-habilidades-no-curriculo-para-passar-no-ats`  
**Risco:** Moderado  
**Decisão:** Atualizar (limpar jargões de "máxima pontuação no ATS", corrigir erro gramatical em H2, focar na clareza entre habilidades técnicas e comportamentais e manter modelos copiáveis).

### 8.1 Elementos atuais publicados
- **Title publicado:** `Habilidades no Currículo ATS: Modelo Pronto com 8 Itens`
- **H1 publicado:** `Habilidades no Currículo ATS: Modelo Pronto com 8 Itens`
- **Meta description publicada:** `Aprenda a formatar a seção de habilidades do currículo para o ATS: termos exatos, modelo pronto, exemplos antes e depois e checklist final.` (139 chars)
- **Lead / Hero answer publicado:** `Estruture a seção de habilidades em lista simples, coluna única, com título padrão ('Habilidades' ou 'Competências Técnicas') e termos idênticos aos do anúncio somados à nomenclatura da CBO, sempre com nível e evidência. Evite colunas, gráficos de estrelas e adjetivos soltos: o ATS compara termos e descarta o que não consegue ler.`

### 8.2 O que já funciona e deve ser preservado
- O alerta indispensável contra gráficos visuais de barras, notas de estrelas ou círculos de porcentagem (ex.: "Excel 80%"), que geram confusão visual e não têm padrão de avaliação.
- O modelo de lista em coluna única e com títulos claros ("Competências Técnicas" ou "Habilidades").
- A recomendação de associar a habilidade à prática real nas experiências, em vez de criar listas imensas de adjetivos soltos sem comprovação.

### 8.3 Problema editorial confirmado pela página publicada
- **Jargões desnecessários e erro de concordância em H2:** *"Anatomia de um Currículo ATS: Como Cada Palavra é Interpretada pelo sistemas de computador"* (falha de concordância grosseira: "pelo sistemas").
- **Promessa de pontuação de videogame:** *"Estratégias de Listagem para Máxima Pontuação"*. Sistemas de seleção não atribuem notas mágicas em escala linear por adjetivos.
- O slug/URL menciona "para passar no ATS"; o conteúdo deve focar em legibilidade humana e pertinência com a vaga.

### 8.4 Title e H1 propostos
- **Title proposto:** `Habilidades no Currículo: Como Organizar a Seção com Modelos Prontos`
- **H1 proposto:** `Habilidades no Currículo: Como Organizar a Seção com Modelos Prontos`
- **Motivo editorial:** Torna o título mais natural e focado na dúvida real do candidato: como estruturar essa seção sem errar.

### 8.5 Meta description proposta
- **Texto proposto:** `Aprenda a organizar a seção de habilidades no currículo com clareza. Veja como listar competências práticas e comportamentais sem usar gráficos confusos.` (158 caracteres)
- **Motivo editorial:** Remove termos técnicos e foca na solução prática para o documento.

### 8.6 Lead e hero answer propostos
- **Lead proposto:** `A seção de habilidades do currículo deve ser simples, direta e alinhada às exigências da vaga pretendida. Em vez de criar gráficos de barras ou notas de porcentagem que ninguém consegue avaliar, organize suas competências em uma lista limpa, dividida entre conhecimentos práticos (ferramentas e tarefas) e atitudes profissionais comprováveis.`
- **Hero answer proposto:** `Para estruturar a seção de habilidades no currículo, utilize uma lista simples em coluna única com o título 'Habilidades' ou 'Competências Principais'. Destaque ferramentas, sistemas e tarefas operacionais que você realmente domina e evite notas de estrelas ou barras de nível, que poluem o visual e não comprovam sua experiência.`

### 8.7 Hierarquia de H2
- Simplificar H2 #2: De `Anatomia de um Currículo ATS: Como Cada Palavra é Interpretada pelo sistemas de computador` para `Por que listas simples de habilidades facilitam a leitura do currículo`.
- Simplificar H2 #3: De `Decifrando o ATS: Guia Prático para Identificar e Inserir as palavras-chave Certas` para `Como identificar as habilidades mais importantes descritas na vaga`.
- Simplificar H2 #4: De `O Poder das habilidades práticas e técnicas e habilidades de convivência e comportamento no ATS: Estratégias de Listagem para Máxima Pontuação` para `Como equilibrar habilidades técnicas e comportamentais no papel`.
- Manter e valorizar: `Por que você não deve usar barras de porcentagem ou notas de estrelas`.

### 8.8 Exemplos, FAQ, fontes e links
- **Fontes:** CBO (Classificação Brasileira de Ocupações) e pesquisas de recrutamento sobre triagem de currículos (SHRM / Ladders).
- **Links internos:** Linkar para `/blog/como-descrever-atividades-no-curriculo` e `/blog/como-escolher-palavras-chave-da-vaga`.

### 8.9 Afirmações a remover ou reescrever
- Remover expressões como "máxima pontuação no ATS" e erros gramaticais de concordância.

### 8.10 Validações obrigatórias antes da publicação
- Glossário ocupacional da CBO para termos técnicos das principais profissões.

### 8.11 Escopo exato de futura implementação
- Atualização de title, H1 e meta description no banco.
- Correção dos títulos de H2 com eliminação de erros sintáticos.
- Limpeza dos parágrafos internos que prometem "pontuação máxima".

---

## 9. Currículo para Recepcionista: Modelos Prontos por Área

**URL:** `https://applin.com.br/blog/curriculo-para-recepcionista`  
**Risco:** Baixo  
**Decisão:** Atualizar (eliminar o H2 vazado de prompt de IA "Contexto e intenção de busca", humanizar os títulos de seção, fundamentar na CBO 4221-05 e enriquecer os modelos por área de recepção).

### 9.1 Elementos atuais publicados
- **Title publicado:** `Currículo para Recepcionista: Modelo Pronto em 5 Passos`
- **H1 publicado:** `Currículo para Recepcionista: Modelo Pronto em 5 Passos`
- **Meta description publicada:** `Adapte o currículo de recepcionista para clínica, hotel, condomínio ou escritório usando canais, agenda, cadastro e sistemas reais.` (131 chars)
- **Lead / Hero answer publicado:** `O currículo de recepcionista fica mais claro quando mostra o contexto da recepção e os canais usados na rotina. Informe atendimento presencial, telefone ou WhatsApp, agenda, cadastro, documentos, sistemas, caixa e idiomas somente quando essas tarefas fizeram parte da sua experiência.`

### 9.2 O que já funciona e deve ser preservado
- A contextualização prática por ambiente de trabalho (clínica médica/consultório, escritório corporativo, hotelaria e condomínio).
- A ênfase em ferramentas cotidianas (WhatsApp Business, PABX, Google Agenda, planilhas e sistemas de controle de acesso).
- O alerta honesto para não inventar idiomas nem domínio de sistemas complexos se não puder demonstrar na prática.
- Os modelos copiáveis para celular em Word e PDF.

### 9.3 Problema editorial confirmado pela página publicada
- **Vazamento evidente de prompt de IA no H2 #2:** O subtítulo publicado no site é textualmente **`Contexto e intenção de busca`** (idêntico ao vício observado nos artigos de Operador de Caixa e Porteiro no Lote 2).
- Títulos de seção genéricos e mecânicos: `Resposta direta`, `Método passo a passo`, `Exemplos por contexto`.
- Ausência de menção explícita à CBO oficial da ocupação.

### 9.4 Title e H1 propostos
- **Title proposto:** `Currículo para Recepcionista: Modelos Prontos por Área e 5 Passos`
- **H1 proposto:** `Currículo para Recepcionista: Modelos Prontos por Área e 5 Passos`
- **Motivo editorial:** Reforça a entrega de modelos segmentados por ambiente (clínica, escritório, hotel).

### 9.5 Meta description proposta
- **Texto proposto:** `Veja como fazer um currículo de recepcionista com modelos prontos para clínica, hotel e escritório. Destaque rotinas de agenda, atendimento e sistemas.` (154 caracteres)
- **Motivo editorial:** Apresenta claramente os tipos de recepção cobertos e as rotinas práticas.

### 9.6 Lead e hero answer propostos
- **Lead proposto:** `O currículo de recepcionista se destaca quando detalha o ambiente em que você trabalhou e os canais de atendimento que utilizava no dia a dia. Em vez de colocar apenas 'atendimento ao público', descreva rotinas reais como agendamento de consultas ou reuniões, recepção presencial, uso de WhatsApp Business, controle de correspondência e cadastro em sistemas.`
- **Hero answer proposto:** `Para fazer um bom currículo de recepcionista, informe o tipo de estabelecimento onde atuou (como clínica, escritório ou hotel) e os canais atendidos (presencial, telefone ou mensagens). Destaque tarefas concretas de agenda, cadastro de clientes ou visitantes e controle de documentos, incluindo apenas sistemas que você realmente utilizou.`

### 9.7 Hierarquia de H2
- Simplificar H2 #1: De `Resposta direta` para `O que não pode faltar no currículo de recepcionista`.
- **REMOVER IMEDIATAMENTE O H2 VAZADO:** `Contexto e intenção de busca`.
- Simplificar H2 #3: De `Método passo a passo` para `Como montar o currículo de recepcionista em 5 passos`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.
- Simplificar H2 #5: De `Exemplos por contexto` para `Modelos de experiência por ambiente: clínica médica, escritório e hotelaria`.
- Adicionar: `Como usar a CBO oficial de Recepcionista para enriquecer suas tarefas`.

### 9.8 Exemplos, FAQ, fontes e links
- **Fontes:** MTE / CBO: Família 4221 — CBO 4221-05 (Recepcionista, em geral), CBO 4221-10 (Recepcionista de consultório médico ou dentário), CBO 4221-20 (Recepcionista de hotel).
- **Links internos:** Linkar para `/blog/curriculo-auxiliar-administrativo` e `/blog/como-enviar-curriculo-pelo-whatsapp`.

### 9.9 Afirmações a remover ou reescrever
- Excluir o subtítulo vazado "Contexto e intenção de busca" e qualquer texto introdutório associado a briefing de escrita.

### 9.10 Validações obrigatórias antes da publicação
- Consulta oficial ao código CBO 4221-05 no portal do MTE.

### 9.11 Escopo exato de futura implementação
- Atualização de title e H1 no banco e registro.
- Exclusão do bloco vazado de IA.
- Renomeação amigável dos H2s operacionais.

---

## 10. Como Descrever Atividades no Currículo: Guia Prático

**URL:** `https://applin.com.br/blog/como-descrever-atividades-no-curriculo`  
**Risco:** Baixo  
**Decisão:** Atualizar (eliminar o H2 vazado "Contexto e intenção de busca", corrigir duplicação de blocos de FAQ no DOM, preservar title/H1 que são excelentes e humanizar subtítulos conceituais).

### 10.1 Elementos atuais publicados
- **Title publicado:** `Como Descrever Atividades no Currículo: Guia em 5 Passos`
- **H1 publicado:** `Como Descrever Atividades no Currículo: Guia em 5 Passos`
- **Meta description publicada:** `Aprenda a transformar um cargo genérico em uma descrição clara de tarefas, contexto e evidências verdadeiras no currículo.` (122 chars)
- **Lead / Hero answer publicado:** `Quando o nome do cargo é genérico, descreva a função com tarefas, contexto, ferramentas, público, frequência e escopo que você consegue comprovar. O objetivo não é trocar o cargo registrado nem aumentar sua senioridade, mas ajudar o recrutador a entender o trabalho que você realmente fazia.`

### 10.2 O que já funciona e deve ser preservado
- O conceito central de que o cargo registrado em carteira muitas vezes é vago (ex.: "Auxiliar de Operações", "Atendente") e que o diferencial está nas tarefas executadas.
- A fórmula prática e honesta: verbo de ação + tarefa + ferramentas utilizadas + frequência/contexto (sem forçar números inventados).
- Os exemplos comparativos de "Antes vs Depois" para várias ocupações.
- O respeito incondicional à verdade: orientar a nunca mentir sobre o cargo da carteira assinada.

### 10.3 Problema editorial confirmado pela página publicada
- **Vazamento evidente de prompt de IA no H2 #2:** O subtítulo publicado é textualmente **`Contexto e intenção de busca`**.
- **Duplicação de FAQ no DOM:** O HTML publicado em produção renderiza `Perguntas frequentes` duas vezes consecutivas nos H2s (`[H2-10]` e `[H2-11]`).
- Títulos conceituais rebuscados: *"Matriz para sair do cargo genérico"*, *"Quer adaptar seu currículo para uma vaga?"*.

### 10.4 Title e H1 propostos
- **Title proposto:** `Como Descrever Atividades no Currículo: Guia em 5 Passos` (**Manter**)
- **H1 proposto:** `Como Descrever Atividades no Currículo: Guia em 5 Passos` (**Manter**)
- **Motivo editorial:** Título já é claro, conciso e entrega exatamente o guia prometido.

### 10.5 Meta description proposta
- **Texto proposto:** `Aprenda a transformar cargos genéricos em descrições claras de tarefas, rotinas e ferramentas no currículo, com exemplos práticos fáceis de copiar.` (154 caracteres)
- **Motivo editorial:** Enriquece a description atual com menção a rotinas, ferramentas e exemplos práticos.

### 10.6 Lead e hero answer propostos
- **Lead proposto:** `Quando o nome do cargo na carteira é genérico, a melhor forma de valorizar seu currículo é detalhar as atividades reais que você fazia. Descreva tarefas, ferramentas, equipamentos e rotinas do dia a dia com honestidade, ajudando quem lê o documento a entender exatamente a sua capacidade de trabalho.`
- **Hero answer proposto:** `Para descrever atividades no currículo quando o cargo é amplo, mantenha o nome registrado na carteira de trabalho e adicione de 3 a 5 tópicos detalhando o que você fazia na prática. Destaque ferramentas utilizadas, rotinas cumpridas e áreas atendidas, incluindo somente tarefas que você consegue explicar com segurança na entrevista.`

### 10.7 Hierarquia de H2
- Simplificar H2 #1: De `Resposta direta: como descrever atividades no currículo` para `Por que detalhar as atividades é mais importante do que o nome do cargo`.
- **REMOVER IMEDIATAMENTE O H2 VAZADO:** `Contexto e intenção de busca`.
- Manter: `Método passo a passo`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.
- Simplificar H2 #5: De `Matriz para sair do cargo genérico` para `Como transformar tarefas do dia a dia em tópicos claros no currículo`.
- Manter: `Exemplos práticos`.
- Manter: `Erros comuns`.
- Manter: `Checklist antes de enviar`.
- **Eliminar o bloco duplicado de Perguntas Frequentes no DOM.**

### 10.8 Exemplos, FAQ, fontes e links
- **Fontes:** CBO (Classificação Brasileira de Ocupações) e CLT, art. 29 (anotação de função na CTPS).
- **Links internos:** Linkar para `/blog/como-resumir-muita-experiencia-no-curriculo` e `/blog/curriculo-auxiliar-administrativo`.

### 10.9 Afirmações a remover ou reescrever
- Excluir o subtítulo vazado "Contexto e intenção de busca".
- Remover a repetição da tag de FAQ.

### 10.10 Validações obrigatórias antes da publicação
- Conformidade com as normas da CLT sobre preservação da verdade no histórico profissional da CTPS.

### 10.11 Escopo exato de futura implementação
- Exclusão do bloco vazado de IA e unificação da FAQ.
- Atualização da meta description.
- Ajuste dos H2s conceituais.

---

## 11. Resumir Muita Experiência no Currículo: Guia para Trajetórias Longas

**URL:** `https://applin.com.br/blog/como-resumir-muita-experiencia-no-curriculo`  
**Risco:** Baixo  
**Decisão:** Proteger e atualizar levemente (preservar title e H1 que são exemplares, simplificar os nomes conceituais de consultoria corporativa e conectar com o ecossistema 50+).

### 11.1 Elementos atuais publicados
- **Title publicado:** `Resumir Muita Experiência no Currículo: 3 Regras Práticas`
- **H1 publicado:** `Resumir Muita Experiência no Currículo: 3 Regras Práticas`
- **Meta description publicada:** `Aprenda como resumir 20 ou 30 anos de experiência no currículo com matriz de relevância, exemplos editáveis, carreira antiga agrupada e foco na vaga.` (149 chars)
- **Lead / Hero answer publicado:** `Para resumir muita experiência no currículo, escolha primeiro a vaga-alvo, detalhe os cargos recentes e mais relevantes, agrupe experiências antigas e corte atividades repetidas. O currículo deve mostrar progressão e evidências verdadeiras, sem transformar 20 ou 30 anos de carreira em uma lista cronológica interminável.`

### 11.2 O que já funciona e deve ser preservado
- Foco cirúrgico na persona madura (40+, 50+) com 15 a 30 anos de carteira que luta para condensar sua história em 1 ou 2 páginas.
- A técnica de agrupamento de experiências antigas (manter em destaque os últimos 10 a 15 anos e condensar os cargos do início da carreira em uma seção curta).
- A proteção contra o etarismo: orientar o candidato a não detalhar datas de 30 anos atrás quando desnecessárias para a vaga almejada.
- O modelo de resumo profissional conciso.

### 11.3 Problema editorial confirmado pela página publicada
- Subtítulos com terminologia de consultoria corporativa rebuscada: *"Use a matriz relevância, recência e prova"*, *"Faça um inventário antes de cortar"*. Para a persona 45+ de menor letramento corporativo, "matriz de recência" soa artificial.
- Ausência de links internos para o guia 50+ (`/blog/curriculo-para-profissionais-acima-de-50-anos`).

### 11.4 Title e H1 propostos
- **Title proposto:** `Resumir Muita Experiência no Currículo: 3 Regras Práticas` (**Manter**)
- **H1 proposto:** `Resumir Muita Experiência no Currículo: 3 Regras Práticas` (**Manter**)
- **Motivo editorial:** Título perene, direto e perfeitamente ajustado ao conteúdo.

### 11.5 Meta description proposta
- **Texto proposto:** `Saiba como resumir 15, 20 ou 30 anos de experiência no currículo em até 2 páginas. Veja como agrupar cargos antigos e destacar o que realmente importa.` (157 caracteres)
- **Motivo editorial:** Substitui "matriz de relevância" por linguagem acolhedora ("destacar o que realmente importa").

### 11.6 Lead e hero answer propostos
- **Lead proposto:** `Ter uma longa trajetória profissional é um ponto forte, mas tentar colocar 20 ou 30 anos de trabalho em uma lista corrida deixa o currículo cansativo. Para montar um documento claro de até 2 páginas, selecione a vaga desejada, detalhe os cargos dos últimos 10 a 15 anos e agrupe as experiências mais antigas em poucas linhas.`
- **Hero answer proposto:** `Para resumir muita experiência sem perder o valor da sua história, detalhe as funções desempenhadas nos últimos 10 a 15 anos que tenham relação com a vaga atual. Cargos mais antigos ou de início de carreira podem ser reunidos em um bloco breve chamado 'Outras Experiências', mantendo o currículo objetivo e fácil de ler.`

### 11.7 Hierarquia de H2
- Manter: `A regra principal para resumir muita experiência`.
- Simplificar H2 #3: De `Faça um inventário antes de cortar` para `Primeiro passo: liste suas experiências antes de escolher o que resumir`.
- Simplificar H2 #4: De `Use a matriz relevância, recência e prova` para `O que manter com detalhes e o que você pode agrupar`.
- Manter: `Detalhe menos cargos, mas melhor`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.

### 11.8 Exemplos, FAQ, fontes e links
- **Fontes:** Estatuto da Pessoa Idosa (Lei 10.741/2003, art. 27) e estudos de empregabilidade sênior (FGV / OIT).
- **Links internos:** Linkar diretamente para `/blog/curriculo-para-profissionais-acima-de-50-anos` e `/blog/como-descrever-atividades-no-curriculo`.

### 11.9 Afirmações a remover ou reescrever
- Remover termos acadêmicos e expressões de consultoria corporativa hermética.

### 11.10 Validações obrigatórias antes da publicação
- Normas de proteção contra critérios discriminatórios de idade (Lei 9.029/95 e Estatuto do Idoso).

### 11.11 Escopo exato de futura implementação
- Preservação de title e H1.
- Ajuste dos títulos de seções conceituais no banco.
- Inserção de links contextuais para o cluster 50+.

---

## 12. Currículo para Transição de Carreira: Modelos de Objetivo e Resumo

**URL:** `https://applin.com.br/blog/curriculo-para-transicao-de-carreira`  
**Risco:** Moderado  
**Decisão:** Avaliar sobreposição e atualizar (delimitar o artigo estritamente como oficina prática de redação do currículo de transição — Objetivo Profissional e Resumo — evitando sobreposição com o artigo #6 focado no planejamento aos 40 anos).

### 12.1 Elementos atuais publicados
- **Title publicado:** `Currículo para Transição de Carreira: 3 Modelos de Objetivo`
- **H1 publicado:** `Currículo para Transição de Carreira: 3 Modelos de Objetivo`
- **Meta description publicada:** `Aprenda a reestruturar seu currículo para mudar de profissão, destacando habilidades transferíveis e traduzindo experiências passadas.` (134 chars)
- **Lead / Hero answer publicado:** `Para fazer um currículo de transição de carreira eficiente, estruture um resumo profissional conectando sua bagagem prática anterior à nova área e reescreva as experiências anteriores destacando competências transferíveis e o vocabulário da nova profissão.`

### 12.2 O que já funciona e deve ser preservado
- Os 3 modelos prontos de Objetivo Profissional direcionados para quem está trocando de área.
- A técnica prática de "tradução de termos" (como apresentar tarefas da função antiga com palavras que a nova profissão reconhece).
- A ênfase no modelo de currículo híbrido (focando primeiro nas habilidades e depois na linha do tempo).

### 12.3 Problema editorial confirmado pela página publicada
- **Risco de sobreposição direta com o artigo #6 (`transicao-de-carreira-aos-40-anos-passo-a-passo`):** Se ambos tentarem ser guias de "como mudar de carreira", competem entre si. Este artigo (#12) deve ser o **guia específico de elaboração do documento de currículo**, enquanto o #6 é o **guia de planejamento de carreira e finanças**.
- Ausência de links internos de saída no texto publicado.

### 12.4 Title e H1 propostos
- **Title proposto:** `Currículo para Transição de Carreira: Modelos de Objetivo e Resumo`
- **H1 proposto:** `Currículo para Transição de Carreira: Modelos de Objetivo e Resumo`
- **Motivo editorial:** Especifica claramente que o artigo entrega os modelos de texto para o currículo de quem está mudando de profissão.

### 12.5 Meta description proposta
- **Texto proposto:** `Veja como montar seu currículo para mudar de profissão. Confira modelos prontos de objetivo, resumo profissional e como destacar habilidades transferíveis.` (158 caracteres)
- **Motivo editorial:** Descreve a entrega de modelos práticos de objetivo e resumo.

### 12.6 Lead e hero answer propostos
- **Lead proposto:** `Quem está em transição de carreira não deve esconder a trajetória anterior, mas saber conectá-la à nova área. No currículo, isso é feito através de um Objetivo Profissional transparente e de um Resumo que mostre como sua bagagem prática, organização e maturidade resolvem os problemas da nova profissão.`
- **Hero answer proposto:** `Para montar um currículo de transição de carreira, estruture um Objetivo Profissional claro apontando para a nova área e elabore um Resumo destacando suas habilidades transferíveis. Ao listar experiências passadas, enfatize responsabilidades e ferramentas que também têm valor no novo mercado de trabalho.`

### 12.7 Hierarquia de H2
- Manter: `O desafio do currículo para transição de carreira`.
- Manter: `O que são habilidades transferíveis e como destacá-las`.
- Manter: `Como estruturar o Objetivo Profissional na transição (Com 3 Modelos)`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.
- Manter: `Como escrever o resumo profissional na transição de carreira`.
- Adicionar: `Como traduzir termos da área antiga para o vocabulário da nova profissão`.
- Inserir seção de encaminhamento: `Precisa planejar sua mudança passo a passo? Veja nosso guia de transição de carreira aos 40 anos`.

### 12.8 Exemplos, FAQ, fontes e links
- **Fontes:** CBO (para mapeamento comparativo de tarefas entre ocupações).
- **Links internos:** Link bidirecional mandatório para `/blog/transicao-de-carreira-aos-40-anos-passo-a-passo` e `/blog/como-descrever-atividades-no-curriculo`.

### 12.9 Afirmações a remover ou reescrever
- Não avançar em dicas financeiras ou de planejamento que pertencem ao artigo de 40 anos.

### 12.10 Validações obrigatórias antes da publicação
- Compatibilidade de nomenclatura de cargos na CBO.

### 12.11 Escopo exato de futura implementação
- Ajuste de title e H1 no banco e registro.
- Enriquecimento dos modelos de objetivo com situações reais.
- Criação de links de silo com o artigo #6.

---

## 13. Lacuna no Currículo: Como Explicar Períodos sem Carteira

**URL:** `https://applin.com.br/blog/como-explicar-lacuna-no-curriculo`  
**Risco:** Moderado  
**Decisão:** Atualizar (mudar o tom culposo de "justificar sem se expor" para apresentação serena e digna, eliminar a sigla acadêmica STAR e substituir "período sabático" por realidades da vida prática brasileira).

### 13.1 Elementos atuais publicados
- **Title publicado:** `Lacuna no Currículo: 5 Formas de Justificar sem se Expor`
- **H1 publicado:** `Lacuna no Currículo: 5 Formas de Justificar sem se Expor`
- **Meta description publicada:** `Veja como explicar lacuna no currículo com honestidade, brevidade e os 5 motivos aceitos pelo RH: saúde, família, estudos, bicos e recolocação.` (143 chars)
- **Lead / Hero answer publicado:** `Para justificar anos sem trabalhar ou explicar uma lacuna no currículo, seja breve, transparente e apoie-se nos 5 motivos legítimos aceitos pelo mercado: estudos e transição, cuidados familiares, tratamento de saúde concluído, empreendedorismo e bicos, ou período sabático. No documento, registre apenas o período e o motivo geral em uma linha discreta; na entrevista, use a estrutura STAR (Situação, Atividade, Ação e Retomada) para evidenciar sua disponibilidade imediata e preparo prático para a vaga.`

### 13.2 O que já funciona e deve ser preservado
- A mensagem de desestigmatização: períodos fora do emprego formal são normais e decorrem de motivos legítimos (cuidado de familiares idosos ou doentes, maternidade/paternidade, saúde recuperada, bicos ou recessão).
- A regra de ouro da brevidade: no papel basta uma linha discreta; na entrevista, resposta calma em 30 segundos com foco no presente e na disponibilidade para a vaga.
- Os exemplos práticos de frases transparentes para a entrevista.

### 13.3 Problema editorial confirmado pela página publicada
- **Tom de culpabilidade e ansiedade:** O título atual usa a expressão *"justificar sem se expor"*, transmitindo ao leitor a ideia de que ter ficado sem carteira é uma falta grave que exige autodefesa.
- **Jargão de consultoria:** Uso da fórmula em inglês *"estrutura STAR (Situação, Atividade, Ação e Retomada)"*, que intimida candidatos operacionais e maduros.
- **Conceito elitizado:** Menção a "período sabático". No Brasil real, as pausas de carteira ocorrem por bicos, informalidade, cuidados familiares ou falta de vagas.

### 13.4 Title e H1 propostos
- **Title proposto:** `Lacuna no Currículo: Como Explicar Períodos sem Carteira Assinada`
- **H1 proposto:** `Lacuna no Currículo: Como Explicar Períodos sem Carteira Assinada`
- **Motivo editorial:** Substitui o tom culposo de "justificar sem se expor" por uma abordagem digna, prática e acolhedora.

### 13.5 Meta description proposta
- **Texto proposto:** `Veja como explicar períodos fora do mercado de trabalho com honestidade e segurança no currículo e na entrevista. Conheça motivos legítimos e exemplos práticos.` (163 caracteres)
- **Motivo editorial:** Remove termos que aumentam a ansiedade do candidato e foca na serenidade da resposta.

### 13.6 Lead e hero answer propostos
- **Lead proposto:** `Ficar meses ou anos sem registro em carteira é uma realidade comum a milhões de trabalhadores brasileiros. O segredo para abordar períodos de desemprego, cuidados com a família ou trabalho informal é a honestidade com brevidade: no currículo, registre o período de forma discreta; na entrevista, explique a situação com calma e mostre que hoje você tem total disponibilidade para o trabalho.`
- **Hero answer proposto:** `Para explicar períodos sem vínculo formal de trabalho, mantenha uma postura tranquila e transparente. No currículo em PDF, mencione o intervalo de forma discreta em uma linha ou agrupe bicos e cursos realizados. Na conversa com o selecionador, explique o motivo em poucas palavras (como cuidados da família, estudos ou trabalhos autônomos) e reforce sua motivação e prontidão para a nova vaga.`

### 13.7 Hierarquia de H2
- Simplificar H2 #2: De `Resposta direta` para `Por que ter uma pausa na carteira de trabalho não precisa ser um obstáculo`.
- Simplificar H2 #3: De `Quando explicar e quando omitir a lacuna no papel` para `Quando vale a pena mencionar o período no currículo e quando deixar para a entrevista`.
- Simplificar H2 #4: De `Os 5 motivos legítimos aceitos pelo mercado e como declarar` para `5 situações reais da vida e como falar sobre elas com tranquilidade (família, saúde, bicos e recolocação)`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.
- Reformular seção STAR: De `Simulação STAR na entrevista` para `Como responder com calma e segurança na entrevista de emprego`.

### 13.8 Exemplos, FAQ, fontes e links
- **Fontes:** CLT, art. 373-A (vedação a práticas discriminatórias) e Lei 9.029/95.
- **Links internos:** Linkar para `/blog/como-colocar-trabalho-autonomo-no-curriculo` e `/blog/curriculo-para-voltar-ao-mercado-de-trabalho`.

### 13.9 Afirmações a remover ou reescrever
- Remover o termo "período sabático" e a sigla "STAR".
- Eliminar o tom de justificação de culpa.

### 13.10 Validações obrigatórias antes da publicação
- Normas constitucionais e trabalhistas de proteção da privacidade e dignidade do trabalhador.

### 13.11 Escopo exato de futura implementação
- Atualização de title e H1 no banco e registro.
- Reescrita do parágrafo da entrevista eliminando o método STAR corporativo.
- Substituição de "período sabático" por exemplos práticos de bicos e vida familiar.

---

## 14. Currículo com Inteligência Artificial: Guia Seguro e Ético

**URL:** `https://applin.com.br/blog/curriculo-com-ia`  
**Risco:** Alto  
**Decisão:** Atualizar e proteger (eliminar a promessa de "prompts para passar na Gupy e ATS", focar no uso ético e seguro da IA para organização de rascunhos, com proteção rigorosa de dados pessoais pela LGPD).

### 14.1 Elementos atuais publicados
- **Title publicado:** `Currículo com IA: 5 Prompts para Passar na Gupy e ATS`
- **H1 publicado:** `Currículo com IA: 5 Prompts para Passar na Gupy e ATS`
- **Meta description publicada:** `Aprenda a criar currículo com IA para passar na triagem da Gupy e robôs ATS. 5 prompts prontos, regras anti-alucinação, proteção LGPD e modelos práticos.` (153 chars)
- **Lead / Hero answer publicado:** `A melhor IA para fazer currículo depende da prioridade: o Claude 3.5 Sonnet oferece a redação mais natural e sem exageros para organizar conquistas profissionais; o ChatGPT (GPT-4o) destaca-se em analisar os requisitos da vaga; e o Google Gemini é ágil no cruzamento de dados com o mercado de trabalho. Para aprovação nos computadores de seleção das empresas (como Gupy e Workday), nunca use a IA para gerar o arquivo final: use-a para organizar suas ideias e monte o documento em editores tradicionais (como Google Docs ou Word) em formato limpo de coluna única.`

### 14.2 O que já funciona e deve ser preservado
- **A diretriz inegociável de segurança da LGPD:** Alerta firme para jamais colar dados sensíveis (CPF, RG, endereço residencial, telefone, fotos ou documentos) em chats públicos de inteligência artificial.
- **A diretriz anti-alucinação:** Alerta rigoroso para nunca deixar a IA inventar cursos, habilidades, métricas fictícias ou experiências profissionais que não existiram.
- A recomendação de usar a IA apenas como rascunho de texto e montar o currículo em processadores acessíveis (Word, Google Docs).
- Os prompts focados em revisão gramatical e clareza de redação.

### 14.3 Problema editorial confirmado pela página publicada
- **Promessa perigosa e sem evidência no Title e H1:** *"5 Prompts para Passar na Gupy e ATS"*. Prometer que comandos de IA fazem o candidato "passar" em softwares de seleção é enganoso. A triagem avalia aderência real de competências com a vaga anunciada.
- Menção a versões específicas de modelos comerciais (Claude 3.5 Sonnet, GPT-4o) que ficam desatualizadas em poucos meses.
- Subtítulo em tom de fórmula mágica: *"Como usar Inteligência Artificial para fazer currículo aprovado nos sistemas de seleção?"*.

### 14.4 Title e H1 propostos
- **Title proposto:** `Currículo com Inteligência Artificial: Como Usar com Segurança e Sem Erros`
- **H1 proposto:** `Currículo com Inteligência Artificial: Como Usar com Segurança e Sem Erros`
- **Motivo editorial:** Remove a promessa de "passar no ATS" e foca na orientação ética, segura e prática de apoio à redação.

### 14.5 Meta description proposta
- **Texto proposto:** `Veja como usar ferramentas de inteligência artificial para organizar seu currículo com segurança. Conheça prompts úteis sem inventar dados e protegendo sua privacidade.` (163 caracteres)
- **Motivo editorial:** Destaca a segurança de dados (LGPD) e o uso consciente sem mentiras.

### 14.6 Lead e hero answer propostos
- **Lead proposto:** `Ferramentas de inteligência artificial podem ser excelentes assistentes para organizar ideias, revisar o português e clarear a descrição de atividades no currículo. No entanto, elas devem ser usadas com cautela: nunca compartilhe seus dados pessoais confidenciais (como CPF ou endereço) e jamais permita que a ferramenta invente tarefas ou números que você não realizou.`
- **Hero answer proposto:** `A inteligência artificial funciona melhor no currículo como um rascunho de apoio. Você pode utilizá-la para sugerir formas mais claras de descrever suas tarefas cotidianas ou corrigir a gramática. Lembre-se sempre de preservar sua privacidade (não inserindo documentos em ferramentas online) e monte a versão final do seu currículo em um editor de texto tradicional em coluna única.`

### 14.7 Hierarquia de H2
- Simplificar H2 #2: De `Como usar Inteligência Artificial para fazer currículo aprovado nos sistemas de seleção?` para `Como a Inteligência Artificial pode ajudar na elaboração do seu currículo`.
- Manter: `Criar currículo com IA: onde a tecnologia ajuda e onde ela atrapalha`.
- Manter e valorizar: `Privacidade e LGPD: qual IA ou gerador protege seus dados pessoais?`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.
- Simplificar seções de prompts: De "Prompts para passar no ATS" para `5 prompts simples para melhorar a clareza e o português das suas experiências`.

### 14.8 Exemplos, FAQ, fontes e links
- **Fontes:** Lei Geral de Proteção de Dados (LGPD — Lei 13.709/2018, art. 6º) e diretrizes da Autoridade Nacional de Proteção de Dados (ANPD).
- **Links internos:** Linkar para `/blog/como-descrever-atividades-no-curriculo` e `/blog/ia-vai-substituir-empregos-o-que-os-dados-mostram-e-como-se-preparar-para-o-futuro-do-trabalho`.

### 14.9 Afirmações a remover ou reescrever
- Remover todas as promessas de aprovação mágica na Gupy ou robôs de seleção por meio de prompts.
- Retirar nomes de versões comerciais datadas de modelos de linguagem do hero answer.

### 14.10 Validações obrigatórias antes da publicação
- Artigos 6º e 7º da LGPD relativos a segurança e finalidade no tratamento de dados pessoais.

### 14.11 Escopo exato de futura implementação
- Alteração de title, H1 e meta description no banco e registro.
- Revisão dos prompts focando unicamente em revisão de clareza textual e eliminação de jargões corporativos.
- Reforço do bloco de aviso sobre nunca inserir CPF, RG ou dados familiares em chats de IA.

---

## 15. Currículo Auxiliar Administrativo: Modelos Prontos e Rotinas de Escritório

**URL:** `https://applin.com.br/blog/curriculo-auxiliar-administrativo`  
**Risco:** Baixo  
**Decisão:** Manter/proteger a linha editorial central e atualizar levemente (preservar title e H1, reforçar modelos de rotinas práticas com a CBO 4110-05 e garantir exemplos adaptáveis para diferentes ambientes de escritório).

### 15.1 Elementos atuais publicados
- **Title publicado:** `Currículo Auxiliar Administrativo: 3 Modelos Prontos em PDF`
- **H1 publicado:** `Currículo Auxiliar Administrativo: 3 Modelos Prontos em PDF`
- **Meta description publicada:** `Veja como fazer currículo para auxiliar administrativo com objetivo, resumo, experiência, documentos, planilhas, atendimento e sistemas.` (136 chars)
- **Lead / Hero answer publicado:** `Um currículo para auxiliar administrativo deve mostrar rotinas reais de escritório: documentos, planilhas, atendimento, agenda, cadastros, emissão e conferência de informações, suporte financeiro ou comercial e uso de sistemas. O segredo é trocar frases genéricas por tarefas específicas, sem inventar Excel avançado, ERP, idioma ou métrica.`

### 15.2 O que já funciona e deve ser preservado
- Título, H1 e meta description claros, focados na profissão e sem promessas mirabolantes.
- A ênfase em rotinas reais de apoio administrativo (organização de arquivos, emissão e conferência de notas fiscais, controle de planilhas básicas, atendimento a clientes/fornecedores e controle de malotes).
- A advertência honesta: não inventar "Excel avançado" se apenas sabe fórmulas simples, evitando constrangimento em testes práticos na seleção.
- A diferenciação entre Auxiliar Administrativo e Assistente Administrativo.

### 15.3 Problema editorial confirmado pela página publicada
- Estrutura sólida, necessitando apenas de refinamento nos 3 modelos por área de apoio (administrativo geral, apoio financeiro/faturamento e apoio comercial/logístico).
- Garantir que a CBO oficial seja referenciada com exatidão sem incentivar cópia mecânica do texto governamental.

### 15.4 Title e H1 propostos
- **Title proposto:** `Currículo Auxiliar Administrativo: 3 Modelos Prontos em PDF` (**Manter**)
- **H1 proposto:** `Currículo Auxiliar Administrativo: 3 Modelos Prontos em PDF` (**Manter**)
- **Motivo editorial:** Título perene, alinhado à intenção de busca e perfeitamente ajustado ao conteúdo.

### 15.5 Meta description proposta
- **Texto proposto:** `Veja como fazer currículo para auxiliar administrativo com objetivo, resumo, experiência, documentos, planilhas, atendimento e sistemas.` (**Manter**)
- **Motivo editorial:** A meta description atual já é precisa, concisa e com ótimo apelo prático.

### 15.6 Lead e hero answer propostos
- **Lead proposto:** `Um bom currículo de auxiliar administrativo deve evidenciar rotinas concretas de apoio: emissão e conferência de documentos, atendimento a clientes ou fornecedores, atualização de cadastros e manuseio de planilhas. Trocar frases genéricas por tarefas reais é a forma mais segura de demonstrar competência sem inventar qualificações.`
- **Hero answer proposto:** `Para fazer o currículo de auxiliar administrativo, informe suas tarefas reais de suporte de escritório, como organização de arquivos, atendimento telefônico ou presencial, alimentação de planilhas e controle de notas fiscais. Apresente apenas as ferramentas e sistemas que você realmente utilizou e adapte o objetivo profissional ao foco da vaga.`

### 15.7 Hierarquia de H2
- Manter: `O currículo precisa mostrar rotina, não só cargo`.
- Manter: `Auxiliar ou assistente: use a vaga como referência`.
- Manter: `Objetivo profissional administrativo`.
- Manter: `Resumo que cabe em três frases`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.
- Adicionar: `Como usar a CBO 4110-05 para conferir tarefas comuns de escritório`.

### 15.8 Exemplos, FAQ, fontes e links
- **Fontes:** MTE / CBO: Família 4110 — CBO 4110-05 (Auxiliar de escritório, em geral) e CBO 4110-10 (Assistente administrativo).
- **Links internos:** Linkar para `/blog/curriculo-para-recepcionista` e `/blog/como-descrever-atividades-no-curriculo`.

### 15.9 Afirmações a remover ou reescrever
- Nenhuma alteração disruptiva; apenas preservação da alta qualidade já estabelecida.

### 15.10 Validações obrigatórias antes da publicação
- Verificação do código CBO 4110-05 no catálogo oficial do Ministério do Trabalho e Emprego.

### 15.11 Escopo exato de futura implementação
- Preservação integral de título, H1 e meta description.
- Reforço dos 3 modelos de rotina para download.

---

## 16. Como Funciona a Gupy: Dicas para Aumentar a Aderência

**URL:** `https://applin.com.br/blog/como-passar-na-gupy-dicas-curriculo`  
**Risco:** Moderado  
**Decisão:** Avaliar sobreposição e atualizar (preservar a explicação pedagógica sobre aderência, consolidar o papel de esclarecimento sobre o funcionamento da plataforma sem vender truques milagrosos e alinhar os links internos entre os três artigos da Gupy).

### 16.1 Elementos atuais publicados
- **Title publicado:** `Como Passar na Gupy: 5 Dicas para Aumentar sua Aderência`
- **H1 publicado:** `Como Passar na Gupy: 5 Dicas para Aumentar sua Aderência`
- **Meta description publicada:** `Entenda como a Gupy ordena perfis, como melhorar compatibilidade com a vaga sem burlar o sistema e como preparar currículo e cadastro com palavras-chave reais.` (159 chars)
- **Lead / Hero answer publicado:** `Para melhorar sua compatibilidade com a vaga na Gupy, mantenha o perfil completo, use o mesmo idioma da vaga, descreva experiências com ferramentas e resultados, prefira estrutura simples e revise o arquivo importado. A Gupy organiza perfis por compatibilidade, mas a decisão final continua com pessoas recrutadoras.`

### 16.2 O que já funciona e deve ser preservado
- A desmistificação responsável e realista: a Gupy não é um robô justiceiro que reprova candidatos por capricho, mas um software de triagem (ATS) que ranqueia perfis de acordo com a proximidade entre o perfil do candidato e os requisitos cadastrados pela empresa.
- O fato inegociável de que **a decisão de aprovação ou contratação é sempre humana** (são recrutadores de carne e osso que abrem e avaliam as candidaturas).
- O alerta severo contra técnicas de fraude (como "copiar palavras-chave em branco no fundo do PDF" ou encher o cadastro de termos desconexos), que causam descarte imediato na checagem humana.
- A recomendação de manter o arquivo do currículo e o cadastro alinhados.

### 16.3 Problema editorial confirmado pela página publicada
- O título "Como Passar na Gupy" gera expectativa de receita milagrosa em um primeiro olhar.
- **Sobreposição com os artigos #1 e #7:** A divisão temática entre os 3 artigos de Gupy/ATS do acervo precisa estar claramente demarcada:
  - Artigo #1 (`alternativa-ao-canva-para-curriculo-ats`): foco exclusivo em formatação de arquivos e erros visuais (Word vs PDF).
  - Artigo #7 (`como-preencher-perfil-na-gupy-para-passar-nos-testes`): foco no preenchimento de campos de cadastro na plataforma.
  - Artigo #16 (`como-passar-na-gupy-dicas-curriculo`): foco em **como funciona a inteligência de aderência/compatibilidade da Gupy e como os recrutadores analisam a triagem**.

### 16.4 Title e H1 propostos
- **Title proposto:** `Como Funciona a Gupy: 5 Dicas para Melhorar a Aderência do Currículo`
- **H1 proposto:** `Como Funciona a Gupy: 5 Dicas para Melhorar a Aderência do Currículo`
- **Motivo editorial:** Posiciona o artigo como o guia explicativo definitivo de como o sistema opera, reduzindo a falsa promessa de atalho mágico.

### 16.5 Meta description proposta
- **Texto proposto:** `Entenda como a Gupy avalia a compatibilidade de currículos com a vaga. Veja 5 dicas práticas para melhorar sua candidatura sem truques milagrosos.` (154 caracteres)
- **Motivo editorial:** Esclarece a mecânica de compatibilidade e orienta com seriedade.

### 16.6 Lead e hero answer propostos
- **Lead proposto:** `A Gupy organiza as candidaturas medindo a compatibilidade entre as palavras do seu perfil e os requisitos solicitados no anúncio da empresa. Para aumentar suas chances, o caminho não é tentar enganar o computador, mas manter um cadastro completo, descrever tarefas com clareza e candidatar-se a vagas onde sua experiência realmente se encaixe.`
- **Hero answer proposto:** `A Gupy funciona ranqueando perfis por afinidade com os critérios da vaga cadastrados pela empresa contratante. Para melhorar sua aderência de forma honesta, preencha todos os campos do formulário, descreva experiências usando as ferramentas e termos usuais da sua função e anexe um currículo em formato limpo. A decisão de convocar para entrevista é sempre tomada pela equipe de recrutamento.`

### 16.7 Hierarquia de H2
- Manter: `O que significa “passar na Gupy” de verdade?`.
- Manter: `O que a Gupy tende a analisar no perfil`.
- Manter: `Arquivo: PDF, DOCX ou currículo manual?`.
- Manter: `Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)`.
- Adicionar: `Por que truques para 'burlar a Gupy' não funcionam e eliminam candidatos`.
- Adicionar guia de navegação entre artigos: `Dúvidas sobre o preenchimento de cada campo? Consulte nosso guia de cadastro passo a passo na Gupy`.

### 16.8 Exemplos, FAQ, fontes e links
- **Fontes:** Artigos técnicos de engenharia e produto da Gupy sobre o algoritmo Gaia (`gupy.io/blog`) e Termos de Uso da Gupy.
- **Links internos:** Linkar diretamente para `/blog/como-preencher-perfil-na-gupy-para-passar-nos-testes` e `/blog/alternativa-ao-canva-para-curriculo-ats`.

### 16.9 Afirmações a remover ou reescrever
- Eliminar qualquer insinuação de que "seguir 5 passos garante entrevista".

### 16.10 Validações obrigatórias antes da publicação
- Documentação pública e comunicados oficiais de transparência da Gupy sobre o funcionamento da inteligência artificial Gaia e os critérios de triagem da plataforma (`gupy.io/blog` e Central de Suporte ao Candidato).
- É mandatório que qualquer afirmação sobre compatibilidade, ranqueamento ou leitura de currículos esteja estritamente respaldada em documentação oficial atualizada da própria plataforma, sendo vedada qualquer especulação sobre algoritmos internos.

### 16.11 Escopo exato de futura implementação
- Alteração de title e H1 no banco e registro.
- Inserção da seção anti-fraude.
- Ajuste dos links cruzados com os artigos #1 e #7.

---

## Resumo Decisório e Matriz de Riscos do Lote 3

| # | Slug | Artigo Atual | Risco | Decisão Editorial | Principais Ajustes Propostos |
|---:|---|---|:---:|:---:|---|
| 1 | `alternativa-ao-canva-para-curriculo-ats` | Currículo no Canva: 4 Erros que Fazem a Gupy Reprovar seu PDF | **Moderado** | Atualizar | Remover promessa de "reprovação da Gupy", eliminar promoção do SaaS legado do Applin no lead e focar em formatação limpa (Word/PDF). |
| 2 | `como-usar-o-linkedin-para-ser-encontrado-por-recrutadores-e-headhunters` | Perfil no LinkedIn: 3 Modelos para Ser Encontrado por RH | **Moderado** | Atualizar | Corrigir erros graves de sintaxe ("os quem contrata"), eliminar "2026", retirar jargão de "strings booleanas" e desmistificar integração contínua ATS-LinkedIn. |
| 3 | `como-encontrar-emprego-rapido-5-estrategias-para-acelerar-sua-busca` | Como Encontrar Emprego Rápido: 5 Estratégias para 2026 | **Alto** | Atualizar | Eliminar promessa de "emprego rápido em 30 a 60 dias", retirar "2026", reorganizar em canais reais (Sine/digital) e inserir proteção contra falsas vagas/golpes. |
| 4 | `guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt` | Cálculo de Rescisão Trabalhista: Direitos e Prazos CLT 2026 | **Alto** | Revisar fato/fonte | Retirar "2026", excluir enxerto de "Recolocação com ATS/Gupy", corrigir conceito de eSocial e fundamentar com rigor na CLT (art. 477) e Lei do FGTS. |
| 5 | `ia-vai-substituir-empregos-o-que-os-dados-mostram-e-como-se-preparar-para-o-futuro-do-trabalho` | IA Vai Substituir Empregos? O que os Dados Revelam para 2026 | **Moderado** | Revisar fato/fonte | Retirar "2026", eliminar alegações falsas sobre "novas exigências da CLT e MTE", remover ideia de que trabalhador opera ATS e focar em dados do IPEA/OIT. |
| 6 | `transicao-de-carreira-aos-40-anos-passo-a-passo` | Transição de Carreira aos 40 Anos: 7 Passos e Modelo Pronto | **Moderado** | Avaliar sobreposição | Delimitar como guia de planejamento de carreira e finanças madura, desmistificar jargões de ATS no passo 5 e conectar com o artigo #12. |
| 7 | `como-preencher-perfil-na-gupy-para-passar-nos-testes` | Perfil na Gupy: 3 Modelos Prontos para Passar nos Testes | **Alto** | Avaliar sobreposição | Eliminar promessa impossível de "passar nos testes", focar no tutorial prático de preenchimento de campos e separar escopo do artigo #16. |
| 8 | `como-estruturar-a-secao-de-habilidades-no-curriculo-para-passar-no-ats` | Habilidades no Currículo ATS: Modelo Pronto com 8 Itens | **Moderado** | Atualizar | Corrigir concordância ("pelo sistemas"), retirar promessa de "máxima pontuação no ATS" e focar na distinção entre habilidades práticas e atitudes. |
| 9 | `curriculo-para-recepcionista` | Currículo para Recepcionista: Modelo Pronto em 5 Passos | **Baixo** | Atualizar | Eliminar H2 vazado de IA ("Contexto e intenção de busca"), humanizar seções, fundamentar na CBO 4221-05 e detalhar modelos por ambiente (clínica, hotel, escritório). |
| 10 | `como-descrever-atividades-no-curriculo` | Como Descrever Atividades no Currículo: Guia em 5 Passos | **Baixo** | Atualizar | Eliminar H2 vazado de IA ("Contexto e intenção de busca"), corrigir FAQ duplicada no DOM, preservar title/H1 e simplificar termos conceituais. |
| 11 | `como-resumir-muita-experiencia-no-curriculo` | Resumir Muita Experiência no Currículo: 3 Regras Práticas | **Baixo** | Proteger / Atualizar | Manter title e H1 exemplares, simplificar jargões de consultoria ("matriz de recência"), valorizar a trajetória 45+ e linkar para o hub 50+. |
| 12 | `curriculo-para-transicao-de-carreira` | Currículo para Transição de Carreira: 3 Modelos de Objetivo | **Moderado** | Avaliar sobreposição | Delimitar estritamente como oficina prática de redação do documento (Objetivo e Resumo), evitando canibalizar o artigo #6 de 40 anos. |
| 13 | `como-explicar-lacuna-no-curriculo` | Lacuna no Currículo: 5 Formas de Justificar sem se Expor | **Moderado** | Atualizar | Mudar tom de culpa ("justificar sem se expor") para apresentação digna, eliminar sigla STAR e substituir "período sabático" por bicos/família na realidade brasileira. |
| 14 | `curriculo-com-ia` | Currículo com IA: 5 Prompts para Passar na Gupy e ATS | **Alto** | Atualizar / Proteger | Eliminar promessas de aprovação em ATS, focar em redação assistida e colocar proteção estrita da LGPD (não colar dados confidenciais em IAs públicas). |
| 15 | `curriculo-auxiliar-administrativo` | Currículo Auxiliar Administrativo: 3 Modelos Prontos em PDF | **Baixo** | Manter / Proteger | Preservar title, H1 e meta description atuais; reforçar rotinas reais de escritório (CBO 4110-05) e modelos de apoio financeiro/comercial. |
| 16 | `como-passar-na-gupy-dicas-curriculo` | Como Passar na Gupy: 5 Dicas para Aumentar sua Aderência | **Moderado** | Avaliar sobreposição | Esclarecer funcionamento real da aderência sem atalhos milagrosos, adicionar seção anti-fraude e harmonizar links com os artigos #1 e #7. |

---

## Recomendação de Sublotes para Futura Implementação

Para garantir segurança editorial, rigor técnico e zero risco de regressão, recomenda-se que a futura implementação do Lote 3 seja executada em **4 sublotes temáticos graduados**:

### Sublote 3A — Ocupações Operacionais e Redação Prática (Risco Baixo - 4 artigos)
- **Artigos:** #9 (`curriculo-para-recepcionista`), #10 (`como-descrever-atividades-no-curriculo`), #11 (`como-resumir-muita-experiencia-no-curriculo`) e #15 (`curriculo-auxiliar-administrativo`).
- **Foco:** Eliminação de vazamento de prompts de IA ("Contexto e intenção de busca"), correção de FAQ duplicada no DOM, fundamentação em CBO e manutenção da voz acolhedora para o trabalhador operacional.

### Sublote 3B — Carreira Madura, Transição e Trajetória (Risco Moderado - 4 artigos)
- **Artigos:** #6 (`transicao-de-carreira-aos-40-anos-passo-a-passo`), #8 (`como-estruturar-a-secao-de-habilidades-no-curriculo-para-passar-no-ats`), #12 (`curriculo-para-transicao-de-carreira`) e #13 (`como-explicar-lacuna-no-curriculo`).
- **Foco:** Delimitação de escopo e eliminação de sobreposição mútua entre planejamento de vida e redação de currículo, mudança de tom na lacuna (sem culpa) e remoção de termos de consultoria hermética (STAR, matrizes abstratas).

### Sublote 3C — Formatação, Plataformas e Redes (Risco Moderado a Alto - 4 artigos)
- **Artigos:** #1 (`alternativa-ao-canva-para-curriculo-ats`), #2 (`como-usar-o-linkedin-para-ser-encontrado-por-recrutadores-e-headhunters`), #7 (`como-preencher-perfil-na-gupy-para-passar-nos-testes`) e #16 (`como-passar-na-gupy-dicas-curriculo`).
- **Foco:** Desmistificação de algoritmos de recrutamento, eliminação de promessas de "aprovação em testes da Gupy", remoção de referências ao gerador SaaS legado do Applin, correção gramatical profunda no LinkedIn e demarcação clara da tríade da Gupy (formatação vs cadastro vs aderência).

### Sublote 3D — Legislação Trabalhista, IA e Estratégia de Busca (Risco Alto - 4 artigos)
- **Artigos:** #3 (`como-encontrar-emprego-rapido-5-estrategias-para-acelerar-sua-busca`), #4 (`guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt`), #5 (`ia-vai-substituir-empregos-o-que-os-dados-mostram-e-como-se-preparar-para-o-futuro-do-trabalho`) e #14 (`curriculo-com-ia`).
- **Foco:** Rigor legal e financeiro absoluto na CLT (art. 477) e FGTS, eliminação de promessa de emprego rápido em 30 dias, proteção contra golpes, fundamentação de dados de IA no IPEA/OIT e proteção estrita de privacidade de dados pessoais conforme a LGPD.

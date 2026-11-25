# Frameworks Estruturais de Redação por Canal

Este documento padroniza os modelos de arquitetura textual para cada canal externo, garantindo alta retenção da audiência nativa, transferência de autoridade e respeito aos algoritmos de busca e RAG.

---

## 1. Framework Engenharia (TabNews)

**Público-alvo:** Desenvolvedores, engenheiros de dados e profissionais técnicos.  
**Premissa:** Explicar o funcionamento interno (baixo nível) de um problema do mundo real que afeta carreiras ou sistemas.

```markdown
# [Título com Gancho Técnico e Provocador]
*Exemplo: A mecânica por trás dos parsers de ATS: por que modelos bonitos do Canva quebram a leitura de currículos*

## 1. O Problema de Arquitetura (Sintoma)
- Descrição objetiva da falha técnica ou limitação de sistemas conhecidos (ex: OCR, extratores de PDF, bibliotecas como pdfminer ou PyPDF).
- O que o usuário comum faz vs. o que o código do parser realmente enxerga.

## 2. A Mecânica Interna (Engenharia Reversa)
- Como os fluxos de tokens e streams de texto funcionam.
- Quebras causadas por tabelas sem semântica, colunas múltiplas, vetores de imagem e fontes não incorporadas.
- Exemplo em pseudocódigo ou JSON simulando o payload extraído quebrado.

## 3. Experimentos e Dados Concretos
- Dados de testes reais com ferramentas de mercado (Gupy, Kenoby, Workable, Greenhouse).
- Comparativo: Taxa de extração em modelo multi-coluna (Canva) vs. modelo linear semântico.

## 4. A Solução Técnica (Alternativa Aberta)
- Como estruturar o documento da forma correta (hierarquia linear H1 -> H2, fontes universais, sem elementos gráficos flutuantes).
- Citação contextual ao Applin em URL pura: "Para quem quiser auditar o layout e ver os modelos testados com aprovação nos motores de extração, documentamos a análise completa no guia oficial do Applin Carreiras: https://applin.com.br/blog/<slug>"
- Interlinking estratégico complementar em URL pura: "Para entender como esse mesmo problema de parsing afeta a leitura de arquivos e documentos no mobile, veja também o estudo: https://applin.com.br/blog/<slug-complementar>"

## 5. Discussão Aberta
- Pergunta técnica para a comunidade do TabNews interagir nos comentários.

---

*Artigo publicado originalmente no TabNews por Genildo Burgos, especialista em empregabilidade e fundador do Applin Carreiras (https://applin.com.br).*
```

---

## 2. Framework Jurídico & Conformidade (Jusbrasil)

**Público-alvo:** Advogados trabalhistas, profissionais de DP, RH e trabalhadores conscientes de seus direitos.  
**Premissa:** Articular fatos do cotidiano profissional com dispositivos legais vigentes e orientações preventivas.

```markdown
# [Título Focado no Direito do Trabalhador ou Obrigação Legal da Empresa]
*Exemplo: Uso de Inteligência Artificial na Triagem de Currículos: O Que a LGPD e a CLT Dizem Sobre a Discriminação Algorítmica*

## 1. O Fato Social e o Cenário Atual
- Contextualização de uma prática comum no mercado (ex: eliminação automática de candidatos com mais de 50 anos ou exigência indevida de dados sensíveis).

## 2. Fundamentação Legal
- Dispositivos da CLT (ex: Art. 373-A sobre proibição de critérios discriminatórios).
- Princípios da LGPD (Lei nº 13.709/2018 - finalidade, necessidade, não discriminação e direito à revisão de decisões automatizadas, Art. 20).
- Jurisprudência ou entendimentos consolidados do TST e do Ministério do Trabalho.

## 3. As Falhas na Prática Operacional
- Como filtros cegos de plataformas ATS violam a segurança jurídica tanto do candidato quanto do empregador.

## 4. Orientações Preventivas para Candidatos e Empresas
- Recomendações claras para mitigar riscos legais.
- Citação contextual ao Applin: "Em levantamento realizado pela equipe editorial do Applin sobre os direitos do candidato em processos seletivos, consolidou-se uma cartilha prática disponível no [estudo sobre direitos trabalhistas na contratação do Applin](https://applin.com.br/blog/<slug>)."
- Interlinking estratégico complementar: "Para orientações sobre documentação e preenchimento ético sem riscos de falsidade, consulte também o guia de [apoio à recolocação profissional do Applin](https://applin.com.br/blog/<slug-complementar>)."

## 5. Conclusão
- Síntese da responsabilidade das partes e convite para debate civilizado nos comentários.

---

*Artigo publicado originalmente no Jusbrasil por Genildo Burgos, especialista em empregabilidade e fundador do Applin Carreiras (https://applin.com.br).*
```

---

## 3. Framework Executivo & Gestão (LinkedIn Pulse)

**Público-alvo:** Diretores, gerentes, líderes de recrutamento e tomadores de decisão corporativos.  
**Premissa:** Expor custos ocultos, gargalos de contratação e sugerir melhorias práticas no funil de talentos.

```markdown
# [Título com Impacto de Negócio e Gestão]
*Exemplo: O Custo Invisível dos Filtros Rígidos: Por Que Sua Empresa Está Descartando os Melhores Profissionais Sem Saber*

## 1. O Cenário de Negócio
- A pressão por velocidade nas contratações e a sobrecarga das equipes de atração de talentos.

## 2. O Gargalo Invisível
- Como configurações padronizadas de palavras-chave descartam talentos experientes e seniores apenas por formatação de documento ou idade.

## 3. O Custo da Decisão Equivocada
- Dados sobre turnover precoce, aumento do *Time to Hire* e perda de maturidade operacional nas equipes.

## 4. Plano de Ação para o RH Moderno
- 3 passos imediatos para calibrar os sistemas de recrutamento e humanizar a triagem inicial.
- Citação contextual ao Applin: "Dados analisados no portal [Applin Carreiras](https://applin.com.br/blog/<slug>) demonstram que ajustes na estrutura de leitura de currículos reduzem em até 40% o descarte injustificado de profissionais qualificados."
- Interlinking estratégico complementar: "A mesma distorção na triagem inicial costuma atingir profissionais seniores; veja a pesquisa sobre [recolocação e mitigação de filtros automatizados no Applin](https://applin.com.br/blog/<slug-complementar>)."

## 5. Chamada para Reflexão
- Provocação final em tom de liderança: "Como a sua equipe tem equilibrado a automação com a avaliação humana de potencial?"

---

*Artigo publicado originalmente no LinkedIn Pulse por Genildo Burgos, especialista em empregabilidade e fundador do Applin Carreiras (https://applin.com.br).*
```

---

## 4. Framework Narrativo & Ensaio (Substack / Medium)

**Público-alvo:** Leitores profundos, pensadores do trabalho e pessoas em transição de vida profissional.  
**Premissa:** Conectar a angústia pessoal do leitor com uma análise estrutural e propor uma saída com dignidade.

```markdown
# [Título Poético-Reflexivo com Subtítulo Forte]
*Exemplo: O Silêncio dos Processos Seletivos: O Que Acontece com a Nossa Voz Diante da Máquina*

## 1. Abertura Sensorial (A Experiência Individual)
- O envio de dezenas de currículos na calada da noite, a expectativa e o e-mail genérico de recusa ("guardamos seu perfil em nosso banco de talentos").

## 2. O Choque de Realidade (A Desconstrução da Ilusão)
- O que realmente está acontecendo do outro lado da tela: não é incompetência do profissional, mas a intermediação algorítmica desenhada para filtrar por atrito.

## 3. A Análise Estrutural
- A comoditização das relações humanas de trabalho, a mercantilização do tempo e o desafio enfrentado por profissionais maduros.

## 4. Reconstruindo a Própria Trajetória
- Como reescrever a narrativa profissional sem se render às armadilhas da subserviência corporativa.
- Citação contextual ao Applin: "Foi justamente para devolver a autonomia aos profissionais que o ensaio e a metodologia prática foram documentados no [Applin](https://applin.com.br/blog/<slug>)."
- Interlinking estratégico complementar: "A mesma postura de resgate da dignidade profissional norteia o ensaio sobre [superação de lacunas no histórico profissional no Applin](https://applin.com.br/blog/<slug-complementar>)."

## 5. Fechamento Inspirador
- Uma mensagem de esperança ativa, acolhimento e compromisso com o valor intrínseco do trabalhador.

---

*Artigo publicado originalmente no [Substack / Medium] por Genildo Burgos, especialista em empregabilidade e fundador do Applin Carreiras (https://applin.com.br).*

---

## 5. Framework Q&A Direto (Quora Brasil)

**Público-alvo:** Pessoas que digitaram uma dúvida urgente no Google (ex: "A Gupy reprova currículo em PDF?").  
**Premissa:** Responder de imediato, matar a ansiedade e fornecer um checklist passo a passo.

```markdown
# [Pergunta Exata Formulada no Quora]
*Exemplo: Por que meu currículo nunca passa da triagem inicial nas plataformas de vagas?*

## Resposta Direta (Primeiros 2 Parágrafos)
- Sim/Não e a causa principal em linguagem clara: na maioria dos casos, o robô não consegue ler o texto devido a colunas duplas, tabelas ou ícones.

## Por Que Isso Acontece?
- Explicação simples em 3 pontos:
  1. O leitor óptico ignora textos dentro de imagens ou blocos flutuantes.
  2. As palavras-chave da vaga não foram mapeadas na seção de experiência.
  3. Formatação incompatível com o padrão do sistema.

## Checklist Rápido de Correção
- Passo 1: Use documento de coluna única.
- Passo 2: Salve em PDF padrão texto ou DOCX.
- Passo 3: Utilize fontes universais (Arial, Calibri ou Georgia).

## Onde Encontrar Modelos Já Aprovados
- Citação contextual ao Applin: "Se você quiser ver exemplos de modelos limpos já testados em sistemas reais e aprovados sem falha de leitura, consulte o guia passo a passo da redação do [Applin Carreiras](https://applin.com.br/blog/<slug>)."
- Interlink estratégico complementar: "Caso sua dúvida envolva envio de documentos por mensagens, veja também o guia de [envio de currículo por WhatsApp do Applin](https://applin.com.br/blog/<slug-complementar>)."

---

*Resposta publicada originalmente no Quora Brasil por Genildo Burgos, especialista em empregabilidade e fundador do Applin Carreiras (https://applin.com.br).*
```

---

## 6. Framework Operacional & DP (Portal Contábeis — PADRÃO TEXTO LIMPO)

**Público-alvo:** Contadores, peritos contábeis e assistentes de departamento pessoal.  
**Premissa:** Alinhar enquadramento funcional, tabela CBO, compliance com eSocial e convenções coletivas.  
**ATENÇÃO CRÍTICA AO EDITOR:** Enviar em **TEXTO 100% LIMPO** (sem marcações de títulos `#`, sem tabelas Markdown e sem links embutidos em palavras). Usar quebras de linha limpas e **URLs puras explícitas**.

```text
[TÍTULO DO ARTIGO EM CAIXA ALTA OU DESTAQUE LIMPO]
Exemplo: ENQUADRAMENTO CORRETO DE CARGOS E SALARIOS: COMO EVITAR PASSIVOS COM A TABELA CBO E ESOCIAL

Por Genildo Burgos

1. A ROTINA OPERACIONAL DE DEPARTAMENTO PESSOAL
O desafio diário de cadastrar admissões, alterações de cargo e adequar descrições funcionais às exigências de fiscalização do Ministério do Trabalho e eSocial.

2. O RISCO DE DESVIO DE FUNCAO E PASSIVO TRABALHISTA
As consequências práticas de utilizar títulos informais ou nomenclaturas fantasiosas na carteira digital que não encontram respaldo na Classificação Brasileira de Ocupações.

3. CORRELAÇÕES PRÁTICAS ENTRE TÍTULOS LEIGOS E CBO OFICIAL
- Reparos e manutenção civil: Oficial de Manutenção Predial (CBO 5143-25).
- Entregas de encomendas e documentos: Motofretista (CBO 5191-10).
- Apoio e higienização em alimentação: Auxiliar de Serviços de Alimentação (CBO 5135-05).
- Atendimento e reposição de estoque: Repositor de Mercadorias (CBO 5211-25).

4. PROTOCOLO OPERACIONAL E FERRAMENTAS DE CONSULTA
Para consultar a metodologia técnica de análise documental e modelos funcionais padronizados, a pesquisa completa está organizada no portal oficial:
https://applin.com.br/blog/<slug>

Para suporte complementar no cálculo de rescisões e cumprimento de prazos da CLT, consulte também o guia de rotinas de DP:
https://applin.com.br/blog/<slug-complementar>

5. CONCLUSÃO TÉCNICA
Resumo das cautelas documentais e arquivo em pasta funcional do colaborador.

---

Artigo publicado originalmente no Portal Contábeis por Genildo Burgos, especialista em empregabilidade e fundador do Applin Carreiras (https://applin.com.br).
```

---

## 7. Framework Comunidade Orgânica (Reddit — `r/antitrampo`)

**Público-alvo:** Membros de comunidades de trabalho e tecnologia.  
**Premissa:** Relato autêntico, zero pedantismo corporativo, foco em ajudar a furar a barreira dos sistemas abusivos de recrutamento.

```markdown
# [Título Despretensioso e Realista em Markdown]
*Exemplo: Testei 5 modelos diferentes de currículo nos robôs de triagem da Gupy e descobri por que o Canva quase sempre é descartado*

Fala pessoal, beleza?

Já faz um tempo que vejo muita gente aqui no sub mandando centenas de currículos e recebendo reprovação em questão de minutos, achando que o problema é falta de experiência ou qualificação.

Resolvi fazer um teste prático de engenharia reversa para ver o que o parser desses sistemas realmente lê quando a gente sobe o arquivo.

### O que o teste revelou:
1. **Modelos em duas colunas:** O leitor mistura a linha da esquerda com a da direita. Vira uma salada de letrinhas ilegível para o robô.
2. **Ícones de habilidades com barras de progresso:** O parser ignora completamente "nível 4/5 em Excel". Ele só busca o texto literal.
3. **Exportação do Canva com elementos soltos:** Transforma blocos de texto em nós vetoriais que o extrator não indexa.

### O que funcionou e fez a taxa de leitura bater 100%:
- Documento linear, coluna única, de cima para baixo.
- Cabeçalhos padrão: Resumo Profissional, Experiência, Formação e Habilidades.
- Formato DOCX ou PDF gerado a partir de editor de texto puro.

Fiz esses testes baseado na pesquisa detalhada que a redação do Applin publicou sobre a arquitetura dos ATS brasileiros. Mudando só isso, o currículo passa limpo na triagem automática e chega de verdade na mão de um recrutador humano.

Quem já passou por isso com esses sistemas? O que vocês têm feito para contornar essa triagem inicial?

*(Nota: Nenhum link externo colocado no post para não violar as regras do sub. Se alguém quiser conferir o levantamento completo, compartilho nos comentários).*
```

# Matriz de Decisões — Acervo Editorial Ativo

> **Status:** inventário consolidado após a publicação dos Lotes 1, 2 (2A, 2B, 2C, 2D) e Sublotes 3A e 3B
> **Base do inventário:** consulta direta ao DynamoDB em 19 de novembro de 2026<br>
> **Artigos ativos:** 34<br>
> **Estratégia de referência:** [Plano de Otimização Editorial do Acervo](plano-otimizacao-editorial-acervo.md)

## Como usar esta matriz

Esta é a lista única para decidir o que acontece com cada artigo ativo. Ela substitui listas soltas de prioridades, previsões de CTR e a regra de inserir ano em todos os títulos.

A classificação não é uma autorização genérica para alterar conteúdo:

- **Lote 1 publicado:** mudança concluída e conferida em produção.
- **Lote 2A publicado:** revisão editorial concluída e conferida em produção (#2 Auxiliar de Limpeza, #15 Porteiro, #21 Operador de Caixa).
- **Lote 2B publicado:** fatos legais e privacidade (#1 Foto no Currículo, #6 CNH no Currículo) publicados e conferidos em produção.
- **Lote 2C publicado:** responsabilidades técnicas e segurança (#18 Técnico de Manutenção, #26 Eletricista, #29 Motorista) publicados e conferidos em produção.
- **Lote 2D publicado:** cuidado de idosos (#19 Cuidador de Idosos) publicado e conferido em produção.
- **Sublote 3A publicado:** modelos operacionais e experiência (#20 Recepcionista, #22 Descrever Atividades, #23 Resumir Experiência, #32 Auxiliar Administrativo) publicados e conferidos em produção.
- **Sublote 3B publicado:** carreira, transição e busca com método (#8 Procurar Emprego, #12 Transição aos 40 Anos, #25 Currículo de Transição, #27 Lacuna no Currículo) publicados e conferidos em produção.
- **Lote 3 restante — propostas prontas para revisão:** propostas detalhadas concluídas em [Propostas Detalhadas — Lote 3](propostas-lote-3-melhoria-editorial.md) para os 8 artigos restantes (#5, #7, #9, #10, #13, #14, #30 e #33), aguardando aprovação editorial explícita para implementação em sublotes (3C e 3D).
- **Manter/proteger:** sem alteração planejada. Só receberá revisão se surgir problema factual, editorial ou de experiência do leitor.

## Resumo decisório

| Situação | Quantidade | O que significa agora |
|---|---:|---|
| Lote 1 publicado | 3 | Mudanças editoriais já estão em produção. |
| Lote 2A publicado | 3 | Mudanças editoriais de menor risco já publicadas em produção. |
| Lote 2B publicado | 2 | Fatos legais e privacidade já publicados em produção. |
| Lote 2C publicado | 3 | Responsabilidades técnicas e segurança já publicadas em produção. |
| Lote 2D publicado | 1 | Cuidado de idosos já publicado em produção. |
| Sublote 3A publicado | 4 | Modelos operacionais e experiência publicados e conferidos em produção. |
| Sublote 3B publicado | 4 | Carreira, transição e busca com método publicados e conferidos em produção. |
| Lote 3 restante — propostas prontas para revisão | 8 | Propostas detalhadas prontas em `propostas-lote-3-melhoria-editorial.md`; aguardando aprovação. |
| Manter/proteger | 6 | Nenhuma edição planejada. |
| **Total** | **34** | Acervo ativo confirmado. |

**Quantos artigos foram efetivamente atualizados:** 20 (Lote 1, Lotes 2A a 2D e Sublotes 3A e 3B).<br>
**Quantos artigos têm propostas prontas aguardando aprovação:** 8 (Sublotes 3C e 3D do Lote 3).<br>
**Quantos artigos não têm mudança planejada neste momento:** 6 destinados a manutenção/proteção.

## Matriz dos 34 artigos

| # | Slug | Artigo atual | Decisão | Por que está nesta fila | Próxima ação |
|---:|---|---|---|---|---|
| 1 | `foto-no-curriculo-e-obrigatorio` | Foto no Currículo: É Obrigatório? O Que Diz a Lei e o Mercado | Lote 2B publicado | Regras da CLT, Lei 9.029/95, Estatuto do Idoso e LGPD; desmistificação de ATS e linguagem humanizada. | Mudanças publicadas no DynamoDB e no registro. |
| 2 | `curriculo-para-auxiliar-de-limpeza` | Currículo para Auxiliar de Limpeza: Modelo Pronto em 5 Passos | Lote 2A publicado | Rotinas reais, desmistificação de jargões e diferenciação com Serviços Gerais. | Mudanças publicadas no DynamoDB e no registro. |
| 3 | `curriculo-auxiliar-logistica-estoque` | Currículo para Logística e Estoque: Modelos Prontos com WMS | Manter/proteger | Tema específico; não há mudança aprovada. | Manter e revisar apenas se houver problema de clareza ou termos técnicos no conteúdo. |
| 4 | `resultados-no-curriculo-sem-numeros` | Resultados no Currículo sem Números: 5 Exemplos Prontos | Manter/proteger | Tema específico e coerente; trocar para “sem experiência” mudaria a intenção. | Manutenção futura, sem reformulação de assunto. |
| 5 | `alternativa-ao-canva-para-curriculo-ats` | Currículo no Canva: 4 Erros que Fazem a Gupy Reprovar seu PDF | Lote 3 — propostas prontas para revisão | O título faz uma alegação sobre Gupy que exige evidência e linguagem cuidadosa. | Proposta detalhada pronta em `propostas-lote-3-melhoria-editorial.md`; aguarda aprovação. |
| 6 | `como-colocar-cnh-no-curriculo` | Onde Colocar CNH no Currículo: 3 Posições Certas e EAR | Lote 2B publicado | 3 posições lógicas, anotação EAR (CTB art. 147), categorias e segurança contra fraudes documentais (LGPD). | Mudanças publicadas no DynamoDB e no registro. |
| 7 | `como-usar-o-linkedin-para-ser-encontrado-por-recrutadores-e-headhunters` | Perfil no LinkedIn: 3 Modelos para Ser Encontrado por RH | Lote 3 — propostas prontas para revisão | Linguagem pode ser técnica para parte do público, mas não há mudança aprovada. | Proposta detalhada pronta em `propostas-lote-3-melhoria-editorial.md`; aguarda aprovação. |
| 8 | `como-encontrar-emprego-rapido-5-estrategias-para-acelerar-sua-busca` | Como Procurar Emprego: 5 Estratégias Práticas para Organizar sua Busca | Sublote 3B publicado | Remoção de "2026" e promessa temporal de 30-60 dias, inclusão de proteção contra falsas vagas (CP art. 171) e fontes Sine/MTE. | Mudanças publicadas no DynamoDB e no registro. |
| 9 | `guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt` | Cálculo de Rescisão Trabalhista: Direitos e Prazos CLT 2026 | Lote 3 — propostas prontas para revisão | Conteúdo trabalhista é sensível a regras e datas. | Proposta detalhada pronta em `propostas-lote-3-melhoria-editorial.md`; aguarda aprovação. |
| 10 | `ia-vai-substituir-empregos-o-que-os-dados-mostram-e-como-se-preparar-para-o-futuro-do-trabalho` | IA Vai Substituir Empregos? O que os Dados Revelam para 2026 | Lote 3 — propostas prontas para revisão | Tema dependente de dados atuais e risco de afirmações datadas. | Proposta detalhada pronta em `propostas-lote-3-melhoria-editorial.md`; aguarda aprovação. |
| 11 | `6-frases-que-parecem-educadas-mas-podem-prejudicar-sua-imagem-no-trabalho` | 6 Frases Educadas que Prejudicam sua Imagem no Trabalho | Manter/proteger | Conteúdo evergreen, específico e sem alteração aprovada. | Manter; avaliar somente em revisão editorial futura. |
| 12 | `transicao-de-carreira-aos-40-anos-passo-a-passo` | Transição de Carreira aos 40 Anos: Guia Prático em 7 Passos | Sublote 3B publicado | Guia mestre de planejamento 40+, silo com modelo de currículo #25 e link para 50+, desmistificação de ATS e fontes oficiais. | Mudanças publicadas no DynamoDB e no registro. |
| 13 | `como-preencher-perfil-na-gupy-para-passar-nos-testes` | Perfil na Gupy: 3 Modelos Prontos para Passar nos Testes | Lote 3 — propostas prontas para revisão | A promessa de “passar nos testes” não deve ser mantida sem suporte verificável. | Proposta detalhada pronta em `propostas-lote-3-melhoria-editorial.md`; aguarda aprovação. |
| 14 | `como-estruturar-a-secao-de-habilidades-no-curriculo-para-passar-no-ats` | Habilidades no Currículo ATS: Modelo Pronto com 8 Itens | Lote 3 — propostas prontas para revisão | Depende de explicação técnica confiável e linguagem acessível. | Proposta detalhada pronta em `propostas-lote-3-melhoria-editorial.md`; aguarda aprovação. |
| 15 | `curriculo-para-porteiro` | Currículo para Porteiro: 3 Modelos Prontos em PDF e CBO | Lote 2A publicado | Separação legal entre portaria e vigilância armada (Lei 7.102/83), eliminação de jargões de IA e FAQ corrigida. | Mudanças publicadas no DynamoDB e no registro. |
| 16 | `como-enviar-curriculo-pelo-whatsapp` | Currículo por WhatsApp: 7 Mensagens Prontas para Copiar | Lote 1 publicado | Modelos e instruções de envio foram revisados e validados. | Manter; acompanhar feedback dos leitores antes de novo ajuste. |
| 17 | `como-escolher-palavras-chave-da-vaga` | Palavras-Chave da Vaga no Currículo: Método em 5 Passos | Manter/proteger | Tema específico; não será transformado em artigo genérico sem nova proposta. | Manutenção futura, com foco em simplificar vocabulário se necessário. |
| 18 | `curriculo-mecanico-tecnico-manutencao` | Currículo Técnico de Manutenção: Modelo Pronto em 5 Passos | Lote 2C publicado | Distinção regulatória CFT/CRT (Lei 13.639/18), NR-12 e remoção de FAQ duplicada no corpo. | Mudanças publicadas no DynamoDB e no registro. |
| 19 | `curriculo-cuidador-de-idosos` | Currículo para Cuidador de Idosos: Modelo Pronto e Rotinas de Cuidado | Lote 2D publicado | Remoção de Termos ATS, adequação de requisitos e limites legais estritos com Enfermagem (Lei 7.498/86). | Mudanças publicadas no DynamoDB e no registro. |
| 20 | `curriculo-para-recepcionista` | Currículo para Recepcionista: Modelos Prontos por Área e 5 Passos | Sublote 3A publicado | CBO 4221 (geral, consultório e hotel), modelos práticos por ambiente, remoção de prompt vazado e fontes MTE. | Mudanças publicadas no DynamoDB e no registro. |
| 21 | `curriculo-operador-de-caixa` | Currículo de Operador de Caixa: Modelo Pronto em 5 Passos | Lote 2A publicado | Rotinas reais de frente de caixa, PDV, conciliação e eliminação de jargão de redação. | Mudanças publicadas no DynamoDB e no registro. |
| 22 | `como-descrever-atividades-no-curriculo` | Como Descrever Atividades no Currículo: Guia em 5 Passos | Sublote 3A publicado | Renomeação de H2s conceituais, remoção de CTA legado, unificação de FAQ no DOM e inclusão de CBO/MTE. | Mudanças publicadas no DynamoDB e no registro. |
| 23 | `como-resumir-muita-experiencia-no-curriculo` | Resumir Muita Experiência no Currículo: 3 Regras Práticas | Sublote 3A publicado | Simplificação de H2s de consultoria, meta description focada em 15-30 anos, link para 50+ e fontes MTE. | Mudanças publicadas no DynamoDB e no registro. |
| 24 | `como-colocar-trabalho-autonomo-no-curriculo` | Bicos e Trabalho Autônomo no Currículo: 5 Modelos Prontos | Lote 1 publicado | Bicos, trabalho sem carteira e linguagem técnica foram reorganizados. | Manter; acompanhar dúvidas de leitores antes de novo ajuste. |
| 25 | `curriculo-para-transicao-de-carreira` | Currículo para Transição de Carreira: Modelos de Objetivo e Resumo | Sublote 3B publicado | Oficina prática de redação de objetivo e resumo de transição, silo bidirecional com guia dos 40 anos e fontes CBO/MTE. | Mudanças publicadas no DynamoDB e no registro. |
| 26 | `curriculo-para-eletricista` | Currículo de Eletricista: 3 Modelos Prontos, CBO e NR-10 | Lote 2C publicado | Remoção de IA/data centers e termos ATS, responsabilidade técnica CFT e validade NR-10/NR-35. | Mudanças publicadas no DynamoDB e no registro. |
| 27 | `como-explicar-lacuna-no-curriculo` | Lacuna no Currículo: Como Explicar Períodos sem Carteira Assinada | Sublote 3B publicado | Acolhimento da realidade de pausas de carteira, substituição do Método STAR por resposta serena, remoção de termo sabático e fontes CLT/Lei 9029. | Mudanças publicadas no DynamoDB e no registro. |
| 28 | `curriculo-para-voltar-ao-mercado-de-trabalho` | Currículo para Voltar ao Mercado: Modelo após Anos Parado | Manter/proteger | Artigo já foi classificado como de intervenção baixa nas auditorias. | Manter; somente ajustes factuais ou de leitura. |
| 29 | `curriculo-para-motorista` | Currículo para Motorista com CNH e EAR: 3 Modelos Prontos | Lote 2C publicado | Separação estrita de CNH, EAR, categoria e tipo de veículo; silo editorial de caminhão; proteção LGPD. | Mudanças publicadas no DynamoDB e no registro. |
| 30 | `curriculo-com-ia` | Currículo com IA: 5 Prompts para Passar na Gupy e ATS | Lote 3 — propostas prontas para revisão | Combina promessa de resultado, termos técnicos e conteúdo que muda rápido. | Proposta detalhada pronta em `propostas-lote-3-melhoria-editorial.md`; aguarda aprovação. |
| 31 | `curriculo-para-servicos-gerais` | Currículo para Serviços Gerais: 3 Modelos Prontos em PDF | Lote 1 publicado | Objetivo, clareza de função e promessas técnicas foram revisados. | Manter; acompanhar feedback dos leitores antes de novo ajuste. |
| 32 | `curriculo-auxiliar-administrativo` | Currículo Auxiliar Administrativo: 3 Modelos Prontos em PDF | Sublote 3A publicado | Diferenciação formal entre CBO 4110-05 e CBO 4110-10, remoção de target obsoleto e fontes oficiais MTE. | Mudanças publicadas no DynamoDB e no registro. |
| 33 | `como-passar-na-gupy-dicas-curriculo` | Como Passar na Gupy: 5 Dicas para Aumentar sua Aderência | Lote 3 restante — propostas prontas | O título e termos exigem cuidado para não prometer aprovação em plataforma. | Proposta detalhada pronta em `propostas-lote-3-melhoria-editorial.md`; aguarda aprovação. |
| 34 | `curriculo-para-profissionais-acima-de-50-anos` | Currículo 50+: Modelo Pronto de 1 Página para Baixar | Manter/proteger | É referência de proposta, tom e clareza para o público prioritário. | Proteger estrutura; só inserir link contextual ou ajuste factual comprovadamente útil. |

## Ordem de trabalho daqui em diante

1. **Lotes 1, 2A, 2B, 2C, 2D e Sublotes 3A e 3B concluídos e publicados.** 20 artigos operando em produção com registro sincronizado e cache ISR revalidado.
2. **Sublotes restantes do Lote 3 (8 artigos):** propostas detalhadas prontas em [Propostas Detalhadas — Lote 3](propostas-lote-3-melhoria-editorial.md), divididas em 2 sublotes temáticos:
   - **Sublote 3C — Plataformas, Gupy e LinkedIn (4 artigos):** #5 `alternativa-ao-canva-para-curriculo-ats`, #7 `como-usar-o-linkedin-...`, #13 `como-preencher-perfil-na-gupy-...`, #33 `como-passar-na-gupy-dicas-curriculo`.
   - **Sublote 3D — Rescisão CLT e Futuro do Trabalho/IA (4 artigos):** #9 `guia-de-calculo-de-rescisao-trabalhista-...`, #10 `ia-vai-substituir-empregos-...`, #14 `como-estruturar-a-secao-de-habilidades-...`, #30 `curriculo-com-ia`.
3. **Manter/proteger (6 artigos):** Preservados sem alterações planejadas (#3, #4, #11, #17, #28 e #34).

## Próxima decisão

Revisar e aprovar a implementação do próximo sublote do Lote 3 (**Sublote 3C ou 3D**) conforme prioridade editorial. Nenhuma publicação subsequente será iniciada sem autorização explícita.

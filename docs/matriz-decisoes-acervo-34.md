# Matriz de Decisões — Acervo Editorial Ativo

> **Status:** inventário consolidado após a publicação do Lote 1  
> **Base do inventário:** consulta direta ao DynamoDB em 18 de novembro de 2026  
> **Artigos ativos:** 34  
> **Estratégia de referência:** [Plano de Otimização Editorial do Acervo](plano-otimizacao-editorial-acervo.md)

## Como usar esta matriz

Esta é a lista única para decidir o que acontece com cada artigo ativo. Ela substitui listas soltas de prioridades, previsões de CTR e a regra de inserir ano em todos os títulos.

A classificação não é uma autorização genérica para alterar conteúdo:

- **Lote 1 publicado:** mudança concluída e conferida em produção.
- **Lote 2A publicado:** revisão editorial concluída e conferida em produção (#2 Auxiliar de Limpeza, #15 Porteiro, #21 Operador de Caixa).
- **Lote 2B publicado:** fatos legais e privacidade (#1 Foto no Currículo, #6 CNH no Currículo) publicados e conferidos em produção.
- **Lote 2C publicado:** responsabilidades técnicas e segurança (#18 Técnico de Manutenção, #26 Eletricista, #29 Motorista) publicados e conferidos em produção.
- **Lote 2D publicado:** cuidado de idosos (#19 Cuidador de Idosos) publicado e conferido em produção.
- **Lote 3 — revisão específica:** precisa de uma revisão por tema antes de entrar em lote. Nenhuma alteração está definida.
- **Manter/proteger:** sem alteração planejada. Só receberá revisão se surgir problema factual, editorial ou de experiência do leitor.

## Resumo decisório

| Situação | Quantidade | O que significa agora |
|---|---:|---|
| Lote 1 publicado | 3 | Mudanças editoriais já estão em produção. |
| Lote 2A publicado | 3 | Mudanças editoriais de menor risco já publicadas em produção. |
| Lote 2B publicado | 2 | Fatos legais e privacidade já publicados em produção. |
| Lote 2C publicado | 3 | Responsabilidades técnicas e segurança já publicadas em produção. |
| Lote 2D publicado | 1 | Cuidado de idosos já publicado em produção. |
| Lote 3 — revisão específica | 16 | Itens mapeados, mas sem alteração definida ou autorizada. |
| Manter/proteger | 6 | Nenhuma edição planejada. |
| **Total** | **34** | Acervo ativo confirmado. |

**Quantos artigos foram efetivamente atualizados:** 12 (Lote 1, Lote 2A, Lote 2B, Lote 2C e Lote 2D).  
**Quantos artigos têm propostas prontas aguardando aprovação:** 0 (todas as propostas do Lote 2 foram implementadas).  
**Quantos artigos não têm mudança planejada neste momento:** 22, sendo 16 aguardando revisão específica e 6 destinados a manutenção/proteção.

## Matriz dos 34 artigos

| # | Slug | Artigo atual | Decisão | Por que está nesta fila | Próxima ação |
|---:|---|---|---|---|---|
| 1 | `foto-no-curriculo-e-obrigatorio` | Foto no Currículo: É Obrigatório? O Que Diz a Lei e o Mercado | Lote 2B publicado | Regras da CLT, Lei 9.029/95, Estatuto do Idoso e LGPD; desmistificação de ATS e linguagem humanizada. | Mudanças publicadas no DynamoDB e no registro. |
| 2 | `curriculo-para-auxiliar-de-limpeza` | Currículo para Auxiliar de Limpeza: Modelo Pronto em 5 Passos | Lote 2A publicado | Rotinas reais, desmistificação de jargões e diferenciação com Serviços Gerais. | Mudanças publicadas no DynamoDB e no registro. |
| 3 | `curriculo-auxiliar-logistica-estoque` | Currículo para Logística e Estoque: Modelos Prontos com WMS | Manter/proteger | Tema específico; não há mudança aprovada. | Manter e revisar apenas se houver problema de clareza ou termos técnicos no conteúdo. |
| 4 | `resultados-no-curriculo-sem-numeros` | Resultados no Currículo sem Números: 5 Exemplos Prontos | Manter/proteger | Tema específico e coerente; trocar para “sem experiência” mudaria a intenção. | Manutenção futura, sem reformulação de assunto. |
| 5 | `alternativa-ao-canva-para-curriculo-ats` | Currículo no Canva: 4 Erros que Fazem a Gupy Reprovar seu PDF | Lote 3 — revisão específica | O título faz uma alegação sobre Gupy que exige evidência e linguagem cuidadosa. | Revisar alegações técnicas e promessa antes de decidir título ou conteúdo. |
| 6 | `como-colocar-cnh-no-curriculo` | Onde Colocar CNH no Currículo: 3 Posições Certas e EAR | Lote 2B publicado | 3 posições lógicas, anotação EAR (CTB art. 147), categorias e segurança contra fraudes documentais (LGPD). | Mudanças publicadas no DynamoDB e no registro. |
| 7 | `como-usar-o-linkedin-para-ser-encontrado-por-recrutadores-e-headhunters` | Perfil no LinkedIn: 3 Modelos para Ser Encontrado por RH | Lote 3 — revisão específica | Linguagem pode ser técnica para parte do público, mas não há mudança aprovada. | Avaliar clareza para trabalhadores maduros e orientação prática de perfil. |
| 8 | `como-encontrar-emprego-rapido-5-estrategias-para-acelerar-sua-busca` | Como Encontrar Emprego Rápido: 5 Estratégias para 2026 | Lote 3 — revisão específica | Conteúdo temporal precisa de revisão real, não simples troca de ano. | Conferir dados, fontes e recomendações antes de manter, atualizar ou remover o ano. |
| 9 | `guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt` | Cálculo de Rescisão Trabalhista: Direitos e Prazos CLT 2026 | Lote 3 — revisão específica | Conteúdo trabalhista é sensível a regras e datas. | Atualização factual com fontes oficiais antes de qualquer ajuste editorial. |
| 10 | `ia-vai-substituir-empregos-o-que-os-dados-mostram-e-como-se-preparar-para-o-futuro-do-trabalho` | IA Vai Substituir Empregos? O que os Dados Revelam para 2026 | Lote 3 — revisão específica | Tema dependente de dados atuais e risco de afirmações datadas. | Revisar fontes e tese editorial antes de alterar título, exemplos ou data. |
| 11 | `6-frases-que-parecem-educadas-mas-podem-prejudicar-sua-imagem-no-trabalho` | 6 Frases Educadas que Prejudicam sua Imagem no Trabalho | Manter/proteger | Conteúdo evergreen, específico e sem alteração aprovada. | Manter; avaliar somente em revisão editorial futura. |
| 12 | `transicao-de-carreira-aos-40-anos-passo-a-passo` | Transição de Carreira aos 40 Anos: 7 Passos e Modelo Pronto | Lote 3 — revisão específica | Tema aderente à carreira madura, mas requer leitura integral antes de escolher mudanças. | Preparar diagnóstico de clareza, exemplos e transição prática. |
| 13 | `como-preencher-perfil-na-gupy-para-passar-nos-testes` | Perfil na Gupy: 3 Modelos Prontos para Passar nos Testes | Lote 3 — revisão específica | A promessa de “passar nos testes” não deve ser mantida sem suporte verificável. | Revisar promessa, termos técnicos e limitações da orientação. |
| 14 | `como-estruturar-a-secao-de-habilidades-no-curriculo-para-passar-no-ats` | Habilidades no Currículo ATS: Modelo Pronto com 8 Itens | Lote 3 — revisão específica | Depende de explicação técnica confiável e linguagem acessível. | Revisar conteúdo e fontes antes de mudar termos ou título. |
| 15 | `curriculo-para-porteiro` | Currículo para Porteiro: 3 Modelos Prontos em PDF e CBO | Lote 2A publicado | Separação legal entre portaria e vigilância armada (Lei 7.102/83), eliminação de jargões de IA e FAQ corrigida. | Mudanças publicadas no DynamoDB e no registro. |
| 16 | `como-enviar-curriculo-pelo-whatsapp` | Currículo por WhatsApp: 7 Mensagens Prontas para Copiar | Lote 1 publicado | Modelos e instruções de envio foram revisados e validados. | Manter; acompanhar feedback dos leitores antes de novo ajuste. |
| 17 | `como-escolher-palavras-chave-da-vaga` | Palavras-Chave da Vaga no Currículo: Método em 5 Passos | Manter/proteger | Tema específico; não será transformado em artigo genérico sem nova proposta. | Manutenção futura, com foco em simplificar vocabulário se necessário. |
| 18 | `curriculo-mecanico-tecnico-manutencao` | Currículo Técnico de Manutenção: Modelo Pronto em 5 Passos | Lote 2C publicado | Distinção regulatória CFT/CRT (Lei 13.639/18), NR-12 e remoção de FAQ duplicada no corpo. | Mudanças publicadas no DynamoDB e no registro. |
| 19 | `curriculo-cuidador-de-idosos` | Currículo para Cuidador de Idosos: Modelo Pronto e Rotinas de Cuidado | Lote 2D publicado | Remoção de Termos ATS, adequação de requisitos e limites legais estritos com Enfermagem (Lei 7.498/86). | Mudanças publicadas no DynamoDB e no registro. |
| 20 | `curriculo-para-recepcionista` | Currículo para Recepcionista: Modelo Pronto em 5 Passos | Lote 3 — revisão específica | Pode precisar de exemplos por ambiente de trabalho, mas não há escopo aprovado. | Diagnosticar se clínica, hotel, empresa ou atendimento geral precisam de recortes. |
| 21 | `curriculo-operador-de-caixa` | Currículo de Operador de Caixa: Modelo Pronto em 5 Passos | Lote 2A publicado | Rotinas reais de frente de caixa, PDV, conciliação e eliminação de jargão de redação. | Mudanças publicadas no DynamoDB e no registro. |
| 22 | `como-descrever-atividades-no-curriculo` | Como Descrever Atividades no Currículo: Guia em 5 Passos | Lote 3 — revisão específica | Tema amplo; uma alteração deve preservar a intenção e evitar duplicação com artigos por profissão. | Definir papel no acervo e possíveis exemplos práticos antes de editar. |
| 23 | `como-resumir-muita-experiencia-no-curriculo` | Resumir Muita Experiência no Currículo: 3 Regras Práticas | Lote 3 — revisão específica | Tema relevante para leitores experientes, mas exige leitura de cobertura e exemplos atuais. | Revisar foco para trajetória longa sem mudar a promessa sem evidência. |
| 24 | `como-colocar-trabalho-autonomo-no-curriculo` | Bicos e Trabalho Autônomo no Currículo: 5 Modelos Prontos | Lote 1 publicado | Bicos, trabalho sem carteira e linguagem técnica foram reorganizados. | Manter; acompanhar dúvidas de leitores antes de novo ajuste. |
| 25 | `curriculo-para-transicao-de-carreira` | Currículo para Transição de Carreira: 3 Modelos de Objetivo | Lote 3 — revisão específica | Pode complementar a transição aos 40; antes de mexer é preciso evitar sobreposição. | Comparar intenção e conteúdo com o artigo de transição aos 40. |
| 26 | `curriculo-para-eletricista` | Currículo de Eletricista: 3 Modelos Prontos, CBO e NR-10 | Lote 2C publicado | Remoção de IA/data centers e termos ATS, responsabilidade técnica CFT e validade NR-10/NR-35. | Mudanças publicadas no DynamoDB e no registro. |
| 27 | `como-explicar-lacuna-no-curriculo` | Lacuna no Currículo: 5 Formas de Justificar sem se Expor | Lote 3 — revisão específica | A formulação pode aumentar ansiedade e precisa de revisão de tom. | Preparar proposta de linguagem respeitosa e exemplos honestos. |
| 28 | `curriculo-para-voltar-ao-mercado-de-trabalho` | Currículo para Voltar ao Mercado: Modelo após Anos Parado | Manter/proteger | Artigo já foi classificado como de intervenção baixa nas auditorias. | Manter; somente ajustes factuais ou de leitura. |
| 29 | `curriculo-para-motorista` | Currículo para Motorista com CNH e EAR: 3 Modelos Prontos | Lote 2C publicado | Separação estrita de CNH, EAR, categoria e tipo de veículo; silo editorial de caminhão; proteção LGPD. | Mudanças publicadas no DynamoDB e no registro. |
| 30 | `curriculo-com-ia` | Currículo com IA: 5 Prompts para Passar na Gupy e ATS | Lote 3 — revisão específica | Combina promessa de resultado, termos técnicos e conteúdo que muda rápido. | Revisar fontes, privacidade, linguagem e promessa antes de criar proposta. |
| 31 | `curriculo-para-servicos-gerais` | Currículo para Serviços Gerais: 3 Modelos Prontos em PDF | Lote 1 publicado | Objetivo, clareza de função e promessas técnicas foram revisados. | Manter; acompanhar feedback dos leitores antes de novo ajuste. |
| 32 | `curriculo-auxiliar-administrativo` | Currículo Auxiliar Administrativo: 3 Modelos Prontos em PDF | Lote 3 — revisão específica | Há hipótese de reforçar exemplos e objetivo, ainda sem decisão de mudança. | Fazer diagnóstico de intenção e exemplos antes de editar. |
| 33 | `como-passar-na-gupy-dicas-curriculo` | Como Passar na Gupy: 5 Dicas para Aumentar sua Aderência | Lote 3 — revisão específica | O título e termos exigem cuidado para não prometer aprovação em plataforma. | Revisar clareza, limites e fontes antes de mudar conteúdo. |
| 34 | `curriculo-para-profissionais-acima-de-50-anos` | Currículo 50+: Modelo Pronto de 1 Página para Baixar | Manter/proteger | É referência de proposta, tom e clareza para o público prioritário. | Proteger estrutura; só inserir link contextual ou ajuste factual comprovadamente útil. |

## Ordem de trabalho daqui em diante

1. **Lote 1 e Lote 2A concluídos e publicados.** 6 artigos operando em produção com registro sincronizado e cache ISR revalidado.
2. **Lote 2B (Fatos legais e privacidade):** 2 artigos com propostas prontas ([Propostas Detalhadas — Lote 2](propostas-lote-2-melhoria-editorial.md)), aguardando autorização de implementação.
3. **Lote 2C (Responsabilidades técnicas e segurança):** 3 artigos com propostas prontas, aguardando autorização de implementação.
4. **Lote 2D (Cuidado de idosos):** 1 artigo com proposta pronta em lote dedicado, aguardando autorização de implementação.
5. **Lote 3 (16 artigos):** Mantidos no inventário sem alteração definida.
6. **Manter/proteger (6 artigos):** Preservados sem alterações planejadas.

## Próxima decisão

Revisar e aprovar a implementação do **Lote 2B (Foto no Currículo e CNH no Currículo)** ou dos lotes subsequentes quando desejado. Nenhuma publicação subsequente será iniciada sem autorização explícita.

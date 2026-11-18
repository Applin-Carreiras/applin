# Plano de Otimização Editorial do Acervo

> **Status:** Lotes 1, 2A, 2B, 2C e 2D publicados em produção; Lote 2 100% concluído
> **Versão:** 1.4 — 18 de novembro de 2026
> **Fonte de decisão:** este documento e a [Matriz de Decisões — Acervo Editorial Ativo](matriz-decisoes-acervo-34.md) para a estratégia editorial; `AGENTS.md` e `.agents/seo.md` para regras técnicas e de publicação.

## Objetivo

Melhorar os artigos existentes para que trabalhadores maduros, pessoas em retorno ao mercado e profissionais de ocupações operacionais encontrem respostas claras, respeitosas e aplicáveis à própria situação.

O objetivo secundário é aumentar a descoberta orgânica. Dados do Google Search Console ajudam a identificar páginas que merecem atenção e a acompanhar mudanças publicadas, mas não determinam a redação isoladamente. Em um canal pequeno, variações de poucas impressões ou cliques não justificam uma alteração editorial por si só.

## O que este plano consolida

Foram preservados como material de referência:

- auditorias de 34 artigos em `C:\Users\GenildoBurgosBarros\Downloads\applin.com.br-Performance\auditoria-*.md`;
- histórico de capturas Playwright e análises na sessão `kiro-session-sess_31c46e0a-908a-4bfd-a583-f5eb8c54badf`;
- playbook anterior `.agents/editorial-issues/151-sprint-quick-wins-gsc.md`;
- posicionamento do portal em `docs/plano-pivot-editorial-economia-prateada.md`.

As auditorias registram a página que os leitores viam no momento da captura e são a melhor evidência disponível para estrutura, clareza e cobertura. Números, previsões de cliques e recomendações de agentes são hipóteses de apoio. Eles não são promessa de resultado nem substituem a revisão editorial.

## Decisões estratégicas fechadas

1. **Não adicionar 2027 em massa.** O ano só entra quando a informação muda anualmente, quando o artigo será revisado no ciclo seguinte e quando o benefício não perde clareza.
2. **Não aplicar limite rígido de caracteres.** Título e description devem ser claros e concisos, mas não serão aprovados ou rejeitados apenas pela contagem de caracteres.
3. **Não reescrever o acervo inteiro.** Cada alteração deve resolver um problema editorial identificado e preservar o que já ajuda o leitor.
4. **Não mudar a intenção de uma página apenas para perseguir uma expressão de busca.** Se uma nova intenção precisar de conteúdo próprio, ela será avaliada como pauta futura.
5. **Não tratar meta description como o snippet garantido.** Antes de mudá-la, confirmar a tag HTML publicada. A description deve resumir a página e ajudar a escolha do leitor.
6. **Não usar promessas sem prova.** Não incluir nem reforçar afirmações como “aprovado pela Gupy”, “aprovado por ATS” ou equivalentes sem evidência verificável e atual que sustente a frase.
7. **Não fazer poda, redirecionamento ou fusão neste plano.** Essas ações têm impacto permanente e ficam fora dos lotes de melhoria editorial. As podas e fusões relatadas em auditorias antigas não devem ser refeitas sem uma verificação separada.
8. **Não publicar automaticamente.** Todo lote terá revisão de conteúdo, validação técnica e aprovação explícita antes de alterar a fonte editorial.

## Padrão editorial para o Applin

Cada revisão deve passar por estas perguntas, nesta ordem:

1. A pessoa entende pelo título, em linguagem comum, se o artigo responde à dúvida dela?
2. A resposta útil aparece logo no começo, sem depender de conceitos técnicos?
3. O texto respeita quem tem experiência operacional, informal, madura ou sem vínculo formal, sem fazê-lo parecer menos qualificado?
4. Os exemplos ensinam o que escrever ou fazer, sem inventar experiência, números, certificados ou vínculos trabalhistas?
5. As seções seguem a dúvida natural do leitor: resposta direta, como fazer, modelos/exemplos, cuidados, erros comuns e próximos passos?
6. Título, H1, lead, H2, modelos e CTA prometem a mesma coisa?
7. As fontes e orientações legais/técnicas continuam válidas e são apresentadas sem exagerar a autoridade do portal?

A revisão privilegia frases diretas, exemplos reais de rotina, instruções que possam ser copiadas e adaptadas com honestidade e explicação de termos quando forem inevitáveis.

## Fila editorial consolidada

### Lote 1 — publicado em produção

O primeiro lote prioriza dúvidas diretamente ligadas à proposta editorial do Applin. A seleção considera a utilidade para o público e a existência de melhorias concretas já observadas no conteúdo. Os indicadores de busca são apenas sinal complementar.

| Artigo | Decisão | Escopo permitido | O que preservar | Risco |
|---|---|---|---|---|
| `/blog/curriculo-para-servicos-gerais` (#29) | Melhorar a ordem e a clareza, sem mudar o tema central | Trazer o objetivo profissional para o início; esclarecer a diferença entre serviços gerais e auxiliar de limpeza; tornar a explicação de CBO compreensível; ajustar o lead; revisar description somente após checar a tag real | Os três modelos, exemplos antes/depois, rotinas práticas, CTA de modelo e tom respeitoso | Baixo |
| `/blog/como-colocar-trabalho-autonomo-no-curriculo` (#43) | Tornar “bicos” e trabalho informal visíveis sem apagar “trabalho autônomo” | Resposta inicial com as três situações; subir a orientação sobre bicos; incluir FAQ sobre apresentar experiência sem carteira sem mentir; simplificar a explicação das diferenças entre bico, informalidade e autonomia | Modelos copiáveis, exemplos práticos, referências legítimas e explicação de experiência sem vínculo CLT | Moderado |
| `/blog/como-enviar-curriculo-pelo-whatsapp` (#44) | Fortalecer a execução prática no celular, mantendo o assunto atual | Modelos curtos de mensagem para vagas operacionais; checklist de envio seguro; instrução clara para enviar PDF; revisão de description somente após checar a tag real | Título atual, sete mensagens existentes, tutorial de envio e orientação de privacidade | Baixo |

### Título do artigo #43: hipótese para revisão editorial

O título atual usa uma promessa técnica que pode ser difícil de entender e exige prova: “5 Modelos que o ATS Aprova”. Antes de publicar, a revisão deve comparar estas opções com o H1 e o conteúdo final:

- manter o título atual, removendo apenas uma alegação sem comprovação;
- **Bicos e Trabalho Autônomo no Currículo: 5 Modelos**;
- **Como Colocar Bicos no Currículo: 5 Modelos Prontos**.

A escolha não será feita pela contagem de caracteres nem pela promessa de CTR. Ela dependerá de qual descrição corresponde melhor ao conteúdo que o artigo realmente entrega após a revisão. Não acrescentar o ano automaticamente.

### Lote 2A — publicado em produção (revisão editorial de menor risco)

| Artigo | Decisão | Escopo permitido | O que preservar | Risco |
|---|---|---|---|---|
| `/blog/curriculo-para-auxiliar-de-limpeza` (#2) | Unificar title sem "2026", eliminar termos de consultoria | Retirar "2026" do title; remover "fórmula sintática", "método STAR" e "robôs ATS"; diferenciar com Serviços Gerais; fontes oficiais (CBO 5143-20 e NR-6) | Exemplos de rotina de higienização, diluição, EPIs, modelos copiáveis | Baixo |
| `/blog/curriculo-operador-de-caixa` (#21) | Eliminar jargão de redação de IA e adiantar objetivo | Eliminar "Contexto e intenção de busca"; humanizar estrutura; antecipar modelos de objetivo; eliminar FAQ duplicada; fonte oficial CBO 4211-25 | Rotinas reais de frente de caixa, PDV, conciliação, sangria e atendimento | Baixo |
| `/blog/curriculo-para-porteiro` (#15) | Diferenciação legal estrita com vigilância armada e limpeza de jargões | Eliminar "Contexto e intenção de busca" e "CTA"; separar portaria de vigilância armada com base na Lei 7.102/83; eliminar FAQ duplicada; fontes oficiais CBO 5174-10/15 e Lei 7.102/83 | Rotinas de CFTV, escalas 12x36, controle de acesso e discrição | Baixo |

### Lote 2 (2A, 2B, 2C e 2D) — publicado em produção

O Lote 2 foi totalmente implementado, validado e publicado em produção, contemplando os 9 artigos:
- **Lote 2A (Revisão editorial de menor risco):** `/blog/curriculo-para-auxiliar-de-limpeza` (#2), `/blog/curriculo-operador-de-caixa` (#21) e `/blog/curriculo-para-porteiro` (#15).
- **Lote 2B (Fatos legais e privacidade):** `/blog/foto-no-curriculo-e-obrigatorio` (#1) e `/blog/como-colocar-cnh-no-curriculo` (#6).
- **Lote 2C (Responsabilidades técnicas e segurança):** `/blog/curriculo-mecanico-tecnico-manutencao` (#18), `/blog/curriculo-para-eletricista` (#26) e `/blog/curriculo-para-motorista` (#29).
- **Lote 2D (Cuidado de idosos):** `/blog/curriculo-cuidador-de-idosos` (#19).

As propostas detalhadas e fundamentações jurídicas permanecem registradas em [Propostas Detalhadas — Lote 2](propostas-lote-2-melhoria-editorial.md) e na [Matriz de Decisões — Acervo Editorial Ativo](matriz-decisoes-acervo-34.md).

## Mudanças que este plano rejeita

- Trocar “resultados sem números” por “sem experiência corporativa” no artigo #38.
- Inserir ano em H1, H2, titles e descriptions como padrão do acervo.
- Aplicar de uma só vez descriptions padronizadas entre 130 e 155 caracteres.
- Alterar a homepage por variações pequenas de uma amostra reduzida.
- Presumir que uma posição média do GSC prova qualidade, intenção ou potencial de clique.
- Estimar crescimentos de cliques como resultado esperado sem registrar premissas e período.
- Usar poda como tática de “crawl budget” para um lote editorial sem análise específica da URL, de links e de redirecionamentos.

## Método de execução de um lote

1. **Ler o artigo no ambiente publicado e na fonte editorial.** Conferir título, H1, lead, H2, FAQ, modelos, links e fontes.
2. **Confirmar a metadata publicada.** Registrar `<title>`, `<meta name="description">`, canonical e data exibida antes de qualquer proposta.
3. **Redigir uma proposta fechada por URL.** A proposta deve mostrar o texto atual, o texto sugerido, a justificativa editorial, o conteúdo preservado e o risco.
4. **Revisar com o checklist editorial.** Verificar que não há fatos inventados, promessas de aprovação, linguagem técnica dispensável ou mudança indevida de intenção.
5. **Aprovar explicitamente o lote.** Nenhuma fonte editorial, DynamoDB ou página publicada é alterada antes disso.
6. **Publicar pela esteira oficial.** Usar a fonte de conteúdo e os scripts previstos por `AGENTS.md`; nunca editar `src/lib/editorial/registry.generated.ts` manualmente.
7. **Executar os validadores.** Para mudanças editoriais: `npm run blog:sync -- --check`, `npm run blog:validate`, `npm run validate:links`, `npm run validate:redirects`, `npm test`, `npm run typecheck` e `npm run lint`.
8. **Revalidar depois da publicação.** Usar o script de revalidação do repositório, que o responsável confirmou estar operacional, somente após as mudanças aprovadas estarem publicadas.
9. **Verificar a página pública.** Confirmar conteúdo, links, metadata e leitura em tela pequena. O acompanhamento posterior de GSC é observacional; não determina uma reversão apressada.

## Critério de aceite editorial

Um lote está pronto somente quando cada artigo:

- responde à dúvida principal no início;
- usa termos que o público entende ou explica os termos necessários;
- preserva exemplos e orientações úteis já existentes;
- não inventa experiências, métricas, vínculos, validações de ATS ou resultados;
- mantém coerência entre title, H1, lead, H2 e CTA;
- contém referências oficiais válidas quando faz afirmações legais ou regulatórias;
- passa a verificação técnica e é conferido publicado.

## Próxima decisão única

Com a conclusão e publicação dos Lotes 1 e 2 (12 artigos atualizados), os próximos 16 artigos do acervo ativo estão agrupados no **Lote 3 (revisão específica)** na [Matriz de Decisões — Acervo Editorial Ativo](matriz-decisoes-acervo-34.md).

**Aprovar o início do diagnóstico e elaboração de propostas para os artigos do Lote 3.**
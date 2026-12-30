# Applin 3.0 — Transição da análise de currículo

O portal prioriza aquisição orgânica e relacionamento com leitores. A fase 3 integra o analisador ao catálogo e à captação editorial voluntária na branch de desenvolvimento. A validação final e a aprovação para publicação permanecem pendentes.

## Fase 1 — Desacoplamento comercial

Branch nos dois repositórios `refactor/desacoplar-analise-comercial`, com destino a `developer`. Bases verificadas em 30/12/2026: `applin` em `670ccfc` e `applin-api` em `b908a1a`.

- [x] Preservar a página e o layout em `src/app/_funnel`, pasta privada do App Router. A URL comercial nunca foi publicada. Não há redirecionamento para ela, página de espera ou regra específica de indexação.
- [x] Remover o serviço do catálogo de navegação, o widget global, a oferta no hub e o cartão pago dos artigos. Restaurar o posicionamento do botão de voltar ao topo e os próximos passos originais do gerador ATS.
- [x] Remover referências comerciais do sitemap, das regras de redirecionamento e dos textos públicos. Manter as rotas históricas exatas `/servicos` e `/servicos/retorno` para a home e `/reembolso` para os termos. Não reintroduzir uma regra genérica para qualquer subrota.
- [x] Preservar ferramentas gratuitas, newsletter, autenticação, salvos, recomendações de artigos e utilitários compartilhados do diretório `funnel`.
- [x] Bloquear novas operações e lembretes comerciais na API. [PR da API #21](https://github.com/Applin-Carreiras/applin-api/pull/21), commit `37be708`.

### Evidências

- API: `npm.cmd run verify` passou com verificação de tipos e 82 testes em 20 arquivos. A cobertura inclui bloqueio antes do acesso ao repositório, retomada por configuração, simulação Pix, lembretes, webhooks e recuperação de pedidos pagos.
- Os dois próximos passos do gerador retornaram HTTP 200 direto com canonical próprio em `/ferramentas/gerador-mensagem-whatsapp` e `/blog/estados-que-mais-contratam-45-mais`.
- Frontend: verificação de tipos, lint e validação de redirects passaram. Build local de produção concluído com 107 páginas estáticas. Sem referência à landing nos manifestos de rotas ou nos arquivos JavaScript e HTML públicos gerados.
- Testes de regressão do portal: 782 passaram em 129 arquivos na repetição completa com `npm.cmd test -- --pool=threads --maxWorkers=3 --minWorkers=1`. A primeira rodada de `verify` falhou apenas no teste de `robots.txt` por CRLF. Para repetir, foi usado o arquivo LF do Git e depois restaurado o formato local original. Nenhuma mudança no robots ou no teste foi incluída.
- Servidor local do build: `/analise` e `/servicos/analisar-curriculo` retornaram 404 sem redirecionamento. `/servicos` e `/servicos/retorno` retornaram 301 para a home. Responderam 200 a home, o catálogo com newsletter, o gerador ATS, o artigo sobre envio de currículo pelo WhatsApp, a política de privacidade, os termos e o sitemap.
- As verificações usam os scripts disponíveis na branch. O pacote do frontend não contém `blog:sync`, `blog:validate` ou `validate:links`. Nenhum conteúdo editorial foi gravado.

### Retomada comercial

O bloqueio padrão na API é reversível. A variável `CV_ANALYSIS_COMMERCIAL_ENABLED` exige o valor literal `true`. O cron de lembretes requer também `FOLLOWUP_CRON_ENABLED=true`. Preservar ambos desligados durante a pausa. O bloqueio não revoga URLs assinadas nem cobranças anteriores. Webhooks, filas, entregas, recuperação e módulos editoriais mantêm seus contratos.

Antes de qualquer publicação, conferir pedidos pendentes e links de retorno. A rota de recuperação visual está isolada com o serviço. Em uma futura retomada autorizada, validar primeiro em homologação, voltar a registrar o grupo de rotas, revisar catálogo, termos, política de privacidade, links de e-mail, sitemap e chamadas pertinentes. Testar o fluxo completo com pagamentos de teste antes de reativar a entrada pública. Consultar o README da API. Para interromper novas operações, retornar a flag a `false`.

## Fase 2 — Analisador de currículo gratuito

Mesmo repositório e branch do portal da fase 1. Nenhuma alteração adicional na API.

- [x] Servir `/ferramentas/analisador-curriculo` via página dinâmica de ferramentas. A definição é resolvida por slug, fora da lista pública até a fase 3.
- [x] Extrair sinais do diagnóstico anterior para `resumeSignals.ts`. Reutilizar a leitura local de PDF e DOCX do gerador, até 5 MB, e aceitar texto colado. Recusar texto insuficiente ou acima de 100 mil caracteres. Oferecer alternativas para documentos ilegíveis.
- [x] Apresentar o resultado integral, os pontos positivos, os ajustes prioritários e os demais pontos de atenção. Permitir comparação opcional com uma vaga, impressão e reinício. Sem cadastro, IA, upload, armazenamento persistente ou pagamento.
- [x] Validar cenários fictícios de primeiro emprego, profissional 45+, trabalho operacional e autônomo. O relatório mostra verificações textuais, sem prever contratação ou aprovação em ATS.

### Metodologia

Cada verificação contribui igualmente dentro de sua dimensão. Os pesos editoriais são leitura do texto (20), contato (15), organização (20), experiência e atividades (20), formação e habilidades (15) e clareza (10). O índice é a média ponderada das frações atendidas multiplicada por 100 e arredondada. Para indícios de primeiro emprego, a experiência é excluída e a soma dos pesos aplicáveis passa a 80. A comparação de palavras inteiras com a vaga ignora caixa e acentos e não altera a nota.

A análise reconhece padrões no texto, sem OCR, interpretação semântica ou inspeção visual do documento. Uma informação não reconhecida pode estar presente em outro formato.

### Verificação da fase 2

- `npm.cmd run verify` passou em 30/12/2026 com typecheck, lint, redirects e 797 testes em 131 arquivos, incluindo 15 testes novos. Foi usado temporariamente o formato LF versionado de robots.txt, restaurando CRLF ao final. Build de produção concluído com 107 páginas pré-geradas e o analisador resolvido sob demanda.
- No Chrome com o build local, a rota retornou 200. PDF e DOCX fictícios equivalentes tiveram o mesmo resultado. Foram testados texto com vaga, reinício, impressão em PDF, arquivos vazios, corrompidos, acima de 5 MB e PDF sem texto selecionável.
- O teste local bloqueou tráfego externo e a API comercial. Nenhuma chamada ao funil, requisição de escrita ou transmissão dos marcadores fictícios foi observada. O relatório usa máscara para Clarity e exclusão para PostHog. A verificação com rastreadores ativos continua na fase 4.
- A grade do rodapé compartilhado estourava a largura em tablet. Após ajuste das colunas e da quebra de palavras, o resultado não teve rolagem horizontal em 320, 360, 390, 768 e 1440 px.

## Fase 3 — Integração editorial e relacionamento

- [x] Registrar o analisador em `EDITORIAL_TOOLS`, preservando os quatro destaques da home. O gerador recomenda a revisão após o download e mantém a mensagem para WhatsApp. Depois do diagnóstico, o analisador oferece o gerador e o guia de PDF legível.
- [x] Usar a recomendação existente no final dos guias de revisão, com exceções por intenção e sem repetir o destino quando já citado no corpo. Nenhum artigo foi republicado.
- [x] **P0 — SEO.** Título, descrição, canonical, conteúdo explicativo, nove perguntas, WebApplication gratuita, WebPage, BreadcrumbList, FAQPage e sitemap de ferramentas. As entidades verificadas são [currículo](https://www.wikidata.org/wiki/Q186649) e [sistema de triagem](https://www.wikidata.org/wiki/Q4781462).
- [x] **P0 — Relacionamento.** O formulário de atualizações fica após o resultado e fora da impressão. A inscrição é uma ação separada, com e-mail digitado pelo leitor, sem preenchimento a partir do currículo. A origem é `sourceSlug=analisador-curriculo`, `sourcePageType=tool`, `leadIntent=tools_updates`. Sem fila local, informações do documento, nota, vaga, identificação de WhatsApp ou dados de navegação. Uma falha mantém o resultado acessível.

### Evidências e limites

- `npm.cmd run verify` passou em tipos, lint e redirects. O Vitest passou em 807 dos 808 testes na rodada completa. O teste de geração de DOCX e PDF excedeu 5 segundos com a suíte paralela e passou isoladamente em 1,66 segundo com o mesmo limite. Para a suíte, foi usado temporariamente o LF versionado de robots.txt, com restauração de CRLF. O build de produção atualizado fica para a fase 4.
- Teste local de contrato entre o cliente e a rota real do Worker em memória, com repositório e remetente simulados. A primeira inscrição retornou 201, a repetição 200, com o mesmo identificador, uma reserva de contato e uma chamada simulada de boas-vindas. A recusa de consentimento não disparou requisição.
- Chrome em localhost com resposta de inscrição interceptada. O campo apareceu vazio após o diagnóstico. HTTP 503 preservou a análise e permitiu nova tentativa com sucesso. O corpo enviado não continha os marcadores fictícios do currículo e da vaga. A página exibiu o canonical correto, três níveis de breadcrumb e nove perguntas no schema. Catálogo e guia pilar responderam 200, com um link cada para a ferramenta. O sitemap de ferramentas respondeu 200 e incluiu a URL.
- A configuração local do Next encaminha POST em `/api/leads` ao Worker de desenvolvimento configurado por `FUNNEL_DEV_PROXY_TARGET` ou à homologação. Para testes isolados, usar o Worker local com repositório e envio simulados.
- **Antes da produção**, validar roteamento de `/api/leads` e `/api/leads/*` para cadastro e descadastro. Em `applin-api/wrangler.jsonc`, essas rotas constam em staging, mas a seção de produção só declara `/api/funil/*`. Confirmar também acesso à tabela editorial, segredo de descadastro e entrega de e-mail. Nenhuma operação real em produção foi realizada.

## Próximas fases — fora desta entrega

4. **Validação completa.** Testar 320, 360, 390, 768 e 1440 px, acessibilidade, desempenho, rede, privacidade, Clarity, monitoramento, indisponibilidade da API comercial e build.
5. **Aprovação humana.** Entregar evidências visuais, resultados e limitações por repositório. Não promover para produção nem solicitar indexação sem autorização.

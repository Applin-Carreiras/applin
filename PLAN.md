# Applin 3.0 — Transição da análise de currículo

O portal prioriza aquisição orgânica e relacionamento com leitores. O analisador gratuito integra o catálogo e oferece inscrição editorial voluntária. A fase 4 documenta a validação local. A aprovação humana e a verificação da infraestrutura de leads em produção permanecem pendentes.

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

## Fase 4 — Validação local em 30/12/2026

Amostra do portal `7605a2c` (inclui `5260ebe`) e API `37be708`. O teste usou uma cópia do Git com dependências já instaladas, sem interferir no servidor em uso. As edições simultâneas em `BlogArticleLayout` e seu teste ficaram fora da amostra.

### Verificações

- `npm.cmd run build` gerou 108 páginas estáticas. `npm.cmd run verify` passou em tipos, lint e redirects. O Vitest passou em 808 de 809 testes na primeira rodada. A extração no Windows converteu `public/robots.txt` para CRLF e a asserção espera LF. A cópia isolada recebeu os bytes do Git após confirmação de que só diferiam as quebras de linha. A repetição com `npm.cmd test -- --pool=threads --maxWorkers=3 --minWorkers=1` passou nos 809 testes em 132 arquivos. O robots.txt do checkout e a asserção permaneceram intactos. Na API, `npm.cmd run verify` passou com 82 testes em 20 arquivos.
- `validate:news-seo` passou nas 21 notícias do sitemap servido pelo build local. `validate:env` acusou ausência das variáveis na cópia isolada e passou com o ambiente local carregado pelo Next. Isso verifica formato e presença, sem testar credenciais de produção. Os três scripts ausentes indicados na fase 1 continuam indisponíveis.
- A ferramenta respondeu 200 com canonical próprio em `https://applin.com.br/ferramentas/analisador-curriculo`, `index, follow`, WebApplication sem oferta, breadcrumb de três níveis e FAQ com nove itens. O índice aponta uma vez para o sitemap de ferramentas, que contém a URL uma vez. Catálogo e guia de alternativa ao Canva têm um link cada. Gerador ATS, home, termos e privacidade responderam 200.
- As duas URLs comerciais da fase 1 seguem em 404 direto. Os três redirecionamentos históricos mantêm os destinos previstos. A busca pela rota paga e pelas chamadas comerciais antigas nos arquivos JS e HTML gerados e nas respostas amostradas não encontrou ocorrências.

### Navegador e acessibilidade

Chrome local, com API comercial bloqueada. Nas cinco larguras, o teclado permitiu preencher o currículo, comparar a vaga e obter o resultado com foco no título visível. Sem rolagem horizontal ou erros de página. O axe-core não apontou violações na região principal antes ou depois da análise (10 verificações automáticas WCAG A/AA até 2.2). Leitores de tela e dispositivos físicos ficaram fora do teste.

| Largura | LCP local | CLS inicial | Enter até exibir o relatório |
| --- | ---: | ---: | ---: |
| 320 px | 348 ms | 0 | 80 ms |
| 360 px | 1.108 ms | 0 | 75 ms |
| 390 px | 392 ms | 0 | 49 ms |
| 768 px | 720 ms | 0 | 70 ms |
| 1440 px | 440 ms | 0 | 63 ms |

Uma execução por largura em localhost, sem limitação de rede e com recursos externos bloqueados. As medições servem para verificar o fluxo local. PDF e DOCX com o mesmo conteúdo produziram o mesmo resultado. Arquivo vazio, corrompido, acima de 5 MB e PDF sem texto exibiram orientação de recuperação. A impressão excluiu a inscrição.

### Privacidade e relacionamento

- Texto, PDF e DOCX fictícios funcionaram sem chamadas comerciais ou envio do documento. A inspeção incluiu requisições, console, URL e armazenamento local. Não apareceram os marcadores de nome, telefone, e-mail do currículo, arquivo ou vaga. Não foi identificado SDK dedicado de captura de exceções no código examinado.
- Em uma rodada separada, scripts do Clarity 0.8.78 e PostHog rodaram com tráfego interceptado localmente. Os lotes do Clarity incluíram a mudança para o relatório, sem os marcadores pessoais. PostHog com captura automática e gravação desativadas. A fila local do Google Analytics continha apenas inicialização e configuração. O carregamento externo do Google e o recebimento nos painéis dos provedores não foram testados.
- O e-mail começou vazio. O POST opcional para `/api/leads` enviou apenas o e-mail digitado, origem `analisador-curriculo`, tipo de página, intenção, variante e preferências de consentimento. Resposta simulada 201 exibiu confirmação. Em cinco simulações de 503, o relatório permaneceu disponível e foi possível reiniciar. Em uma sessão adicional com toque emulado a 390 px, a segunda tentativa após 503 recebeu 201 e o relatório foi preservado. O teste do Worker em memória consta na fase 3.
- **Pendente antes de publicar** — confirmar o roteamento de cadastro e descadastro, a persistência e a entrega descritos na fase 3. Nenhum lead real foi criado. Sem merge, deploy ou solicitação de indexação.

## Fase 5 — Aprovação humana pendente

Entregar evidências visuais, resultados e limitações por repositório. Não promover para produção nem solicitar indexação sem autorização.

### Parecer de homologação em 30/12/2026

A revisão humana dos três PDFs revelou que a descrição de trabalho por conta própria da Célia era recusada. A correção em `af9a713` alterou `analyzeResume.ts` e seu teste. O motor retornou 100 para Marta, 91 para Davi e 47 para Célia. Os 14 testes do módulo passaram após a correção. A suíte completa e o build registrados acima correspondem à versão anterior.

Os PRs [portal #288](https://github.com/Applin-Carreiras/applin/pull/288/files) e [API #21](https://github.com/Applin-Carreiras/applin-api/pull/21/files) reúnem os arquivos para revisão em developer. O ZIP local da fase 4 contém as capturas em desktop e mobile. A retomada comercial está documentada na fase 1.

O endereço do analisador em dev respondeu 404. O POST vazio na rota de leads em dev retornou 400 por falta de consentimento. Para o aceite final, homologar a versão corrigida, cadastrar um endereço de teste autorizado, verificar origem e consentimento persistidos, repetir a inscrição e validar recebimento e descadastro. A publicação aguarda essas evidências e a aprovação humana.

# Applin 3.0 — Transição da análise de currículo

O portal prioriza aquisição orgânica e relacionamento com leitores. O trabalho atual termina na fase 1. O analisador gratuito e a captação específica para essa ferramenta dependem das fases seguintes.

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

## Próximas fases — fora desta entrega

2. **Ferramenta gratuita.** Reaproveitar o parser e o diagnóstico local em `/ferramentas/analisador-curriculo`. Resultado completo sem IA, cadastro, upload ou cobrança. Validar pontuação, exceções e perfis diversos sem prever contratação.
3. **Integração editorial e relacionamento.** Registrar no catálogo segundo a skill `applin-editorial-tools`. SEO técnico e captura opcional após o resultado são P0. Validar `/api/leads` com origem `analisador-curriculo`, consentimento e falhas isoladas.
4. **Validação completa.** Testar 320, 360, 390, 768 e 1440 px, acessibilidade, desempenho, rede, privacidade, Clarity, monitoramento, indisponibilidade da API comercial e build.
5. **Aprovação humana.** Entregar evidências visuais, resultados e limitações por repositório. Não promover para produção nem solicitar indexação sem autorização.

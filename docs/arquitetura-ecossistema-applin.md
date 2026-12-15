# Arquitetura do Ecossistema Applin

> Documento-mãe arquitetural do portal Applin (https://applin.com.br).
> Descreve os limites entre os repositórios, contratos de integração, fluxos
> de dados/publicação e decisões que devem permanecer estáveis.
>
> Estado documentado: 30 de novembro de 2026. Comandos, secrets e
> troubleshooting permanecem nos AGENTS.md, READMEs, skills e workflows de
> cada repositório.

## 1. Visão arquitetural

O Applin é uma plataforma editorial e de dados distribuída em três
repositórios, separando produção, publicação e leitura:

| Repositório | Responsabilidade | Runtime | Saídas |
| :--- | :--- | :--- | :--- |
| applin-dados | Coleta, normalização, curadoria e Gold | Python 3.12, APIs e BigQuery | s3://<bucket>/dados/* e triggers |
| applin-editorial | Validação, mídia, publicação, feeds, Stories, podcast e CDN | Node.js, AWS SDK, sharp, Actions | DynamoDB, S3/CDN, revalidação e indexação |
| applin | Portal, renderização, SEO, ferramentas, autenticação e BFF | Next.js 16, React 19, Cloudflare Workers (OpenNext) | HTML/AMP, APIs e páginas ISR |

~~~mermaid
flowchart LR
  D[applin-dados\nBronze → Silver → Gold] -->|dados/* + triggers| S3[(AWS S3)]
  E[applin-editorial\nInbox → publicação] -->|projeções| S3
  E --> DB[(DynamoDB)]
  S3 --> CF[Cloudflare Worker\ncdn.applin.com.br]
  DB --> APP[applin\nNext.js / Cloudflare Workers]
  CF --> APP
  E -->|IndexNow / GSC| I[Buscadores]
~~~

### Princípios

- Produção e processamento pesado ficam fora do frontend.
- O frontend lê projeções públicas; não publica artigos nem edita Gold.
- Conteúdo publicado não depende de rebuild do Next.js.
- Contratos compartilhados são APIs versionadas.
- Dados analíticos e decisão editorial são etapas diferentes.
- Prefixos de trabalho, revisão e gatilho são privados na borda.

## 2. Responsabilidade por repositório

### applin-dados

É o produto de dados do ecossistema:

~~~text
fontes públicas / BigQuery
  → 02_dados_brutos (Bronze)
  → 03_dados_tratados (Silver)
  → 04_gold_api (Gold)
  → S3 /dados/
  → revalidação ISR + editorial/triggers/
~~~

Coleta CAGED, IBGE/PNAD, BCB, Google Trends, Querido Diário, RSS e vagas;
preserva dados crus; normaliza séries por código IBGE; aplica frescor e
triagem; gera JSONs, catálogos e gráficos; publica exclusivamente a Gold em
/dados/; e emite triggers para estudos frescos.

O repositório não define URL canônica, rota pública ou data de publicação.
Essas decisões pertencem ao applin-editorial.

### applin-editorial

É a esteira editorial e proprietária da borda CDN. Cria, valida, salva e
publica artigos/notícias; processa inboxes; mantém revisões e estado no
DynamoDB; processa mídia; materializa payloads e índices; sincroniza feeds,
Web Stories e podcast; mantém o Worker; e dispara revalidação, IndexNow e GSC.

| Workflow | Frequência | Função |
| :--- | :--- | :--- |
| editorial-ci.yml | push/PR | typecheck e testes |
| process-inbox.yml | a cada 2 horas | artigos, Web Stories e podcast |
| sync-editorial-feeds.yml | duas vezes ao dia | indicadores, vídeos e mais lidos |

### applin

É a camada pública: renderiza conteúdo e ferramentas; converte AST em HTML;
agrega CDN, dados e estado transacional; fornece autenticação, perfil,
salvos, comentários e leads; executa SEO, sitemaps, RSS, AMP e redirects; e
usa ISR e fallback local para resiliência.

O frontend não deve conter publicação manual, migração SQL editorial ou JSON
de conteúdo mantido à mão.

## 3. Contratos e fontes de verdade

O contrato canônico entre applin-editorial e applin é
contracts/editorial-cdn.contract.json, mantido nos dois repositórios e
validado por testes de conformidade. Alteração de prefixo, entidade ou enum
exige atualização coordenada.

| Domínio | Fonte de escrita | Projeção pública | Consumidor |
| :--- | :--- | :--- | :--- |
| Artigos publicados | DynamoDB editorial | editorial/index.json + payload hash | applin |
| Rascunhos/revisões | DynamoDB e S3 privado | nenhuma | CLI editorial |
| Dados analíticos | Gold versionada | /dados/* | portal e automações |
| Indicadores/vídeos/mais lidos | applin-editorial | /editorial/*.json | portal |
| Triggers de notícia | manifesto e Gold | editorial/triggers/* privado | processador de inbox |
| Web Stories | estado editorial + S3 | web-stories/index.json + payload | portal AMP |
| Podcast | catálogo e arquivos S3 | RSS/XML + catálogo JSON | portal e plataformas |
| Usuários/salvos/comentários | DynamoDB | APIs BFF | leitor autenticado |

## 4. Barramento S3 e contrato CDN

O bucket gb-core-blog-images-public-prod-genildoburgos, em us-east-2, é
armazenamento de mídia e barramento de projeções. O domínio público é
https://cdn.applin.com.br.

### Prefixos públicos

| Prefixo | Conteúdo | Produtor |
| :--- | :--- | :--- |
| editorial/index.json | índice de artigos/notícias publicados | editorial |
| editorial/published/<slug>.<hash8>.json | payload editorial imutável | editorial |
| editorial/indicators.json | indicadores econômicos/trabalhistas | editorial |
| editorial/videos.json | vídeos e Shorts | editorial |
| editorial/most-read.json | ranking “Em Alta” | editorial |
| web-stories/index.json e published/* | catálogo e payloads AMP | editorial |
| podcast/feed.xml, rss.xml, episodes.json | podcast Applin Lê | editorial |
| dados/* | Gold, gráficos e vagas | dados |
| blog/*, brand/* | mídia processada | editorial |

### Prefixos privados

O Worker responde 403 e evita cache público para:

~~~text
editorial/inbox/       editorial/drafts/
editorial/revisions/   editorial/triggers/
web-stories/inbox/     web-stories/drafts/
web-stories/revisions/ podcast/inbox/
~~~

Payloads publicados usam slug.hash8.json: uma alteração cria novo objeto e
evita cache obsoleto. O índice é o ponteiro mutável e é atualizado com ETag,
If-Match e retry em 412 PreconditionFailed.

## 5. Fluxo editorial ponta a ponta

~~~mermaid
sequenceDiagram
  participant A as Editor/Automação
  participant I as S3 Inbox
  participant W as GitHub Actions
  participant E as applin-editorial
  participant D as DynamoDB
  participant C as S3/CDN
  participant CFW as Cloudflare Workers (applin-web)
  participant B as Buscadores
  A->>I: grava payload privado
  W->>I: lê inbox a cada 2h
  W->>E: valida e processa
  E->>D: estado e revisão
  E->>C: payload hash + índice
  E->>CFW: POST /api/revalidate
  E->>B: IndexNow e sitemaps/GSC
  CFW->>C: lê projeção publicada
~~~

O fluxo manual usa as CLIs editoriais; o autônomo usa os mesmos validadores e
publicadores através de editorial/inbox/, web-stories/inbox/ e podcast/inbox/.
Estados conceituais:

~~~text
inbox → validated → draft → published
                         ↘ revision/audit
~~~

Falha de validação não promove o item. Falha de revalidação ou indexação deve
ser observável e reexecutável sem duplicar a publicação.

## 6. Dados: Medallion, curadoria e triggers

- Bronze (02_dados_brutos/): cópia imutável da fonte e data de coleta.
- Silver (03_dados_tratados/): normalização, código IBGE, registro_id e
  controle temporal.
- Gold (04_gold_api/): JSONs leves, manifesto, gráficos, catálogos e pacotes
  para automação.

Os registros distinguem periodo_referencia, coletado_em,
valido_para_noticia_ate e status_frescor: fresco_noticia_rapida,
evergreen_digital_pr ou expirado_revalidar.

RSS e Querido Diário passam por elegibilidade antes do score:

~~~text
approved → Gold/catalogável
review   → permanece para revisão
rejected → não chega ao catálogo editorial
~~~

editorialSuggestion.section é apenas sugestão. Canonical, rota e data de
publicação pertencem ao editorial. A curadoria preserva evidência, motivo e
data original, evita duplicação e não revive itens fora da janela de frescor.

Após a Gold, pos_publicacao_applin.py revalida tags de dados, identifica
estudos frescos, grava editorial/triggers/<estudo_id>.json com no-store,
evita repetir o mesmo período e atualiza triggers/index.json.

### Domínio de vagas

~~~text
fontes de vagas
  → Silver normalizada
  → dados/vagas/index.json
  → dados/vagas/vagas_ativas.json
  → dados/vagas/cargos/<slug>.json
~~~

O publicador remove cargos órfãos no S3 quando eles deixam de existir na Gold
local, sem tocar nos demais prefixos de dados.

## 7. Runtime do portal

Para editorial publicado, a ordem operacional é:

1. CDN pública, caminho normal de produção;
2. DynamoDB como fallback ou quando configurado como fonte preferencial;
3. registry.generated.ts, snapshot gerado para operação offline.

O fallback não é uma segunda fonte de publicação. O Next.js cuida de Server
Components, AST, ISR, /api/revalidate, JSON-LD, sitemaps, RSS, redirects,
AMP, agregação server-side e APIs BFF autenticadas.

### Taxonomia editorial oficial

~~~text
carreira
mercado-e-dados
oficios-e-curriculo
maturidade-50
negocios-e-mei
direitos-e-dinheiro
~~~

Artigos novos carregam section. Mapeamentos legados são temporários e não
devem criar uma segunda taxonomia pública.

## 8. Persistência, identidade e segurança

O DynamoDB mantém ARTICLE#<slug>, REVISION#<slug>, WEB_STORY#<slug>,
USER#<userId>, SAVED#<slug>, tokens OTP/magic link, COMMENT#<id>, leads e
dados intermediários de “Em Alta”.

O portal usa OTP via SES, magic link e Google Identity Services. Comentários
são moderados, persistidos e podem participar do JSON-LD e da revalidação.

O Cloudflare Worker bloqueia prefixos internos com 403; usa TTL curto para
índices/feeds e longo para payloads imutáveis; impede cache negativo de
4xx/5xx; injeta CORS, Timing-Allow-Origin e nosniff; e restringe o acesso
público às projeções previstas no contrato.

Secrets de AWS, DynamoDB, revalidação, IndexNow e GSC ficam somente em CI/Cloudflare Workers Secrets.

## 9. Ambientes, descoberta e invariantes

| Ambiente | Branch | Uso |
| :--- | :--- | :--- |
| Produção | main | applin.com.br |
| Homologação | developer | dev.applin.com.br / web.applin.com.br |
| Local | — | desenvolvimento e testes |

Uma publicação válida deve atualizar o CDN, chamar /api/revalidate, purgar
tags/rotas, notificar IndexNow e atualizar/submeter sitemaps quando aplicável.

Regras normativas:

1. applin não publica conteúdo nem altera a Gold.
2. /editorial/* pertence ao editorial; /dados/*, aos dados.
3. Inbox, drafts, revisions e triggers não são públicos.
4. Payloads publicados são imutáveis e endereçados por hash.
5. Índices usam controle otimista e podem ser reprocessados.
6. Gold evidencia e sugere; editorial decide e publica.
7. Publicação não exige rebuild.
8. Mudança de contrato exige sincronização e testes entre repos.
9. Dado fresco não pode gerar notícia velha ou duplicada.
10. Arquivos gerados, como registry.generated.ts, não são editados à mão.

## 10. Validação e evolução

Validações mínimas:

- testes do contrato CDN em applin e applin-editorial;
- testes do Cloudflare Worker;
- typecheck e testes da esteira editorial;
- validação de links, redirects e SEO do portal;
- testes de curadoria e vagas em applin-dados;
- dry-run para operações manuais;
- conferência de workflows, comandos e prefixos documentados.

Toda mudança que atravesse repositórios deve registrar contrato afetado,
produtor/consumidores, compatibilidade, migração/backfill e teste ponta a ponta.

Detalhes operacionais ficam em:

- applin/AGENTS.md e docs/configuracao-ambiente.md;
- applin-editorial/AGENTS.md e .github/workflows/;
- applin-dados/README.md e 00_arquitetura_e_schemas/.

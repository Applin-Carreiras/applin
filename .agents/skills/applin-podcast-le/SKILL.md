---
name: applin-podcast-le
description: Master skill e guia definitivo de engenharia de podcast, infraestrutura de Feed RSS proprietário no S3/Cloudflare CDN, Audio SEO (ASO), distribuição multicanal (Spotify, Amazon Music/Alexa, Apple Podcasts) e flywheel editorial com o Blog Applin.
---

# Applin Lê: Master Skill de Podcast, Infraestrutura RSS & Flywheel Editorial

Este documento é a **especificação técnica, arquitetural, editorial e estratégica definitiva** para o ecossistema de áudio **"Applin Lê"** — o podcast oficial de empregabilidade, carreira e orientação profissional do portal Applin (`https://applin.com.br`).

Qualquer agente de IA, produtor de conteúdo ou engenheiro editorial encarregado de roteirizar, codificar áudios, hospedar no S3, manter o Feed RSS e integrar episódios de áudio deve seguir estritamente as diretrizes deste manual.

---

## 🎙️ 1. Diagnóstico, Conceito e Identidade Editorial

O **"Applin Lê"** é a transposição em áudio dos guias práticos e aprofundados do portal Applin. Foi concebido para ser uma experiência acolhedora, intimista e prática, transformando temas densos de burocracia trabalhista e seleção em conselhos claros e humanos.

```mermaid
flowchart TD
    subgraph Producao["1. Produção Editorial & Áudio"]
        Artigo["Artigo Blog Applin"] --> Adaptacao["Roteiro de Áudio (5 a 9 min)"]
        Adaptacao --> Narracao["Voz Dora Ramos (WAV)"]
        Narracao --> FFmpeg["FFmpeg: AAC/M4A 192k CBR (44.1 kHz)"]
    end

    subgraph InfraS3["2. Infraestrutura Proprietária S3 + CDN"]
        FFmpeg --> S3Audio["Amazon S3: podcast/episodes/*.m4a"]
        S3Audio --> CloudflareCDN["Cloudflare CDN (HTTP 206 Byte-Range)"]
        FeedGen["CLI podcast:sync"] --> S3Feed["S3: podcast/feed.xml & rss.xml"]
        S3Feed --> CloudflareCDN
    end

    subgraph Distribuicao["3. Distribuição Multicanal Automática (Polling)"]
        CloudflareCDN --> Spotify["Spotify for Creators (Redirecionado)"]
        CloudflareCDN --> Amazon["Amazon Music for Podcasters + Alexa"]
        CloudflareCDN --> Apple["Apple Podcasts Connect"]
        CloudflareCDN --> PlayerPortal["Player In-Article no Blog Applin"]
    end

    subgraph Flywheel["4. Flywheel de Retenção & SEO"]
        Spotify --> ShowNotes["Show Notes com UTMs Canônicas"]
        Amazon --> ShowNotes
        ShowNotes --> VisitasBlog["Tráfego Qualificado para o Artigo"]
        VisitasBlog --> DwellTime["Aumento de Dwell Time no Portal (>6 min)"]
        DwellTime --> GSC["Subida Orgânica no Google Search Console"]
    end
```

### 1.1 A Persona e o Propósito
* **Público-alvo:** Trabalhadores maduros (45+), pessoas em transição de carreira, profissionais operacionais (motoristas, recepcionistas, porteiros, balconistas, serviços gerais) e autônomos.
* **A dor central:** Ansiedade com triagens automatizadas por robôs (ATS), medo de preconceito por idade, receio de colocar "bicos" no currículo e dificuldade com termos técnicos do RH.
* **A proposta de valor:** O Applin Lê explica exatamente o que fazer de forma direta, com respeito, acolhimento e sem arrogância corporativa.

### 1.2 A Voz Oficial: Dora Ramos
* **Tom de voz:** Serena, maternal, pausada, didática e firme. Transmite segurança e empatia imediata.
* **Ritmo:** Cadência moderada (130 a 145 palavras por minuto), pausas bem demarcadas para assimilação mental.
* **Linguagem:** 100% em português brasileiro claro. Proibido o uso de jargões em inglês de RH sem desmistificação instantânea (ex: nunca falar apenas *"ATS"*; usar *"os robôs de triagem que leem seu currículo antes do recrutador"*).

### 1.3 Identidade Visual & Branding
* **Capa Master:** `3000 x 3000 px` (quadrada, PNG, padrão Apple Podcasts / Spotify).
* **Paleta Oficial:**
  - Azul Marinho Editorial: `#0A2540` (fundo de autoridade e sobriedade).
  - Vermelho Carmim: `#BA2221` (detalhe de atração e assinatura da marca).
  - Branco Papel: `#FFFFFF` (tipografia de alta legibilidade).
* **Tipografia:** `Source Serif 4` (título principal) e `Source Sans 3` (subtítulos e indicadores).
* **Ativo no repositório:** `brand-kit-applin-carreiras/podcast/applin-le-podcast-cover-3000x3000.png`.
* **URL Pública no S3/CDN:** `https://cdn.applin.com.br/podcast/applin-le-podcast-cover-3000x3000.png`.

---

## 📡 2. Arquitetura de Distribuição Proprietária no Amazon S3 & Cloudflare CDN

O Applin opera sua própria **infraestrutura independente e soberana de podcasting**, eliminando a dependência do Anchor/Spotify for Creators como host primário. O Spotify e a Amazon Music atuam como **assinantes agregadores** que realizam polling do feed RSS hospedado na nossa CDN.

```
[Áudio Master WAV]
       │
       ▼ (FFmpeg AAC 192k)
[Episódio .m4a] ──► [Amazon S3: podcast/episodes/*.m4a] ──► [Cloudflare CDN]
                                                                  │
[Gerador de Feed] ──► [Amazon S3: podcast/feed.xml & rss.xml] ────┤
                                                                  ├──► Spotify (Redirecionado)
                                                                  ├──► Amazon Music / Alexa
                                                                  ├──► Apple Podcasts
                                                                  └──► Applin Blog Player
```

### 2.1 URLs Canônicas do Feed RSS & Áudios
* **Feed RSS Universal Canônico:**
  ```text
  https://cdn.applin.com.br/podcast/feed.xml
  ```
* **Feed RSS Alias (Compatibilidade com Agregadores):**
  ```text
  https://cdn.applin.com.br/podcast/rss.xml
  ```
* **Bucket S3:** `gb-core-blog-images-public-prod-genildoburgos` (Região: `us-east-2`).
* **Prefixo de Episódios:** `podcast/episodes/<slug-do-episodio>.m4a`.
* **CDN Base:** `https://cdn.applin.com.br`.

### 2.2 Requisitos Técnicos Estritos de Streaming & PSP-1
O gerador do feed (`src/lib/podcast/podcastFeedGenerator.ts`) e o S3 são auditados contra o validador internacional **Podba.se** e cumprem:
1. **HTTP HEAD & Byte-Range Requests (HTTP 206):** O S3 e o Cloudflare CDN suportam cabeçalho `Range: bytes=...`, essencial para streaming suave e aceitação na Apple Podcasts.
2. **Escaping Estrito de Entidades XML:** Fora de blocos CDATA, todo caractere `&` em links de query string (`?utm_source=spotify&utm_medium=...`) DEVE ser escapado como `&amp;`. O gerador usa a função `escapeXml()`.
3. **Namespaces PSP-1 (Podcast Standards Project):**
   - `<podcast:locked>no</podcast:locked>`
   - `<podcast:guid>c7a52e90-e51c-4b69-80b6-410a8c2794eb</podcast:guid>`
4. **Preservação de GUIDs Legados (INVIOLÁVEL):** Os episódios 01, 02 e 03 migrados do Anchor possuem GUIDs imutáveis. Alterar esses GUIDs duplica os episódios no Spotify:
   - Ep 01 (WhatsApp): `1321812a-3cb6-4f5f-b2f5-5bf0a88df9fa`
   - Ep 02 (Etarismo 50+): `0b88be48-8df3-4ca9-8898-28a345e92265`
   - Ep 03 (Autônomo/Bico): `23adaebf-a6a5-4fe1-85d1-3526343d852c`
5. **Cache-Control Estratégico:**
   - **Áudios (`.m4a`):** `public, max-age=31536000, immutable` (nunca expira, alta performance).
   - **Feeds (`feed.xml` e `rss.xml`):** `public, max-age=60, s-maxage=60, stale-while-revalidate=300` (propagação rápida em até 60s).

### 2.3 Padrão de Codificação de Áudio (FFmpeg)
Os arquivos brutos sintetizados vêm em formato `.wav` (15 a 26 MB). Para podcasting e streaming mobile com baixa latência, o formato obrigatório é **AAC/M4A 192k CBR a 44.1 kHz**:
```bash
ffmpeg -y -i input.wav -c:a aac -b:a 192k -ar 44100 output.m4a
```
*Reduz o arquivo em ~75% (de 25 MB para 6 a 10 MB) mantendo integridade acústica estúdio.*

---

## 🛠️ 3. A Esteira CLI de Produção & Upload

O repositório possui comandos CLI dedicados para automação de ponta a ponta:

| Comando | Descrição |
| :--- | :--- |
| `npm run podcast:upload -- --file <caminho>` | Faz upload de um episódio `.m4a` para o S3, aplica headers de streaming e valida na CDN. |
| `npm run podcast:validate` | Executa o dry-run do gerador de feed RSS localmente em `public/podcast/feed.xml` e audita GUIDs. |
| `npm run podcast:sync` | Gera e envia o `feed.xml` e `rss.xml` atualizados para o S3/Cloudflare CDN. |
| `npx vitest run src/lib/podcast/` | Executa a suíte de testes unitários automatizados do feed e do catálogo. |

---

## 🔍 4. Protocolo de Audio SEO (ASO — Audio Search Optimization)

Assim como o Google indexa páginas web através de texto, os algoritmos modernos de áudio (Spotify Search, Apple Podcasts, Amazon Music e os motores Whisper de transcrição neural) escaneiam e indexam tanto os **metadados escritos** quanto o **áudio falado**.

### 4.1 A Regra de Ouro dos Primeiros 30 a 45 Segundos (Whisper / Transcrição Neural)
* **Como funciona:** O Spotify, o Google e a Amazon transcrevem automaticamente todo áudio de podcast via modelos de fala para texto (Whisper e motores neurais proprietários) para indexação semântica, recomendação de episódios semelhantes e busca por voz na Alexa.
* **Regra obrigatória:** A apresentadora Dora Ramos DEVE vocalizar a **palavra-chave principal** e a **dor central do episódio** dentro dos primeiros **30 a 45 segundos**.
* ❌ **Evitar:** Vinhetas musicais com mais de 5 segundos, saudações prolongadas ou agradecimentos antes de esclarecer a tese do episódio.
* ✅ **Correto (Exemplo do Piloto 3):**
  > *"Olá, aqui é a Dora Ramos, e você está ouvindo o Applin Lê. Passar meses ou anos trabalhando como autônomo, fazendo bicos ou consertos por conta própria não é tempo perdido. Mas como colocar esse trabalho informal no currículo sem mentir e sem ser desclassificado na triagem? Vamos ao passo a passo."*

### 4.2 Tamanho e Duração Ideal do Episódio (Maximização de Taxa de Conclusão / Completion Rate)
* **Duração Recomendada:** **5 a 9 minutos** (excepcionalmente até 10 minutos em temas de alta complexidade regulatória).
* **Orçamento de Palavras:** **700 a 1.200 palavras faladas** na cadência natural de Dora Ramos (130 a 145 palavras por minuto).
* **Fundamento Algorítmico de SEO:** Os motores de recomendação do Spotify e da Apple Podcasts priorizam fortemente a **Taxa de Conclusão (Listen-Through / Completion Rate)**. Um episódio conciso de 7 minutos que retém 85% a 95% do ouvinte durante seu trajeto no transporte público ou intervalo recebe muito mais distribuição algorítmica do que um episódio de 40 minutos com 70% de abandono prematuro.

### 4.3 Fórmula do Título de Episódio ASO (Mobile-First)
O título do episódio deve seguir a engenharia de alto CTR e legibilidade mobile (ver skill `applin-strategic-titles`):

$$\text{Título} = [\text{Palavra-Chave à Esquerda / Pergunta Prática}] \text{ | } \text{Applin Lê}$$

* **Comprimento ideal:** 55 a 70 caracteres.
* **Palavra-Chave nos Primeiros 30 a 35 Caracteres:** Em smartphones, títulos longos sofrem truncamento. A palavra-chave e a dor central devem vir no início.
* **Sufixo Canônico Obrigatório:** Sempre finalizar com ` | Applin Lê`.

#### Exemplos Reais Validados no Feed:
* `Trabalhou sem Carteira? Como Colocar Bico no Currículo sem Mentir | Applin Lê` *(74 caracteres)*
* `Passou dos 50 Anos? Como Superar o Etarismo no Currículo | Applin Lê` *(68 caracteres)*
* `Como Mandar Currículo por WhatsApp sem Ser Ignorado | Applin Lê` *(60 caracteres)*
* `Currículo para Serviços Gerais e Limpeza: O Que Colocar no Objetivo | Applin Lê` *(73 caracteres)*
* `Como Colocar CNH no Currículo: 3 Regras para Não Perder a Vaga | Applin Lê` *(68 caracteres)*

### 4.4 Engenharia de Show Notes (Descrição do Episódio)
A descrição de cada episódio deve seguir rigorosamente a estrutura em **5 blocos estratégicos**:

```markdown
[BLOCO 1: GANCHO DE OURO NOS PRIMEIROS 120-150 CARACTERES]
Passar anos trabalhando como autônomo ou fazendo bicos não é tempo perdido. O erro é deixar um buraco no currículo. [Corta exatamente aqui antes do "Ver mais" no app mobile do Spotify/Apple].

[BLOCO 2: CONTEXTO, BENEFÍCIO E PROMESSA]
No Applin Lê de hoje, Dora Ramos ensina a transformar serviços informais em experiências de alta relevância prática para recrutadores e robôs de triagem (ATS).

[BLOCO 3: LINK CANÔNICO RASTREADO COM UTMS DO BLOG]
📥 MODELOS PRONTOS PARA BAIXAR GRATUITAMENTE:
Acesse o guia completo com modelos prontos para copiar e colar no seu celular:
https://applin.com.br/blog/[slug]?utm_source=spotify&utm_medium=podcast&utm_campaign=applin_le&utm_content=[ep_slug]

[BLOCO 4: CAPÍTULOS E TIMESTAMPS CLICÁVEIS]
⏱️ CAPÍTULOS DO ENSAIO:
00:00 - O ofício sem carimbo: trabalho informal tem valor real
01:30 - Por que você nunca deve escrever a palavra "bico" no currículo
03:00 - Como formalizar: Prestador de Serviços e Comerciante Autônomo
04:20 - Os 3 tópicos obrigatórios: clientes, rotina e responsabilidade
05:30 - O que responder na entrevista se perguntarem sobre a carteira

[BLOCO 5: FICHA TÉCNICA E TRANSPARÊNCIA E-E-A-T]
FICHA TÉCNICA:
Narrado por: Dora Ramos
Pesquisa e Redação: Equipe Editorial Applin Carreiras
Portal Oficial: https://applin.com.br
```

### 4.5 Parâmetros UTM Obrigatórios para Rastreamento
Todo link apontando para o portal Applin DEVE conter a esteira de UTMs para identificação precisa no Google Analytics 4 e OpenSEO:
* `utm_source=spotify` (ou `utm_source=amazon` / `utm_source=podcast`)
* `utm_medium=podcast` (ou `utm_medium=audio`)
* `utm_campaign=applin_le`
* `utm_content=[slug_do_episodio]` (ex: `ep01_whatsapp`, `ep02_50mais`, `ep04_servicos_gerais`, `ep05_cnh`)

---

## 🔄 5. O Flywheel Editorial (Blog ↔ Áudio ↔ SERP)

A integração entre o portal de texto e o podcast gera um ciclo virtuoso de autoridade mútua que alavanca diretamente o ranqueamento orgânico no Google:

### 5.1 Mecanismo de Alavancagem de Dwell Time
1. **O leitor chega pelo Google:** Procura uma dúvida prática no Google e clica em um artigo do Applin.
2. **Encontra o Player do Applin Lê no artigo:** O componente `ApplinLePlayer` renderiza com visual acolhedor e reprodução imediata.
3. **Explosão no Tempo de Permanência (Dwell Time):** A média de permanência na página sobe de 1 minuto para **6 a 8 minutos**.
4. **Sinal Forte ao Google RankBrain / Helpful Content:** O Google interpreta a altíssima permanência e a ausência de retorno à busca como prova de alta utilidade e autoridade do artigo.
5. **Ganho de Posições na SERP:** O artigo sobe para as primeiras posições orgânicas.

### 5.2 Catálogo de Podcasts no Código
O arquivo [`src/lib/editorial/applinLePodcasts.ts`](file:///c:/Users/GenildoBurgosBarros/Desktop/bitbucket/teste/applin/src/lib/editorial/applinLePodcasts.ts) é o catálogo central consumido pelos componentes React (`ApplinLePlayer.tsx`, `PodcastHubClient.tsx`, `GlobalPodcastProvider.tsx` e `StructuredData.tsx`). Todo novo episódio deve ser registrado lá com:
* `slug`: Slug do artigo correspondente no blog.
* `title`: Título oficial.
* `audioUrl`: URL direta no S3/CDN (`https://cdn.applin.com.br/podcast/episodes/<slug>.m4a`).
* `durationLabel`: Duração em minutos (ex: `"6 min"`).
* `durationIso`: Duração ISO 8601 (ex: `"PT5M45S"`).
* `audioPersona`: `"Dora Ramos"`.

### 5.3 Hub `/podcasts`, Retenção no Domínio & Faixa Fixa Global
Para evitar vazamento de tráfego para agregadores externos, o portal centraliza a experiência de áudio no próprio domínio:
* **Hub `/podcasts` ([podcasts/page.tsx](file:///c:/Users/GenildoBurgosBarros/Desktop/bitbucket/teste/applin/src/app/(pt)/(editorial)/podcasts/page.tsx)):** Segue o padrão visual de `/ferramentas` (Hero `#0A2540` com `StickySectionHero`, player compacto direto da CDN sem `iframe` de terceiros, busca instantânea, grade de 4 colunas com todos os episódios e `ToolsGuidesFeed` abaixo), além de `buildPodcastsHubSchema()` (`CollectionPage` + `PodcastSeries` + `PodcastEpisode`).
* **Links internos prioritários:** Menu principal (`navigation.ts`), menu mobile (`RootHeader.tsx`), card da Home (`ApplinLeAudioCard.tsx`) e rodapé (`Footer.tsx` — coluna *Canais & Multimídia*) apontam para `/podcasts`. Links externos (Spotify, Amazon Music) ficam como opção secundária dentro do player/submenu.
* **Faixa Fixa Persistente ([GlobalPodcastProvider.tsx](file:///c:/Users/GenildoBurgosBarros/Desktop/bitbucket/teste/applin/src/components/editorial/GlobalPodcastProvider.tsx)):** Mantém uma única tag `<audio>` ativa no layout `(pt)` entre navegações de rotas, persiste episódio/posição em `localStorage` (`applin_global_podcast_v1`), exibe barra full-width colada ao rodapé com barra de progresso no topo, botão Play/Pause à direita e controle de volume (deslocando o `FloatingAction` automaticamente para cima quando visível).

### 5.4 Métricas & Auditoria de Áudio (PostHog + GA4)
Toda a reprodução do `<audio>` global dispara métricas unificadas em [`src/lib/analytics/posthog.ts`](file:///c:/Users/GenildoBurgosBarros/Desktop/bitbucket/teste/applin/src/lib/analytics/posthog.ts) (espelhadas simultaneamente para **PostHog** e **Google Analytics 4** via `trackEvent`), com bloqueio automático em `localhost`, `dev.applin.com.br` e `NODE_ENV === 'development'`:

| Evento | Função | Quando Dispara | Propriedades |
| :--- | :--- | :--- | :--- |
| `podcast_play` | `trackPodcastPlay()` | 1x por episódio ao iniciar reprodução (`onPlay`) | `episode_slug`, `episode_title`, `episode_number` |
| `podcast_listen_depth` | `trackPodcastListenDepth()` | 1x por marco atingido: **25%, 50%, 75% e 100%** (`onTimeUpdate` / `onEnded`) | `episode_slug`, `depth_percent`, `episode_title` |
| `podcast_listen_summary` | `trackPodcastListenSummary()` | Ao pausar (`onPause`), fechar (`dismiss`) ou concluir (`onEnded`), ignorando sessões `< 3s` | `episode_slug`, `listened_seconds`, `total_seconds` |

* **Regra de evolução (v2):** Quando for necessário exibir o ranking *"Top 10 Mais Escutados"* diretamente na UI de `/podcasts`, criar rota leve `POST /api/podcasts/track` (disparada após 30s ou 25% de áudio) incrementando contador atômico no DynamoDB (`PODCAST_STATS#<slug>`) para leitura via ISR.

---

## 📋 6. Passo a Passo Completo para Lançar um Novo Episódio

Quando você tiver um novo áudio do Applin Lê para publicar, siga rigorosamente este roteiro:

```text
[1. Obter e Codificar o Áudio]
  ├── Pegar o arquivo .wav master (ex: de Downloads ou do Notion Hub)
  ├── Executar FFmpeg para AAC 192k:
  │     ffmpeg -y -i input.wav -c:a aac -b:a 192k -ar 44100 temp/podcast/<slug>.m4a
  └── Obter duração exata com ffprobe e tamanho exato em bytes com Node/Python

[2. Upload do Áudio para o S3]
  ├── Executar:
  │     npm run podcast:upload -- --file temp/podcast/<slug>.m4a
  └── O script valida o streaming HTTP 206 via Cloudflare CDN automaticamente

[3. Atualizar o Catálogo e o Gerador de Feed]
  ├── Em src/lib/editorial/applinLePodcasts.ts:
  │     Cadastrar slug, title, audioUrl, durationLabel, durationIso
  └── Em src/lib/podcast/podcastFeedGenerator.ts:
        Adicionar item em APPLIN_LE_FEED_EPISODES com guid UUIDv4, show notes ricas,
        link canônico com UTMs, enclosure com URL CDN, tamanho em bytes e duração.

[4. Validar e Sincronizar o Feed RSS]
  ├── Testar: npx vitest run src/lib/podcast/
  └── Sincronizar com S3:
        npm run podcast:sync
        (Envia podcast/feed.xml e alias podcast/rss.xml para o S3 com cache de 60s)

[5. Atualizar o Notion Hub]
  └── Na página do episódio no "Applin YouTube Hub":
        - Marcar checkbox: "Áudio Podcast Distribuído: true"
        - Preencher "Audio Bucket URL" com a URL CDN do .m4a

[6. Versionar no Git]
  └── Commit convencional: git commit -m "feat(podcast): ingere audio do ep XX no s3 e atualiza feed rss"
```

---

## 🚫 7. Invariantes e Diretrizes Inegociáveis (Anti-Erros)

1. **Nunca Altere os GUIDs dos Episódios Legados:** Os GUIDs de Ep 01 (`1321812a...`), Ep 02 (`0b88be48...`) e Ep 03 (`23adaebf...`) NUNCA podem ser alterados. Fazer isso duplica os episódios no Spotify e corrompe as estatísticas de audiência.
2. **Escaping Mandatório de `&` em XML:** Links em tags `<link>` ou `<enclosure>` fora de CDATA devem conter `&amp;` em vez de `&` puro. Use sempre `escapeXml()`.
3. **Upload com Cache-Control Correto:** Áudios `.m4a` devem receber `max-age=31536000, immutable`. Feeds XML devem receber `max-age=60, s-maxage=60`.
4. **Byte-Range Obrigatório:** Nunca envie áudios para provedores que não suportem `Accept-Ranges: bytes` (a Apple Podcasts rejeita o feed). O S3 configurado já suporta nativamente.
5. **Zero Clickbait e Respeito Máximo:** Toda abordagem deve ser acolhedora para o trabalhador maduro (45+) e ofícios operacionais, com total transparência da voz neural de Dora Ramos.

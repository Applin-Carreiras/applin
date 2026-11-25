---
name: applin-podcast-le
description: Master skill e guia definitivo de engenharia de podcast, Audio SEO (ASO), distribuição multicanal via RSS (Spotify, Amazon Music/Alexa, Apple Podcasts) e flywheel com o Blog Applin.
---

# Applin Lê: Master Skill de Podcast, Audio SEO (ASO) & Flywheel Editorial

Este documento é a **especificação técnica, editorial e estratégica definitiva** para o ecossistema de áudio **"Applin Lê"** — o podcast oficial de empregabilidade, carreira e orientação profissional do portal Applin (`https://applin.com.br`).

Qualquer agente de IA, produtor de conteúdo ou engenheiro editorial encarregado de roteirizar, produzir, distribuir ou integrar episódios de áudio deve seguir estritamente as diretrizes deste manual.

---

## 🎙️ 1. Diagnóstico, Conceito e Identidade Editorial

O **"Applin Lê"** é a transposição em áudio dos guias práticos e aprofundados do portal Applin. Foi concebido para ser uma experiência acolhedora, intimista e prática, transformando temas densos de burocracia trabalhista e seleção em conselhos claros e humanos.

```mermaid
flowchart TD
    subgraph Producao["1. Produção Editorial"]
        Artigo["Artigo Blog Applin"] --> Adaptacao["Roteiro de Áudio (5 a 9 min)"]
        Adaptacao --> Narracao["Voz Acolhedora Dora Ramos (WAV/MP3)"]
    end

    subgraph Distribuicao["2. Distribuição Centralizada"]
        Narracao --> SpotifyCreators["Spotify for Creators (Hub Mestre)"]
        SpotifyCreators --> RSS["Feed RSS Universal (Anchor)"]
    end

    subgraph Canais["3. Canais de Consumo Ativos"]
        RSS --> Spotify["Spotify"]
        RSS --> Amazon["Amazon Music + Alexa (ATIVO)"]
        RSS --> Apple["Apple Podcasts"]
        RSS --> Deezer["Deezer"]
    end

    subgraph Flywheel["4. Flywheel de Retenção & SEO"]
        Canais --> ShowNotes["Show Notes com UTMs Canônicas"]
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
* **Capa Master:** `3000 x 3000 px` (quadrada, padrão Apple Podcasts / Spotify).
* **Paleta Oficial:**
  - Azul Marinho Editorial: `#0A2540` (fundo de autoridade e sobriedade).
  - Vermelho Carmim: `#BA2221` (detalhe de atração e assinatura da marca).
  - Branco Papel: `#FFFFFF` (tipografia de alta legibilidade).
* **Tipografia:** `Source Serif 4` (título principal) e `Source Sans 3` (subtítulos e indicadores).
* **Ativo no repositório:** `brand-kit-applin-carreiras/podcast/applin-le-podcast-cover-3000x3000.png`.

---

## 📡 2. Arquitetura de Distribuição Multicanal via RSS

A esteira de distribuição é centralizada em um **Feed RSS Universal** alimentado pelo painel mestre, que propaga automaticamente os novos episódios para todas as plataformas de streaming do mercado.

```
                                  ┌───► Spotify
                                  │
[Upload WAV/MP3]                  ├───► Amazon Music + Alexa (ATIVO)
       │                          │
       ▼                          ├───► Apple Podcasts
[Spotify for Creators] ──► [Feed RSS Universal]
                                  │
                                  ├───► Deezer
                                  │
                                  └───► YouTube Podcasts (@applin)
```

### 2.1 Dados Canônicos do Feed
* **Feed RSS Universal:**
  ```text
  https://anchor.fm/s/11a5c8968/podcast/rss
  ```
* **Painel Central de Gestão:** Spotify for Creators (antigo Anchor). É nele que são feitos os uploads dos áudios masters, títulos, descrições ricas, tags e timestamps de capítulos.

### 2.2 Plataformas Integradas & Status
1. **Spotify:**
   - **Status:** **ATIVO** (distribuição nativa com suporte a capítulos e transcrição automática).
   - **URL Oficial:** `https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR`
2. **Amazon Music & Alexa:**
   - **Status:** **ATIVO** (aprovado via Amazon Music for Podcasters).
   - **URL Oficial:** `https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego`
   - **Integração por Voz:** Disponível no ecossistema Amazon Echo. Ouvintes podem acionar diretamente via comando de voz:
     > *"Alexa, tocar o podcast Applin Lê no Amazon Music."*
3. **YouTube Music & YouTube Podcasts:**
   - **Status:** **ATIVO**
   - **URL Oficial:** `https://music.youtube.com/@ApplinCarreiras` (e canal `https://www.youtube.com/@ApplinCarreiras`)
4. **Apple Podcasts:**
   - **Status:** **ATIVO** (distribuição via Apple Podcasts Connect e RSS mirror).
5. **Deezer:**
   - **Status:** **ATIVO** (indexação automática via RSS).

---

## 🔍 3. Protocolo de Audio SEO (ASO — Audio Search Optimization)

Assim como o Google indexa páginas web através de texto, os algoritmos modernos de áudio (Spotify Search, Apple Podcasts, Amazon Music e os motores Whisper de transcrição neural) escaneiam e indexam tanto os **metadados escritos** quanto o **áudio falado**.

### 3.1 A Regra de Ouro dos Primeiros 30 a 45 Segundos (Whisper / Transcrição Neural)
* **Como funciona:** O Spotify, o Google e a Amazon transcrevem automaticamente todo áudio de podcast via modelos de fala para texto (Whisper e motores neurais proprietários) para indexação semântica, recomendação de episódios semelhantes e busca por voz na Alexa.
* **Regra obrigatória:** A apresentadora Dora Ramos DEVE vocalizar a **palavra-chave principal** e a **dor central do episódio** dentro dos primeiros **30 a 45 segundos**.
* ❌ **Evitar:** Vinhetas musicais com mais de 5 segundos, saudações prolongadas ou agradecimentos antes de esclarecer a tese do episódio.
* ✅ **Correto (Exemplo do Piloto 3):**
  > *"Olá, aqui é a Dora Ramos, e você está ouvindo o Applin Lê. Passar meses ou anos trabalhando como autônomo, fazendo bicos ou consertos por conta própria não é tempo perdido. Mas como colocar esse trabalho informal no currículo sem mentir e sem ser desclassificado na triagem? Vamos ao passo a passo."*

### 3.2 Tamanho e Duração Ideal do Episódio (Maximização de Taxa de Conclusão / Completion Rate)
* **Duração Recomendada:** **5 a 9 minutos** (excepcionalmente até 10 minutos em temas de alta complexidade regulatória).
* **Orçamento de Palavras:** **700 a 1.200 palavras faladas** na cadência natural de Dora Ramos (130 a 145 palavras por minuto).
* **Fundamento Algorítmico de SEO:** Os motores de recomendação do Spotify e da Apple Podcasts priorizam fortemente a **Taxa de Conclusão (Listen-Through / Completion Rate)**. Um episódio conciso de 7 minutos que retém 85% a 95% do ouvinte durante seu trajeto no transporte público ou intervalo recebe muito mais distribuição algorítmica do que um episódio de 40 minutos com 70% de abandono prematuro.

### 3.3 Fórmula do Título de Episódio ASO (Mobile-First)
O título do episódio deve seguir a engenharia de alto CTR e legibilidade mobile (ver skill `applin-strategic-titles`):

$$\text{Título} = [\text{Palavra-Chave à Esquerda / Pergunta Prática}] \text{ | } \text{Applin Lê}$$

* **Comprimento ideal:** 55 a 70 caracteres.
* **Palavra-Chave nos Primeiros 30 a 35 Caracteres:** Em aplicativos de smartphone (Spotify e Apple Podcasts mobile), títulos longos sofrem truncamento na listagem de episódios. A palavra-chave e a dor central devem vir imediatamente no início para que o ouvinte compreenda o tema antes das reticências (`...`).
* **Sufixo Canônico Obrigatório:** Sempre finalizar com ` | Applin Lê`.

#### Exemplos Reais Validados no Feed:
* `Trabalhou sem Carteira? Como Colocar Bico no Currículo sem Mentir | Applin Lê` *(74 caracteres)*
* `Passou dos 50 Anos? Como Superar o Etarismo no Currículo | Applin Lê` *(68 caracteres)*
* `Como Mandar Currículo por WhatsApp sem Ser Ignorado | Applin Lê` *(60 caracteres)*

### 3.4 Engenharia de Show Notes (Descrição do Episódio)
A descrição de cada episódio no agregador deve seguir rigorosamente a estrutura em **5 blocos estratégicos**:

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

### 3.5 Parâmetros UTM Obrigatórios para Rastreamento
Todo link apontando para o portal Applin DEVE conter a esteira de UTMs para identificação precisa no Google Analytics 4 e OpenSEO:
* `utm_source=spotify` (ou `utm_source=amazon` / `utm_source=podcast`)
* `utm_medium=podcast` (ou `utm_medium=audio`)
* `utm_campaign=applin_le`
* `utm_content=[slug_do_episodio]` (ex: `ep01_whatsapp`, `ep02_50mais`, `ep03_autonomo`)

---

## 🔄 4. O Flywheel Editorial (Blog ↔ Áudio ↔ SERP)

A integração entre o portal de texto e o podcast gera um ciclo virtuoso de autoridade mútua que alavanca diretamente o ranqueamento orgânico no Google:

### 4.1 Mecanismo de Alavancagem de Dwell Time
1. **O leitor chega pelo Google:** Procura uma dúvida prática no Google e clica em um artigo do Applin.
2. **Encontra o Player do Applin Lê no topo:** Um player discreto e acessível permite ouvir o ensaio narrado enquanto lê ou enquanto faz outra atividade.
3. **Explosão no Tempo de Permanência (Dwell Time):** A média de permanência na página sobe de 1 minuto para **6 a 8 minutos**.
4. **Sinal Forte ao Google RankBrain / Helpful Content:** O Google interpreta a altíssima permanência e a ausência de *pogo-sticking* (retorno rápido à busca) como prova máxima de que o artigo respondeu à dúvida do usuário com autoridade exemplar.
5. **Ganho de Posições na SERP:** O artigo avança para as 3 primeiras posições do Google.

### 4.2 Marcação de Dados Estruturados (Schema.org)
Nos artigos do blog que possuem versão em podcast, o componente `StructuredData.tsx` deve incluir a entidade `AudioObject` associada ao artigo:

```json
{
  "@context": "https://schema.org",
  "@type": "AudioObject",
  "name": "Trabalhou sem Carteira? Como Colocar Bico no Currículo | Applin Lê",
  "description": "Versão em áudio do guia prático sobre como descrever trabalho informal no currículo.",
  "contentUrl": "https://anchor.fm/s/11a5c8968/podcast/rss",
  "encodingFormat": "audio/mpeg",
  "duration": "PT7M30S",
  "author": {
    "@type": "Person",
    "name": "Dora Ramos"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Applin Carreiras",
    "url": "https://applin.com.br"
  }
}
```

---

## 📋 5. Checklist Operacional de Lançamento de Novos Episódios

Para cada novo episódio produzido, o agente ou redator deve percorrer este roteiro de 6 passos:

```text
[Passo 1: Seleção do Artigo Âncora]
  ├── Consultar GSC / OpenSEO: selecionar artigos com alto volume de impressões
  └── Priorizar guias com dúvidas práticas ou temas de alto engajamento da persona 45+

[Passo 2: Adaptação do Roteiro para Áudio]
  ├── Converter tabelas e listas visuais em exemplos falados
  ├── Eliminar frases como "veja na imagem abaixo" ou "clique no link aqui"
  └── Manter a extensão planejada entre 5 e 9 minutos (700 a 1.200 palavras faladas)

[Passo 3: Produção & Síntese da Voz de Dora Ramos]
  ├── Voz serena, calorosa, pausada (sem afobação)
  ├── Exportar áudio em formato WAV (44.1 kHz / 16-bit ou 24-bit) ou MP3 320 kbps
  └── Normalização de loudness: entre -14 LUFS e -16 LUFS (padrão Spotify/Apple)

[Passo 4: Publicação no Spotify for Creators]
  ├── Fazer upload do arquivo de áudio
  ├── Inserir título ASO: [Dor Principal com Palavra-Chave] | Applin Lê
  ├── Inserir Show Notes estruturadas com timestamps e link canônico com UTMs
  └── Selecionar categoria: Carreiras / Educação / Negócios

[Passo 5: Propagação RSS & Verificação]
  ├── Verificar chegada no Spotify
  ├── Testar reprodução na Amazon Music / Alexa ("Alexa, tocar podcast Applin Lê")
  └── Conferir exibição na Apple Podcasts e Deezer

[Passo 6: Integração no Blog & Purga ISR]
  ├── Atualizar o registro do artigo no DynamoDB com o link do episódio de áudio
  └── Disparar revalidação On-Demand de cache na Vercel (`npm run seo:reindex` ou `/api/revalidate`)
```

---

## 🚫 6. Invariantes e Diretrizes Inegociáveis (Anti-Erros)

* **Proibido Linguajar Corporativo Hermético:** Nunca use termos como *"networking agressivo"*, *"hard skills"*, *"job hopping"* sem traduzir imediatamente para o português do cotidiano (ex: *"a sua rede de contatos com ex-colegas de trabalho"*).
* **Zero Fórmulas Mágicas:** Jamais prometa *"garantia de ser contratado em 24 horas"* ou macetes falsos para enganar recrutadores. O Applin constrói autoridade séria.
* **Respeito à Dignidade do Trabalhador:** Toda abordagem a trabalhos informais, bicos, demissões ou tempo fora do mercado deve ser feita com absoluto respeito e validação emocional, demonstrando como transformar essas experiências em virtudes profissionais.
* **Links Canônicos Sempre com UTM:** Nunca publique uma descrição de episódio com links sem os 4 parâmetros UTM definidos na seção 3.4.

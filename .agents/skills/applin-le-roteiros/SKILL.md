---
name: applin-le-roteiros
description: >-
  Master skill para roteirização oratória, ensaios narrados, podcast e áudio distribution
  do ecossistema "Applin Lê" (YouTube Longo 16:9, Spotify e Amazon Music). Ensina agentes a
  estruturar ensaios contínuos sem rubricas de câmera, aplicar engenharia fonética para TTS
  neural (Dora Ramos), estruturar SEO híbrido (YouTube + Audio SEO/ASO) e registrar no Notion Hub.
---

# 🎙️ Applin Lê — Roteirização Oratória, Podcast & Engenharia Fonética

Esta skill é o padrão canônico para a criação de roteiros de alta densidade humana do **Applin Lê** — o formato audiovisual e em podcast de ensaios narrados sobre empregabilidade, direitos e dignidade do trabalhador brasileiro, distribuído no YouTube (@applin), Spotify, Amazon Music e no portal [applin.com.br](https://applin.com.br).

---

## 1. O Padrão Oratório BBC / Applin Lê

O formato **Applin Lê** não é um vídeo tradicional de YouTube com cortes frenéticos nem uma aula expositiva. Trata-se de um **ensaio sonoro reflexivo**, construído sob os mais altos padrões do radiojornalismo da BBC e dos podcasts narrativos de profundidade.

### Invariantes Estruturais da Prosa:
1. **Ensaio Corrido e Fluido:**
   - Escrito em parágrafos de 2 a 4 linhas.
   - Respiração orgânica pautada por vírgulas, dois-pontos e travessões explicativos.
   - Ritmo cadenciado (130 a 145 palavras por minuto faladas).
2. **Zero Poluição Cênica (Anti-Prompting):**
   - **É terminantemente proibido** inserir rubricas visuais no corpo do texto falado, tais como `[Cena 1]`, `[B-roll: homem no celular]`, `[Câmera corta]`, `[Print do WhatsApp]`, `[Música sobe]`.
   - O texto da locução deve ser 100% puro para cópia direta no motor de síntese neural.
3. **Zero Cacoetes de Youtuber (Dignidade com o Ouvinte):**
   - Proibido usar apelos de algoritmo: *"deixe o seu like"*, *"inscreva-se no canal"*, *"ative o sininho"*, *"comente aqui embaixo"*, *"no próximo bloco eu conto"*.
   - A fidelização do leitor/ouvinte ocorre pela clareza factual, alívio de ansiedade e respeito ao seu tempo.
4. **Tom Acolhedor e Antiestigma:**
   - Linguagem voltada à persona madura (45+ e 50+), profissionais informais (bicos, autônomos) e ofícios essenciais do comércio e serviços (CBO).
   - Erradicação de jargões corporativos vazios (*job description*, *networking*, *mindset*, *ATS* sem explicação).
   - Tratamento com dignidade: desmistificar que a idade ou a falta de registro formal em carteira anulem o valor de um trabalhador.

---

## 2. Engenharia Fonética para TTS Neural (Dora Ramos / Edge-TTS / ElevenLabs)

A locução do Applin Lê é conduzida pela voz neural **Dora Ramos** (`pt-BR-FranciscaNeural` ou modelo neural equivalente calibrado a +3% de cadência). Para que a inteligência artificial leia o texto com naturalidade humana impecável, o roteiro deve cumprir estritamente as regras de conversão fonética no bloco final de texto:

### Regras Mandatórias de Fonética:
1. **Números Rigorosamente por Extenso:**
   - *Errado:* "trabalhou por 20 anos", "com 50 anos", "80% das empresas", "em 2026", "R$ 2.500".
   - *Certo:* "trabalhou por vinte anos", "com cinquenta anos", "oitenta por cento das empresas", "em dois mil e vinte e seis", "dois mil e quinhentos reais".
2. **Extensões de Arquivo e Siglas Técnicas:**
   - *Errado:* "envie em PDF ou DOC", "compatível com ATS".
   - *Certo:* "envie em ponto P-D-F ou ponto D-O-C", "sistemas automatizados de triagem".
3. **Endereços de Web e Canais Institucionais:**
   - *Errado:* "acesse https://applin.com.br", "contato em applin.com.br/modelos".
   - *Certo:* "acesse applin ponto com ponto b-r", "no portal applin ponto com ponto b-r barra modelos".
4. **Pontuação para Entonação e Pausa Emocional:**
   - **Reticências (`...`):** Usadas para induzir a voz neural a fazer uma pausa de reflexão suave (1 a 1.5 segundos).
   - **Travessão (`—`):** Utilizado para isolar uma conclusão factual ou mudança de tom com impacto.
   - **Parágrafos Curtos:** A quebra de linha gera respiro respiratório natural no sintetizador.

---

## 3. SEO Híbrido: YouTube Longo + Audio SEO (ASO no Spotify / Amazon Music)

Cada episódio atua como um ativo permanente de busca orgânica, indexado tanto pelos algoritmos visuais do YouTube quanto pelos motores de podcast por voz (Alexa, Spotify Search, Apple Podcasts).

### A. Gancho dos Primeiros 30 a 45 Segundos (Whisper & Algoritmo Friendly):
- A transcrição automática do YouTube, do Spotify e da Amazon indexa as primeiras 100 palavras faladas via modelos neurais de fala para texto (Whisper).
- O roteiro **deve verbalizar explicitamente a dor central e a palavra-chave primária** nos primeiros **30 a 45 segundos**.
- Zero introduções longas ou vinhetas acima de 5 segundos antes de declarar o assunto.
- *Exemplo:* "Se você trabalhou anos como autônomo, fez bicos ou cuidou de familiares sem carteira assinada, o maior medo na hora de fazer o currículo é o silêncio. Como colocar esse período sem mentir e sem parecer desocupado?"

### B. Fórmula de Títulos A/B Padronizados (Mobile-First):
Sempre formular dois títulos de alto CTR respeitando 55 a 70 caracteres, garantindo a **palavra-chave nos primeiros 30 a 35 caracteres** (evitando corte nas listagens mobile de smartphones) e o sufixo canônico `| Applin Lê`:
- **Teste A (Alívio / Solução):**
  - *Trabalhou sem Carteira? Como Colocar Bico no Currículo sem Mentir | Applin Lê*
- **Teste B (Alerta / Curiosidade Factual):**
  - *Passou dos 50 Anos? Como Superar o Etarismo no Currículo | Applin Lê*

### C. Estrutura de Show Notes & Descrição (Regra dos 120-150 Caracteres):
1. **Gancho de Abertura (120 a 150 caracteres):** Visível antes do botão "Ver mais" / "Show more" no aplicativo mobile do Spotify e Apple Podcasts, contendo a dor e a tese central.
2. **Contexto & Promessa:** Parágrafo curto de contextualização sobre o que o ouvinte vai aprender a aplicar.
3. **Capítulos / Timestamps Clicáveis:**
   ```text
   ⏱️ CAPÍTULOS DO ENSAIO:
   00:00 - Introdução: A angústia do buraco na carteira
   01:45 - O erro que a maioria comete ao descrever bicos
   04:10 - Como transformar trabalho autônomo em projeto profissional
   07:00 - A regra de ouro para a entrevista presencial
   08:35 - Modelos prontos no portal Applin
   ```
4. **Link Canônico Rastreado com Parâmetros UTM:**
   - Link de podcast: `https://applin.com.br/blog/<slug>?utm_source=spotify&utm_medium=podcast&utm_campaign=applin_le&utm_content=ep<num>_<slug>`
   - Link de YouTube: `https://applin.com.br/blog/<slug>?utm_source=youtube&utm_medium=video_longo&utm_campaign=applin_le`
5. **Ficha Técnica & Transparência E-E-A-T:**
   ```text
   FICHA TÉCNICA:
   Narrado por: Dora Ramos
   Pesquisa e Redação: Equipe Editorial Applin Carreiras
   Portal Oficial: https://applin.com.br
   Aviso de Transparência: Narração em voz neural sintética calibrada sobre apuração e texto da equipe editorial do Applin Carreiras.
   ```

### D. Duração e Taxa de Conclusão (Listen-Through / Completion Rate):
- **Extensão Alvo:** 5 a 9 minutos (~700 a 1.200 palavras a 130–145 ppm).
- **Motivo de SEO:** Maximizar a retenção completa do episódio. Episódios curtos e densos atingem 80% a 95% de conclusão nos apps, sinalizando aos algoritmos do Spotify e Apple relevância máxima, o que impulsiona o podcast na busca e nas recomendações de novos ouvintes.

---

## 4. Catálogo dos 3 Pilotos de Referência

Consulte os episódios fundacionais já estruturados no Notion Hub como padrão de qualidade:

1. **Piloto 1 — WhatsApp e Currículo:**
   - **Título:** *O Silêncio do Outro Lado: Como Mandar Currículo por WhatsApp sem Ser Ignorado*
   - **Notion ID:** `4156ad1f-9d56-8153-9b63-c123bfd80e2f`
   - **Foco:** Profissionais operacionais que enviam arquivos soltos no WhatsApp comercial e não recebem resposta.

2. **Piloto 2 — Maturidade e Etarismo (50+):**
   - **Título:** *O Valor da Maturidade: Currículo para Mais de 50 Anos*
   - **Notion ID:** `4156ad1f-9d56-8172-8414-f5f4b5f4be8a`
   - **Foco:** Profissionais com 20 a 30 anos de mercado que não sabem resumir a carreira ou temem etarismo nas seleções.

3. **Piloto 3 — Trabalho Informal e Bicos:**
   - **Título:** *O Ofício sem Carimbo: Como Colocar Bico e Trabalho Autônomo no Currículo*
   - **Notion ID:** `4166ad1f-9d56-8178-9580-f00e93ebfb16`
   - **Foco:** Trabalhadores que passaram períodos sem carteira assinada e precisam validar competências práticas.

---

## 5. Governança e Registro no Notion Hub

Ao conceber um novo episódio, utilize o banco oficial **`🎬 Applin YouTube Hub — Roteiros, Embalagem & Automação`** (`681efc1f-289e-480d-adc6-e4837cde8e32`):

### Checklist de Propriedades no Notion:
- [ ] `Tema`: Título de trabalho claro
- [ ] `Formato`: `Video Longo 16x9`
- [ ] `Publico Alvo`: Selecionar o nicho (`Profissional 50+`, `Informal Bico`, `Operacional CBO`, `Gupy e ATS`)
- [ ] `Gancho Inicial`: Texto exato dos primeiros 45 segundos
- [ ] `Titulo Teste A` & `Titulo Teste B`: Títulos otimizados com `| Applin Lê`
- [ ] `Texto da Thumb`: 3 a 4 palavras de alto impacto visual
- [ ] `Descricao YouTube`: Show notes completas com timestamps e UTMs
- [ ] `Timestamps`: Divisão por minutos e segundos
- [ ] `Link do Blog`: Artigo correspondente em `applin.com.br`
- [ ] `Spotify Episode URL`: Link após publicação no Spotify for Creators
- [ ] `Amazon Music URL`: Link após indexação na Amazon
- [ ] `Áudio Podcast Distribuído`: Marcado como `true` após publicação no feed RSS universal

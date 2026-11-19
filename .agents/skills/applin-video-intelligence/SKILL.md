---
name: applin-video-intelligence
description: Esteira de inteligência audiovisual, integração Blog ↔ YouTube (Applin Lê), arquitetura de player facade in-article, SEO semântico Schema.org VideoObject, Core Web Vitals e retenção do leitor no portal Applin.
---

# Applin Video Intelligence & Audiovisual Flywheel Engine

Esta especificação define o padrão técnico e editorial proprietário do **Applin** (`https://applin.com.br`) para integração de conteúdo audiovisual (vídeos longos 16:9 do projeto **Applin Lê**) dentro dos artigos do portal.

O objetivo desta engenharia é transformar artigos de alta intenção de busca em experiências multimídia imersivas, aumentando drasticamente o **tempo de permanência (dwell time)** do leitor, enriquecendo o SEO técnico via **Schema.org VideoObject** e retroalimentando o canal do YouTube sem comprometer os **Core Web Vitals** nem a primeira dobra no mobile.

---

## 1. O Flywheel Audiovisual: Portal Applin ↔ YouTube

O canal do YouTube (@applin) e o Blog não operam de forma isolada; eles formam um sistema integrado de autoridade:

```mermaid
flowchart LR
    A["Artigo no Blog (Top 10 GSC)"] -->|"Player Facade In-Article"| B["Applin Lê no YouTube"]
    B -->|"Dwell Time + Retenção Longa"| A
    B -->|"Comentário Fixado + QR Code"| A
    A -->|"Schema.org VideoObject"| C["Google Vídeos / Rich Snippets SERP"]
    C -->|"Tráfego Qualificado Orgânico"| A
```

### Princípios do Flywheel:
1. **Artigo como Base Factual:** O artigo escrito é a fonte primária de apuração, trazendo tabelas, modelos prontos de cópia, citações de CLT/CBO/MTE e links de aprofundamento.
2. **Vídeo como Ensaio Narrado ("Applin Lê"):** O vídeo horizontal (16:9) é um ensaio jornalístico narrado em tom reflexivo e acolhedor (padrão BBC), perfeito para o leitor que prefere ouvir enquanto se desloca ou realiza outras tarefas.
3. **Mão Dupla de Audiência:** O artigo entrega visualizações e retenção inicial para o YouTube; o YouTube entrega leitores qualificados de volta para os modelos baixáveis do blog através de comentários fixados e QR Codes nas capas.

---

## 2. Invariantes de Posicionamento Editorial (UX & Leitura)

A decisão de posicionamento do player dentro da página segue um equilíbrio rigoroso entre **SEO prático**, **experiência do usuário (UX)** e **acessibilidade no celular**:

### 🚫 O que é TERMINANTEMENTE PROIBIDO:
* **NUNCA empilhar o player no topo (Hero/Header):**
  Colocar o player antes do conteúdo empilha Imagem de Destaque + Caixa "Ver Resumo" + Vídeo + "Neste artigo" (TOC) + Publicidade. No desktop isso empurra o texto; no celular, o usuário precisa rolar de 2 a 3 telas inteiras para ler a primeira palavra. Isso gera frustração imediata e dispara a **taxa de rejeição (bounce rate)**.
* **NUNCA substituir a imagem de destaque pelo vídeo:**
  A imagem de destaque com crédito fotojornalístico E-E-A-T (Agência Brasil, etc.) é essencial para indexação no Google Imagens, Discover e feeds sociais.

### ✅ A Regra de Ouro: Inserção Imediatamente Após a "Resposta Direta"
1. **Satisfação Rápida da Intenção de Busca (< 5 segundos):** O usuário que buscou no Google quer a resposta imediata. Os primeiros 2 ou 3 parágrafos sob o primeiro H2 (seção *"Resposta direta"*) entregam essa solução sem fricção.
2. **Momento Ideal para Oferecer o Áudio:** Uma vez que o leitor teve sua dúvida respondida e entendeu que o artigo é sério e útil, ele recebe o convite para ouvir o restante do guia com profundidade.
3. **Implementação no Algoritmo de Blocos:** O componente `src/components/blog/BlogBlockRenderer.tsx` localiza o primeiro H2 e injeta o `videoSlot` imediatamente antes do segundo H2:
   ```typescript
   export function findVideoInsertionIndex(blocks: BlogAstBlock[]): number {
     let h2Count = 0;
     for (let i = 0; i < blocks.length; i++) {
       if (blocks[i]?.type === 'heading' && blocks[i]?.level === 2) {
         h2Count++;
         if (h2Count === 2) return i; // Injeta antes do segundo H2
       }
     }
     return -1;
   }
   ```

---

## 3. Arquitetura do Player Facade de Alta Performance (Core Web Vitals)

Carregar um player tradicional do YouTube (`<iframe>` nativo) no carregamento inicial da página importa centenas de kilobytes de JavaScript, fontes e tracking externo, derrubando o **PageSpeed Insights** e afetando métricas vitais como **LCP (Largest Contentful Paint)** e **TBT (Total Blocking Time)**.

O Applin utiliza uma arquitetura **Lite Facade** ([ApplinLePlayer.tsx](file:///c:/Users/GenildoBurgosBarros/Desktop/bitbucket/teste/applin/src/components/blog/ApplinLePlayer.tsx)):

```mermaid
sequenceDiagram
    autonumber
    actor Leitor
    participant NextJS as Next.js (SSR/Client)
    participant DOM as Navegador / DOM
    participant YT as YouTube (nocookie)

    NextJS->>DOM: Renderiza Facade HTML/CSS (Thumbnail WebP + Botão Play Carmim)
    Note over DOM: Zero scripts externos do YouTube.<br/>Zero impacto em LCP/TBT.<br/>CLS = 0 (aspect-video travado).
    Leitor->>DOM: Clica no Botão de Play
    DOM->>YT: Monta iframe youtube-nocookie.com com autoplay=1
    YT-->>Leitor: Inicia reprodução instantânea
```

### Pilares de Engenharia do Facade:
1. **Zero Impacto no First Load:** O HTML inicial contém apenas uma tag `<button>` acessível e uma imagem estática da thumbnail oficial do vídeo.
2. **Zero Layout Shift (CLS = 0):** O container do player possui classe Tailwind `aspect-video w-full rounded-2xl overflow-hidden`, garantindo que a proporção 16:9 esteja reservada no DOM antes mesmo do carregamento da imagem.
3. **Privacidade Reforçada:** Ao clicar, o player carrega o domínio seguro `https://www.youtube-nocookie.com/embed/{id}?autoplay=1&rel=0`, minimizando cookies de terceiros.
4. **Resolução Inteligente de Thumbnail:** Utiliza a versão WebP de alta fidelidade `maxresdefault.jpg` com fallback resiliente para `hqdefault.jpg`.

---

## 4. Acessibilidade & Ergonomia Cognitiva (WCAG 2.2 AAA para 50+)

O público do Applin é composto por trabalhadores maduros (45+, 50+) e pessoas acessando por smartphones básicos:

1. **Chamada Contextual Externa de Alto Contraste:**
   - ❌ **Evitar:** Textos sobrepostos na parte inferior da imagem da thumbnail. As capas do *Applin Lê* já possuem manchetes grandes e QR Code; adicionar legendas escuras sobre a imagem torna o texto ilegível.
   - ✅ **Padrão Adotado:** Uma linha de chamada limpa, com ícone de fones de ouvido e alto contraste, posicionada **imediatamente acima do player**:
     > `🎧 Prefere ouvir enquanto lê? Aperte o play para ouvir a versão narrada (8 minutos).`
2. **Alvo de Toque Amplo:** O botão de play central possui área mínima de 64x64px com sombra pronunciada e cor oficial Carmim Editorial (`#BA2221`), oferecendo acionamento fácil no celular mesmo com dedos maiores ou tremores leves.
3. **Aria-Labels Descritivos:** O botão do player possui `aria-label="Assistir ao vídeo: [Título do Vídeo]"`, garantindo que leitores de tela (TalkBack / VoiceOver) anunciem a ação com clareza.

---

## 5. Espaçamento Editorial & Convivência com Outros Blocos

Para manter o ritmo visual calmo e evitar poluição cognitiva, o motor editorial impõe regras de espaçamento estritas:

| Elemento | Regra de Convivência com o Player |
|---|---|
| **Primeiro H2 (Resposta direta)** | Fica imediatamente acima do player (fornece a resposta antes da mídia). |
| **Segundo H2** | Inicia o aprofundamento logo após o player de vídeo. |
| **Lead Capture Card (Formulário)** | O algoritmo afasta o formulário de captura para pelo menos **2 H2s de distância** após o vídeo, impedindo que o leitor veja duas caixas interativas seguidas. |
| **Bloco de Anúncios (AdSense)** | Deve manter no mínimo 3 parágrafos de distância do player. |

---

## 6. SEO Semântico: Schema.org `VideoObject`

Para que o Google exiba o selo de vídeo na SERP e habilite os carrosséis de busca rica, a marcação estruturada deve estar interligada à entidade principal da página:

### Estrutura em `src/components/seo/StructuredData.tsx`:
O `VideoObject` é inserido diretamente no array `@graph` e referenciado no `BlogPosting`:

```typescript
const videoNode: WithContext<VideoObject> = {
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  '@id': `${articleUrl}#video`,
  name: video.title,
  description: video.description || article.description,
  thumbnailUrl: [video.thumbnailUrl || `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`],
  uploadDate: video.uploadDate,
  duration: video.duration, // Formato ISO 8601: "PT8M" ou "PT7M55S"
  contentUrl: `https://www.youtube.com/watch?v=${video.youtubeId}`,
  embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtubeId}`,
};

// Vínculo bidirecional no BlogPosting:
articleNode.video = { '@id': `${articleUrl}#video` };
```

---

## 7. Como Cadastrar Novos Vídeos (Guia Operacional Passo a Passo)

A esteira de vídeos é totalmente desacoplada do banco de dados (DynamoDB). Para associar um novo vídeo narrado do *Applin Lê* a um artigo publicado:

### Passo 1: Garantir que o Vídeo no YouTube está Disponível
- O vídeo no YouTube Studio deve estar com status **Não listado** (*Unlisted*) ou **Público** (*Public*). Vídeos privados não rodam no player facade.

### Passo 2: Registrar o Mapeamento em `src/lib/editorial/applinLeVideos.ts`
Adicione uma nova entrada na constante `APPLIN_LE_VIDEOS`:

```typescript
export const APPLIN_LE_VIDEOS: Record<string, ApplinLeVideoConfig> = {
  // ... outros artigos
  'meu-novo-artigo-slug': {
    youtubeId: 'ID_DO_YOUTUBE',
    title: 'Título Magnético do Vídeo',
    description: 'Descrição concisa resumindo o ensaio em áudio.',
    duration: 'PT9M08S', // Duração exata ou aproximada em ISO 8601
    durationMinutes: 9,   // Minutos exibidos no rótulo acessível
    uploadDate: '2026-11-19T00:00:00.000Z',
  },
};
```

### Passo 3: Executar a Bateria de Testes
```bash
npx vitest run src/components/blog/ApplinLePlayer.test.tsx src/components/blog/BlogBlockRenderer.test.tsx src/components/seo/StructuredData.test.ts
npm run typecheck
```

### Passo 4: Commit e Deploy
```bash
git add src/lib/editorial/applinLeVideos.ts
git commit -m "feat(blog): associar video do Applin Le ao artigo [slug]"
git push origin main
```

Após o deploy, o Next.js regenerará a página do artigo (via ISR) com o player facade e o `VideoObject` Schema.org injetados automaticamente.

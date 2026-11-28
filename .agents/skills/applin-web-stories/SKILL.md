---
name: applin-web-stories
description: Master skill e esteira oficial de criação, validação AMP e publicação de Google Web Stories no portal Applin (/web-stories e /web-stories/[slug]). Ative sempre que precisar gerar, revisar ou publicar Web Stories a partir de notícias ou guias do portal.
---

# Applin Web Stories (AMP HTML + S3/CDN + DynamoDB)

Especificação oficial para criação e publicação de **Google Web Stories** no portal **Applin** (`https://applin.com.br/web-stories/<slug>`).

---

## 1. Arquitetura Técnica

* **Player AMP isolado (`src/app/web-stories/[slug]/route.ts`):** Route Handler que entrega `<html amp lang="pt-BR">` puro (sem `AppRootLayout.tsx`, React ou scripts Next.js), com `Cache-Control: public, s-maxage=86400, stale-while-revalidate=604800`.
* **Hub editorial (`src/app/(pt)/(editorial)/web-stories/page.tsx`):** Server Component seguindo o padrão de `/noticias` (`StickySectionHero` sem badge vermelho, busca via `WebStoriesHubClient.tsx`, `<AdSenseDisplay className="!my-6" />` e `<ToolsGuidesFeed />`).
* **DynamoDB isolado (`src/lib/db/dynamoWebStories.ts`):** registros gravados com `PK: WEB_STORY#<slug>` e `GSI1_PK: WEB_STORY_STATUS#<status>`, evitando poluir `ARTICLE#` (`/blog`, `/noticias`, `/feed.xml` e `/news-sitemap.xml`).
* **Mídia na CDN (`src/lib/aws/s3.ts` — `uploadWebStoryMedia`):** gera via `sharp` e envia para `https://cdn.applin.com.br/web-stories/<slug>/`:
  * `poster-3x4.webp` (`900×1200`) — obrigatório em `poster-portrait-src`.
  * 3 variações `9:16` (`1080×1920`) para alternar entre slides (`slide-bg-9x16.webp`, `slide-bg-2-9x16.webp` com blur sutil, `slide-bg-3-9x16.webp`).

---

## 2. Padrão Visual & Diretrizes do Google (Obrigatório)

1. **Limites de Texto (`src/lib/editorial/webStories.ts`):**
   * Título do Story: máximo **60 caracteres**.
   * Título do slide: máximo **55 caracteres**.
   * Corpo do slide: máximo **140 caracteres** (leitura rápida em 2–3 linhas).
   * Quantidade ideal: **6 a 7 slides** (mínimo 4, máximo 30).
2. **Zero Texto Queimado na Imagem:** todo texto deve estar em camada HTML (`<amp-story-grid-layer template="vertical">`) usando `Source Serif 4` e `Source Sans 3` sobre scrim escuro WCAG AAA (`#061526` / `#0A2540`).
3. **Sem Animação Cansativa:** imagens de fundo ficam **estáticas** (proibido `zoom-in` contínuo). Apenas título e texto usam `animate-in="fade-in" animate-in-duration="0.35s"`.
4. **Identidade Visual & Áudio:**
   * Logo branca oficial (`https://cdn.applin.com.br/brand/applin-story-logo-white.png`) exibida no canto superior direito de todos os slides.
   * `publisher-logo-src`: `https://applin.com.br/apple-touch-icon.png`.
   * `background-audio`: **desativado**.
5. **Canonical & Conversão:**
   * Auto-canonical obrigatório: `https://applin.com.br/web-stories/<slug>`.
   * Último slide sempre inclui `<amp-story-page-outlink layout="nodisplay">` apontando para a notícia (`/noticias/...`) ou guia (`/blog/...`) original.

---

## 3. Esteira CLI (Geração, Validação AMP e Publicação)

### Passo 1: Gerar rascunho + mídias 3:4 e 9:16 na CDN
```bash
npm run story:generate -- --from-slug <slug-da-noticia-ou-guia> --upload-media
```

### Passo 2: Validar com `amphtml-validator` e Publicar
```bash
npm run story:publish -- --slug <slug>
```
* O script **aborta automaticamente** se `amphtml-validator` retornar qualquer erro (`status !== "PASS"`).
* Ao passar, publica no DynamoDB, purga `/web-stories/<slug>` e `/web-stories` via `/api/revalidate` e notifica o **IndexNow**.

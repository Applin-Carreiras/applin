# Diretrizes de Mídia e Imagens do Blog (Padrão CDN)

Este documento define a arquitetura e os padrões para todos os ativos visuais (capas e imagens internas) do Blog Applin.

---

## ⚠️ Regra Crítica para Desenvolvedores e Agentes de IA

> **NUNCA comite arquivos binários de imagem (WebP, PNG, JPG) dentro deste repositório Git.**  
> Todas as imagens do blog são hospedadas em Object Storage na AWS (S3) e distribuídas globalmente pela Cloudflare CDN em `https://cdn.applin.com.br/blog/articles/...`.

---

## 1. Arquitetura de Entrega

```text
[AWS S3 Bucket: gb-core-blog-images-public-prod-genildoburgos]
                           │
                           ▼
             [Cloudflare CDN Edge Worker]
                           │
                           ▼
          [https://cdn.applin.com.br/blog/...]
                           │
             ┌─────────────┴─────────────┐
             ▼                           ▼
    [Next.js <Image />]        [Google Imagens / SEO]
```

- **Origem S3:** `s3://gb-core-blog-images-public-prod-genildoburgos/blog/articles/<slug>/`
- **Domínio Público CDN:** `https://cdn.applin.com.br/blog/articles/<slug>/<arquivo>.webp`
- **Cache-Control:** `public, max-age=31536000, immutable` (1 ano no Edge e no navegador)
- **Modo Next.js:** O domínio `cdn.applin.com.br` está autorizado em `next.config.ts` (`images.remotePatterns`).

---

## 2. Padrões de Mídia por Artigo

Cada artigo deve possuir duas versões de capa em formato **WebP**:

| Tipo | Dimensões | Proporção | Uso Principal | Nome Canônico |
|---|---|---|---|---|
| **Capa Horizontal** | `1200×675` px | 16:9 | Open Graph, Twitter Card, topo do artigo | `cover-horizontal.webp` |
| **Capa Quadrada** | `800×800` px | 1:1 | Feeds mobile, WhatsApp share, cards compactos | `cover-square.webp` |

### Especificações Técnicas:
- **Formato obrigatório:** `image/webp`
- **Qualidade recomendada:** 85% (esforço 6 via sharp)
- **Espaço de cores:** sRGB

---

## 3. SEO e Convenção de Nomenclatura (Google Imagens)

Para otimizar o ranqueamento orgânico no **Google Imagens**:

1. **Nome da Pasta / Slug:** Sempre utilizar o slug canônico do artigo em português.
   - Exemplo: `blog/articles/curriculo-para-estagio-em-tecnologia/`
2. **Atributo `coverAlt` (Obrigatório e Crítico):**
   - O campo `media.coverAlt` **deve ser sempre preenchido** com uma descrição acessível e rica em palavras-chave em português.
   - *Exemplo:* `"Currículo para estágio em tecnologia: como estruturar projetos práticos no GitHub e ser chamado para entrevistas"`.

---

## 4. Como Subir Novas Imagens (Esteira Automatizada)

O repositório possui uma ferramenta CLI que processa a imagem original, gera os WebPs horizontal e quadrado com `sharp` e faz o upload direto para o S3:

```bash
# Sintaxe:
npm run blog:upload-cover -- --slug <slug-do-artigo> --file <caminho-da-imagem> --alt "Descrição acessível SEO"

# Exemplo:
npm run blog:upload-cover -- --slug curriculo-estagio-ti --file ./capa-original.png --alt "Modelo de currículo para estágio em tecnologia"
```

O script retornará os links canônicos da CDN e atualizará os metadados do artigo no DynamoDB automaticamente.

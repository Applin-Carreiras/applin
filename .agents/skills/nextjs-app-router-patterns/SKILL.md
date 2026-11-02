---
name: nextjs-app-router-patterns
description: Padrões arquiteturais para Next.js 16 (App Router) com React 19: Server Components por padrão, fronteiras de cliente restritas a folhas, On-Demand ISR com cache tags, streaming com Suspense e rotas de BFF seguras.
---

# Next.js 16 App Router — Padrões Arquiteturais no Applin

Guia de engenharia de software para o motor **Next.js 16 (App Router) + React 19** do Applin (`https://applin.com.br`).

---

## 1. Server Components (RSC) por Padrão

No Applin, toda página, layout e componente de renderização textual é um **Server Component por padrão**:

* **Benefícios:**
  * **Zero Bundle JS para Conteúdo:** O HTML do artigo e o JSON-LD chegam pré-renderizados do servidor para o Googlebot e leitores de tela sem sobrecarregar a CPU do cliente.
  * **Segurança Total:** Segredos de API, credenciais AWS e chamadas de banco nunca vazam para o bundle do navegador.
  * **Performance Web Vitals:** Menor Time-to-First-Byte (TTFB) e Largest Contentful Paint (LCP) otimizado.

---

## 2. Fronteiras de Cliente nas Folhas (Leaf-Only `'use client'`)

Aplique a diretiva `'use client'` **estritamente nos nós-folha da árvore** que exigem interatividade do navegador:

```text
[src/app/(pt)/(editorial)/blog/[slug]/page.tsx] (Server Component)
      │
      ├─► [BlogArticleLayout.tsx] (Server Component)
      │      ├─► [BlogTableOfContents.tsx] ('use client' - toggle mobile e scroll ativo)
      │      └─► [BlogBlockRenderer.tsx] (Server Component)
      │
      └─► [LeadCaptureCard.tsx] ('use client' - estado de formulário e inputs)
```

### Regras Inegociáveis:
1. **NUNCA marque rotas (`page.tsx`) ou layouts (`layout.tsx`) com `'use client'`.** Isso destrói o streaming de HTML e prejudica a indexação orgânica.
2. **Passe dados serializados do Server Component para o Client Component via props.** Evite disparar requisições adicionais de `useEffect` no cliente para dados que o servidor já possui.

---

## 3. Data Fetching, Cache & On-Demand ISR

O acervo editorial opera sob **Incremental Static Regeneration (ISR)** com DynamoDB e fallback estático local:

1. **Camada de Busca (`src/lib/editorial/articleService.ts`):**
   * Em runtime de produção, busca os artigos via AWS SDK (`src/lib/aws/dynamo.ts`).
   * Em caso de falha de rede ou modo offline, recorre ao snapshot tipado de fallback (`src/lib/editorial/registry.generated.ts`).
2. **Revalidação On-Demand (`/api/revalidate`):**
   * As páginas utilizam tags semânticas de cache (`blog-feed`, `blog-post-${slug}`).
   * Ao publicar ou editar um artigo via CLI (`npm run blog:publish`), a purga é disparada imediatamente:
     ```typescript
     revalidatePath(`/blog/${slug}`);
     revalidatePath("/blog");
     revalidateTag(`blog-post-${slug}`, "default");
     ```

---

## 4. Tratamento de Estados: Loading, Error e Not-Found

* **`loading.tsx` / `<Suspense>`:** Utilizado para envolver seções mais pesadas ou lentas sem travar a renderização inicial do corpo do artigo.
* **`error.tsx`:** Deve ser um Client Component (`'use client'`) com fallback visual amigável e botão de recuperação (`reset()`), capturando exceções sem derrubar a aplicação inteira.
* **`not-found.tsx`:** Emite HTTP 404 canônico para slugs inexistentes com links rápidos para a Home do Blog (`/blog`) e busca interna (`/busca`).

---

## 5. Metadados e SEO Dinâmico (`generateMetadata`)

Toda rota dinâmica de artigo (`[slug]/page.tsx`) deve exportar a função assíncrona `generateMetadata`:

```typescript
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getEditorialPost(slug);

  if (!post) {
    return { title: "Artigo não encontrado | Applin" };
  }

  return {
    title: post.seoTitle || post.title,
    description: post.description,
    alternates: {
      canonical: `https://applin.com.br/blog/${slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url: `https://applin.com.br/blog/${slug}`,
      type: "article",
      images: [
        {
          url: post.media?.coverHorizontal || "/images/og-default.png",
          width: 1200,
          height: 675,
          alt: post.media?.coverAlt || post.title,
        },
      ],
    },
  };
}
```

---

## 6. Edge Middleware & Arquivos Voláteis do Next.js

1. **Edge Middleware (`src/middleware.ts`):**
   * Opera na camada Edge da Vercel antes de qualquer computação de rota SSR.
   * Utilizado exclusivamente para rejeição acelerada HTTP 410 Gone de artigos descontinuados (`PRUNED_ARTICLE_SLUGS`), economizando crawl budget de robôs de busca.
   * Não utilizar middleware para redirecionamentos 301 estruturais — esses pertencem a `next.config.ts` e `src/lib/seo/redirects.ts`.
2. **Higienização de `next-env.d.ts`:**
   * O Next.js atualiza dinamicamente o arquivo `next-env.d.ts` durante build ou testes locais.
   * Antes de operações de git merge ou release, execute `git checkout next-env.d.ts` para evitar bloqueios de merge.

---

## 7. Checklist de Arquitetura Next.js

- [ ] A rota `page.tsx` permanece como Server Component (sem `'use client'`)?
- [ ] O componente interativo que usa hooks (`useState`, `useRef`) foi isolado em arquivo próprio com `'use client'`?
- [ ] Os dados foram injetados via props no servidor, sem cascata de `useEffect` no navegador?
- [ ] A URL canônica emitida em `generateMetadata` usa o domínio oficial `https://applin.com.br`?
- [ ] A purga de cache ISR foi considerada na esteira de publicação (`npm run seo:reindex`)?

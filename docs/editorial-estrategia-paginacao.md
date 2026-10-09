# Estratégia de Arquivo Paginado e Descoberta Editorial (#7)

Este documento registra a arquitetura e diretrizes de SEO para paginação e eliminação de órfãos de navegação no portal editorial Applin, atendendo à Issue #7 (Fase 2 · Estrutural, Epic #2).

---

## 1. Problema & Motivação

Anteriormente:
- "Publicações recentes" na home do blog mostrava apenas `slice(0, 8)`.
- `ThemeSection` na home cortava cada tema em 6 artigos sem links de arquivo.
- Hubs de clusters exibiam artigos sem paginação cronológica de navegação profunda.
- Artigos fora desses recortes ficavam acessíveis **apenas pelo sitemap XML**, constituindo **órfãos de navegação** (páginas indexáveis sem links HTML rastreáveis a partir da home/hubs).

---

## 2. Diretrizes de SEO do Google Search Central para Paginação

Seguindo as recomendações oficiais de rastreamento e indexação:
1. **URLs Canônicas Auto-referenciáveis:**
   - Cada página de arquivo possui sua própria URL canônica estável (ex: `/blog/recentes/page/2` aponta para `/blog/recentes/page/2`, nunca para a página 1).
   - A página 1 do arquivo possui rota canônica limpa (`/blog/recentes` e `/blog/[hub]`), com redirecionamento 301 de `/page/1` para a raiz.
2. **Sem `noindex` no Arquivo:**
   - Páginas paginadas permanecem indexáveis (`robots: { index: true, follow: true, googleBot: { "max-image-preview": "large", "max-snippet": -1 } }`) para permitir descoberta e fluxo de PageRank/autoridade interna.
3. **Links HTML Rastreáveis (`<a href>`):**
   - Navegação paginada com `<Link>` (tags `<a>` convencionais), botões Anterior / Próximo com `rel="prev"` e `rel="next"`, e números de página navegáveis.
4. **Metadados Diferenciados:**
   - Títulos indicam a página atual: `Publicações recentes — Página 2 de 4 | Blog Applin`.

---

## 3. Estrutura de Rotas Implementada

| Rota | Tipo | Finalidade | Capacidade |
|---|---|---|---|
| `/blog/recentes` | Estática / ISR | Página 1 do arquivo cronológico de todos os artigos do blog | 12 artigos / página |
| `/blog/recentes/page/[page]` | Dinâmica / SSG+ISR | Páginas subsequentes (2, 3...) do arquivo cronológico | 12 artigos / página |
| `/blog/[hub]` | Estática / ISR | Página-pilar do hub com Hero, Destaques e seções por cluster | Destaques + até 6 artigos / cluster |
| `/blog/[hub]/page/[page]` | Dinâmica / SSG+ISR | Arquivo paginado aprofundado do hub temático | 8 artigos / página |

---

## 4. Conexões de Navegação Interna (Zero Órfãos)

1. **Home do Blog (`/blog`):**
   - `RecentPublicationsSection`: Link no topo da seção `"Ver todas as publicações recentes →"` apontando para `/blog/recentes`.
   - `ThemeSection`: Título de cada tema e link no rodapé `"Ver todos os artigos de {Tema} →"` apontando para o hub correspondente (`/blog/{hub}` ou `/noticias`).
2. **Hubs Editoriais (`/blog/[hub]`):**
   - Paginação inferior quando o acervo do hub excede o limite da primeira página, direcionando para `/blog/[hub]/page/2`.
3. **Breadcrumbs:**
   - Trilha padronizada `Início > Blog > Recentes > Página N` e `Início > Blog > {Hub} > Página N` tanto no HTML visual quanto no schema `BreadcrumbList`.

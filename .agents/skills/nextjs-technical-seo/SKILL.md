---
name: nextjs-technical-seo
description: Technical SEO rules, Schema.org JSON-LD structured data, metadata generation, and Cloudflare CDN media protocol for Applin.
---

# Next.js Technical SEO (Applin)

Standard for on-page SEO, metadata generation, Googlebot crawler optimization, and CDN media compliance on `https://applin.com.br`.

---

## 1. Domain & Canonical URL Invariants

* **Canonical Domain:** Strictly **`https://applin.com.br`**. Never use `app.applin.com.br` or staging domains in canonical tags or metadata.
* **`metadataBase`:** Defined in `src/app/AppRootLayout.tsx` (never create duplicate `metadataBase` in `layout.tsx`).
* **Canonical URL tags:** Every page must specify an explicit canonical link:
  ```typescript
  alternates: {
    canonical: `https://applin.com.br/blog/${slug}`,
  }
  ```

---

## 2. Structured Data (JSON-LD)

All structured data must be rendered through `src/components/seo/StructuredData.tsx` or typed schema builders in `src/lib/seo/`:

1. **`Article` (Blog & Notícias):**
   * Mandatory fields: `headline`, `description`, `image` (CDN array), `datePublished`, `dateModified`, `author` (`Person`), `publisher` (`Organization`).
2. **`BreadcrumbList`:**
   * Rendered on all hub, article, and author pages.
   * Items must declare exact 1-indexed `position`, `name`, and absolute `item` URL.
3. **`FAQPage`:**
   * Used on Hub pages (`src/lib/editorial/hubFaq.ts`) and articles with FAQ sections.
4. **`Person` / Author:**
   * Declared on author profile routes (`/autor/[author]`) with bio, social profiles, and credentials to satisfy Google E-E-A-T.

---

## 3. Blog & News Media CDN Protocol (Mandatory)

1. **Zero Binary Commits in Git:**
   * NEVER commit `.webp`, `.png`, `.jpg` binaries into the git repository.
2. **Cloudflare CDN Delivery:**
   * All images must resolve from the production CDN:
     `https://cdn.applin.com.br/blog/articles/<slug>/<image-name>.webp`
3. **Image Proportions & Alt Text:**
   * Respect aspect ratios in `src/lib/editorial/media.ts` (`cover-horizontal.webp` 1200x630, `cover-square.webp` 600x600).
   * Every article manifest MUST specify a rich, descriptive `coverAlt` in pt-BR for Google Images SEO.

---

## 4. Quality Gates & SEO Validation

Always run the dedicated SEO validators before pushing:

```bash
# Validate internal links and anchors
npm run validate:links

# Validate redirect integrity
npm run validate:redirects

# Validate blog E-E-A-T, clusters and media manifests
npm run blog:validate
```

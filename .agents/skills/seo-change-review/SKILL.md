---
name: seo-change-review
description: "Reviews a code diff, pull request, deployment or specification for SEO regressions in Next.js routes, URLs, redirects, canonicals, robots directives, meta tags, structured data, rendering mode, and CDN media compliance, rating impact as LOW, MEDIUM, HIGH, or CRITICAL. Use when reviewing code changes, PRs, or architecture specs. Do NOT use for live auditing of unedited production URLs."
license: MIT
---

# SEO Change Review (Applin / Next.js 16)

Review proposed code changes, Pull Requests, diffs, and specifications for SEO regressions before they reach production.

---

## 1. Applin & Next.js Specific Checkpoints

Before general static analysis, inspect the specific areas where SEO regressions occur in Applin:

1. **Canonical & `metadataBase` Integrity:**
   * Canonical domain MUST strictly be `https://applin.com.br` (never `app.applin.com.br` or staging domains).
   * `metadataBase` lives exclusively in `src/app/AppRootLayout.tsx`. Never re-declare a conflicting `metadataBase` in child layouts.
   * Verify that dynamic route metadata (`generateMetadata`) emits valid `alternates: { canonical: ... }`.

2. **Zero Image Binaries in Git (Rule 12):**
   * Diff check: ensure no binary files (`.webp`, `.png`, `.jpg`, `.jpeg`, `.gif`) are added under `public/images/` or elsewhere.
   * All media must point to Cloudflare CDN: `https://cdn.applin.com.br/blog/articles/<slug>/<image-name>.webp`.
   * Check for required descriptive `coverAlt` in pt-BR.

3. **Generated Registry Guardrail:**
   * Ensure `src/lib/editorial/registry.generated.ts` was NOT hand-edited in the diff. Any update to articles must be regenerated via `npm run blog:sync`.

4. **Rendering & Server Component Boundaries:**
   * Verify that routes under `src/app/(pt)/(editorial)/` remain Server Components. Adding `'use client'` to route pages strips SSR HTML, destroying indexable text.
   * Client components must be restricted to interactive leaf elements (e.g., `SearchOverlay.tsx`).

5. **Structured Data (JSON-LD) Preservation:**
   * Check diffs touching `src/components/seo/StructuredData.tsx` or editorial manifest loaders.
   * Do not drop mandatory fields: `headline`, `image`, `datePublished`, `dateModified`, `author`, `publisher`.

---

## 2. Review Workflow

1. **Map Change Scope:**
   * Does the change touch routes, layouts, middleware, sitemaps, robots, or shared head components?
   * *A 1-line diff in a shared layout (`AppRootLayout.tsx`) has site-wide reach.*
2. **Trace Findings to Production Impact:**
   * State what would happen if deployed (e.g., duplicate indexing, broken canonicals, 404/308 redirect loops).
3. **Classify Evidence State:**
   * `observed`: clearly present in the diff/code.
   * `inferred`: deduced consequence.
   * `not_measured` / `not_available`: requires runtime or deployment verification.
4. **Rate Severity:**
   * **CRITICAL:** Site-wide indexing disruption, canonical pointing site-wide to one URL, `Disallow: /` or `noindex` leaked to production, SSR disabled on editorial hubs.
   * **HIGH:** Gaps in redirect maps, broken sitemap generation, dropped pagination links, large URL group 404s.
   * **MEDIUM:** Title/meta template changes, schema property drops, internal link blocks removed.
   * **LOW:** Copy edits, cosmetic markup adjustments, additive metadata.
5. **Mark Blocking vs Non-Blocking:**
   * Mark as **BLOCKING** if it makes URLs unreachable/non-indexable at scale, changes URLs without 301 redirects, or cannot be quickly rolled back.

---

## 3. Evidence Tooling

This skill bundles deterministic evidence scripts:

* **Page signals analysis (HTML or URL):**
  ```bash
  node .agents/skills/seo-change-review/scripts/page-signals.mjs --file <page.html>
  # or
  node .agents/skills/seo-change-review/scripts/page-signals.mjs --url <url>
  ```
  Extracts title, meta, canonical, meta robots, headings, links, images, and JSON-LD syntax.

* **Hreflang validation (if multi-locale):**
  ```bash
  node .agents/skills/seo-change-review/scripts/hreflang-check.mjs --file <pages.json>
  ```

---

## 4. Applin CI Verification Protocol

Run the automated quality gates before approving any change:

```bash
# Full umbrella check
npm run verify

# Editorial integrity checks
npm run blog:sync -- --check
npm run blog:validate
npm run validate:links
npm run validate:redirects
```

All findings must provide:
1. File and line number reference.
2. The minimal code fix.
3. The command or verification step that proves resolution.

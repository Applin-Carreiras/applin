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

6. **Edge Middleware & HTTP 410 Gone Verification (Issue #147):**
   * When reviewing route pruning or descontinuations, verify that slugs are registered in `PRUNED_ARTICLE_SLUGS` in `src/middleware.ts`.
   * Pruned URLs must return HTTP 410 Gone with `X-Robots-Tag: noindex, nofollow`.
   * **Precedence Check:** Ensure `next.config.ts` does NOT contain conflicting 301 redirects for pruned slugs, as Next.js config redirects evaluate before middleware.

7. **Consolidation & 301 Redirect Integrity (Issue #148):**
   * Any consolidated secondary URL must have an explicit 301 permanent redirect registered in `src/lib/seo/redirects.ts` and `next.config.ts`.
   * **Zero Redirect Chains:** A -> B -> C is strictly forbidden. Mappings must resolve directly (A -> C).
   * **Zero Loops:** Ensure no circular rules exist (`npm run validate:redirects`).
   * **Internal Link Health:** Internal links and `relatedArticleIds` in the catalog must be updated to link directly to the leader URL, avoiding internal 301 hops (`npm run validate:links`).

8. **IndexNow & Cache Invalidation Verification (Issue #149):**
   * Whenever URLs are altered, merged (301), or pruned (410), verify that the deployment checklist includes running `npm run seo:reindex -- --revalidate`.
   * Check sitemap hygiene: verify that neither 410 nor 301 URLs are included in `sitemap.xml`.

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

---

## 5. Live Staging Validation (`dev.applin.com.br`)

After pushing to the `developer` branch, test the deployed Edge on the fixed staging domain before approving the Pull Request to `main`:

```bash
# 1. Test 410 Gone with noindex header for pruned routes
curl -I https://dev.applin.com.br/blog/<pruned-slug>

# 2. Test 301 Permanent Redirect for consolidated routes
curl -I https://dev.applin.com.br/blog/<secondary-slug>

# 3. Test 200 OK and prerender headers for active routes
curl -I https://dev.applin.com.br/blog/<leader-slug>

# 4. Verify sitemap exclusion of pruned articles
curl -s https://dev.applin.com.br/sitemap.xml | grep "<pruned-slug>"
```

const baseUrlArgIndex = process.argv.indexOf("--base-url");
const baseUrlArg = baseUrlArgIndex >= 0 ? process.argv[baseUrlArgIndex + 1] : "";
const BASE_URL = (baseUrlArg || process.env.NEWS_SEO_BASE_URL || "https://applin.com.br").replace(/\/$/, "");
const SITEMAP_URL = `${BASE_URL}/news-sitemap.xml`;

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function normalizeText(value) {
  return decodeEntities(value.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim());
}

function firstMatch(source, expression) {
  return source.match(expression)?.[1] || "";
}

function instant(value) {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function extractNewsEntries(xml) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => {
    const node = match[1];
    return {
      url: decodeEntities(firstMatch(node, /<loc>([\s\S]*?)<\/loc>/)),
      title: normalizeText(firstMatch(node, /<news:title>([\s\S]*?)<\/news:title>/)),
      publicationDate: firstMatch(node, /<news:publication_date>([\s\S]*?)<\/news:publication_date>/),
    };
  });
}

function extractNewsArticle(html) {
  for (const match of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const payload = JSON.parse(match[1]);
      const graph = Array.isArray(payload?.["@graph"]) ? payload["@graph"] : [payload];
      const article = graph.find((node) => node?.["@type"] === "NewsArticle");
      if (article) return article;
    } catch {
      // Ignore unrelated JSON-LD blocks and continue searching.
    }
  }
  return null;
}

function addError(errors, url, message) {
  errors.push(`${url}: ${message}`);
}

async function main() {
  const errors = [];
  const sitemapResponse = await fetch(SITEMAP_URL);
  if (!sitemapResponse.ok) {
    throw new Error(`News Sitemap retornou HTTP ${sitemapResponse.status}: ${SITEMAP_URL}`);
  }

  const entries = extractNewsEntries(await sitemapResponse.text());
  if (entries.length === 0) {
    console.log(`News SEO validation: sitemap vazio (${SITEMAP_URL}).`);
    return;
  }

  for (const entry of entries) {
    if (!entry.url) {
      errors.push("News Sitemap contém uma entrada sem <loc>.");
      continue;
    }

    let response;
    const fetchUrl = (() => {
      try {
        const parsedEntry = new URL(entry.url);
        const parsedBase = new URL(BASE_URL);
        if (parsedEntry.origin !== parsedBase.origin) {
          return `${parsedBase.origin}${parsedEntry.pathname}${parsedEntry.search}`;
        }
      } catch {
        // Fallback to entry.url if URL parsing fails.
      }
      return entry.url;
    })();
    try {
      response = await fetch(fetchUrl, { redirect: "error" });
    } catch (error) {
      addError(errors, entry.url, `URL não respondeu diretamente sem redirecionamento: ${error.message}`);
      continue;
    }
    if (!response.ok) {
      addError(errors, entry.url, `página retornou HTTP ${response.status}`);
      continue;
    }

    const html = await response.text();
    const canonical = decodeEntities(firstMatch(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i));
    const htmlTitle = normalizeText(firstMatch(html, /<title>([\s\S]*?)<\/title>/i));
    const h1 = normalizeText(firstMatch(html, /<h1\b[^>]*>([\s\S]*?)<\/h1>/i));
    const article = extractNewsArticle(html);
    const visibleDate = firstMatch(html, /<time\b(?=[^>]*data-news-publication-date=["']true["'])(?=[^>]*dateTime=["']([^"']+)["'])[^>]*>/i);
    const visibleUpdateDate = firstMatch(html, /<time\b(?=[^>]*data-news-editorial-update-date=["']true["'])(?=[^>]*dateTime=["']([^"']+)["'])[^>]*>/i);

    if (canonical !== entry.url) addError(errors, entry.url, `canonical divergente: ${canonical || "ausente"}`);
    if (!article) {
      addError(errors, entry.url, "NewsArticle ausente no JSON-LD");
      continue;
    }
    if (entry.title !== article.headline) addError(errors, entry.url, "news:title diverge de NewsArticle.headline");
    if (h1 && h1 !== article.headline) addError(errors, entry.url, "h1 diverge de NewsArticle.headline");
    if (htmlTitle && htmlTitle !== article.headline && !htmlTitle.startsWith(`${article.headline} |`)) {
      addError(errors, entry.url, "title diverge de NewsArticle.headline");
    }

    const sitemapPublished = instant(entry.publicationDate);
    const jsonPublished = instant(article.datePublished);
    const jsonModified = instant(article.dateModified);
    const visiblePublished = instant(visibleDate);
    if (sitemapPublished === null) addError(errors, entry.url, "publication_date inválida");
    if (jsonPublished === null) addError(errors, entry.url, "datePublished ausente ou inválida");
    if (jsonModified === null) addError(errors, entry.url, "dateModified ausente ou inválida");
    if (sitemapPublished !== null && jsonPublished !== null && sitemapPublished !== jsonPublished) {
      addError(errors, entry.url, "publication_date diverge de datePublished");
    }
    if (jsonPublished !== null && jsonModified !== null && jsonPublished > jsonModified) {
      addError(errors, entry.url, "datePublished é posterior a dateModified");
    }
    if (visiblePublished === null) addError(errors, entry.url, "data de publicação visível ausente ou inválida");
    if (visiblePublished !== null && jsonPublished !== null && visiblePublished !== jsonPublished) {
      addError(errors, entry.url, "data visível diverge de datePublished");
    }
    const visibleModified = instant(visibleUpdateDate);
    if (visibleModified !== null && jsonModified !== null && visibleModified !== jsonModified) {
      addError(errors, entry.url, "data editorial visível diverge de dateModified");
    }
    if (visibleModified === null && jsonPublished !== null && jsonModified !== null && jsonPublished !== jsonModified) {
      addError(errors, entry.url, "dateModified não possui atualização editorial visível correspondente");
    }
  }

  if (errors.length > 0) {
    console.error(`News SEO validation falhou com ${errors.length} erro(s):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
    return;
  }

  console.log(`News SEO validation aprovado: ${entries.length} notícia(s) consistente(s).`);
}

main().catch((error) => {
  console.error(`News SEO validation falhou: ${error.message}`);
  process.exitCode = 1;
});

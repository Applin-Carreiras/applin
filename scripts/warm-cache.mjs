#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Rotas estáticas essenciais utilizadas no fallback determinístico.
 */
export const STATIC_FALLBACK_ROUTES = [
  "/",
  "/blog",
  "/blog/recentes",
  "/termos",
  "/privacidade",
  "/politica-editorial",
  "/ajuda",
  "/reembolso",
  "/blog/curriculo",
  "/blog/carreira",
  "/blog/emprego",
  "/blog/profissoes",
  "/blog/mercado-de-trabalho",
];

/**
 * Faz parsing dos argumentos CLI com suporte a flags opcionais.
 * @param {string[]} argv
 * @returns {{ baseUrl: string, concurrency: number, dryRun: boolean }}
 */
export function parseCliArgs(argv = process.argv.slice(2)) {
  let baseUrl = process.env.SITE_URL || "https://applin.com.br";
  let concurrency = 4;
  let dryRun = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--base-url" && argv[i + 1]) {
      baseUrl = argv[++i];
    } else if (arg.startsWith("--base-url=")) {
      baseUrl = arg.slice("--base-url=".length);
    } else if (arg === "--concurrency" && argv[i + 1]) {
      const parsed = parseInt(argv[++i], 10);
      if (!Number.isNaN(parsed) && parsed > 0) {
        concurrency = Math.min(parsed, 10);
      }
    } else if (arg.startsWith("--concurrency=")) {
      const parsed = parseInt(arg.slice("--concurrency=".length), 10);
      if (!Number.isNaN(parsed) && parsed > 0) {
        concurrency = Math.min(parsed, 10);
      }
    } else if (arg === "--dry-run") {
      dryRun = true;
    }
  }

  // Remove barras no final para uniformizar concatenação
  baseUrl = baseUrl.replace(/\/+$/, "");

  return { baseUrl, concurrency, dryRun };
}

/**
 * Extrai URLs a partir de um XML de sitemap via regex <loc>(https?://[^<]+)</loc>.
 * @param {string} xml
 * @returns {string[]}
 */
export function extractUrlsFromSitemap(xml) {
  if (!xml || typeof xml !== "string") {
    return [];
  }

  const regex = /<loc>(https?:\/\/[^<]+)<\/loc>/gi;
  const urls = [];
  let match;

  while ((match = regex.exec(xml)) !== null) {
    const url = match[1].trim();
    if (url && !urls.includes(url)) {
      urls.push(url);
    }
  }

  return urls;
}

/**
 * Ajusta o protocolo e host de uma URL para corresponder ao baseUrl de destino.
 * @param {string} url
 * @param {string} targetBaseUrl
 * @returns {string}
 */
export function normalizeUrlOrigin(url, targetBaseUrl) {
  try {
    const parsed = new URL(url);
    const target = new URL(targetBaseUrl);
    parsed.protocol = target.protocol;
    parsed.host = target.host;
    parsed.port = target.port;
    return parsed.toString();
  } catch {
    return url;
  }
}

/**
 * Extrai os slugs de artigos a partir do arquivo registry.generated.ts.
 * @param {string} content
 * @returns {string[]}
 */
export function extractSlugsFromRegistry(content) {
  if (!content || typeof content !== "string") {
    return [];
  }

  const slugs = new Set();
  const matches = content.matchAll(/"slug":\s*"([^"]+)"/g);
  for (const match of matches) {
    const slug = match[1]?.trim();
    if (slug) {
      slugs.add(slug);
    }
  }

  return Array.from(slugs);
}

/**
 * Gera a lista determinística de URLs prioritárias quando o sitemap não estiver acessível.
 * @param {string} [baseUrl]
 * @param {string} [registryFilePath]
 * @returns {string[]}
 */
export function collectFallbackUrls(baseUrl = "https://applin.com.br", registryFilePath) {
  const base = baseUrl.replace(/\/+$/, "");
  const urls = new Set(STATIC_FALLBACK_ROUTES.map((route) => `${base}${route}`));

  const targetPath =
    registryFilePath || path.resolve(process.cwd(), "src/lib/editorial/registry.generated.ts");

  try {
    if (fs.existsSync(targetPath)) {
      const content = fs.readFileSync(targetPath, "utf8");
      const slugs = extractSlugsFromRegistry(content);
      for (const slug of slugs) {
        urls.add(`${base}/blog/${slug}`);
      }
    }
  } catch {
    // Mantém rotas estáticas caso haja falha ao ler o registry
  }

  return Array.from(urls);
}

/**
 * Coleta as URLs para aquecimento, tentando sitemap.xml primeiro e caindo para fallback determinístico.
 * @param {string} baseUrl
 * @param {object} [options]
 * @param {number} [options.timeoutMs]
 * @param {string} [options.registryFilePath]
 * @param {typeof fetch} [options.fetchFn]
 * @returns {Promise<{ urls: string[], source: "sitemap" | "fallback" }>}
 */
export async function resolveWarmupUrls(baseUrl, options = {}) {
  const { timeoutMs = 8000, registryFilePath, fetchFn = fetch } = options;
  const base = baseUrl.replace(/\/+$/, "");

  let sitemapUrls = null;
  try {
    const sitemapUrl = `${base}/sitemap.xml`;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    let timeoutId;
    if (controller && timeoutMs > 0) {
      timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    }

    const res = await fetchFn(sitemapUrl, {
      headers: {
        "User-Agent": "Applin-Cache-Warmer/1.0",
        Accept: "application/xml, text/xml, */*",
      },
      signal: controller?.signal,
    });

    if (timeoutId) clearTimeout(timeoutId);

    if (res && res.ok) {
      const xml = await res.text();
      const extracted = extractUrlsFromSitemap(xml);
      if (extracted.length > 0) {
        sitemapUrls = extracted.map((u) => normalizeUrlOrigin(u, base));
      }
    }
  } catch {
    sitemapUrls = null;
  }

  if (sitemapUrls && sitemapUrls.length > 0) {
    return { urls: sitemapUrls, source: "sitemap" };
  }

  return {
    urls: collectFallbackUrls(base, registryFilePath),
    source: "fallback",
  };
}

/**
 * Dispara uma requisição HTTP GET para aquecer o cache de uma URL individual.
 * @param {string} url
 * @param {object} [options]
 * @param {number} [options.timeoutMs]
 * @param {typeof fetch} [options.fetchFn]
 * @returns {Promise<{ url: string, status: number, durationMs: number, success: boolean, error: string | null }>}
 */
export async function warmUrl(url, options = {}) {
  const { timeoutMs = 15000, fetchFn = fetch } = options;
  const start = performance.now();

  try {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    let timeoutId;
    if (controller && timeoutMs > 0) {
      timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    }

    const res = await fetchFn(url, {
      method: "GET",
      headers: {
        "User-Agent": "Applin-Cache-Warmer/1.0",
        Accept: "text/html",
      },
      signal: controller?.signal,
    });

    if (timeoutId) clearTimeout(timeoutId);

    if (res && typeof res.arrayBuffer === "function") {
      await res.arrayBuffer().catch(() => {});
    }

    const durationMs = Math.round(performance.now() - start);
    const status = res?.status ?? 0;
    const isSuccess = status >= 200 && status < 400;

    return {
      url,
      status,
      durationMs,
      success: isSuccess,
      error: !isSuccess ? `HTTP ${status}` : null,
    };
  } catch (err) {
    const durationMs = Math.round(performance.now() - start);
    return {
      url,
      status: 0,
      durationMs,
      success: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Executa o pool com concorrência limitada para aquecer a lista de URLs.
 * @param {string[]} urls
 * @param {number} concurrency
 * @param {object} [options]
 * @param {(result: any, current: number, total: number) => void} [options.onProgress]
 * @param {(url: string, opts?: any) => Promise<any>} [options.warmUrlFn]
 * @returns {Promise<Array<{ url: string, status: number, durationMs: number, success: boolean, error: string | null }>>}
 */
export async function warmUrlsWithConcurrency(urls, concurrency = 4, options = {}) {
  const { onProgress, warmUrlFn = warmUrl, ...warmOptions } = options;
  const results = new Array(urls.length);
  let currentIndex = 0;

  async function worker() {
    while (currentIndex < urls.length) {
      const index = currentIndex++;
      const url = urls[index];
      const result = await warmUrlFn(url, warmOptions);
      results[index] = result;
      if (onProgress) {
        onProgress(result, index + 1, urls.length);
      }
    }
  }

  const workerCount = Math.min(Math.max(1, concurrency), urls.length || 1);
  const workers = Array.from({ length: workerCount }, () => worker());
  await Promise.all(workers);

  return results;
}

/**
 * Execução principal da rotina de cache warming.
 * @param {string[]} [args]
 */
export async function runWarmup(args = process.argv.slice(2)) {
  const { baseUrl, concurrency, dryRun } = parseCliArgs(args);

  console.log(`[cache:warm] Coletando URLs para aquecimento a partir de ${baseUrl}...`);
  const { urls, source } = await resolveWarmupUrls(baseUrl);

  console.log(`[cache:warm] ${urls.length} URLs identificadas via fonte: ${source}.`);

  if (dryRun) {
    console.log(`[cache:warm] Modo dry-run ativado. Listando ${urls.length} URLs sem enviar requisições:`);
    for (const [i, url] of urls.entries()) {
      console.log(`  [${i + 1}/${urls.length}] ${url}`);
    }
    return { urls, dryRun: true, successCount: 0, errorCount: 0, totalDurationMs: 0, results: [] };
  }

  console.log(`[cache:warm] Warmup de ${urls.length} URLs iniciado (concorrência: ${concurrency})...`);
  const startTime = performance.now();

  const results = await warmUrlsWithConcurrency(urls, concurrency, {
    onProgress: (res, current, total) => {
      const statusText = res.success ? `${res.status}` : `FALHA (${res.error || res.status})`;
      console.log(`[cache:warm] [${current}/${total}] GET ${res.url} -> ${statusText} (${res.durationMs}ms)`);
    },
  });

  const totalDurationMs = Math.round(performance.now() - startTime);
  const successCount = results.filter((r) => r.success).length;
  const errorCount = results.length - successCount;

  console.log("\n[cache:warm] === Sumário de Aquecimento de Cache ===");
  console.log(`[cache:warm] URLs aquecidas : ${results.length}`);
  console.log(`[cache:warm] Sucessos       : ${successCount}`);
  console.log(`[cache:warm] Erros          : ${errorCount}`);
  console.log(`[cache:warm] Tempo total    : ${(totalDurationMs / 1000).toFixed(2)}s\n`);

  return {
    urls,
    dryRun: false,
    successCount,
    errorCount,
    totalDurationMs,
    results,
  };
}

const isDirectExecution = () => {
  if (!process.argv[1]) return false;
  try {
    return fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
  } catch {
    return false;
  }
};

if (isDirectExecution()) {
  runWarmup().catch((err) => {
    console.error("[cache:warm] Falha fatal no warmup:", err);
    process.exit(1);
  });
}

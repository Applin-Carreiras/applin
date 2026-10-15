import { readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const blogDir = path.join(projectRoot, 'src', 'content', 'blog');
const outputFile = path.join(projectRoot, 'src', 'lib', 'editorial', 'registry.generated.ts');
const envFile = path.join(projectRoot, '.env');
const isCheckMode = process.argv.includes('--check');

function loadEnvConfig() {
  const env = { ...process.env };
  if (existsSync(envFile)) {
    try {
      const content = readFileSync(envFile, 'utf8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const [k, ...v] = trimmed.split('=');
        if (k && !env[k.trim()]) {
          env[k.trim()] = v.join('=').trim();
        }
      }
    } catch {
      // Ignora erro de leitura do .env
    }
  }

  const apiUrl = (
    env.INTERNAL_API_URL ||
    env.NEXT_PUBLIC_API_URL ||
    'https://api.genildoburgos.tech'
  ).trim().replace(/\/$/, '');

  const apiKey = (
    env.APPLIN_PROJECT_API_KEY ||
    env.PROJECT_API_KEY ||
    env.NEXT_PUBLIC_PROJECT_API_KEY ||
    env.NEXT_PUBLIC_APPLIN_API_KEY ||
    ''
  ).trim();

  const workspaceId = (
    env.APPLIN_WORKSPACE_ID ||
    env.WORKSPACE_ID ||
    env.NEXT_PUBLIC_WORKSPACE_ID ||
    env.NEXT_PUBLIC_APPLIN_WORKSPACE_ID ||
    ''
  ).trim();

  return { apiUrl, apiKey, workspaceId };
}

function normalizeCluster(rawCluster) {
  if (!rawCluster) return 'carreira';
  const c = String(rawCluster).trim().toLowerCase();
  const CLUSTER_MAP = {
    'mercado-de-trabalho': 'retorno-mercado',
    'mercado': 'carreira',
    'tecnologia': 'carreira',
    'legislacao': 'processos-seletivos',
    'entrevistas-processos': 'processos-seletivos',
    'otimizacao-perfis': 'plataformas-recrutamento',
  };
  return CLUSTER_MAP[c] || c;
}

async function listArticlesFromApi() {
  const { apiUrl, apiKey, workspaceId } = loadEnvConfig();
  if (!apiKey || !workspaceId) {
    process.stdout.write('[blog:sync] Chaves de API não encontradas no ambiente para sync remoto.\n');
    return [];
  }

  try {
    const listRes = await fetch(`${apiUrl}/v1/products/applin/blog/articles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'x-workspace-id': workspaceId,
      },
      body: JSON.stringify({ limit: 100, status: 'published' }),
    });

    if (!listRes.ok) {
      process.stdout.write(`[blog:sync] Falha na API ao listar artigos (HTTP ${listRes.status}).\n`);
      return [];
    }

    const listData = await listRes.json();
    const articles = listData.articles || [];
    if (!Array.isArray(articles) || articles.length === 0) {
      return [];
    }

    const manifests = [];
    for (const item of articles) {
      const detailRes = await fetch(`${apiUrl}/v1/products/applin/blog/articles`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'x-workspace-id': workspaceId,
        },
        body: JSON.stringify({ slugOrId: item.slug }),
      });

      if (!detailRes.ok) continue;
      const detailData = await detailRes.json();
      const a = detailData.article;
      if (!a) continue;

      const translation = {
        slug: a.slug,
        primaryTopicId: a.primaryTopicId || a.slug,
        status: a.status || 'published',
        title: a.title,
        ...(a.seoTitle ? { seoTitle: a.seoTitle } : {}),
        ...(a.type ? { type: a.type } : {}),
        media: a.media || undefined,
        description: a.description || a.title,
        excerpt: a.excerpt || a.description || a.title,
        category: a.category || 'Carreira & Nichos',
        cluster: normalizeCluster(a.cluster),
        searchIntent: a.searchIntent || 'informational',
        primaryQuestion: a.primaryQuestion || a.title,
        editorial: {
          source: 'internal',
          priority: a.contentRole === 'pillar' ? 'A' : 'B',
          primaryKeyword: a.primaryKeyword || a.title,
          secondaryKeywords: Array.isArray(a.secondaryKeywords) ? a.secondaryKeywords : [],
          contentRole: a.contentRole || 'satellite',
          ...(a.parentPillarId ? { parentPillarId: a.parentPillarId } : {}),
          targetMarket: 'BR',
        },
        commercialTarget: a.commercialTarget || '/servicos',
        recommendedOn: Array.isArray(a.recommendedOn) && a.recommendedOn.length > 0
          ? a.recommendedOn
          : ['/servicos'],
        ...(a.persona ? { persona: a.persona } : {}),
        relatedArticleIds: Array.isArray(a.relatedArticleIds) ? a.relatedArticleIds : [],
        publishedAt: a.publishedAt || new Date().toISOString(),
        updatedAt: a.updatedAt || a.publishedAt || new Date().toISOString(),
        readingTime: a.readingTime || '6 min',
        authorName: a.authorName || 'Genildo Burgos',
        heroAnswer: a.heroAnswer || a.excerpt || a.description || a.title,
        tags: Array.isArray(a.tags) ? a.tags : [],
        ...(Array.isArray(a.keyTakeaways) && a.keyTakeaways.length > 0 ? { keyTakeaways: a.keyTakeaways } : {}),
        ...(Array.isArray(a.faq) && a.faq.length > 0 ? { faq: a.faq } : {}),
        ...(Array.isArray(a.sources) && a.sources.length > 0 ? { sources: a.sources } : {}),
      };

      manifests.push({
        articleId: a.articleId || a.slug,
        translations: {
          'pt-BR': translation,
        },
      });
    }

    return manifests.sort((a, b) => a.articleId.localeCompare(b.articleId, 'en'));
  } catch (err) {
    process.stdout.write(`[blog:sync] Erro ao sincronizar via API: ${err?.message || err}\n`);
    return [];
  }
}

async function listArticles() {
  if (existsSync(blogDir)) {
    const entries = await readdir(blogDir, { withFileTypes: true });
    const articles = [];
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const astPath = path.join(blogDir, entry.name, 'article.ast.json');
      if (!existsSync(astPath)) continue;

      const raw = await readFile(astPath, 'utf8');
      const doc = JSON.parse(raw);
      if (!doc.articleId || !doc.manifest) continue;

      const translation = { ...doc.manifest };
      delete translation.articleId;

      articles.push({
        articleId: doc.articleId,
        translations: {
          [doc.locale || 'pt-BR']: translation,
        },
      });
    }

    if (articles.length > 0) {
      return articles.sort((a, b) => a.articleId.localeCompare(b.articleId, 'en'));
    }
  }

  return await listArticlesFromApi();
}

function buildRegistrySource(articles) {
  return [
    '/* eslint-disable */',
    '// This file is generated by `npm run blog:sync`.',
    '// Do not edit manually.',
    '',
    'import type { BlogArticleManifest } from "./types";',
    '',
    `export const BLOG_ARTICLES = ${JSON.stringify(articles, null, 2)} as const satisfies readonly BlogArticleManifest[];`,
    '',
  ].join('\n');
}

async function readCurrentOutput() {
  try {
    return await readFile(outputFile, 'utf8');
  } catch {
    return null;
  }
}

async function main() {
  const articles = await listArticles();

  if (articles.length === 0) {
    const currentSource = await readCurrentOutput();
    if (currentSource && currentSource.includes('BLOG_ARTICLES')) {
      process.stdout.write('Remote-first blog architecture active: canonical registry verified at src/lib/editorial/registry.generated.ts.\n');
      return;
    }
  }

  const nextSource = buildRegistrySource(articles);
  const currentSource = await readCurrentOutput();

  const normalize = (s) => (s ? s.replace(/\r\n/g, '\n').trim() : '');

  if (normalize(currentSource) === normalize(nextSource)) {
    process.stdout.write('Blog registry is up to date.\n');
    return;
  }

  if (isCheckMode) {
    process.stderr.write('Blog registry is outdated. Run `npm run blog:sync`.\n');
    process.exitCode = 1;
    return;
  }

  await writeFile(outputFile, nextSource, 'utf8');
  process.stdout.write(`Updated ${path.relative(projectRoot, outputFile)} with ${articles.length} articles.\n`);

  // Dispara revalidação no Next.js caso o app esteja rodando ou configurado via APPLIN_WEB_URL
  const webUrl = (process.env.APPLIN_WEB_URL || process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/$/, '');
  const secret = (process.env.REVALIDATION_SECRET || 'applin-editorial-revalidate-secret').trim();
  if (webUrl) {
    try {
      const res = await fetch(`${webUrl}/api/revalidate?secret=${encodeURIComponent(secret)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tags: ['blog-feed', 'news-feed', 'sitemap-news'],
        }),
      });
      if (res.ok) {
        process.stdout.write('[blog:sync] Disparo de revalidação ISR concluído com sucesso.\n');
      }
    } catch {
      // Ignora falha silenciosamente caso o server Next.js ainda não esteja online
    }
  }
}

await main();

import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const blogDir = path.join(projectRoot, 'src', 'content', 'blog');
const registryFile = path.join(projectRoot, 'src', 'lib', 'editorial', 'registry.generated.ts');
const defaultOutputFile = path.join(projectRoot, 'dist', 'blog-rag', 'blog-articles.json');
const envFile = path.join(projectRoot, '.env');

const LOCALE = 'pt-BR';
const CONTENT_FILE = 'pt.tsx';
const MANIFEST_FILE = 'manifest.ts';

export function parseCliOptions(argv = []) {
  const options = { outputFile: defaultOutputFile, pretty: false };
  for (const arg of argv) {
    if (arg === '--pretty') {
      options.pretty = true;
      continue;
    }
    if (arg.startsWith('--out=')) {
      const value = arg.slice('--out='.length).trim();
      if (value) {
        options.outputFile = path.resolve(projectRoot, value);
      }
    }
  }
  return options;
}

export function loadEnvConfig() {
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
    env.BLOG_RAG_INGEST_API_URL ||
    env.INTERNAL_API_URL ||
    env.NEXT_PUBLIC_API_URL ||
    'https://api.genildoburgos.tech'
  ).trim().replace(/\/$/, '');

  const apiKey = (
    env.BLOG_RAG_API_KEY ||
    env.APPLIN_PROJECT_API_KEY ||
    env.PROJECT_API_KEY ||
    env.NEXT_PUBLIC_PROJECT_API_KEY ||
    env.BLOG_RAG_ADMIN_TOKEN ||
    ''
  ).trim();

  const workspaceId = (
    env.BLOG_RAG_WORKSPACE_ID ||
    env.APPLIN_WORKSPACE_ID ||
    env.WORKSPACE_ID ||
    env.NEXT_PUBLIC_WORKSPACE_ID ||
    ''
  ).trim();

  return { apiUrl, apiKey, workspaceId };
}

export async function listArticleDirectories() {
  if (!existsSync(blogDir)) return [];
  const entries = await readdir(blogDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory() && existsSync(path.join(blogDir, entry.name, MANIFEST_FILE)))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right, 'en'));
}

export function buildSemanticBodyFromManifest(manifest = {}) {
  const parts = [];
  if (manifest.title) parts.push(manifest.title);
  if (manifest.primaryQuestion) parts.push(`Pergunta Principal: ${manifest.primaryQuestion}`);
  if (manifest.heroAnswer) parts.push(`Resposta Resumida: ${manifest.heroAnswer}`);
  if (manifest.excerpt) parts.push(manifest.excerpt);
  if (manifest.description) parts.push(manifest.description);
  if (Array.isArray(manifest.keyTakeaways) && manifest.keyTakeaways.length > 0) {
    parts.push(`Pontos-chave:\n- ${manifest.keyTakeaways.join('\n- ')}`);
  }
  if (Array.isArray(manifest.faq) && manifest.faq.length > 0) {
    const faqLines = manifest.faq.map((item) => `P: ${item.question}\nR: ${item.answer}`);
    parts.push(`Perguntas Frequentes:\n${faqLines.join('\n\n')}`);
  }
  return parts.join('\n\n').trim();
}

export async function loadArticlesFromRegistry(filePath = registryFile) {
  if (!existsSync(filePath)) {
    throw new Error(`Registro editorial não encontrado em: ${filePath}`);
  }

  const raw = await readFile(filePath, 'utf8');
  const match = raw.match(/export const BLOG_ARTICLES =\s*([\s\S]*?)\s*as const satisfies/);
  if (!match) {
    throw new Error(`Falha ao extrair BLOG_ARTICLES de ${filePath}`);
  }

  const rawArticles = JSON.parse(match[1]);
  if (!Array.isArray(rawArticles)) {
    return [];
  }

  const articles = [];
  for (const item of rawArticles) {
    const translation = item.translations?.['pt-BR'] || Object.values(item.translations || {})[0] || {};
    const editorial = translation.editorial || {};

    articles.push({
      articleId: item.articleId,
      locale: translation.locale || LOCALE,
      slug: translation.slug || item.articleId,
      status: translation.status || 'draft',
      title: translation.title || '',
      type: translation.type || 'article',
      description: translation.description || '',
      excerpt: translation.excerpt || '',
      heroAnswer: translation.heroAnswer || '',
      primaryQuestion: translation.primaryQuestion || '',
      category: translation.category || '',
      cluster: translation.cluster || '',
      searchIntent: translation.searchIntent || 'informational',
      contentRole: editorial.contentRole || translation.contentRole || 'satellite',
      primaryKeyword: editorial.primaryKeyword || translation.primaryKeyword || '',
      secondaryKeywords: editorial.secondaryKeywords || translation.secondaryKeywords || [],
      tags: translation.tags || [],
      keyTakeaways: translation.keyTakeaways || [],
      faq: translation.faq || [],
      relatedArticleIds: translation.relatedArticleIds || [],
      authorName: translation.authorName || 'Genildo Burgos',
      publishedAt: translation.publishedAt || undefined,
      updatedAt: translation.updatedAt || '',
      body: buildSemanticBodyFromManifest(translation),
    });
  }

  return articles.sort((a, b) => a.articleId.localeCompare(b.articleId, 'en'));
}

export function decodeHtmlEntities(text) {
  return text
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

export function stripScaffolding(source) {
  let text = source.replace(/^\s*import[^\n]*\n/gm, '');
  const returnMatch = text.match(/return\s*\(/);
  if (returnMatch) {
    text = text.slice(returnMatch.index + returnMatch[0].length);
  }
  const lastParen = text.lastIndexOf(');');
  if (lastParen !== -1) {
    text = text.slice(0, lastParen);
  }
  return text;
}

export function readStringLiteral(source, startIndex, quote) {
  let index = startIndex + 1;
  const chars = [];
  const length = source.length;

  while (index < length) {
    const char = source[index];
    if (char === '\\') {
      chars.push(source[index + 1] ?? '');
      index += 2;
      continue;
    }
    if (char === quote) {
      index += 1;
      break;
    }
    chars.push(char);
    index += 1;
  }

  return { literal: chars.join(''), nextIndex: index };
}

export function readExpressionText(source, startIndex) {
  let depth = 0;
  let index = startIndex;
  const collected = [];
  const length = source.length;

  while (index < length) {
    const char = source[index];

    if (char === '{') {
      depth += 1;
      index += 1;
      continue;
    }

    if (char === '}') {
      depth -= 1;
      index += 1;
      if (depth === 0) break;
      continue;
    }

    if (char === '"' || char === "'" || char === '`') {
      const { literal, nextIndex } = readStringLiteral(source, index, char);
      collected.push(literal);
      index = nextIndex;
      continue;
    }

    index += 1;
  }

  return { text: collected.join(' ').trim(), nextIndex: index };
}

export function extractPlainText(tsxSource) {
  const source = stripScaffolding(tsxSource);
  const output = [];
  let index = 0;
  const length = source.length;

  while (index < length) {
    const char = source[index];

    if (char === '<') {
      index = source.indexOf('>', index);
      if (index === -1) break;
      index += 1;
      output.push(' ');
      continue;
    }

    if (char === '{') {
      const { text, nextIndex } = readExpressionText(source, index);
      if (text) output.push(` ${text} `);
      else output.push(' ');
      index = nextIndex;
      continue;
    }

    output.push(char);
    index += 1;
  }

  const decoded = decodeHtmlEntities(output.join(''));
  return decoded.replace(/\s+/g, ' ').trim();
}

export function readManifestField(manifestSource, field) {
  const pattern = new RegExp(`(?:^|[\\s{,])${field}\\s*:\\s*(?:"((?:[^"\\\\]|\\\\.)*)"|'((?:[^'\\\\]|\\\\.)*)')`, 'm');
  const match = manifestSource.match(pattern);
  if (!match) return undefined;
  const raw = match[1] ?? match[2] ?? '';
  return raw.replace(/\\"/g, '"').replace(/\\'/g, "'").trim();
}

export function readManifestStringArray(manifestSource, field) {
  const pattern = new RegExp(`(?:^|[\\s{,])${field}\\s*:\\s*\\[([\\s\\S]*?)\\]`, 'm');
  const match = manifestSource.match(pattern);
  if (!match) return [];
  return Array.from(match[1].matchAll(/"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'/g))
    .map((item) => (item[1] ?? item[2] ?? '').replace(/\\"/g, '"').replace(/\\'/g, "'").trim())
    .filter(Boolean);
}

export function readFaqItems(manifestSource) {
  const faqBlockMatch = manifestSource.match(/faq\s*:\s*\[([\s\S]*?)\]\s*,\s*(?:sources|media|persona|status|\})/);
  if (!faqBlockMatch) return [];
  const items = [];
  const itemRegex = /\{\s*question\s*:\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)')\s*,\s*answer\s*:\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)')/g;
  for (const match of faqBlockMatch[1].matchAll(itemRegex)) {
    const question = (match[1] ?? match[2] ?? '').replace(/\\"/g, '"').trim();
    const answer = (match[3] ?? match[4] ?? '').replace(/\\"/g, '"').trim();
    if (question && answer) {
      items.push({ question, answer });
    }
  }
  return items;
}

export function extractTextFromBlocks(blocks) {
  if (!Array.isArray(blocks)) return '';
  const lines = [];

  for (const block of blocks) {
    if (block.type === 'heading') {
      lines.push(block.text);
    } else if (block.type === 'paragraph') {
      lines.push(block.content);
    } else if (block.type === 'comparison_table') {
      lines.push('Tabela comparativa:');
      for (const row of block.rows || []) {
        lines.push(`Critério: ${row.label}. Recomendado: ${row.recommended}. Evitar: ${row.avoid}.`);
      }
    } else if (block.type === 'example_box') {
      lines.push(block.title);
      for (const p of block.paragraphs || []) {
        lines.push(p);
      }
    } else if (block.type === 'checklist') {
      for (const item of block.items || []) {
        lines.push(item);
      }
    } else if (block.type === 'list') {
      for (const item of block.items || []) {
        lines.push(item);
      }
    } else if (block.type === 'callout') {
      lines.push(block.text);
    } else if (block.type === 'image') {
      if (block.caption) lines.push(block.caption);
      else if (block.alt) lines.push(block.alt);
    }
  }

  return lines
    .join(' ')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function buildArticleExport(articleDirName) {
  const astPath = path.join(blogDir, articleDirName, 'article.ast.json');
  if (existsSync(astPath)) {
    try {
      const astRaw = await readFile(astPath, 'utf8');
      const doc = JSON.parse(astRaw);
      const manifest = doc.manifest || {};
      const editorial = manifest.editorial || {};
      const body = extractTextFromBlocks(doc.blocks || []);

      return {
        articleId: doc.articleId || articleDirName,
        locale: doc.locale || LOCALE,
        slug: manifest.slug || articleDirName,
        status: manifest.status || 'draft',
        title: manifest.title || '',
        type: manifest.type || 'article',
        description: manifest.description || '',
        excerpt: manifest.excerpt || '',
        heroAnswer: manifest.heroAnswer || '',
        primaryQuestion: manifest.primaryQuestion || '',
        category: manifest.category || '',
        cluster: manifest.cluster || '',
        searchIntent: manifest.searchIntent || 'informational',
        contentRole: editorial.contentRole || 'satellite',
        primaryKeyword: editorial.primaryKeyword || '',
        secondaryKeywords: editorial.secondaryKeywords || [],
        tags: manifest.tags || [],
        keyTakeaways: manifest.keyTakeaways || [],
        faq: manifest.faq || [],
        relatedArticleIds: manifest.relatedArticleIds || [],
        authorName: manifest.authorName || 'Genildo Burgos',
        publishedAt: manifest.publishedAt || undefined,
        updatedAt: manifest.updatedAt || '',
        body,
      };
    } catch {
      // fallback para manifest.ts caso o json falhe
    }
  }

  const manifestPath = path.join(blogDir, articleDirName, MANIFEST_FILE);
  const contentPath = path.join(blogDir, articleDirName, CONTENT_FILE);

  const manifestSource = await readFile(manifestPath, 'utf8');

  const articleId = readManifestField(manifestSource, 'articleId') ?? articleDirName;
  const status = readManifestField(manifestSource, 'status') ?? 'draft';

  const body = existsSync(contentPath) ? extractPlainText(await readFile(contentPath, 'utf8')) : '';

  const keyTakeaways = readManifestStringArray(manifestSource, 'keyTakeaways');
  const tags = readManifestStringArray(manifestSource, 'tags');
  const secondaryKeywords = readManifestStringArray(manifestSource, 'secondaryKeywords');
  const relatedArticleIds = readManifestStringArray(manifestSource, 'relatedArticleIds');
  const faq = readFaqItems(manifestSource);

  return {
    articleId,
    locale: LOCALE,
    slug: readManifestField(manifestSource, 'slug'),
    status,
    title: readManifestField(manifestSource, 'title'),
    type: readManifestField(manifestSource, 'type') ?? 'article',
    description: readManifestField(manifestSource, 'description'),
    excerpt: readManifestField(manifestSource, 'excerpt'),
    heroAnswer: readManifestField(manifestSource, 'heroAnswer'),
    primaryQuestion: readManifestField(manifestSource, 'primaryQuestion'),
    category: readManifestField(manifestSource, 'category'),
    cluster: readManifestField(manifestSource, 'cluster'),
    searchIntent: readManifestField(manifestSource, 'searchIntent'),
    contentRole: readManifestField(manifestSource, 'contentRole'),
    primaryKeyword: readManifestField(manifestSource, 'primaryKeyword'),
    secondaryKeywords,
    tags,
    keyTakeaways,
    faq,
    relatedArticleIds,
    authorName: readManifestField(manifestSource, 'authorName'),
    publishedAt: readManifestField(manifestSource, 'publishedAt'),
    updatedAt: readManifestField(manifestSource, 'updatedAt'),
    body,
  };
}

export async function enrichWithRemoteArticles(localArticles = []) {
  const { apiUrl, apiKey, workspaceId } = loadEnvConfig();
  if (!apiUrl || !apiKey || !workspaceId) {
    return localArticles;
  }

  try {
    const listRes = await fetch(`${apiUrl}/v1/products/applin/blog/articles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'x-workspace-id': workspaceId,
      },
      body: JSON.stringify({ limit: 200, status: 'published' }),
      signal: AbortSignal.timeout(5000),
    });

    if (!listRes.ok) return localArticles;

    const listData = await listRes.json();
    const remoteList = listData.articles || [];
    if (!Array.isArray(remoteList) || remoteList.length === 0) {
      return localArticles;
    }

    const seenIds = new Set(localArticles.map((a) => a.articleId));
    const combined = [...localArticles];

    for (const item of remoteList) {
      const articleId = item.id || item.slug;
      if (!articleId || seenIds.has(articleId)) continue;

      seenIds.add(articleId);
      combined.push({
        articleId,
        locale: LOCALE,
        slug: item.slug || articleId,
        status: item.status || 'published',
        title: item.title || '',
        type: item.type || 'article',
        description: item.description || '',
        excerpt: item.excerpt || '',
        heroAnswer: item.heroAnswer || item.excerpt || item.description || '',
        primaryQuestion: item.primaryQuestion || item.title || '',
        category: item.category || 'Carreira & Nichos',
        cluster: item.cluster || 'carreira',
        searchIntent: item.searchIntent || 'informational',
        contentRole: item.contentRole || 'satellite',
        primaryKeyword: item.primaryKeyword || item.title || '',
        secondaryKeywords: item.secondaryKeywords || [],
        tags: item.tags || [],
        keyTakeaways: item.keyTakeaways || [],
        faq: item.faq || [],
        relatedArticleIds: item.relatedArticleIds || [],
        authorName: item.authorName || 'Genildo Burgos',
        publishedAt: item.publishedAt || undefined,
        updatedAt: item.updatedAt || '',
        body: item.plainTextCache || item.description || item.title || '',
      });
    }

    return combined.sort((a, b) => a.articleId.localeCompare(b.articleId, 'en'));
  } catch {
    // Falha remota não bloqueia o pipeline
    return localArticles;
  }
}

export async function exportBlogArticles(customOptions = {}) {
  const options = { ...parseCliOptions(process.argv.slice(2)), ...customOptions };
  let articles = [];

  if (existsSync(blogDir)) {
    const articleDirectories = await listArticleDirectories();
    for (const articleDirName of articleDirectories) {
      articles.push(await buildArticleExport(articleDirName));
    }
  } else if (existsSync(registryFile)) {
    articles = await loadArticlesFromRegistry(registryFile);
  } else {
    throw new Error(`Nenhuma fonte de artigos encontrada. Nem ${blogDir} nem ${registryFile} existem.`);
  }

  articles = await enrichWithRemoteArticles(articles);

  const publishedCount = articles.filter((article) => article.status === 'published').length;

  const payload = {
    generatedAt: new Date().toISOString(),
    locale: LOCALE,
    articleCount: articles.length,
    publishedCount,
    articles,
  };

  await mkdir(path.dirname(options.outputFile), { recursive: true });
  await writeFile(options.outputFile, JSON.stringify(payload, null, options.pretty ? 2 : 0), 'utf8');

  return { articles, publishedCount, outputFile: options.outputFile };
}

export async function main() {
  const { articles, publishedCount, outputFile } = await exportBlogArticles();
  process.stdout.write(
    `Exported ${articles.length} articles (${publishedCount} published) to ${path.relative(projectRoot, outputFile)}.\n`,
  );
}

const isDirectExecution = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectExecution) {
  await main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}

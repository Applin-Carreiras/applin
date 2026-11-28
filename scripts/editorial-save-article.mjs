#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

function loadEnv() {
  for (const file of ['.env.local', '.env']) {
    const fullPath = path.join(projectRoot, file);
    if (!existsSync(fullPath)) continue;
    try {
      const content = readFileSync(fullPath, 'utf8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const [k, ...v] = trimmed.split('=');
        if (k && !process.env[k.trim()]) {
          process.env[k.trim()] = v.join('=').trim().replace(/^["']|["']$/g, '');
        }
      }
    } catch {}
  }
}

loadEnv();

const APPLIN_BLOG_CLUSTERS = [
  'ats-fundamentos',
  'formatacao-legibilidade',
  'palavras-chave',
  'plataformas-recrutamento',
  'processos-seletivos',
  'carreira',
  'primeiro-emprego-estagio',
  'transicao-de-carreira',
  'profissoes-oficios',
  'servicos-atendimento',
  'operacional-tecnico',
  'profissionais-50-plus',
  'experiencia-informal-autonomo',
  'retorno-mercado',
];

const APPLIN_BLOG_CATEGORIES = [
  'Carreira & Nichos',
  'Currículo ATS',
  'Experiência profissional',
  'Formatação & Modelos',
  'Formatação e legibilidade',
  'Gupy & Plataformas',
  'Otimização & IA',
  'Palavras-chave',
  'Profissões e ofícios',
  'Profissionais 50+',
  'Retorno ao mercado',
];

const BANNED_AI_PATTERNS = [
  /no mercado de trabalho cada vez mais concorrido/gi,
  /no cenário (atual|dinâmico|competitivo|em constante evolução)/gi,
  /no mundo (dinâmico|globalizado|de hoje)/gi,
  /é de suma importância (compreender|lembrar|destacar)/gi,
  /vale (ressaltar|destacar|lembrar) que/gi,
  /\b(em suma|em conclusão|para finalizar|concluindo)\b/gi,
  /um leque de oportunidades/gi,
  /navegar pelas complexidades/gi,
  /sem mais delongas/gi,
  /divisor de águas/gi,
  /um passo crucial/gi
];

const {
  getArticleFromDynamo,
  saveArticleToDynamo,
  saveRevisionToDynamo,
  isDynamoConfigured
} = await import('../src/lib/db/dynamo.ts');

const { DEFAULT_BLUR_DATA_URL } = await import('../src/lib/editorial/media.ts');
const {
  normalizeArticleType,
  getArticlePublicPath,
  getRevalidatePayload,
  getIndexNowPaths,
} = await import('./lib/editorial-paths.mjs');

function parseArgs() {
  const args = process.argv.slice(2);
  let filePath = '';
  let publish = false;
  let dryRun = false;
  let forcedType = '';
  let reviewerName = 'Genildo Burgos';
  let changeSummary = 'Criação/atualização via esteira editorial';

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--publish' || arg === '-p') {
      publish = true;
    } else if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--type' && args[i + 1]) {
      forcedType = args[++i].trim().toLowerCase();
    } else if (arg === '--reviewer' && args[i + 1]) {
      reviewerName = args[++i];
    } else if (arg === '--summary' && args[i + 1]) {
      changeSummary = args[++i];
    } else if (!arg.startsWith('-')) {
      if (!filePath) filePath = arg;
    }
  }

  return { filePath, publish, dryRun, forcedType, reviewerName, changeSummary };
}

function countWords(str) {
  return str ? str.trim().split(/\s+/).filter(Boolean).length : 0;
}

function extractBlocksPlainText(blocks) {
  if (!Array.isArray(blocks)) return '';
  return blocks
    .map((b) => {
      if (typeof b.text === 'string') return b.text;
      if (typeof b.content === 'string') return b.content;
      if (Array.isArray(b.items)) return b.items.join(' ');
      if (Array.isArray(b.rows)) return b.rows.map((r) => (Array.isArray(r) ? r.join(' ') : '')).join(' ');
      return '';
    })
    .filter(Boolean)
    .join(' ');
}

function validateArticle(data, resolvedType) {
  const errors = [];
  const warnings = [];

  if (!data.slug || typeof data.slug !== 'string') {
    errors.push("Campo 'slug' obrigatório.");
  } else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.slug)) {
    errors.push(`Slug '${data.slug}' deve estar em kebab-case minúsculo.`);
  }

  if (!data.title || typeof data.title !== 'string') {
    errors.push("Campo 'title' obrigatório.");
  }

  if (!['article', 'guide', 'news'].includes(resolvedType)) {
    errors.push(`Tipo '${resolvedType}' inválido. Tipos permitidos: article, guide, news.`);
  }

  if (!data.category || !APPLIN_BLOG_CATEGORIES.includes(data.category)) {
    errors.push(`Categoria '${data.category}' inválida. Categorias permitidas: ${APPLIN_BLOG_CATEGORIES.join(', ')}`);
  }

  if (!data.cluster || !APPLIN_BLOG_CLUSTERS.includes(data.cluster)) {
    errors.push(`Cluster '${data.cluster}' inválido. Clusters permitidos: ${APPLIN_BLOG_CLUSTERS.join(', ')}`);
  }

  if (data.commercialTarget === '/servicos') {
    errors.push("Campo 'commercialTarget' não pode ser '/servicos' (rota descontinuada). Use '/' ou null.");
  }

  if (!Array.isArray(data.contentBlocks) || data.contentBlocks.length === 0) {
    errors.push("Campo 'contentBlocks' deve ser um array não-vazio de EditorialBlock.");
  } else {
    for (let i = 0; i < data.contentBlocks.length; i++) {
      const block = data.contentBlocks[i];
      if (!block || block.type !== 'image') continue;
      const imgUrl = String(block.src || block.url || '').trim();
      const isAllowedUrl =
        imgUrl.startsWith('https://cdn.applin.com.br/') ||
        imgUrl.startsWith('https://applin.com.br/') ||
        imgUrl.startsWith('/');
      if (!imgUrl || !isAllowedUrl) {
        errors.push(
          `Bloco image[${i}] deve usar URL da CDN ('https://cdn.applin.com.br/...') ou caminho interno ('/...'). Recebido: '${imgUrl}'.`,
        );
      }
      const altText = String(block.alt || '').trim();
      if (altText.length < 15) {
        errors.push(
          `Bloco image[${i}] exige 'alt' descritivo com no mínimo 15 caracteres para Google Imagens e acessibilidade (atual: ${altText.length}).`,
        );
      }
    }
  }

  if (data.heroAnswer && countWords(data.heroAnswer) < 35) {
    errors.push(`'heroAnswer' deve ter no mínimo 35 palavras (atual: ${countWords(data.heroAnswer)}).`);
  }

  if (resolvedType === 'news') {
    const hasOfficialSource =
      Array.isArray(data.sources) &&
      data.sources.some(
        (s) =>
          s &&
          typeof (s.title || s.name || s.label) === 'string' &&
          (s.title || s.name || s.label).trim() &&
          typeof s.url === 'string' &&
          s.url.trim(),
      );
    if (!hasOfficialSource) {
      errors.push("Notícias (type: 'news') exigem ao menos 1 fonte oficial em 'sources' ({ title, url }).");
    }

    const bodyWords = countWords(extractBlocksPlainText(data.contentBlocks));
    if (bodyWords < 450) {
      errors.push(`Notícias (type: 'news') devem ter no mínimo 450 palavras no corpo (atual: ${bodyWords}).`);
    }

    const serializedBlocks = JSON.stringify(data.contentBlocks || []);
    if (!/\/(blog|ferramentas)\//.test(serializedBlocks)) {
      warnings.push("Nenhum interlink interno para '/blog/...' ou '/ferramentas/...' detectado em contentBlocks.");
    }
  }

  // Validação de padrões de IA proibidos
  const fullText = JSON.stringify(data);
  for (const pattern of BANNED_AI_PATTERNS) {
    if (pattern.test(fullText)) {
      errors.push(`Jargão de IA detectado e proibido: ${pattern.toString()}`);
    }
  }

  return { errors, warnings };
}

async function main() {
  const { filePath, publish, dryRun, forcedType, reviewerName, changeSummary } = parseArgs();

  if (!filePath) {
    console.error('❌ Uso incorreto.');
    console.log('Sintaxe:');
    console.log('  node scripts/editorial-save-article.mjs <arquivo.json> [--type news|guide|article] [--dry-run] [--publish] [--reviewer "Nome"] [--summary "Resumo"]');
    process.exit(1);
  }

  const resolvedPath = path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
  if (!existsSync(resolvedPath)) {
    console.error(`❌ Arquivo não encontrado: ${resolvedPath}`);
    process.exit(1);
  }

  const rawJson = await readFile(resolvedPath, 'utf8');
  let data;
  try {
    data = JSON.parse(rawJson);
  } catch (err) {
    console.error(`❌ Erro ao processar JSON: ${err.message}`);
    process.exit(1);
  }

  const resolvedType = normalizeArticleType(forcedType || data.type || 'guide');
  const { errors: validationErrors, warnings: validationWarnings } = validateArticle(data, resolvedType);
  if (validationWarnings.length > 0) {
    console.warn('\n⚠️  Avisos editoriais:');
    for (const warn of validationWarnings) {
      console.warn(`   - ${warn}`);
    }
  }
  if (validationErrors.length > 0) {
    console.error('\n❌ Erros de validação encontrados:');
    for (const err of validationErrors) {
      console.error(`   - ${err}`);
    }
    process.exit(1);
  }

  if (dryRun) {
    const publicPath = getArticlePublicPath(data.slug, resolvedType);
    console.log(`\n✅ Dry-run aprovado para '${data.slug}' (type: ${resolvedType}).`);
    console.log(`   Palavras no corpo: ${countWords(extractBlocksPlainText(data.contentBlocks))}`);
    console.log(`   Rota pública:      https://applin.com.br${publicPath}\n`);
    process.exit(0);
  }

  if (!isDynamoConfigured()) {
    console.error('❌ DynamoDB não configurado no ambiente local.');
    console.log('Dica: Execute `npx --yes vercel env pull .env.local --yes --environment=production` para sincronizar credenciais.');
    process.exit(1);
  }

  const slug = data.slug.trim().toLowerCase();
  const existing = await getArticleFromDynamo(slug);
  const now = new Date().toISOString();

  const plainText = (data.contentBlocks || [])
    .map((b) => (b.type === 'heading' ? b.text : b.type === 'paragraph' ? b.content : ''))
    .filter(Boolean)
    .join('\n\n');

  const articleRecord = {
    PK: `ARTICLE#${slug}`,
    SK: 'METADATA',
    id: existing?.id || data.id || randomUUID(),
    articleId: existing?.articleId || data.articleId || slug,
    slug,
    title: data.title.trim(),
    seoTitle: (data.seoTitle || data.title).trim(),
    locale: data.locale || 'pt-BR',
    status: publish ? 'published' : (data.status || 'draft'),
    type: resolvedType,
    category: data.category,
    cluster: data.cluster,
    searchIntent: data.searchIntent || 'practical',
    primaryTopicId: data.primaryTopicId || data.cluster,
    primaryQuestion: data.primaryQuestion || data.title,
    description: (data.description || data.title).trim(),
    excerpt: (data.excerpt || data.description || data.title).trim(),
    heroAnswer: (data.heroAnswer || data.excerpt || data.description || '').trim(),
    readingTime: data.readingTime || (resolvedType === 'news' ? '3 min' : '10 min'),
    authorName: data.authorName || 'Genildo Burgos',
    reviewerName: publish ? reviewerName : (data.reviewerName || existing?.reviewerName),
    factDate: data.factDate || now.slice(0, 10),
    publishedAt: publish ? (existing?.publishedAt || data.publishedAt || now) : (data.publishedAt || existing?.publishedAt),
    updatedAt: now,
    reviewedAt: publish ? now : (data.reviewedAt || existing?.reviewedAt),
    tags:
      Array.isArray(data.tags) && data.tags.length > 0
        ? data.tags
        : resolvedType === 'news'
          ? [data.cluster, 'noticias', 'mercado-de-trabalho']
          : [data.cluster, 'carreira', 'curriculo'],
    primaryKeyword: data.primaryKeyword || existing?.primaryKeyword || data.title,
    secondaryKeywords: Array.isArray(data.secondaryKeywords)
      ? data.secondaryKeywords
      : (existing?.secondaryKeywords || []),
    contentRole: data.contentRole || existing?.contentRole || 'satellite',
    parentPillarId: data.parentPillarId || existing?.parentPillarId,
    persona: data.persona || existing?.persona,
    commercialTarget: data.commercialTarget === '/servicos' ? '/' : (data.commercialTarget ?? '/'),
    recommendedOn: Array.isArray(data.recommendedOn) ? data.recommendedOn : ['/'],
    relatedArticleIds: Array.isArray(data.relatedArticleIds) ? data.relatedArticleIds : [],
    keyTakeaways: Array.isArray(data.keyTakeaways) ? data.keyTakeaways : [],
    faq: Array.isArray(data.faq) ? data.faq : [],
    sources: Array.isArray(data.sources) ? data.sources : [],
    media: {
      coverHorizontal: data.media?.coverHorizontal || `https://cdn.applin.com.br/blog/articles/${slug}/cover-horizontal.webp`,
      coverSquare: data.media?.coverSquare || `https://cdn.applin.com.br/blog/articles/${slug}/cover-square.webp`,
      coverAlt: data.media?.coverAlt || data.title,
      blurDataURL: data.media?.blurDataURL || DEFAULT_BLUR_DATA_URL,
      ...(data.media?.photographer ? { photographer: data.media.photographer } : (existing?.media?.photographer ? { photographer: existing.media.photographer } : {})),
      ...(data.media?.provider ? { provider: data.media.provider } : (existing?.media?.provider ? { provider: existing.media.provider } : {})),
      ...(data.media?.sourcePageUrl ? { sourcePageUrl: data.media.sourcePageUrl } : (existing?.media?.sourcePageUrl ? { sourcePageUrl: existing.media.sourcePageUrl } : {})),
    },
    contentBlocks: data.contentBlocks,
    plainTextCache: plainText,
  };

  console.log(`\n💾 Salvando artigo '${slug}' no DynamoDB...`);
  console.log(`   Status:       ${articleRecord.status === 'published' ? '🟢 published' : '🟡 draft'}`);
  console.log(`   Categoria:    ${articleRecord.category}`);
  console.log(`   Cluster:      ${articleRecord.cluster}`);
  console.log(`   Blocos AST:   ${articleRecord.contentBlocks.length}`);

  await saveArticleToDynamo(articleRecord);
  console.log(`   ✅ Artigo gravado com sucesso no DynamoDB.`);

  // Snapshot auditado de revisão
  const revisionId = randomUUID();
  await saveRevisionToDynamo(slug, {
    id: revisionId,
    articleRecordId: articleRecord.id,
    revisionNumber: (existing?.revisionNumber || 0) + 1,
    title: articleRecord.title,
    seoTitle: articleRecord.seoTitle,
    description: articleRecord.description,
    contentBlocks: articleRecord.contentBlocks,
    plainTextCache: articleRecord.plainTextCache,
    changeSummary,
    authorName: articleRecord.authorName,
    createdAt: now,
  });
  console.log(`   🛡️  Snapshot de auditoria salvo em REVISION#${slug}`);

  if (publish) {
    console.log(`\n🚀 Disparando purga de cache ISR e IndexNow...`);
    const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://applin.com.br').replace(/\/+$/, '');
    const revalSecret = process.env.REVALIDATION_SECRET || 'applin-editorial-revalidate-secret';
    const publicPath = getArticlePublicPath(slug, resolvedType);
    const revalidatePayload = getRevalidatePayload(slug, resolvedType);
    const indexNowPaths = getIndexNowPaths(slug, resolvedType);

    try {
      const revalRes = await fetch(`${baseUrl}/api/revalidate?secret=${revalSecret}&path=${encodeURIComponent(publicPath)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(revalidatePayload),
      });
      if (revalRes.ok) {
        console.log(`   🔄 Cache ISR purgado com sucesso na Vercel.`);
      }
    } catch {}

    try {
      const { notifyIndexNow } = await import('../src/lib/seo/indexnow.ts');
      const indexNowRes = await notifyIndexNow(indexNowPaths);
      if (indexNowRes?.success) {
        console.log(`   📡 IndexNow notificado (Bing/Yandex/Seznam).`);
      }
    } catch {}

    console.log(`\n🎉 Artigo publicado com sucesso!`);
    console.log(`🔗 URL: https://applin.com.br${publicPath}\n`);
  } else {
    console.log(`\n📝 Rascunho salvo com sucesso (não publicado).\n`);
  }
}

main().catch((err) => {
  console.error('\n❌ Erro fatal ao salvar artigo:');
  console.error(err);
  process.exit(1);
});

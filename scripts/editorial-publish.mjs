#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

const { getArticleFromDynamo, saveArticleToDynamo, isDynamoConfigured } = await import('../src/lib/db/dynamo.ts');
const { publishArticleToCdn } = await import('../src/lib/editorial/cdnStore.ts');
const { isS3Configured } = await import('../src/lib/aws/s3.ts');
const { notifyIndexNow } = await import('../src/lib/seo/indexnow.ts');
const {
  getArticlePublicPath,
  getRevalidatePayload,
  getIndexNowPaths,
} = await import('./lib/editorial-paths.mjs');

function parseArgs() {
  const args = process.argv.slice(2);
  let slug = '';
  let reviewerName = 'Genildo Burgos';
  let directApi = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--slug' && args[i + 1]) {
      slug = args[++i];
    } else if (arg === '--reviewer' && args[i + 1]) {
      reviewerName = args[++i];
    } else if (arg === '--via-api') {
      directApi = true;
    } else if (!arg.startsWith('-')) {
      if (!slug) slug = arg;
    }
  }

  return { slug: slug.trim().toLowerCase(), reviewerName: reviewerName.trim(), directApi };
}

async function publishViaHttp(slug, reviewerName) {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://applin.com.br').replace(/\/+$/, '');
  const apiKey = (process.env.APPLIN_PROJECT_API_KEY || 'pk_applin_live_8f3d91a27b4e').trim();

  console.log(`🌐 Disparando publicação via endpoint BFF: ${baseUrl}/api/editorial/articles/${slug}/publish`);

  const response = await fetch(`${baseUrl}/api/editorial/articles/${encodeURIComponent(slug)}/publish`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ reviewerName }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `HTTP ${response.status}: Falha ao publicar artigo.`);
  }

  return data;
}

async function publishViaAwsSdk(slug, reviewerName) {
  if (!isDynamoConfigured()) {
    throw new Error('Credenciais da AWS (DynamoDB) não encontradas no ambiente.');
  }

  console.log(`⚡ Publicando via AWS SDK direto no DynamoDB...`);
  const article = await getArticleFromDynamo(slug);
  if (!article) {
    throw new Error(`Artigo '${slug}' não encontrado no DynamoDB.`);
  }

  const now = new Date().toISOString();
  article.status = 'published';
  article.reviewerName = reviewerName;
  article.reviewedAt = now;
  if (!article.publishedAt) {
    article.publishedAt = now;
  }
  article.updatedAt = now;

  await saveArticleToDynamo(article);
  console.log(`   ✅ Artigo '${slug}' marcado como 'published' no DynamoDB.`);

  // Projeta payload imutável + index.json no barramento S3/CDN
  if (isS3Configured()) {
    try {
      const cdnRes = await publishArticleToCdn(article);
      console.log(`   ☁️  Projetado na CDN: ${cdnRes.payloadPath} (hash ${cdnRes.contentHash})`);
    } catch (cdnErr) {
      console.warn(`   ⚠️  Falha ao projetar na CDN S3: ${cdnErr.message}`);
    }
  }

  // Dispara purga ISR na Vercel
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://applin.com.br').replace(/\/+$/, '');
  const revalSecret = process.env.REVALIDATION_SECRET || 'applin-editorial-revalidate-secret';
  const articleType = article.type || 'guide';
  const publicPath = getArticlePublicPath(slug, articleType);
  const revalidatePayload = getRevalidatePayload(slug, articleType);
  const indexNowPaths = getIndexNowPaths(slug, articleType);

  try {
    const revalRes = await fetch(`${baseUrl}/api/revalidate?secret=${revalSecret}&path=${encodeURIComponent(publicPath)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(revalidatePayload),
    });
    if (revalRes.ok) {
      console.log(`   🔄 Cache ISR purgado com sucesso na Vercel.`);
    } else {
      console.warn(`   ⚠️  Aviso na purga ISR (HTTP ${revalRes.status}).`);
    }
  } catch (revalErr) {
    console.warn(`   ⚠️  Não foi possível acionar purga ISR: ${revalErr.message}`);
  }

  // Notifica IndexNow
  try {
    const indexNowRes = await notifyIndexNow(indexNowPaths);
    if (indexNowRes?.success) {
      console.log(`   🚀 IndexNow notificado (Google/Bing/Yandex).`);
    }
  } catch (indexErr) {
    console.warn(`   ⚠️  Aviso IndexNow: ${indexErr.message}`);
  }

  return { article, publicPath };
}

async function main() {
  const { slug, reviewerName, directApi } = parseArgs();

  if (!slug) {
    console.error('❌ Uso incorreto.');
    console.log('Sintaxe:');
    console.log('  node scripts/editorial-publish.mjs <slug> [--reviewer "Nome"] [--via-api]');
    process.exit(1);
  }

  console.log(`\n📢 Publicando artigo: ${slug}`);
  console.log(`👤 Revisor: ${reviewerName}`);

  try {
    let result;
    if (directApi) {
      result = await publishViaHttp(slug, reviewerName);
    } else {
      try {
        result = await publishViaAwsSdk(slug, reviewerName);
      } catch (sdkErr) {
        console.warn(`   ⚠️  Falha via SDK direto (${sdkErr.message}), tentando via endpoint BFF...`);
        result = await publishViaHttp(slug, reviewerName);
      }
    }

    const publishedType = result?.article?.type || 'guide';
    const publicPath = result?.publicPath || getArticlePublicPath(slug, publishedType);
    console.log(`\n🎉 Artigo publicado com sucesso!`);
    console.log(`🔗 URL Pública: https://applin.com.br${publicPath}`);
    console.log('');
  } catch (err) {
    console.error('\n❌ Falha na publicação:');
    console.error(err.message || err);
    process.exit(1);
  }
}

main();

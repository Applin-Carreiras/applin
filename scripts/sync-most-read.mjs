#!/usr/bin/env node
import crypto from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { requireEnv } from './lib/env.mjs';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';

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

function isDynamoConfigured() {
  return Boolean(
    (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) ||
      process.env.AWS_EXECUTION_ENV ||
      process.env.AWS_LAMBDA_FUNCTION_NAME
  );
}

function getDynamoDocClient() {
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim();
  const region = process.env.AWS_REGION?.trim() || 'us-east-2';

  const baseClient = new DynamoDBClient({
    region,
    ...(accessKeyId && secretAccessKey
      ? { credentials: { accessKeyId, secretAccessKey } }
      : {}),
  });

  return DynamoDBDocumentClient.from(baseClient, {
    marshallOptions: {
      removeUndefinedValues: true,
      convertEmptyValues: true,
    },
  });
}

async function saveMostReadToDynamo(data) {
  const docClient = getDynamoDocClient();
  const tableName = process.env.DYNAMODB_TABLE_NAME?.trim() || 'applin_editorial';
  const now = new Date().toISOString();
  await docClient.send(
    new PutCommand({
      TableName: tableName,
      Item: {
        PK: 'CONFIG#EDITORIAL',
        SK: 'MOST_READ',
        slugs: data.slugs,
        items: data.items || [],
        days: data.days || 28,
        source: 'google_search_console',
        updatedAt: now,
      },
    })
  );
}

const DEFAULT_FALLBACK_SLUGS = [
  'curriculo-para-profissionais-acima-de-50-anos',
  'como-enviar-curriculo-pelo-whatsapp',
  'como-colocar-trabalho-autonomo-no-curriculo',
  'curriculo-para-servicos-gerais',
  'como-passar-na-gupy-dicas-curriculo',
  'como-colocar-cnh-no-curriculo',
  'como-colocar-trabalho-informal-no-curriculo',
  'curriculo-com-ia',
  'curriculo-para-voltar-ao-mercado-de-trabalho',
  'curriculo-para-motorista',
];

function parseArgs() {
  const args = process.argv.slice(2);
  let dryRun = false;
  let revalidate = false;
  let days = 28;
  let rowLimit = 50;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--revalidate') {
      revalidate = true;
    } else if (arg === '--days' && args[i + 1]) {
      days = parseInt(args[++i], 10) || 28;
    } else if (arg === '--row-limit' && args[i + 1]) {
      rowLimit = parseInt(args[++i], 10) || 50;
    }
  }

  return { dryRun, revalidate, days, rowLimit };
}

function resolveGscCredentials() {
  if (process.env.GSC_KEY_FILE_CONTENT) {
    try {
      return JSON.parse(process.env.GSC_KEY_FILE_CONTENT);
    } catch (err) {
      throw new Error(`Falha ao decodificar GSC_KEY_FILE_CONTENT: ${err.message}`);
    }
  }

  if (process.env.GSC_KEY_FILE && existsSync(process.env.GSC_KEY_FILE)) {
    return JSON.parse(readFileSync(process.env.GSC_KEY_FILE, 'utf8'));
  }

  const defaultLocalPath = 'C:/Users/GenildoBurgosBarros/Documents/applin-508820-aa4a21ca4085.json';
  if (existsSync(defaultLocalPath)) {
    return JSON.parse(readFileSync(defaultLocalPath, 'utf8'));
  }

  throw new Error(
    'Credenciais do GSC não encontradas. Configure GSC_KEY_FILE_CONTENT (GitHub Actions) ou GSC_KEY_FILE (Local).'
  );
}

function createJwt(clientEmail, privateKey, scope) {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const payload = {
    iss: clientEmail,
    scope,
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now,
  };

  const base64UrlEncode = (str) =>
    Buffer.from(typeof str === 'string' ? str : JSON.stringify(str))
      .toString('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

  const unsignedToken = `${base64UrlEncode(header)}.${base64UrlEncode(payload)}`;
  const sign = crypto.createSign('RSA-SHA256');
  sign.update(unsignedToken);
  sign.end();
  const signature = sign
    .sign(privateKey, 'base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${unsignedToken}.${signature}`;
}

async function getGscAccessToken(credentials) {
  const jwt = createJwt(
    credentials.client_email,
    credentials.private_key,
    'https://www.googleapis.com/auth/webmasters.readonly'
  );

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Erro de autenticação no Google OAuth2 (${res.status}): ${errorText}`);
  }

  const data = await res.json();
  return data.access_token;
}

async function fetchGscSearchAnalytics(token, days, rowLimit) {
  const endDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const startDate = new Date(Date.now() - (days + 2) * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  console.log(`📊 Consultando Search Analytics no GSC:`);
  console.log(`   Intervalo: ${startDate} até ${endDate} (${days} dias)`);
  console.log(`   Propriedade: sc-domain:applin.com.br`);

  const res = await fetch(
    'https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Aapplin.com.br/searchAnalytics/query',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        startDate,
        endDate,
        dimensions: ['page'],
        rowLimit,
      }),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Erro na API do Search Console (${res.status}): ${err}`);
  }

  const data = await res.json();
  return data.rows || [];
}

function extractSlugFromUrl(urlStr) {
  try {
    const parsed = new URL(urlStr);
    const pathname = parsed.pathname.replace(/\/+$/, '');
    const match = pathname.match(/^\/blog\/([^/]+)$/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function loadPublishedArticlesMap() {
  const registryPath = path.join(projectRoot, 'src', 'lib', 'editorial', 'registry.generated.ts');
  const articlesMap = new Map();

  if (!existsSync(registryPath)) return articlesMap;

  const content = readFileSync(registryPath, 'utf8');
  const matches = content.matchAll(/"slug":\s*"([^"]+)",[\s\S]*?"title":\s*"([^"]+)"/g);
  for (const m of matches) {
    articlesMap.set(m[1].trim(), m[2].trim());
  }

  return articlesMap;
}

async function triggerRevalidation() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://applin.com.br').replace(/\/+$/, '');
  const secret = requireEnv('REVALIDATION_SECRET');

  console.log(`\n♻️  Disparando revalidação On-Demand ISR na Vercel: ${baseUrl}/api/revalidate`);
  try {
    const res = await fetch(`${baseUrl}/api/revalidate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-revalidate-secret': secret },
      body: JSON.stringify({ path: '/blog', tag: 'most-read' }),
    });

    if (res.ok) {
      const data = await res.json();
      console.log(`   ✅ Cache revalidado com sucesso na Vercel:`, data);
    } else {
      const err = await res.text();
      console.warn(`   ⚠️ Resposta da revalidação (${res.status}): ${err}`);
    }
  } catch (err) {
    console.warn(`   ⚠️ Falha ao acionar revalidação: ${err.message}`);
  }
}

async function main() {
  const { dryRun, revalidate, days, rowLimit } = parseArgs();

  console.log(`═══════════════════════════════════════════════════════════`);
  console.log(`  Sincronização dos Artigos Mais Lidos (GSC ➔ DynamoDB)    `);
  console.log(`═══════════════════════════════════════════════════════════\n`);

  const credentials = resolveGscCredentials();
  console.log(`🔑 Service Account autenticada.`);

  const token = await getGscAccessToken(credentials);
  const rows = await fetchGscSearchAnalytics(token, days, rowLimit);

  const publishedMap = loadPublishedArticlesMap();
  const validSlugs = new Set(publishedMap.keys());

  const itemsMap = new Map();

  for (const row of rows) {
    const rawUrl = row.keys[0];
    const slug = extractSlugFromUrl(rawUrl);
    if (!slug) continue;
    if (validSlugs.size > 0 && !validSlugs.has(slug)) continue;

    const clicks = row.clicks || 0;
    const impressions = row.impressions || 0;
    const ctr = row.ctr ? Number((row.ctr * 100).toFixed(2)) : 0;
    const position = row.position ? Number(row.position.toFixed(1)) : 0;

    if (!itemsMap.has(slug)) {
      itemsMap.set(slug, { slug, clicks, impressions, ctr, position });
    } else {
      const existing = itemsMap.get(slug);
      existing.clicks += clicks;
      existing.impressions += impressions;
    }
  }

  const rankedItems = Array.from(itemsMap.values()).sort((a, b) => {
    if (b.clicks !== a.clicks) return b.clicks - a.clicks;
    return b.impressions - a.impressions;
  });

  const selectedSlugs = [];
  const selectedItems = [];

  for (const item of rankedItems) {
    if (!selectedSlugs.includes(item.slug)) {
      selectedSlugs.push(item.slug);
      selectedItems.push(item);
      if (selectedSlugs.length === 10) break;
    }
  }

  if (selectedSlugs.length < 5) {
    for (const slug of DEFAULT_FALLBACK_SLUGS) {
      if ((validSlugs.size === 0 || validSlugs.has(slug)) && !selectedSlugs.includes(slug)) {
        selectedSlugs.push(slug);
        selectedItems.push({
          slug,
          clicks: 0,
          impressions: 0,
          ctr: 0,
          position: 0,
        });
        if (selectedSlugs.length === 10) break;
      }
    }
  }

  console.log(`\n🏆 Ranking consolidado dos ${selectedSlugs.length} Mais Lidos no GSC:`);
  selectedItems.forEach((it, idx) => {
    const title = publishedMap.get(it.slug) || it.slug;
    console.log(
      `   ${String(idx + 1).padStart(2, '0')}. [${it.clicks} cliques | ${it.impressions} imp] ${it.slug}`
    );
    console.log(`       ➔ "${title}"`);
  });

  if (dryRun) {
    console.log(`\n🔎 Modo --dry-run ativado. Nenhuma alteração foi salva no DynamoDB.`);
    return;
  }

  if (!isDynamoConfigured()) {
    console.warn(`\n⚠️  DynamoDB não está configurado nas variáveis de ambiente.`);
    console.warn(`   Configure AWS_ACCESS_KEY_ID e AWS_SECRET_ACCESS_KEY para persistir.`);
    return;
  }

  console.log(`\n💾 Salvando ranking no DynamoDB (CONFIG#EDITORIAL / MOST_READ)...`);
  await saveMostReadToDynamo({
    slugs: selectedSlugs,
    items: selectedItems,
    days,
  });
  console.log(`   ✅ Ranking persistido com sucesso no DynamoDB!`);

  try {
    const { isS3Configured } = await import('../src/lib/aws/s3.ts');
    if (isS3Configured()) {
      const { publishMostReadToCdn } = await import('../src/lib/editorial/cdnStore.ts');
      const cdnRes = await publishMostReadToCdn(selectedSlugs, { source: 'gsc' });
      console.log(`   ☁️  Mais lidas projetado na CDN: ${cdnRes.key}`);
    }
  } catch (cdnErr) {
    console.warn(`   ⚠️  Falha ao projetar mais lidas na CDN: ${cdnErr.message}`);
  }

  if (revalidate) {
    await triggerRevalidation();
  }
}

main().catch((err) => {
  console.error(`\n❌ Falha na execução do sync-most-read:`, err);
  process.exit(1);
});

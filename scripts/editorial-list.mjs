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

const { listArticlesFromDynamo, isDynamoConfigured } = await import('../src/lib/db/dynamo.ts');

function parseArgs() {
  const args = process.argv.slice(2);
  let limit = 20;
  let status;
  let cluster;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--limit' && args[i + 1]) {
      limit = Number(args[++i]) || 20;
    } else if (arg === '--status' && args[i + 1]) {
      status = args[++i];
    } else if (arg === '--cluster' && args[i + 1]) {
      cluster = args[++i];
    }
  }

  return { limit, status, cluster };
}

async function listViaHttp(options) {
  const baseUrl = (process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'https://applin.com.br').replace(/\/+$/, '');
  const apiKey = (process.env.APPLIN_PROJECT_API_KEY || process.env.PROJECT_API_KEY || 'pk_applin_live_8f3d91a27b4e').trim();

  const url = new URL(`${baseUrl}/api/editorial/articles`);
  url.searchParams.set('limit', String(options.limit));
  if (options.status) url.searchParams.set('status', options.status);
  if (options.cluster) url.searchParams.set('cluster', options.cluster);

  const response = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${apiKey}` },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: Falha ao listar artigos via BFF.`);
  }

  const data = await response.json();
  return data.articles || [];
}

async function main() {
  const { limit, status, cluster } = parseArgs();

  console.log(`\n📚 Consultando artigos do blog...`);
  if (status) console.log(`   Filtro Status:  ${status}`);
  if (cluster) console.log(`   Filtro Cluster: ${cluster}`);
  console.log(`   Limite:         ${limit}`);

  let articles = [];

  if (isDynamoConfigured()) {
    try {
      articles = await listArticlesFromDynamo({ limit, status, cluster });
    } catch (err) {
      console.warn(`   ⚠️  Consulta direta via SDK falhou (${err.message}). Consultando via BFF...`);
      articles = await listViaHttp({ limit, status, cluster });
    }
  } else {
    articles = await listViaHttp({ limit, status, cluster });
  }

  if (articles.length === 0) {
    console.log('\nNenhum artigo encontrado com os filtros informados.\n');
    return;
  }

  console.log(`\n✅ ${articles.length} artigo(s) encontrado(s):\n`);

  const rows = articles.map((a) => ({
    Status: a.status === 'published' ? '🟢 published' : '🟡 draft',
    Slug: a.slug,
    Cluster: a.cluster || '-',
    Atualizado: (a.updatedAt || a.publishedAt || '').slice(0, 10),
    Titulo: (a.title || '').slice(0, 45) + (a.title?.length > 45 ? '...' : ''),
  }));

  console.table(rows);
  console.log('');
}

main();

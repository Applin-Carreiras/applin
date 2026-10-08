import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const exportFile = path.join(projectRoot, 'dist', 'blog-rag', 'blog-articles.json');

export function parseCliOptions(argv) {
  const options = {
    apiUrl: process.env.BLOG_RAG_INGEST_API_URL ?? '',
    apiKey:
      process.env.BLOG_RAG_API_KEY ??
      process.env.NEXT_PUBLIC_PROJECT_API_KEY ??
      process.env.BLOG_RAG_ADMIN_TOKEN ??
      '',
    workspaceId:
      process.env.BLOG_RAG_WORKSPACE_ID ??
      process.env.NEXT_PUBLIC_WORKSPACE_ID ??
      '',
    statusFilter: 'published',
    batchSize: Number(process.env.BLOG_RAG_BATCH_SIZE ?? 25),
    preflightRetries: Number(process.env.BLOG_RAG_PREFLIGHT_RETRIES ?? 6),
    preflightDelayMs: Number(process.env.BLOG_RAG_PREFLIGHT_DELAY_MS ?? 5000),
    skipExport: false,
  };
  for (const arg of argv) {
    if (arg === '--all') options.statusFilter = 'all';
    else if (arg === '--skip-export') options.skipExport = true;
    else if (arg.startsWith('--batch-size=')) options.batchSize = Number(arg.slice('--batch-size='.length));
    else if (arg.startsWith('--retries=')) options.preflightRetries = Number(arg.slice('--retries='.length));
    else if (arg.startsWith('--delay=')) options.preflightDelayMs = Number(arg.slice('--delay='.length));
    else if (arg.startsWith('--api=')) options.apiUrl = arg.slice('--api='.length).trim();
    else if (arg.startsWith('--key=')) options.apiKey = arg.slice('--key='.length).trim();
    else if (arg.startsWith('--token=')) options.apiKey = arg.slice('--token='.length).trim();
    else if (arg.startsWith('--workspace=')) options.workspaceId = arg.slice('--workspace='.length).trim();
  }
  return options;
}

export function runExport() {
  const result = spawnSync(process.execPath, [path.join(__dirname, 'blog-rag-export.mjs')], {
    stdio: 'inherit',
  });
  if (result.status !== 0) {
    throw new Error('Falha ao exportar artigos do blog.');
  }
}

/**
 * @param {object} params
 * @param {string} params.apiUrl
 * @param {number} [params.maxAttempts]
 * @param {number} [params.delayMs]
 * @param {typeof fetch} [params.fetchFn]
 * @param {(ms: number) => Promise<void>} [params.sleepFn]
 * @param {{ write?: (text: string) => unknown }} [params.logger]
 */
export async function waitForHealthPreflight({
  apiUrl,
  maxAttempts = 6,
  delayMs = 5000,
  fetchFn = fetch,
  sleepFn = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  logger = process.stdout,
}) {
  const healthEndpoint = new URL('/health', apiUrl).toString();
  let lastFailureReason = 'Unknown preflight error';

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetchFn(healthEndpoint);
      const text = await response.text();
      if (!response.ok) {
        throw new Error(`API preflight failed (${response.status}): ${text}`);
      }
      let payload;
      try {
        payload = JSON.parse(text);
      } catch {
        throw new Error(`Invalid JSON response: ${text}`);
      }
      if (payload.status !== 'ok' || payload.postgres?.status !== 'up') {
        throw new Error(`RAG preflight failed: ${text}`);
      }
      return payload;
    } catch (err) {
      lastFailureReason = err instanceof Error ? err.message : String(err);
      if (attempt < maxAttempts) {
        logger?.write?.(
          `Preflight check attempt ${attempt}/${maxAttempts} failed: ${lastFailureReason}. Retrying in ${delayMs / 1000}s...\n`,
        );
        await sleepFn(delayMs);
      }
    }
  }

  throw new Error(`RAG preflight failed after ${maxAttempts} attempts: ${lastFailureReason}`);
}

export async function main() {
  const options = parseCliOptions(process.argv.slice(2));

  if (!options.apiUrl) {
    throw new Error('Defina a URL da API via BLOG_RAG_INGEST_API_URL ou --api=.');
  }
  if (!options.apiKey) {
    throw new Error('Defina a Project API Key via BLOG_RAG_API_KEY, NEXT_PUBLIC_PROJECT_API_KEY ou --key=.');
  }
  if (!options.workspaceId) {
    throw new Error('Defina o Workspace ID via BLOG_RAG_WORKSPACE_ID, NEXT_PUBLIC_WORKSPACE_ID ou --workspace=.');
  }

  if (!options.skipExport) {
    runExport();
  }
  if (!existsSync(exportFile)) {
    throw new Error(`Arquivo de export não encontrado: ${exportFile}. Rode blog:rag-export primeiro.`);
  }

  const exported = JSON.parse(await readFile(exportFile, 'utf8'));
  const endpoint = new URL('/v1/products/applin/blog/ingestion', options.apiUrl).toString();

  await waitForHealthPreflight({
    apiUrl: options.apiUrl,
    maxAttempts: options.preflightRetries,
    delayMs: options.preflightDelayMs,
  });

  if (!Number.isInteger(options.batchSize) || options.batchSize < 1 || options.batchSize > 100) throw new Error('BLOG_RAG_BATCH_SIZE must be an integer between 1 and 100.');
  const articlesToIngest = (Array.isArray(exported.articles) ? exported.articles : [])
    .filter((article) => options.statusFilter === 'all' || article.status === 'published');
  if (articlesToIngest.length === 0) throw new Error('Export contains no articles for the selected status filter.');
  process.stdout.write(`Preflight passed: ${articlesToIngest.length} articles, batch=${options.batchSize}.\n`);

  const headers = {
    'content-type': 'application/json',
    'authorization': `Bearer ${options.apiKey}`,
    'x-workspace-id': options.workspaceId,
  };

  for (let start = 0; start < articlesToIngest.length; start += options.batchSize) {
    const articles = articlesToIngest.slice(start, start + options.batchSize);
    const isFinalBatch = start + options.batchSize >= articlesToIngest.length;
    const body = JSON.stringify({
      articles,
      statusFilter: options.statusFilter,
      sweep: isFinalBatch,
      sweepArticleIds: isFinalBatch ? articlesToIngest.map((article) => article.articleId) : undefined,
    });
    process.stdout.write(`Ingesting batch ${start + 1}-${start + articles.length}: ${Buffer.byteLength(body)} bytes.\n`);

    let batchText = '';
    const maxBatchAttempts = 3;
    for (let bAttempt = 1; bAttempt <= maxBatchAttempts; bAttempt++) {
      try {
        const response = await fetch(endpoint, { method: 'POST', headers, body });
        batchText = await response.text();
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${batchText}`);
        }
        break;
      } catch (bErr) {
        if (bAttempt < maxBatchAttempts) {
          process.stdout.write(`Batch ${start + 1}-${start + articles.length} attempt ${bAttempt}/${maxBatchAttempts} failed (${bErr instanceof Error ? bErr.message : String(bErr)}). Retrying in 3s...\n`);
          await new Promise((resolve) => setTimeout(resolve, 3000));
        } else {
          throw new Error(`Ingest failed for batch ${start + 1}-${start + articles.length} after ${maxBatchAttempts} attempts: ${bErr instanceof Error ? bErr.message : String(bErr)}`);
        }
      }
    }

    process.stdout.write(`Batch completed: ${batchText}\n`);
  }
  process.stdout.write('Ingest completed successfully.\n');
}

const isDirectExecution = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectExecution) {
  await main().catch((error) => {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}

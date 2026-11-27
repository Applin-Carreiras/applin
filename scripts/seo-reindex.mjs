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

const { notifyIndexNow, INDEXNOW_KEY, INDEXNOW_HOST } = await import('../src/lib/seo/indexnow.ts');

export const DEFAULT_LEADER_SLUGS = [
  'curriculo-para-eletricista',
  'como-colocar-trabalho-autonomo-no-curriculo',
  'curriculo-para-motorista',
  'como-enviar-curriculo-pelo-whatsapp',
  'como-resumir-muita-experiencia-no-curriculo',
  'curriculo-para-profissionais-acima-de-50-anos',
  'alternativa-ao-canva-para-curriculo-ats',
];

export const DEFAULT_STRUCTURAL_PATHS = [
  '/',
  '/blog',
  '/noticias',
  '/sitemap.xml',
  '/news-sitemap.xml',
];

export const DEFAULT_REVALIDATE_TAGS = [
  'blog-feed',
  'news-feed',
  'sitemap-news',
];

function parseArgs() {
  const args = process.argv.slice(2);
  let dryRun = false;
  let revalidate = false;
  let customHost = process.env.INDEXNOW_HOST || INDEXNOW_HOST || 'applin.com.br';
  let targetEnv = 'all'; // 'prod', 'dev', 'all'
  const customUrls = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--revalidate') {
      revalidate = true;
    } else if (arg === '--host' && args[i + 1]) {
      customHost = args[++i].trim();
    } else if (arg === '--target' && args[i + 1]) {
      targetEnv = args[++i].trim().toLowerCase();
    } else if (arg === '--url' && args[i + 1]) {
      customUrls.push(args[++i].trim());
    } else if (!arg.startsWith('-')) {
      customUrls.push(arg.trim());
    }
  }

  return { dryRun, revalidate, customHost, targetEnv, customUrls };
}

async function triggerRevalidation(baseUrl, secret, tags, paths) {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const url = `${cleanBase}/api/revalidate?secret=${encodeURIComponent(secret)}`;
  const results = [];

  console.log(`\n🔄 [ISR] Disparando purga em ${cleanBase}...`);

  // 1. Purga por tags em lote
  if (tags && tags.length > 0) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tags }),
      });
      const data = await res.json().catch(() => ({}));
      results.push({ target: `tags: [${tags.join(', ')}]`, status: res.status, ok: res.ok, data });
      console.log(`  🏷️  Tags [${tags.join(', ')}]: HTTP ${res.status} ${res.ok ? '✅' : '❌'}`);
    } catch (err) {
      results.push({ target: `tags: [${tags.join(', ')}]`, status: 500, ok: false, error: err.message });
      console.error(`  🏷️  Tags [${tags.join(', ')}]: Erro de rede: ${err.message}`);
    }
  }

  // 2. Purga por caminhos individuais
  for (const p of paths) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: p }),
      });
      const data = await res.json().catch(() => ({}));
      results.push({ target: `path: ${p}`, status: res.status, ok: res.ok, data });
      console.log(`  📄  Path ${p}: HTTP ${res.status} ${res.ok ? '✅' : '❌'}`);
    } catch (err) {
      results.push({ target: `path: ${p}`, status: 500, ok: false, error: err.message });
      console.error(`  📄  Path ${p}: Erro de rede: ${err.message}`);
    }
  }

  return results;
}

export async function runSeoReindex(options = {}) {
  const {
    dryRun = false,
    revalidate = false,
    customHost = 'applin.com.br',
    targetEnv = 'all',
    customUrls = [],
  } = options;

  console.log(`\n======================================================`);
  console.log(`🚀 Applin SEO Reindex & Desindexation Protocol (#149)`);
  console.log(`======================================================`);
  console.log(`🔑 IndexNow Key:  ${INDEXNOW_KEY}`);
  console.log(`🌐 IndexNow Host: ${customHost}`);
  console.log(`⚙️  Modo:          ${dryRun ? 'DRY-RUN (Simulação)' : 'PRODUÇÃO AO VIVO'}`);
  console.log(`♻️  Revalidação:   ${revalidate ? 'Ativada (ISR Purge)' : 'Desativada (use --revalidate)'}`);

  // Montar lista de URLs para submissão
  let urlList = [];
  let pathList = [];

  if (customUrls.length > 0) {
    urlList = customUrls.map((u) => {
      if (u.startsWith('http://') || u.startsWith('https://')) return u;
      const clean = u.startsWith('/') ? u : `/${u}`;
      return `https://${customHost}${clean}`;
    });
    pathList = urlList.map((u) => new URL(u).pathname);
  } else {
    // Lista padrão pós-poda e fusão #148
    const defaultPaths = [
      ...DEFAULT_STRUCTURAL_PATHS,
      ...DEFAULT_LEADER_SLUGS.map((slug) => `/blog/${slug}`),
    ];
    pathList = defaultPaths;
    urlList = defaultPaths.map((p) => `https://${customHost}${p}`);
  }

  console.log(`\n📋 URLs selecionadas para IndexNow (${urlList.length}):`);
  for (const url of urlList) {
    console.log(`  - ${url}`);
  }

  let indexNowResult = null;
  if (dryRun) {
    console.log(`\n[DRY-RUN] Simulação concluída sem envio externo.`);
  } else {
    console.log(`\n📡 Despachando lote para a API do IndexNow (Bing/Yandex/Naver)...`);
    indexNowResult = await notifyIndexNow(urlList);
    if (indexNowResult.success) {
      console.log(`✅ IndexNow HTTP ${indexNowResult.status}: Lote de ${urlList.length} URLs entregue com sucesso!`);
    } else {
      console.warn(`⚠️ IndexNow HTTP ${indexNowResult.status}: ${indexNowResult.error || 'Falha na submissão'}`);
    }
  }

  let revalidationSummary = [];
  if (revalidate && !dryRun) {
    const secret = process.env.REVALIDATION_SECRET || 'applin-editorial-revalidate-secret';
    const targets = [];
    if (targetEnv === 'prod' || targetEnv === 'all') {
      targets.push('https://applin.com.br');
    }
    if (targetEnv === 'dev' || targetEnv === 'all') {
      targets.push('https://dev.applin.com.br');
    }

    for (const base of targets) {
      const res = await triggerRevalidation(base, secret, DEFAULT_REVALIDATE_TAGS, pathList);
      revalidationSummary.push({ base, results: res });
    }
  }

  console.log(`\n======================================================`);
  console.log(`✨ Protocolo de reindexação finalizado com sucesso.`);
  console.log(`======================================================\n`);

  return {
    urls: urlList,
    paths: pathList,
    indexNow: indexNowResult,
    revalidation: revalidationSummary,
  };
}

// Se invocado diretamente via linha de comando
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const parsed = parseArgs();
  runSeoReindex(parsed).catch((err) => {
    console.error('Fatal error during SEO reindex:', err);
    process.exit(1);
  });
}

#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    const fullPath = path.join(projectRoot, file);
    if (!existsSync(fullPath)) continue;
    try {
      const content = readFileSync(fullPath, "utf8");
      for (const line of content.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const [k, ...v] = trimmed.split("=");
        if (k && !process.env[k.trim()]) {
          process.env[k.trim()] = v
            .join("=")
            .trim()
            .replace(/^["']|["']$/g, "");
        }
      }
    } catch {}
  }
}

loadEnv();

const { listArticlesFromDynamo, isDynamoConfigured } = await import(
  "../src/lib/db/dynamo.ts"
);
const {
  isS3Configured,
  listS3Keys,
  getS3JsonObject,
  deleteS3Object,
} = await import("../src/lib/aws/s3.ts");
const {
  EDITORIAL_CDN_INBOX_PREFIX,
  EDITORIAL_CDN_INDEX_KEY,
  computeContentHash,
  extractOutboundLinks,
  publishArticleToCdn,
} = await import("../src/lib/editorial/cdnStore.ts");
const { notifyIndexNow } = await import("../src/lib/seo/indexnow.ts");
const {
  getArticlePublicPath,
  getRevalidatePayload,
  getIndexNowPaths,
} = await import("./lib/editorial-paths.mjs");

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
  /um passo crucial/gi,
];

function parseArgs() {
  const args = process.argv.slice(2);
  let mode = "from-dynamo";
  let dryRun = false;
  let limit = 500;
  let skipRevalidate = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--process-inbox") {
      mode = "process-inbox";
    } else if (arg === "--from-dynamo") {
      mode = "from-dynamo";
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--skip-revalidate") {
      skipRevalidate = true;
    } else if (arg === "--limit" && args[i + 1]) {
      limit = Number.parseInt(args[++i], 10) || 500;
    }
  }

  return { mode, dryRun, limit, skipRevalidate };
}

function countWordsInBlocks(blocks) {
  if (!Array.isArray(blocks)) return 0;
  const text = JSON.stringify(blocks)
    .replace(/"[a-zA-Z0-9_]+":/g, " ")
    .replace(/[{}\[\]"]/g, " ");
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 1).length;
}

function validateInboxArticle(article, knownSlugs) {
  const errors = [];
  if (!article || typeof article !== "object") {
    return ["JSON inválido ou vazio."];
  }
  if (!article.slug || typeof article.slug !== "string") {
    errors.push("Campo 'slug' obrigatório.");
  }
  if (!article.title || typeof article.title !== "string") {
    errors.push("Campo 'title' obrigatório.");
  }
  if (!Array.isArray(article.contentBlocks) || article.contentBlocks.length === 0) {
    errors.push("Campo 'contentBlocks' deve ser um array não vazio.");
  }

  const wordCount = countWordsInBlocks(article.contentBlocks);
  const minWords = article.type === "news" ? 400 : 1500;
  if (wordCount < minWords) {
    errors.push(
      `Extensão insuficiente (${wordCount} palavras; mínimo esperado: ${minWords}).`
    );
  }

  if (article.type === "news" && (!Array.isArray(article.sources) || article.sources.length === 0)) {
    errors.push("Notícias (type: 'news') exigem ao menos 1 fonte oficial em 'sources'.");
  }

  const rawBlocks = JSON.stringify(article.contentBlocks || []);
  for (const pattern of BANNED_AI_PATTERNS) {
    if (pattern.test(rawBlocks)) {
      errors.push(`Clichê de IA proibido detectado: ${pattern.source}`);
    }
  }

  if (knownSlugs && knownSlugs.size > 0) {
    const outbound = extractOutboundLinks(article.contentBlocks);
    for (const link of outbound) {
      if (link.startsWith("/blog/") || link.startsWith("/noticias/")) {
        const targetSlug = link.split("/")[2];
        if (targetSlug && !knownSlugs.has(targetSlug) && targetSlug !== article.slug) {
          errors.push(`Interlink quebrado ou inexistente na CDN: ${link}`);
        }
      }
    }
  }

  return errors;
}

async function triggerRevalidateAndIndexNow(slug, articleType) {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://applin.com.br"
  ).replace(/\/+$/, "");
  const revalSecret =
    process.env.REVALIDATION_SECRET || "applin-editorial-revalidate-secret";
  const publicPath = getArticlePublicPath(slug, articleType);
  const revalidatePayload = getRevalidatePayload(slug, articleType);
  const indexNowPaths = getIndexNowPaths(slug, articleType);

  try {
    await fetch(
      `${baseUrl}/api/revalidate?secret=${revalSecret}&path=${encodeURIComponent(publicPath)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(revalidatePayload),
        signal: AbortSignal.timeout(5000),
      }
    );
  } catch (err) {
    console.warn(`   ⚠️ Falha ao revalidar ${publicPath}: ${err.message}`);
  }

  try {
    await notifyIndexNow(indexNowPaths);
  } catch {}
}

async function syncFromDynamo({ dryRun, limit }) {
  if (!isDynamoConfigured()) {
    throw new Error("DynamoDB não configurado no ambiente.");
  }
  if (!dryRun && !isS3Configured()) {
    throw new Error("AWS S3 não configurado no ambiente.");
  }

  console.log("🔎 Consultando artigos publicados no DynamoDB...");
  const articles = await listArticlesFromDynamo({
    status: "published",
    limit,
  });

  console.log(`📚 ${articles.length} itens publicados encontrados.`);
  let synced = 0;

  for (const item of articles) {
    const outboundLinks = extractOutboundLinks(item.contentBlocks);
    const hash = computeContentHash({
      ...item,
      slug: item.slug.trim().toLowerCase(),
      status: "published",
      outboundLinks,
    });

    if (dryRun) {
      console.log(
        `   [DRY-RUN] ${item.slug} (${item.type || "article"}) -> hash=${hash}, links=${outboundLinks.length}`
      );
      synced++;
      continue;
    }

    const res = await publishArticleToCdn(item, {
      saveRevision: true,
      purgeCloudflare: false,
    });
    console.log(`   ✅ ${item.slug} -> ${res.payloadPath}`);
    synced++;
  }

  console.log(`\n🎉 Backfill concluído: ${synced} itens processados.`);
}

async function processInbox({ dryRun, skipRevalidate }) {
  if (!isS3Configured()) {
    throw new Error("AWS S3 não configurado no ambiente.");
  }

  const keys = await listS3Keys(`${EDITORIAL_CDN_INBOX_PREFIX}/`);
  const jsonKeys = keys.filter((k) => k.endsWith(".json"));
  if (jsonKeys.length === 0) {
    console.log("📭 Nenhum arquivo pendente em editorial/inbox/.");
    return;
  }

  const existingIndex = await getS3JsonObject(EDITORIAL_CDN_INDEX_KEY);
  const knownSlugs = new Set(
    (existingIndex?.data?.items || []).map((item) => item.slug)
  );

  console.log(`📥 ${jsonKeys.length} pautas encontradas em editorial/inbox/.`);

  let publishedCount = 0;
  let failedCount = 0;

  for (const key of jsonKeys) {
    const obj = await getS3JsonObject(key);
    const article = obj?.data;
    const errors = validateInboxArticle(article, knownSlugs);

    if (errors.length > 0) {
      console.error(`   ❌ Rejeitado (${key}):`);
      for (const err of errors) console.error(`      - ${err}`);
      failedCount++;
      continue;
    }

    if (dryRun) {
      console.log(`   [DRY-RUN] Aprovado: ${article.slug} (${key})`);
      publishedCount++;
      continue;
    }

    const res = await publishArticleToCdn(article, {
      saveRevision: true,
      purgeCloudflare: true,
    });
    await deleteS3Object(key);
    knownSlugs.add(article.slug.trim().toLowerCase());

    if (!skipRevalidate) {
      await triggerRevalidateAndIndexNow(article.slug, article.type || "guide");
    }

    console.log(`   🚀 Publicado da inbox: ${article.slug} -> ${res.payloadPath}`);
    publishedCount++;
  }

  console.log(
    `\n📊 Resumo inbox: ${publishedCount} publicados, ${failedCount} rejeitados.`
  );
  if (failedCount > 0) {
    process.exitCode = 1;
  }
}

async function main() {
  const opts = parseArgs();
  if (opts.mode === "process-inbox") {
    await processInbox(opts);
  } else {
    await syncFromDynamo(opts);
  }
}

main().catch((err) => {
  console.error("❌ Erro no editorial-cdn-sync:", err);
  process.exit(1);
});

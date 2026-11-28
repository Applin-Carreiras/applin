#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import amphtmlValidator from "amphtml-validator";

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
          process.env[k.trim()] = v.join("=").trim().replace(/^["']|["']$/g, "");
        }
      }
    } catch {}
  }
}

loadEnv();

const { isDynamoConfigured } = await import("../src/lib/db/dynamo.ts");
const {
  getWebStoryFromDynamo,
  saveWebStoryToDynamo,
} = await import("../src/lib/db/dynamoWebStories.ts");
const { renderAmpStoryHtml } = await import(
  "../src/lib/editorial/ampStoryRenderer.ts"
);
const { validateWebStoryPayload } = await import(
  "../src/lib/editorial/webStories.ts"
);
const { notifyIndexNow } = await import("../src/lib/seo/indexnow.ts");

function parseArgs() {
  const args = process.argv.slice(2);
  let slug = "";
  let filePath = "";

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--slug" && args[i + 1]) {
      slug = args[++i];
    } else if ((arg === "--file" || arg === "-f") && args[i + 1]) {
      filePath = args[++i];
    } else if (!arg.startsWith("-") && !slug) {
      slug = arg;
    }
  }

  return {
    slug: slug.trim().toLowerCase(),
    filePath: filePath.trim(),
  };
}

async function main() {
  const { slug, filePath } = parseArgs();

  if (!slug && !filePath) {
    console.error(
      "❌ Uso: npm run story:publish -- --slug <slug> [--file <story.json>]",
    );
    process.exit(1);
  }

  if (!isDynamoConfigured()) {
    console.error("❌ Credenciais AWS/DynamoDB não configuradas no ambiente.");
    process.exit(1);
  }

  let story;
  if (filePath) {
    story = JSON.parse(
      readFileSync(path.resolve(projectRoot, filePath), "utf8"),
    );
  } else {
    story = await getWebStoryFromDynamo(slug);
  }

  if (!story) {
    console.error(`❌ Web Story '${slug}' não encontrado.`);
    process.exit(1);
  }

  // 1. Validação estrutural Applin/Google
  const schemaErrors = validateWebStoryPayload(story);
  if (schemaErrors.length > 0) {
    console.error("❌ Falha na validação estrutural do Web Story:");
    for (const err of schemaErrors) console.error(`   - ${err}`);
    process.exit(1);
  }

  // 2. Renderização AMP HTML + Gate oficial amphtml-validator
  const html = renderAmpStoryHtml(story);
  const validator = await amphtmlValidator.getInstance();
  const validationResult = validator.validateString(html);

  if (validationResult.status !== "PASS") {
    console.error("❌ Falha no gate oficial AMP HTML Validator:");
    for (const err of validationResult.errors) {
      console.error(
        `   [${err.severity}] L${err.line}:${err.col} ${err.message}`,
      );
    }
    process.exit(1);
  }
  console.log("✅ AMP HTML Validator: PASS (0 erros).");

  // 3. Publicação atômica no DynamoDB
  const now = new Date().toISOString();
  story.status = "published";
  story.publishedAt = story.publishedAt || now;
  story.updatedAt = now;
  await saveWebStoryToDynamo(story);
  console.log(`✅ Web Story '${story.slug}' publicado no DynamoDB.`);

  // 4. Purga ISR na Vercel
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://applin.com.br"
  ).replace(/\/+$/, "");
  const revalSecret =
    process.env.REVALIDATION_SECRET || "applin-editorial-revalidate-secret";
  const publicPath = `/web-stories/${story.slug}`;

  try {
    const revalRes = await fetch(
      `${baseUrl}/api/revalidate?secret=${revalSecret}&path=${encodeURIComponent(publicPath)}`,
      { method: "POST" },
    );
    if (revalRes.ok) {
      console.log(`🔄 Cache ISR purgado para ${publicPath} e /web-stories.`);
    } else {
      console.warn(`⚠️ Aviso na purga ISR (HTTP ${revalRes.status}).`);
    }
  } catch (err) {
    console.warn(`⚠️ Falha ao acionar purga ISR: ${err.message}`);
  }

  // 5. Notificação IndexNow
  try {
    const indexNowRes = await notifyIndexNow([publicPath, "/web-stories"]);
    if (indexNowRes?.success) {
      console.log("🚀 IndexNow notificado com sucesso.");
    }
  } catch (err) {
    console.warn(`⚠️ Aviso IndexNow: ${err.message}`);
  }
}

main().catch((err) => {
  console.error("Erro fatal em story-publish:", err);
  process.exit(1);
});

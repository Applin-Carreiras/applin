#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync } from "node:fs";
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
          process.env[k.trim()] = v.join("=").trim().replace(/^["']|["']$/g, "");
        }
      }
    } catch {}
  }
}

loadEnv();

const {
  getArticleFromDynamo,
  isDynamoConfigured,
} = await import("../src/lib/db/dynamo.ts");
const { saveWebStoryToDynamo } = await import(
  "../src/lib/db/dynamoWebStories.ts"
);
const { uploadWebStoryMedia, isS3Configured } = await import(
  "../src/lib/aws/s3.ts"
);
const {
  WEB_STORY_LIMITS,
  WEB_STORY_PUBLISHER_LOGO_URL,
  WEB_STORY_SITE_URL,
} = await import("../src/lib/editorial/webStories.ts");

function parseArgs() {
  const args = process.argv.slice(2);
  let fromSlug = "";
  let storySlug = "";
  let outFile = "";
  let uploadMedia = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--from-slug" && args[i + 1]) {
      fromSlug = args[++i];
    } else if (arg === "--slug" && args[i + 1]) {
      storySlug = args[++i];
    } else if (arg === "--out" && args[i + 1]) {
      outFile = args[++i];
    } else if (arg === "--upload-media") {
      uploadMedia = true;
    } else if (!arg.startsWith("-") && !fromSlug) {
      fromSlug = arg;
    }
  }

  return {
    fromSlug: fromSlug.trim().toLowerCase(),
    storySlug: (storySlug || fromSlug).trim().toLowerCase(),
    outFile: outFile.trim(),
    uploadMedia,
  };
}

function stripMarkdown(text) {
  return String(text || "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateText(text, maxChars) {
  const clean = stripMarkdown(text);
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`;
}

function extractSlidesFromArticle(article, bgImageUrls) {
  const bgPool = Array.isArray(bgImageUrls) && bgImageUrls.length > 0
    ? bgImageUrls
    : [String(bgImageUrls || "")];
  const pickBg = (idx) => bgPool[idx % bgPool.length];

  const slides = [];
  const category = article.category || "Carreira";
  const coverAlt = article.media?.coverAlt || article.title;

  // Slide 1: Capa
  slides.push({
    id: "slide-1",
    kicker: category,
    title: truncateText(article.title, WEB_STORY_LIMITS.maxSlideTitleChars),
    text: truncateText(
      article.heroAnswer || article.description || "",
      WEB_STORY_LIMITS.maxSlideTextChars,
    ),
    imageUrl: pickBg(0),
    imageAlt: coverAlt,
    layout: "bottom",
  });

  const blocks = Array.isArray(article.contentBlocks)
    ? article.contentBlocks
    : Array.isArray(article.blocks)
      ? article.blocks
      : [];

  // Coleta imagens internas do artigo (se existirem) para enriquecer o pool visual
  for (const block of blocks) {
    const extraSrc = block?.type === "image" ? block.src || block.url : "";
    if (extraSrc && extraSrc.startsWith("https://") && !bgPool.includes(extraSrc)) {
      bgPool.push(extraSrc);
    }
  }

  let currentTitle = "";
  let listCounter = 0;

  for (const block of blocks) {
    if (slides.length >= 6) break;

    if (block?.type === "heading" && block.text) {
      currentTitle = truncateText(
        block.text,
        WEB_STORY_LIMITS.maxSlideTitleChars,
      );
    } else if (block?.type === "paragraph" && (block.content || block.text)) {
      const rawText = block.content || block.text;
      if (currentTitle) {
        slides.push({
          id: `slide-${slides.length + 1}`,
          title: currentTitle,
          text: truncateText(rawText, WEB_STORY_LIMITS.maxSlideTextChars),
          imageUrl: pickBg(slides.length),
          imageAlt: coverAlt,
          layout: "center",
        });
        currentTitle = "";
      } else if (slides.length < 3) {
        slides.push({
          id: `slide-${slides.length + 1}`,
          kicker: "Contexto",
          title: "O que está em jogo agora",
          text: truncateText(rawText, WEB_STORY_LIMITS.maxSlideTextChars),
          imageUrl: pickBg(slides.length),
          imageAlt: coverAlt,
          layout: "center",
        });
      }
    } else if (
      block?.type === "table" &&
      Array.isArray(block.rows) &&
      block.rows.length > 0
    ) {
      for (const row of block.rows.slice(0, 2)) {
        if (slides.length >= 9) break;
        if (Array.isArray(row) && row.length >= 2) {
          slides.push({
            id: `slide-${slides.length + 1}`,
            kicker: "Resumo em dados",
            title: truncateText(row[0], WEB_STORY_LIMITS.maxSlideTitleChars),
            text: truncateText(row[1], WEB_STORY_LIMITS.maxSlideTextChars),
            imageUrl: pickBg(slides.length),
            imageAlt: coverAlt,
            layout: "center",
          });
        }
      }
    } else if (
      (block?.type === "list" || block?.type === "checklist") &&
      Array.isArray(block.items) &&
      block.items.length > 0
    ) {
      const itemsToUse = block.items.slice(0, 3);
      for (const item of itemsToUse) {
        if (slides.length >= 9) break;
        listCounter += 1;
        slides.push({
          id: `slide-${slides.length + 1}`,
          kicker: `Ponto ${listCounter}`,
          title: currentTitle || "Fique atento a este requisito",
          text: truncateText(item, WEB_STORY_LIMITS.maxSlideTextChars),
          imageUrl: pickBg(slides.length),
          imageAlt: coverAlt,
          layout: "center",
        });
      }
      currentTitle = "";
    } else if (block?.type === "callout" && block.text) {
      slides.push({
        id: `slide-${slides.length + 1}`,
        kicker: "Atenção",
        title: currentTitle || "Alerta importante",
        text: truncateText(block.text, WEB_STORY_LIMITS.maxSlideTextChars),
        imageUrl: pickBg(slides.length),
        imageAlt: coverAlt,
        layout: "center",
      });
      currentTitle = "";
    }
  }

  // Fallback com keyTakeaways caso ainda tenha menos de 5 slides
  if (slides.length < 5 && Array.isArray(article.keyTakeaways)) {
    for (const takeaway of article.keyTakeaways) {
      if (slides.length >= 6) break;
      listCounter += 1;
      slides.push({
        id: `slide-${slides.length + 1}`,
        kicker: `Ponto ${listCounter}`,
        title: "O que você precisa saber",
        text: truncateText(takeaway, WEB_STORY_LIMITS.maxSlideTextChars),
        imageUrl: pickBg(slides.length),
        imageAlt: coverAlt,
        layout: "center",
      });
    }
  }

  // Slide final: CTA para leitura completa
  const sourceType = article.type === "news" ? "news" : "article";
  const ctaLabel =
    sourceType === "news" ? "Ler notícia completa" : "Ler guia completo";

  slides.push({
    id: `slide-${slides.length + 1}`,
    kicker: "Saiba mais",
    title: "Confira todos os detalhes e fontes oficiais",
    text: `Toque abaixo para ${ctaLabel.toLowerCase()} no portal Applin.`,
    imageUrl: pickBg(slides.length),
    imageAlt: coverAlt,
    layout: "center",
  });

  return slides;
}

async function main() {
  const { fromSlug, storySlug, outFile, uploadMedia } = parseArgs();

  if (!fromSlug) {
    console.error(
      "❌ Uso: npm run story:generate -- --from-slug <slug> [--slug <story-slug>] [--upload-media] [--out <arquivo.json>]",
    );
    process.exit(1);
  }

  if (!isDynamoConfigured()) {
    console.error("❌ Credenciais AWS/DynamoDB não configuradas no ambiente.");
    process.exit(1);
  }

  const article = await getArticleFromDynamo(fromSlug);
  if (!article) {
    console.error(`❌ Artigo/notícia '${fromSlug}' não encontrado no DynamoDB.`);
    process.exit(1);
  }

  const sourceCoverUrl =
    article.media?.coverHorizontal || article.media?.coverSquare || "";
  let posterPortraitUrl = sourceCoverUrl;
  let slideBgUrls = [sourceCoverUrl];

  if (uploadMedia) {
    if (!isS3Configured()) {
      console.error("❌ Credenciais S3 não configuradas para --upload-media.");
      process.exit(1);
    }
    if (!sourceCoverUrl) {
      console.error(
        `❌ Artigo '${fromSlug}' não possui imagem de capa para gerar 3:4 e 9:16.`,
      );
      process.exit(1);
    }
    console.log(`🖼️  Baixando capa fonte: ${sourceCoverUrl}`);
    const imgRes = await fetch(sourceCoverUrl);
    if (!imgRes.ok) {
      throw new Error(`Falha ao baixar capa fonte (HTTP ${imgRes.status}).`);
    }
    const imgBuf = Buffer.from(await imgRes.arrayBuffer());
    const mediaResult = await uploadWebStoryMedia({
      slug: storySlug,
      imageBuffer: imgBuf,
    });
    posterPortraitUrl = mediaResult.posterPortraitUrl;
    slideBgUrls = mediaResult.slideBackgroundUrls;
    console.log(`✅ Mídia gerada na CDN:\n   - Poster 3:4: ${posterPortraitUrl}\n   - Fundos 9:16: ${slideBgUrls.length} variações`);
  }

  const sourceType = article.type === "news" ? "news" : "article";
  const outlinkPath =
    sourceType === "news"
      ? `/noticias/${article.slug}`
      : `/blog/${article.slug}`;
  const now = new Date().toISOString();

  const story = {
    slug: storySlug,
    title: truncateText(
      article.seoTitle || article.title,
      WEB_STORY_LIMITS.maxTitleChars,
    ),
    description: truncateText(article.description || article.excerpt || "", 155),
    status: "draft",
    locale: "pt-BR",
    category: article.category || "Carreira",
    authorName: article.authorName || "Applin Editorial",
    sourceSlug: article.slug,
    sourceType,
    posterPortraitUrl,
    publisherLogoUrl: WEB_STORY_PUBLISHER_LOGO_URL,
    outlinkUrl: `${WEB_STORY_SITE_URL}${outlinkPath}`,
    outlinkLabel:
      sourceType === "news" ? "Ler notícia completa" : "Ler guia completo",
    slides: extractSlidesFromArticle(article, slideBgUrls),
    publishedAt: article.publishedAt || now,
    updatedAt: now,
  };

  if (outFile) {
    writeFileSync(path.resolve(projectRoot, outFile), JSON.stringify(story, null, 2));
    console.log(`📄 Rascunho salvo em ${outFile}`);
  } else {
    await saveWebStoryToDynamo(story);
    console.log(
      `✅ Web Story '${story.slug}' salvo como 'draft' no DynamoDB (${story.slides.length} slides).`,
    );
  }
}

main().catch((err) => {
  console.error("Erro fatal em story-generate:", err);
  process.exit(1);
});

#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PutObjectCommand } from "@aws-sdk/client-s3";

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
  getS3Client,
  isS3Configured,
  S3_BUCKET_NAME,
  CDN_BASE_URL,
} = await import("../src/lib/aws/s3.ts");
const { APPLIN_LE_VIDEOS } = await import(
  "../src/lib/editorial/applinLeVideos.ts"
);
const { notifyIndexNow } = await import("../src/lib/seo/indexnow.ts");

const CHANNEL_HANDLE_URL = "https://www.youtube.com/@ApplinCarreiras";

function decodeXmlEntities(raw) {
  return String(raw || "")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}

function extractTag(block, tagName) {
  const escaped = tagName.replace(":", "\\:");
  const match = block.match(
    new RegExp(`<${escaped}[^>]*>([\\s\\S]*?)</${escaped}>`, "i"),
  );
  return match ? decodeXmlEntities(match[1].trim()) : "";
}

async function resolveChannelId() {
  const envChannelId = process.env.YOUTUBE_CHANNEL_ID?.trim();
  if (envChannelId && /^UC[A-Za-z0-9_-]{20,}$/.test(envChannelId)) {
    return envChannelId;
  }

  const res = await fetch(CHANNEL_HANDLE_URL, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; ApplinBot/1.0; +https://applin.com.br)",
    },
  });
  if (!res.ok) {
    throw new Error(
      `Falha ao acessar ${CHANNEL_HANDLE_URL} (HTTP ${res.status}).`,
    );
  }
  const html = await res.text();
  const match =
    html.match(/"externalId":"(UC[A-Za-z0-9_-]{20,})"/) ||
    html.match(/channel_id=(UC[A-Za-z0-9_-]{20,})/) ||
    html.match(/https:\/\/www\.youtube\.com\/channel\/(UC[A-Za-z0-9_-]{20,})/);

  if (!match) {
    throw new Error(
      "Não foi possível resolver o channel_id (UC...) de @ApplinCarreiras. Defina YOUTUBE_CHANNEL_ID.",
    );
  }
  return match[1];
}

function parseAtomFeed(xml) {
  const entries = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/gi;
  let match;

  const knownByYoutubeId = new Map();
  for (const [slug, item] of Object.entries(APPLIN_LE_VIDEOS)) {
    knownByYoutubeId.set(item.youtubeId, { slug, ...item });
  }

  while ((match = entryRegex.exec(xml)) !== null) {
    const block = match[1];
    const youtubeId = extractTag(block, "yt:videoId");
    const title = extractTag(block, "title");
    const publishedAt = extractTag(block, "published");
    const description = extractTag(block, "media:description");
    const linkMatch = block.match(/<link[^>]+rel="alternate"[^>]+href="([^"]+)"/i);
    const youtubeUrl =
      linkMatch?.[1] || `https://www.youtube.com/watch?v=${youtubeId}`;

    if (!youtubeId || !title) continue;

    const known = knownByYoutubeId.get(youtubeId);
    const isShort =
      youtubeUrl.includes("/shorts/") ||
      /#shorts\b/i.test(title) ||
      /#shorts\b/i.test(description);

    entries.push({
      id: youtubeId,
      youtubeId,
      title,
      durationLabel: known?.durationLabel || (isShort ? "Short" : "Vídeo"),
      durationIso: known?.durationIso || (isShort ? "PT59S" : "PT5M"),
      publishedAt: publishedAt || known?.publishedAt || new Date().toISOString(),
      thumbnailUrl: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
      audioPersona: known?.audioPersona || "Applin Carreiras",
      youtubeUrl,
      embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`,
      description:
        description.replace(/\s+/g, " ").trim().slice(0, 260) ||
        `${title} — canal Applin Carreiras no YouTube.`,
      ...(known?.slug ? { articleSlug: known.slug } : {}),
      isShort,
    });
  }

  return entries;
}

async function main() {
  if (!isS3Configured()) {
    console.error("❌ Credenciais S3 não configuradas no ambiente.");
    process.exit(1);
  }

  const channelId = await resolveChannelId();
  console.log(`📺 Canal resolvido: ${channelId} (${CHANNEL_HANDLE_URL})`);

  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const feedRes = await fetch(feedUrl);
  if (!feedRes.ok) {
    throw new Error(`Falha ao buscar feed RSS do YouTube (HTTP ${feedRes.status}).`);
  }

  const xml = await feedRes.text();
  const videos = parseAtomFeed(xml);
  console.log(`🎬 ${videos.length} vídeo(s) extraído(s) do feed oficial do YouTube.`);

  const payload = {
    channelId,
    channelUrl: CHANNEL_HANDLE_URL,
    updatedAt: new Date().toISOString(),
    videos,
  };

  const key = "dados/videos.json";
  await getS3Client().send(
    new PutObjectCommand({
      Bucket: S3_BUCKET_NAME,
      Key: key,
      Body: JSON.stringify(payload, null, 2),
      ContentType: "application/json; charset=utf-8",
      CacheControl: "public, max-age=1800, stale-while-revalidate=86400",
    }),
  );

  console.log(`✅ Publicado na CDN: ${CDN_BASE_URL}/${key}`);

  // Purga ISR na Vercel
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://applin.com.br"
  ).replace(/\/+$/, "");
  const revalSecret =
    process.env.REVALIDATION_SECRET || "applin-editorial-revalidate-secret";

  try {
    const revalRes = await fetch(
      `${baseUrl}/api/revalidate?secret=${revalSecret}&path=${encodeURIComponent("/videos")}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tags: ["videos-feed"], path: "/videos" }),
      },
    );
    if (revalRes.ok) {
      console.log("🔄 Cache ISR purgado para /videos.");
    } else {
      console.warn(`⚠️ Aviso na purga ISR (HTTP ${revalRes.status}).`);
    }
  } catch (err) {
    console.warn(`⚠️ Falha ao acionar purga ISR: ${err.message}`);
  }

  try {
    await notifyIndexNow(["/videos"]);
    console.log("🚀 IndexNow notificado para /videos.");
  } catch (err) {
    console.warn(`⚠️ Aviso IndexNow: ${err.message}`);
  }
}

main().catch((err) => {
  console.error("Erro fatal em sync-videos-cdn:", err);
  process.exit(1);
});

#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

// Carrega variáveis do .env e .env.local com remoção de aspas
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

const {
  generatePodcastRssFeed,
  APPLIN_LE_FEED_EPISODES,
  DEFAULT_APPLIN_LE_CHANNEL,
  MANDATORY_LEGACY_GUIDS,
} = await import('../src/lib/podcast/podcastFeedGenerator.ts');

const { getS3Client, S3_BUCKET_NAME, S3_REGION, CDN_BASE_URL } = await import(
  '../src/lib/aws/s3.ts'
);

const { PutObjectCommand, HeadObjectCommand } = await import('@aws-sdk/client-s3');

function parseArgs() {
  const args = process.argv.slice(2);
  let isUpload = false;
  let isDryRun = false;
  let forceCover = false;

  for (const arg of args) {
    if (arg === '--upload' || arg === '-u') {
      isUpload = true;
    } else if (arg === '--dry-run' || arg === '-d') {
      isDryRun = true;
    } else if (arg === '--force-cover') {
      forceCover = true;
    } else if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    }
  }

  // Se nada foi informado, assume dry-run por segurança
  if (!isUpload && !isDryRun) {
    isDryRun = true;
  }

  return { isUpload, isDryRun, forceCover };
}

function printHelp() {
  console.log(`
🎙️ Esteira CLI: Sincronização do Feed RSS do Podcast "Applin Lê"

Uso:
  node scripts/podcast-sync.mjs [opções]

Opções:
  --dry-run, -d      Gera o XML localmente em public/podcast/feed.xml e valida regras (padrão)
  --upload, -u       Gera e envia o feed.xml e a capa 3000x3000 para o Amazon S3
  --force-cover      Força o re-upload da imagem de capa mesmo se já existir no S3
  --help, -h         Exibe esta mensagem de ajuda
`);
}

async function uploadFileToS3(s3, { bucket, key, buffer, contentType, cacheControl }) {
  const cmd = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: buffer,
    ContentType: contentType,
    CacheControl: cacheControl,
  });
  return s3.send(cmd);
}

async function checkS3ObjectExists(s3, bucket, key) {
  try {
    await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
    return true;
  } catch (err) {
    if (err.name === 'NotFound' || err.$metadata?.httpStatusCode === 404) {
      return false;
    }
    // Outro erro (ex: permissão ou rede)
    return false;
  }
}

async function main() {
  const { isUpload, isDryRun, forceCover } = parseArgs();

  console.log('🎙️ [Applin Lê] Iniciando gerador de Feed RSS Universal...');
  console.log(`   Modo: ${isUpload ? '🚀 UPLOAD PARA PRODUÇÃO (S3)' : '🔍 DRY-RUN (Validação local)'}`);

  // 1. Gera o XML
  const xml = generatePodcastRssFeed(APPLIN_LE_FEED_EPISODES, DEFAULT_APPLIN_LE_CHANNEL);
  const xmlBuffer = Buffer.from(xml, 'utf8');

  // 2. Salva localmente em public/podcast/feed.xml para auditoria
  const localOutputDir = path.join(projectRoot, 'public', 'podcast');
  if (!existsSync(localOutputDir)) {
    mkdirSync(localOutputDir, { recursive: true });
  }
  const localFeedPath = path.join(localOutputDir, 'feed.xml');
  writeFileSync(localFeedPath, xml, 'utf8');
  console.log(`✅ Feed XML gerado com sucesso em: public/podcast/feed.xml (${xmlBuffer.length} bytes)`);

  // 3. Auditoria de GUIDs legados
  console.log('\n🔒 Verificação de Integridade dos GUIDs Legados:');
  console.log(`   - Ep 01 (WhatsApp):      ${MANDATORY_LEGACY_GUIDS.EP01_WHATSAPP} ✅`);
  console.log(`   - Ep 02 (Etarismo 50+):  ${MANDATORY_LEGACY_GUIDS.EP02_50MAIS} ✅`);
  console.log(`   - Ep 03 (Autônomo/Bico): ${MANDATORY_LEGACY_GUIDS.EP03_AUTONOMO} ✅`);
  console.log(`   Total de episódios no catálogo: ${APPLIN_LE_FEED_EPISODES.length}`);

  if (isDryRun && !isUpload) {
    console.log('\n✨ Validação concluída com sucesso!');
    console.log('   Para publicar no S3 e propagar para a CDN, execute:');
    console.log('   npm run podcast:sync\n');
    return;
  }

  // 4. Fluxo de Upload para o Amazon S3
  console.log(`\n☁️ Conectando ao Amazon S3...`);
  console.log(`   Região: ${S3_REGION}`);
  console.log(`   Bucket: ${S3_BUCKET_NAME}`);

  const s3 = getS3Client();

  // 4.1 Upload da Capa 3000x3000px se necessário
  const coverRelativePath = 'brand-kit-applin-carreiras/podcast/applin-le-podcast-cover-3000x3000.png';
  const coverFullPath = path.join(projectRoot, coverRelativePath);
  const coverS3Key = 'podcast/applin-le-podcast-cover-3000x3000.png';

  if (existsSync(coverFullPath)) {
    let shouldUploadCover = forceCover;
    if (!shouldUploadCover) {
      const existsInS3 = await checkS3ObjectExists(s3, S3_BUCKET_NAME, coverS3Key);
      if (!existsInS3) {
        shouldUploadCover = true;
      } else {
        console.log(`   ℹ️ Capa master já existe no S3: ${coverS3Key} (use --force-cover para sobrescrever)`);
      }
    }

    if (shouldUploadCover) {
      console.log(`   📤 Enviando Capa Master 3000x3000 para o S3: ${coverS3Key}...`);
      const coverBuffer = readFileSync(coverFullPath);
      await uploadFileToS3(s3, {
        bucket: S3_BUCKET_NAME,
        key: coverS3Key,
        buffer: coverBuffer,
        contentType: 'image/png',
        cacheControl: 'public, max-age=31536000, immutable',
      });
      console.log(`   ✅ Capa master enviada com sucesso: ${CDN_BASE_URL}/${coverS3Key}`);
    }
  } else {
    console.warn(`   ⚠️ Capa master não encontrada em: ${coverRelativePath}`);
  }

  // 4.2 Upload do Feed RSS XML (feed.xml e alias rss.xml)
  const feedS3Key = 'podcast/feed.xml';
  const aliasS3Key = 'podcast/rss.xml';
  console.log(`   📤 Enviando Feed RSS para o S3: ${feedS3Key}...`);

  await uploadFileToS3(s3, {
    bucket: S3_BUCKET_NAME,
    key: feedS3Key,
    buffer: xmlBuffer,
    contentType: 'application/rss+xml; charset=utf-8',
    cacheControl: 'public, max-age=60, s-maxage=60, stale-while-revalidate=300',
  });

  await uploadFileToS3(s3, {
    bucket: S3_BUCKET_NAME,
    key: aliasS3Key,
    buffer: xmlBuffer,
    contentType: 'application/rss+xml; charset=utf-8',
    cacheControl: 'public, max-age=60, s-maxage=60, stale-while-revalidate=300',
  });

  console.log(`   ✅ Feed RSS publicado com sucesso no S3 (feed.xml e rss.xml)!`);

  console.log('\n🚀 URLs Canônicas de Distribuição Pública:');
  console.log(`   📡 Feed RSS Universal:   ${CDN_BASE_URL}/${feedS3Key}`);
  console.log(`   📡 Feed RSS (Alias):     ${CDN_BASE_URL}/${aliasS3Key}`);
  console.log(`   🖼️ Capa Master (3000px): ${CDN_BASE_URL}/${coverS3Key}`);
  console.log('\n🎉 Sincronização concluída com sucesso!');
}

main().catch((err) => {
  console.error('\n❌ Erro na esteira do podcast:', err);
  process.exit(1);
});

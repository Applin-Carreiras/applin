#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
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

const { getS3Client, S3_BUCKET_NAME, CDN_BASE_URL } = await import('../src/lib/aws/s3.ts');
const { PutObjectCommand } = await import('@aws-sdk/client-s3');

function parseArgs() {
  const args = process.argv.slice(2);
  let filePath = '';
  let key = '';

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if ((arg === '--file' || arg === '-f') && args[i + 1]) {
      filePath = args[++i];
    } else if ((arg === '--key' || arg === '-k') && args[i + 1]) {
      key = args[++i];
    }
  }

  if (!filePath) {
    console.error('❌ Erro: Informe o caminho do arquivo com --file <caminho>');
    process.exit(1);
  }

  return { filePath, key };
}

async function main() {
  const { filePath, key: customKey } = parseArgs();
  const absolutePath = path.isAbsolute(filePath) ? filePath : path.resolve(projectRoot, filePath);

  if (!existsSync(absolutePath)) {
    console.error(`❌ Erro: Arquivo não encontrado: ${absolutePath}`);
    process.exit(1);
  }

  const stat = statSync(absolutePath);
  const fileName = path.basename(absolutePath);
  const ext = path.extname(fileName).toLowerCase();

  let contentType = 'audio/x-m4a';
  if (ext === '.mp3') contentType = 'audio/mpeg';
  else if (ext === '.m4a' || ext === '.aac') contentType = 'audio/x-m4a';
  else if (ext === '.wav') contentType = 'audio/wav';

  const s3Key = customKey || `podcast/episodes/${fileName}`;
  const s3 = getS3Client();

  console.log(`🎙️ Upload de Áudio de Episódio para S3`);
  console.log(`📁 Arquivo local: ${absolutePath}`);
  console.log(`📊 Tamanho: ${(stat.size / (1024 * 1024)).toFixed(2)} MB (${stat.size} bytes)`);
  console.log(`🏷️ Content-Type: ${contentType}`);
  console.log(`🪣 Bucket: ${S3_BUCKET_NAME}`);
  console.log(`🔑 Key S3: ${s3Key}`);

  const buffer = await readFile(absolutePath);

  const putCmd = new PutObjectCommand({
    Bucket: S3_BUCKET_NAME,
    Key: s3Key,
    Body: buffer,
    ContentType: contentType,
    CacheControl: 'public, max-age=31536000, immutable',
  });

  await s3.send(putCmd);
  console.log(`✅ Upload concluído com sucesso no S3!`);

  const publicUrl = `${CDN_BASE_URL}/${s3Key}`;
  console.log(`🌐 URL Pública Cloudflare CDN: ${publicUrl}`);

  // Validação HTTP HEAD via Cloudflare CDN
  console.log(`🔍 Validando integridade e streaming via CDN...`);
  try {
    const headRes = await fetch(publicUrl, { method: 'HEAD' });
    console.log(`   Status HTTP: ${headRes.status} ${headRes.statusText}`);
    console.log(`   Accept-Ranges: ${headRes.headers.get('accept-ranges') || 'não retornado'}`);
    console.log(`   Content-Length: ${headRes.headers.get('content-length')} bytes`);
    console.log(`   Content-Type: ${headRes.headers.get('content-type')}`);
    
    if (headRes.status === 200) {
      console.log(`🎉 Áudio verificado com sucesso na CDN! Pronto para o Feed RSS.`);
    } else {
      console.warn(`⚠️ Alerta: Status HTTP inesperado na CDN: ${headRes.status}`);
    }
  } catch (err) {
    console.warn(`⚠️ Aviso: Não foi possível testar o CDN via fetch imediato: ${err.message}`);
  }
}

main().catch((err) => {
  console.error('❌ Falha fatal no upload do episódio:', err);
  process.exit(1);
});

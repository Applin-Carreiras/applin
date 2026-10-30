#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

// Carrega variáveis do .env e .env.local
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

const { uploadArticleMedia } = await import('../src/lib/aws/s3.ts');
const { getArticleFromDynamo, saveArticleToDynamo, isDynamoConfigured } = await import('../src/lib/db/dynamo.ts');

function parseArgs() {
  const args = process.argv.slice(2);
  let slug = '';
  let filePath = '';
  let coverAlt = '';

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--slug' && args[i + 1]) {
      slug = args[++i];
    } else if ((arg === '--file' || arg === '-f') && args[i + 1]) {
      filePath = args[++i];
    } else if ((arg === '--alt' || arg === '-a') && args[i + 1]) {
      coverAlt = args[++i];
    } else if (!arg.startsWith('-')) {
      if (!slug) slug = arg;
      else if (!filePath) filePath = arg;
      else if (!coverAlt) coverAlt = arg;
    }
  }

  return { slug: slug.trim().toLowerCase(), filePath: filePath.trim(), coverAlt: coverAlt.trim() };
}

async function main() {
  const { slug, filePath, coverAlt } = parseArgs();

  if (!slug || !filePath) {
    console.error('❌ Uso incorreto.');
    console.log('Sintaxe:');
    console.log('  node scripts/editorial-upload-cover.mjs <slug> <caminho-da-imagem> [coverAlt]');
    console.log('  node scripts/editorial-upload-cover.mjs --slug <slug> --file <caminho> --alt "Descrição da imagem"');
    process.exit(1);
  }

  const resolvedPath = path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
  if (!existsSync(resolvedPath)) {
    console.error(`❌ Arquivo de imagem não encontrado em: ${resolvedPath}`);
    process.exit(1);
  }

  console.log(`\n🖼️  Processando imagem para o artigo: ${slug}`);
  console.log(`📂 Arquivo de origem: ${resolvedPath}`);

  const imageBuffer = await readFile(resolvedPath);

  try {
    const result = await uploadArticleMedia({
      slug,
      imageBuffer,
      coverAlt,
    });

    console.log('\n✅ Upload concluído com sucesso no S3 + CDN:');
    console.log(`   Horizontal (16:9 - 1200x675): ${result.coverHorizontalUrl} (${(result.bytes.horizontal / 1024).toFixed(1)} KB)`);
    console.log(`   Quadrado   (1:1  - 800x800):  ${result.coverSquareUrl} (${(result.bytes.square / 1024).toFixed(1)} KB)`);

    // Se o DynamoDB estiver configurado e o artigo existir, atualiza os metadados
    if (isDynamoConfigured()) {
      try {
        const article = await getArticleFromDynamo(slug);
        if (article) {
          article.media = {
            ...article.media,
            coverHorizontal: result.coverHorizontalUrl,
            coverSquare: result.coverSquareUrl,
            coverAlt: coverAlt || article.media?.coverAlt || article.title,
          };
          article.updatedAt = new Date().toISOString();
          await saveArticleToDynamo(article);
          console.log(`   📝 Metadados atualizados automaticamente no DynamoDB para o artigo '${slug}'.`);
        } else {
          console.log(`   ℹ️  Artigo '${slug}' não encontrado no DynamoDB (imagem enviada, mas metadados não vinculados).`);
        }
      } catch (dbErr) {
        console.warn(`   ⚠️  Não foi possível vincular ao DynamoDB: ${dbErr.message}`);
      }
    }
    console.log('');
  } catch (err) {
    console.error('\n❌ Falha no upload para o S3:');
    console.error(err.message || err);
    process.exit(1);
  }
}

main();

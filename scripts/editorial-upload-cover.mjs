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
  let imageUrl = '';
  let coverAlt = '';
  let photographer = '';
  let provider = '';
  let sourceUrl = '';
  let version = '';

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--slug' && args[i + 1]) {
      slug = args[++i];
    } else if ((arg === '--file' || arg === '-f') && args[i + 1]) {
      filePath = args[++i];
    } else if ((arg === '--url' || arg === '-u') && args[i + 1]) {
      imageUrl = args[++i];
    } else if ((arg === '--alt' || arg === '-a') && args[i + 1]) {
      coverAlt = args[++i];
    } else if (arg === '--photographer' && args[i + 1]) {
      photographer = args[++i];
    } else if (arg === '--provider' && args[i + 1]) {
      provider = args[++i];
    } else if ((arg === '--source-url' || arg === '--source') && args[i + 1]) {
      sourceUrl = args[++i];
    } else if ((arg === '--version' || arg === '-v') && args[i + 1]) {
      version = args[++i];
    } else if (!arg.startsWith('-')) {
      if (!slug) {
        slug = arg;
      } else if (!filePath && !imageUrl) {
        if (arg.startsWith('http://') || arg.startsWith('https://')) {
          imageUrl = arg;
        } else {
          filePath = arg;
        }
      } else if (!coverAlt) {
        coverAlt = arg;
      }
    }
  }

  return {
    slug: slug.trim().toLowerCase(),
    filePath: filePath.trim(),
    imageUrl: imageUrl.trim(),
    coverAlt: coverAlt.trim(),
    photographer: photographer.trim(),
    provider: provider.trim(),
    sourceUrl: sourceUrl.trim(),
    version: version.trim(),
  };
}

function printUsage() {
  console.log('📌 Sintaxe do comando:');
  console.log('  1. Usando arquivo local:');
  console.log('     node scripts/editorial-upload-cover.mjs --slug <slug> --file <caminho> [opções]');
  console.log('  2. Usando URL remota direta:');
  console.log('     node scripts/editorial-upload-cover.mjs --slug <slug> --url <url-da-foto> [opções]');
  console.log('');
  console.log('Opções de Metadados e Crédito (E-E-A-T):');
  console.log('  --alt, -a          Descrição da imagem para SEO e acessibilidade');
  console.log('  --photographer     Nome do fotógrafo (ex: "Marcello Casal Jr")');
  console.log('  --provider         Agência ou fonte (ex: "Agência Brasil", "Wikimedia Commons")');
  console.log('  --source-url       Link da página da foto original para licença CC');
  console.log('');
  console.log('Exemplo Prático:');
  console.log('  node scripts/editorial-upload-cover.mjs \\');
  console.log('    --slug "como-assinar-carteira-de-trabalho-digital" \\');
  console.log('    --url "https://upload.wikimedia.org/.../Carteira.jpg" \\');
  console.log('    --alt "Trabalhador com carteira de trabalho digital" \\');
  console.log('    --photographer "Marcello Casal Jr" \\');
  console.log('    --provider "Agência Brasil" \\');
  console.log('    --source-url "https://agenciabrasil.ebc.com.br/fotos/..."');
}

async function fetchImageFromUrl(url) {
  console.log(`🌐 Baixando imagem da URL remota: ${url}`);
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'ApplinEditorialBot/1.0 (https://applin.com.br; contato@applin.com.br)',
      'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
    },
  });

  if (!response.ok) {
    throw new Error(`Falha no download da imagem (HTTP ${response.status} ${response.statusText}): ${url}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

async function main() {
  const { slug, filePath, imageUrl, coverAlt, photographer, provider, sourceUrl, version } = parseArgs();

  if (!slug || (!filePath && !imageUrl)) {
    console.error('❌ Uso incorreto: informe o --slug e o caminho da imagem (--file ou --url).\n');
    printUsage();
    process.exit(1);
  }

  console.log(`\n🖼️  Processando capa editorial para o artigo: ${slug}`);

  let imageBuffer;
  if (imageUrl) {
    try {
      imageBuffer = await fetchImageFromUrl(imageUrl);
      console.log(`📦 Download concluído (${(imageBuffer.length / 1024).toFixed(1)} KB)`);
    } catch (fetchErr) {
      console.error(`❌ Erro ao baixar imagem remota: ${fetchErr.message}`);
      process.exit(1);
    }
  } else {
    const resolvedPath = path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);
    if (!existsSync(resolvedPath)) {
      console.error(`❌ Arquivo de imagem não encontrado em: ${resolvedPath}`);
      process.exit(1);
    }
    console.log(`📂 Arquivo local de origem: ${resolvedPath}`);
    imageBuffer = await readFile(resolvedPath);
  }

  try {
    const result = await uploadArticleMedia({
      slug,
      imageBuffer,
      coverAlt,
      ...(version ? { version } : {}),
    });

    console.log('\n✅ Upload concluído com sucesso no S3 + CDN:');
    console.log(`   Horizontal (16:9 - 1200x675): ${result.coverHorizontalUrl} (${(result.bytes.horizontal / 1024).toFixed(1)} KB)`);
    console.log(`   Quadrado   (1:1  - 800x800):  ${result.coverSquareUrl} (${(result.bytes.square / 1024).toFixed(1)} KB)`);

    if (photographer || provider || sourceUrl) {
      console.log('   📸 Metadados de Crédito (E-E-A-T):');
      if (photographer) console.log(`      • Fotógrafo: ${photographer}`);
      if (provider) console.log(`      • Provedor/Agência: ${provider}`);
      if (sourceUrl) console.log(`      • Página da Fonte: ${sourceUrl}`);
    }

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
            ...(photographer ? { photographer } : {}),
            ...(provider ? { provider } : {}),
            ...(sourceUrl ? { sourcePageUrl: sourceUrl } : {}),
          };
          article.updatedAt = new Date().toISOString();
          await saveArticleToDynamo(article);
          console.log(`   📝 Metadados e créditos atualizados automaticamente no DynamoDB para '${slug}'.`);
        } else {
          console.log(`   ℹ️  Artigo '${slug}' não encontrado no DynamoDB (imagem enviada para o S3/CDN, mas metadados não vinculados).`);
        }
      } catch (dbErr) {
        console.warn(`   ⚠️  Não foi possível vincular ao DynamoDB: ${dbErr.message}`);
      }
    } else {
      console.log('   ℹ️  DynamoDB não configurado no ambiente local (imagem enviada para S3/CDN).');
    }
    console.log('');
  } catch (err) {
    console.error('\n❌ Falha no upload para o S3:');
    console.error(err.message || err);
    process.exit(1);
  }
}

main();

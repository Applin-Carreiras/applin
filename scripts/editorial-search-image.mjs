#!/usr/bin/env node

function stripHtml(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .trim();
}

function normalizePhotographer(artistRaw, creditRaw) {
  const artist = stripHtml(artistRaw);
  const credit = stripHtml(creditRaw);

  if (artist && !artist.toLowerCase().includes('unknown') && !artist.toLowerCase().includes('desconhecido')) {
    // Limpa sufixos como "/ABr" ou "(ABr)"
    return artist.replace(/\/ABr$/i, '').replace(/\(ABr\)$/i, '').trim();
  }

  if (credit && !credit.toLowerCase().includes('unknown')) {
    return credit.replace(/Ag[êe]ncia Brasil/i, '').trim() || 'Agência Brasil';
  }

  return 'Desconhecido / Domínio Público';
}

function normalizeProvider(artistRaw, creditRaw, categoriesRaw) {
  const combined = `${artistRaw || ''} ${creditRaw || ''} ${categoriesRaw || ''}`.toLowerCase();

  if (combined.includes('agencia brasil') || combined.includes('agência brasil') || combined.includes('abr')) {
    return 'Agência Brasil';
  }
  if (combined.includes('ebc')) {
    return 'EBC';
  }
  if (combined.includes('museu da pessoa')) {
    return 'Museu da Pessoa';
  }
  if (combined.includes('arquivo nacional')) {
    return 'Arquivo Nacional';
  }
  if (combined.includes('ibge')) {
    return 'IBGE';
  }

  return 'Wikimedia Commons';
}

function parseArgs() {
  const args = process.argv.slice(2);
  let query = '';
  let slug = '';
  let limit = 5;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if ((arg === '--query' || arg === '-q') && args[i + 1]) {
      query = args[++i];
    } else if ((arg === '--slug' || arg === '-s') && args[i + 1]) {
      slug = args[++i];
    } else if ((arg === '--limit' || arg === '-l') && args[i + 1]) {
      limit = parseInt(args[++i], 10) || 5;
    } else if (!arg.startsWith('-')) {
      query = query ? `${query} ${arg}` : arg;
    }
  }

  return { query: query.trim(), slug: slug.trim(), limit: Math.min(Math.max(limit, 1), 20) };
}

function printUsage() {
  console.log('📌 Sintaxe do comando:');
  console.log('  node scripts/editorial-search-image.mjs "<termo de busca>" [opções]');
  console.log('  npm run blog:search-image -- "<termo de busca>" [opções]');
  console.log('');
  console.log('Opções:');
  console.log('  --query, -q    Termos de pesquisa (ex: "carteira de trabalho", "entrevista emprego")');
  console.log('  --slug, -s     Slug do artigo no Applin (gera o comando de upload pronto)');
  console.log('  --limit, -l    Quantidade máxima de fotos retornadas (padrão: 5)');
  console.log('');
  console.log('Exemplos:');
  console.log('  npm run blog:search-image -- "carteira de trabalho" --slug "como-assinar-carteira-digital"');
  console.log('  npm run blog:search-image -- "entrevista de emprego agência brasil"');
}

async function searchWikimedia(query, limit) {
  const searchQuery = query.trim();
  const fetchLimit = Math.min(limit * 5, 40);
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(searchQuery)}&gsrnamespace=6&gsrlimit=${fetchLimit}&prop=imageinfo&iiprop=url|extmetadata|size|mime&format=json`;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'ApplinEditorialBot/1.0 (https://applin.com.br; contato@applin.com.br)',
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Erro na API da Wikimedia Commons: HTTP ${response.status}`);
  }

  const data = await response.json();
  const pages = data.query?.pages || {};

  const results = [];

  for (const pageId of Object.keys(pages)) {
    const page = pages[pageId];
    const info = page.imageinfo?.[0];
    if (!info) continue;

    // Apenas imagens raster com resolução mínima para capa editorial
    const isImage = info.mime?.startsWith('image/') && !info.mime.includes('svg');
    if (!isImage) continue;
    if (info.width < 600 || info.height < 400) continue;

    const meta = info.extmetadata || {};
    const artistRaw = meta.Artist?.value || '';
    const creditRaw = meta.Credit?.value || '';
    const categoriesRaw = meta.Categories?.value || '';
    const license = meta.LicenseShortName?.value || meta.UsageTerms?.value || 'Creative Commons';
    const description = stripHtml(meta.ImageDescription?.value || meta.ObjectName?.value || page.title.replace(/^File:/, ''));

    const photographer = normalizePhotographer(artistRaw, creditRaw);
    const provider = normalizeProvider(artistRaw, creditRaw, categoriesRaw);

    results.push({
      title: page.title.replace(/^File:/, ''),
      imageUrl: info.url,
      sourceUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
      width: info.width,
      height: info.height,
      photographer,
      provider,
      license,
      description: description.slice(0, 160) + (description.length > 160 ? '...' : ''),
    });

    if (results.length >= limit) break;
  }

  return results;
}

async function main() {
  const { query, slug, limit } = parseArgs();

  if (!query) {
    console.error('❌ Nenhum termo de busca fornecido.\n');
    printUsage();
    process.exit(1);
  }

  console.log(`\n🔍 Buscando fotos editoriais reais para: "${query}"...`);

  try {
    const results = await searchWikimedia(query, limit);

    if (results.length === 0) {
      console.log(`⚠️  Nenhuma imagem com resolução editorial encontrada para "${query}".`);
      console.log('💡 Dica: Tente termos em português ou adicione "brasil", "trabalho", ou "agência brasil".\n');
      return;
    }

    console.log(`\n✨ Encontradas ${results.length} foto(s) com licença editorial aberta:\n`);

    results.forEach((item, idx) => {
      console.log(`─────────────────────────────────────────────────────────────────`);
      console.log(`📸 [${idx + 1}] ${item.title}`);
      console.log(`   📐 Dimensões: ${item.width} × ${item.height} px`);
      console.log(`   👤 Fotógrafo: ${item.photographer}`);
      console.log(`   🏢 Agência/Provedor: ${item.provider}`);
      console.log(`   ⚖️  Licença: ${item.license}`);
      if (item.description) {
        console.log(`   📝 Descrição: "${item.description}"`);
      }
      console.log(`   🔗 URL da Foto: ${item.imageUrl}`);
      console.log(`   🌐 Página Oficial: ${item.sourceUrl}`);

      const targetSlug = slug || '<slug-do-artigo>';
      const altText = item.description ? item.description.replace(/"/g, "'") : item.title;

      console.log(`\n   🚀 Comando para aplicar no artigo:`);
      console.log(`   node scripts/editorial-upload-cover.mjs \\`);
      console.log(`     --slug "${targetSlug}" \\`);
      console.log(`     --url "${item.imageUrl}" \\`);
      console.log(`     --alt "${altText}" \\`);
      console.log(`     --photographer "${item.photographer}" \\`);
      console.log(`     --provider "${item.provider}" \\`);
      console.log(`     --source-url "${item.sourceUrl}"\n`);
    });

    console.log(`─────────────────────────────────────────────────────────────────\n`);
  } catch (err) {
    console.error(`❌ Erro durante a pesquisa: ${err.message}`);
    process.exit(1);
  }
}

main();

#!/usr/bin/env node

/**
 * convert-to-medium-html.mjs
 * 
 * Script CLI da esteira Applin para conversão de artigos (Markdown ou blocos AST do DynamoDB/Registry)
 * em HTML limpo, semanticamente otimizado e estritamente compatível com o editor ProseMirror do Medium.
 * 
 * Principais Transformações:
 * 1. Tabelas Markdown -> Listas <ul> com negrito e itálico (Medium não suporta <table>).
 * 2. Suporte a escapes de pipe (\|) em células para evitar quebra de colunas.
 * 3. Caixas de exemplo e prompts AST -> <h4> com <blockquote> e quebras <br>.
 * 4. Reescreve URLs relativas (/blog/...) para canônicas absolutas (https://applin.com.br/blog/...).
 * 5. Injeção de rodapé canônico com link autoral e atribuição E-E-A-T.
 * 
 * Uso CLI:
 *   node .agents/skills/applin-medium-syndication/scripts/convert-to-medium-html.mjs --slug curriculo-com-ia
 *   node .agents/skills/applin-medium-syndication/scripts/convert-to-medium-html.mjs --file documents/medium-batch/artigo-01.md --output out.html
 *   node .agents/skills/applin-medium-syndication/scripts/convert-to-medium-html.mjs --slug como-passar-na-gupy-dicas-curriculo --clipboard
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../../');

// Carrega variáveis de ambiente se disponíveis
for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.join(projectRoot, envFile);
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

/**
 * Converte blocos AST do Applin (contentBlocks) para Markdown intermediário padronizado.
 */
export function renderBlocksToMarkdown(blocks, _slug = '') {
  if (!blocks || !Array.isArray(blocks)) return '';
  return blocks.map(b => {
    switch (b.type) {
      case 'heading': {
        const lvl = b.level || 2;
        return `\n${'#'.repeat(lvl)} ${b.text}\n`;
      }
      case 'paragraph': {
        return `\n${b.content || b.text || ''}\n`;
      }
      case 'list':
      case 'checklist': {
        if (!b.items || !Array.isArray(b.items)) return '';
        const items = b.items.map((it, idx) => b.ordered ? `${idx + 1}. ${it}` : `- ${it}`).join('\n');
        return `\n${items}\n`;
      }
      case 'callout': {
        const title = b.title ? `**${b.title}:** ` : (b.variant === 'warning' ? '**Atenção:** ' : '**Importante:** ');
        return `\n> ${title}${b.text || b.content || ''}\n`;
      }
      case 'example_box': {
        const title = b.title ? `### Exemplo: ${b.title}\n\n` : '';
        const paras = (b.paragraphs || []).map(p => `> ${p}`).join('\n>\n');
        return `\n${title}${paras}\n`;
      }
      case 'comparison_table': {
        if (!b.rows || b.rows.length === 0) return '';
        const header = `| Critério | Recomendado | A Evitar |\n| :--- | :--- | :--- |\n`;
        const rows = b.rows.map(r => `| **${r.label}** | ${r.recommended} | ${r.avoid} |`).join('\n');
        return `\n${header}${rows}\n`;
      }
      case 'faq': {
        return `\n### ${b.question}\n\n${b.answer}\n`;
      }
      default:
        return b.content || b.text ? `\n${b.content || b.text}\n` : '';
    }
  }).join('\n');
}

/**
 * Converte Markdown para HTML limpo compatível com o editor ProseMirror do Medium.
 */
export function convertMarkdownToMediumHtml(markdown, slug = '') {
  const lines = markdown.split('\n');
  let html = '';
  let inTable = false;
  let _tableHeaders = [];
  let tableRows = [];
  let inList = false;
  let inOrderedList = false;
  let inBlockquote = false;
  let quoteLines = [];

  function flushQuote() {
    if (inBlockquote) {
      html += `<blockquote>${quoteLines.join('<br>')}<\/blockquote>\n`;
      quoteLines = [];
      inBlockquote = false;
    }
  }

  function flushList() {
    if (inList) {
      html += `<\/ul>\n`;
      inList = false;
    }
    if (inOrderedList) {
      html += `<\/ol>\n`;
      inOrderedList = false;
    }
  }

  function flushTable() {
    if (inTable) {
      html += `<ul>\n`;
      for (const row of tableRows) {
        if (row.length >= 3) {
          const item = row[0].replace(/\*\*/g, '').trim();
          const rec = row[1].trim();
          const avoid = row[2].trim();
          html += `  <li><strong>${item}:</strong> ${rec} <em>(A evitar: ${avoid})<\/em><\/li>\n`;
        } else if (row.length === 2) {
          const item = row[0].replace(/\*\*/g, '').trim();
          const desc = row[1].trim();
          html += `  <li><strong>${item}:</strong> ${desc}<\/li>\n`;
        }
      }
      html += `<\/ul>\n`;
      inTable = false;
      _tableHeaders = [];
      tableRows = [];
    }
  }

  // Divisão segura de células considerando pipes escapados \|
  function splitTableRow(rowStr) {
    const raw = rowStr.replace(/^\||\|$/g, '');
    const tokens = [];
    let current = '';
    let escaped = false;
    for (let j = 0; j < raw.length; j++) {
      const char = raw[j];
      if (char === '\\' && !escaped) {
        escaped = true;
        continue;
      }
      if (char === '|' && !escaped) {
        tokens.push(current.trim());
        current = '';
        continue;
      }
      if (escaped) {
        current += '\\';
        escaped = false;
      }
      current += char;
    }
    tokens.push(current.trim());
    return tokens;
  }

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();

    // Pular cabeçalhos de metadados brutos (Canonical, Autor, Publicação, separador inicial)
    if (
      line.startsWith('> **Canonical URL') ||
      line.startsWith('> **URL Canônica') ||
      line.startsWith('> **Autor:') ||
      line.startsWith('> **Publicação Oficial:') ||
      line.startsWith('> **Descrição SEO:') ||
      line.startsWith('> **Artigo Original no Blog:') ||
      (line === '---' && i < 15)
    ) {
      continue;
    }

    // Pula título de nível 1 (# ...) pois o Medium gerencia o título em campo próprio
    if (line.startsWith('# ')) {
      continue;
    }

    // Linhas de Tabela Markdown
    if (line.startsWith('|')) {
      flushQuote();
      flushList();
      const cells = splitTableRow(line);
      if (cells.some(c => c.includes('---'))) {
        continue; // Linha divisória de header
      }
      if (!inTable) {
        inTable = true;
        _tableHeaders = cells;
      } else {
        tableRows.push(cells);
      }
      continue;
    } else {
      flushTable();
    }

    // Blockquote
    if (line.startsWith('>')) {
      flushList();
      inBlockquote = true;
      const text = line.replace(/^>\s*/, '');
      if (text) quoteLines.push(text);
      continue;
    } else {
      flushQuote();
    }

    // Unordered List (- ou *)
    if (line.startsWith('- ') || line.startsWith('* ')) {
      flushQuote();
      if (inOrderedList) flushList();
      if (!inList) {
        html += `<ul>\n`;
        inList = true;
      }
      const content = line.substring(2);
      html += `  <li>${content}<\/li>\n`;
      continue;
    } else if (/^\d+\.\s+/.test(line)) {
      flushQuote();
      if (inList) flushList();
      // Em muitos casos no Medium, parágrafos numerados em negrito funcionam melhor que <ol>
      // mas se estiver em sequência, agrupamos ou geramos <p> estruturado
      html += `<p>${line}<\/p>\n`;
      continue;
    } else {
      flushList();
    }

    // Linhas vazias
    if (!line) {
      continue;
    }

    // Headings
    if (line.startsWith('#### ')) {
      flushQuote();
      flushList();
      html += `<h4>${line.substring(5)}<\/h4>\n`;
      continue;
    }
    if (line.startsWith('### ')) {
      flushQuote();
      flushList();
      html += `<h4>${line.substring(4)}<\/h4>\n`;
      continue;
    }
    if (line.startsWith('## ')) {
      flushQuote();
      flushList();
      html += `<h3>${line.substring(3)}<\/h3>\n`;
      continue;
    }

    // Divisor temático horizontal
    if (line === '---' || line === '***') {
      flushQuote();
      flushList();
      html += `<p>---<\/p>\n`;
      continue;
    }

    // Parágrafo padrão
    html += `<p>${line}<\/p>\n`;
  }

  flushQuote();
  flushList();
  flushTable();

  // Tratamento de Negrito, Itálico e Links Markdown
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1<\/strong>');
  html = html.replace(/(^|[^*])\*([^*]+)\*([^*]|$)/g, '$1<em>$2<\/em>$3');
  html = html.replace(/_([^_]+)_/g, '<em>$1<\/em>');
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, text, url) => {
    let finalUrl = url.trim();
    if (finalUrl.startsWith('/blog/')) {
      finalUrl = 'https://applin.com.br' + finalUrl;
    } else if (finalUrl === '/') {
      finalUrl = 'https://applin.com.br';
    }
    return `<a href="${finalUrl}">${text}<\/a>`;
  });

  // Garante a presença do rodapé de autoridade do Applin
  if (slug && !html.includes('applin.com.br/blog/' + slug)) {
    const footer = `\n<p>---<\/p>\n<p><em>Artigo publicado originalmente no <a href="https://applin.com.br/blog/${slug}">Applin Carreiras</a>. Para acessar o acervo completo de guias práticos, modelos de currículo abertos e análises de mercado, visite <a href="https://applin.com.br">applin.com.br</a>.<\/em><\/p>\n`;
    html += footer;
  }

  return html;
}

/**
 * Busca artigo no DynamoDB ou fallback local no registry.generated.ts
 */
export async function getArticleData(slug) {
  // 1. Tentar DynamoDB
  try {
    const dynamoModuleUrl = pathToFileURL(path.join(projectRoot, 'src/lib/db/dynamo.ts')).href;
    const { getArticleFromDynamo } = await import(dynamoModuleUrl);
    const record = await getArticleFromDynamo(slug);
    if (record && record.contentBlocks && record.contentBlocks.length > 0) {
      return {
        slug,
        title: record.title || '',
        description: record.description || '',
        blocks: record.contentBlocks
      };
    }
  } catch (_err) {
    // DynamoDB pode estar offline ou sem credenciais, prossegue para fallback
  }

  // 2. Fallback no registry.generated.ts
  const regPath = path.join(projectRoot, 'src/lib/editorial/registry.generated.ts');
  if (existsSync(regPath)) {
    const content = readFileSync(regPath, 'utf8');
    const startToken = 'export const BLOG_ARTICLES = ';
    const startIdx = content.indexOf(startToken) + startToken.length;
    const endIdx = content.lastIndexOf('] as const') + 1;
    if (startIdx > -1 && endIdx > startIdx) {
      try {
        const articles = JSON.parse(content.slice(startIdx, endIdx));
        const found = articles.find(a => a.translations && a.translations['pt-BR'] && a.translations['pt-BR'].slug === slug);
        if (found) {
          const pt = found.translations['pt-BR'];
          return {
            slug,
            title: pt.title || '',
            description: pt.description || '',
            blocks: pt.blocks || []
          };
        }
      } catch (_e) {}
    }
  }

  return null;
}

/**
 * CLI runner
 */
async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    console.log(`
Uso do convert-to-medium-html:
  node convert-to-medium-html.mjs --slug <slug-do-artigo> [opções]
  node convert-to-medium-html.mjs --file <caminho-markdown> [opções]

Opções:
  -s, --slug <slug>      Slug do artigo no Applin (busca no DynamoDB / Registry)
  -f, --file <path>      Caminho de um arquivo Markdown local
  -o, --output <path>    Salva o HTML gerado no arquivo especificado
  -c, --clipboard        Copia o HTML gerado para a área de transferência do sistema
  -h, --help             Exibe esta mensagem de ajuda
    `);
    process.exit(0);
  }

  let slug = '';
  let filePath = '';
  let outputPath = '';
  let useClipboard = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--slug' || arg === '-s') {
      slug = args[++i];
    } else if (arg === '--file' || arg === '-f') {
      filePath = args[++i];
    } else if (arg === '--output' || arg === '-o') {
      outputPath = args[++i];
    } else if (arg === '--clipboard' || arg === '-c') {
      useClipboard = true;
    } else if (!arg.startsWith('-')) {
      if (arg.endsWith('.md')) {
        filePath = arg;
      } else {
        slug = arg;
      }
    }
  }

  let markdown = '';

  if (filePath) {
    const fullPath = path.resolve(process.cwd(), filePath);
    if (!existsSync(fullPath)) {
      console.error(`❌ Arquivo não encontrado: ${fullPath}`);
      process.exit(1);
    }
    markdown = readFileSync(fullPath, 'utf8');
    if (!slug) {
      const slugMatch = markdown.match(/https:\/\/applin\.com\.br\/blog\/([a-z0-9\-]+)/);
      if (slugMatch) slug = slugMatch[1];
    }
  } else if (slug) {
    console.log(`🔍 Buscando artigo "${slug}"...`);
    const art = await getArticleData(slug);
    if (!art) {
      console.error(`❌ Artigo não encontrado para o slug: ${slug}`);
      process.exit(1);
    }
    console.log(`📖 Artigo localizado: "${art.title}" (${(art.blocks || []).length} blocos AST)`);
    markdown = renderBlocksToMarkdown(art.blocks, slug);
  } else {
    console.error('❌ Especifique um --slug ou um --file.');
    process.exit(1);
  }

  const finalHtml = convertMarkdownToMediumHtml(markdown, slug);
  console.log(`✅ HTML gerado com sucesso (${finalHtml.length} caracteres)`);

  if (outputPath) {
    const fullOut = path.resolve(process.cwd(), outputPath);
    writeFileSync(fullOut, finalHtml, 'utf8');
    console.log(`💾 Salvo em: ${fullOut}`);
  }

  if (useClipboard) {
    try {
      if (process.platform === 'win32') {
        const tempFile = path.join(projectRoot, '.temp_clipboard.txt');
        writeFileSync(tempFile, finalHtml, 'utf8');
        execSync(`powershell -Command "Get-Content -Raw -Encoding UTF8 '${tempFile}' | Set-Clipboard"`);
        if (existsSync(tempFile)) execSync(`powershell -Command "Remove-Item '${tempFile}'"`);
        console.log('📋 Copiado para a área de transferência do Windows!');
      } else if (process.platform === 'darwin') {
        execSync('pbcopy', { input: finalHtml });
        console.log('📋 Copiado para a área de transferência do macOS!');
      } else {
        execSync('xclip -selection clipboard', { input: finalHtml });
        console.log('📋 Copiado para a área de transferência do Linux!');
      }
    } catch (e) {
      console.warn('⚠️ Não foi possível copiar automaticamente para o clipboard:', e.message);
    }
  }

  if (!outputPath && !useClipboard) {
    // Exibe um resumo das primeiras e últimas linhas
    console.log('\n--- PRÉVIA DO HTML GERADO ---');
    console.log(finalHtml.slice(0, 500) + '\n...\n' + finalHtml.slice(-300));
    console.log('--- FIM DA PRÉVIA ---\n(Use --output <caminho> ou --clipboard para salvar)');
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch(err => {
    console.error('Erro na execução:', err);
    process.exit(1);
  });
}

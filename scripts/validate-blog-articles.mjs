import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const root = join(__dirname, '..');
const blogDir = join(root, 'src', 'content', 'blog');

const APPLIN_BLOG_CLUSTERS = [
  'ats-fundamentos',
  'formatacao-legibilidade',
  'palavras-chave',
  'plataformas-recrutamento',
  'processos-seletivos',
  'carreira',
  'primeiro-emprego-estagio',
  'transicao-de-carreira',
  'profissoes-oficios',
  'servicos-atendimento',
  'operacional-tecnico',
  'profissionais-50-plus',
  'experiencia-informal-autonomo',
  'retorno-mercado',
];

const APPLIN_BLOG_CATEGORIES = [
  'Carreira & Nichos',
  'Currículo ATS',
  'Experiência profissional',
  'Formatação & Modelos',
  'Formatação e legibilidade',
  'Gupy & Plataformas',
  'Otimização & IA',
  'Palavras-chave',
  'Profissões e ofícios',
  'Profissionais 50+',
  'Retorno ao mercado',
];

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
  /um passo crucial/gi
];

function extractBlocksText(blocks) {
  if (!Array.isArray(blocks)) return '';
  return blocks.map(b => {
    if (b.content) return b.content;
    if (Array.isArray(b.items)) return b.items.join(' ');
    if (Array.isArray(b.rows)) return b.rows.map(r => Array.isArray(r) ? r.join(' ') : '').join(' ');
    return '';
  }).join(' ');
}

function countWords(str) {
  return str.split(/\s+/).filter(Boolean).length;
}

function main() {
  const registryFile = join(root, 'src', 'lib', 'editorial', 'registry.generated.ts');

  if (!existsSync(blogDir) && existsSync(registryFile)) {
    console.log('[blog:validate] Arquitetura remota: validando manifestos do registro em src/lib/editorial/registry.generated.ts...');
    const raw = readFileSync(registryFile, 'utf8');
    const match = raw.match(/export const BLOG_ARTICLES =\s*([\s\S]*?)\s*as const satisfies/);
    if (!match) {
      console.error('[ERROR] Não foi possível parsear BLOG_ARTICLES de registry.generated.ts');
      process.exit(1);
    }
    const articles = JSON.parse(match[1]);
    const allArticleIds = new Set(articles.map(a => a.articleId));
    let hasError = false;
    let totalWarnings = 0;

    for (const item of articles) {
      const articleId = item.articleId;
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(articleId)) {
        console.error(`[ERROR] Artigo '${articleId}' não está em kebab-case.`);
        hasError = true;
      }
      const manifest = item.translations?.['pt-BR'] || {};
      const status = manifest.status;
      const cluster = manifest.cluster;
      const category = manifest.category;
      const contentRole = manifest.editorial?.contentRole;
      const parentPillarId = manifest.editorial?.parentPillarId;

      if (cluster && !APPLIN_BLOG_CLUSTERS.includes(cluster)) {
        console.error(`[ERROR] Artigo '${articleId}' possui cluster inválido: '${cluster}'.`);
        hasError = true;
      }

      if (category && !APPLIN_BLOG_CATEGORIES.includes(category)) {
        console.error(`[ERROR] Artigo '${articleId}' possui categoria inválida: '${category}'.`);
        hasError = true;
      }

      if (status === 'published') {
        const requiredFields = ['title', 'description', 'excerpt', 'heroAnswer', 'primaryQuestion'];
        for (const field of requiredFields) {
          if (!manifest[field] || typeof manifest[field] !== 'string' || manifest[field].trim().length === 0) {
            console.error(`[ERROR] Artigo publicado '${articleId}' não possui o campo obrigatório '${field}' no manifest.`);
            hasError = true;
          }
        }
        if (!manifest.editorial?.primaryKeyword) {
          console.error(`[ERROR] Artigo publicado '${articleId}' não possui editorial.primaryKeyword no manifest.`);
          hasError = true;
        }

        if (!manifest.media?.coverHorizontal || typeof manifest.media.coverHorizontal !== 'string' || !manifest.media.coverHorizontal.trim()) {
          console.error(`[ERROR] Artigo publicado '${articleId}' não possui capa horizontal obrigatória ('media.coverHorizontal').`);
          hasError = true;
        }

        if (!manifest.media?.coverSquare || typeof manifest.media.coverSquare !== 'string' || !manifest.media.coverSquare.trim()) {
          console.error(`[ERROR] Artigo publicado '${articleId}' não possui capa quadrada obrigatória ('media.coverSquare').`);
          hasError = true;
        }

        if (!manifest.media?.coverAlt || typeof manifest.media.coverAlt !== 'string' || !manifest.media.coverAlt.trim()) {
          console.error(`[ERROR] Artigo publicado '${articleId}' não possui texto alternativo de capa obrigatório ('media.coverAlt').`);
          hasError = true;
        }
      }

      if (contentRole === 'satellite' && parentPillarId && !allArticleIds.has(parentPillarId)) {
        console.warn(`[WARNING] Artigo '${articleId}' aponta para parentPillarId inexistente: '${parentPillarId}'.`);
        totalWarnings++;
      }
    }

    console.log(`Validação concluída: ${articles.length} artigos verificados no registro editorial.`);
    if (totalWarnings > 0) {
      console.log(`Avisos detectados: ${totalWarnings}`);
    }
    if (hasError) {
      process.exit(1);
    }
    console.log('✅ Validação do registro editorial passou com sucesso!');
    process.exit(0);
  }

  const entries = readdirSync(blogDir, { withFileTypes: true });
  
  let hasError = false;
  let totalWarnings = 0;
  let totalArticles = 0;

  const validDirs = entries.filter(e => e.isDirectory() && !e.name.startsWith('.'));
  const allArticleIds = new Set(validDirs.map(e => e.name));

  for (const entry of validDirs) {
    totalArticles++;
    const articleId = entry.name;
    const dirPath = join(blogDir, articleId);
    
    // Kebab case check
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(articleId)) {
      console.error(`[ERROR] Diretório '${articleId}' não está em kebab-case.`);
      hasError = true;
    }

    const astPath = join(dirPath, 'article.ast.json');
    if (!existsSync(astPath)) {
      console.error(`[ERROR] Artigo '${articleId}' sem article.ast.json.`);
      hasError = true;
      continue;
    }

    let doc;
    try {
      doc = JSON.parse(readFileSync(astPath, 'utf8'));
    } catch (err) {
      console.error(`[ERROR] Artigo '${articleId}' possui JSON inválido: ${err.message}`);
      hasError = true;
      continue;
    }

    const manifest = doc.manifest || {};
    const status = manifest.status;
    const type = manifest.type || 'article';
    const cluster = manifest.cluster;
    const category = manifest.category;
    const contentRole = manifest.editorial?.contentRole;
    const parentPillarId = manifest.editorial?.parentPillarId;
    const coverHorizontal = manifest.media?.coverHorizontal;

    // Validate cluster and category
    if (cluster && !APPLIN_BLOG_CLUSTERS.includes(cluster)) {
      console.error(`[ERROR] Artigo '${articleId}' possui cluster inválido: '${cluster}'.`);
      hasError = true;
    }
    
    if (category) {
      if (!APPLIN_BLOG_CATEGORIES.includes(category)) {
        console.error(`[ERROR] Artigo '${articleId}' possui categoria inválida: '${category}'.`);
        hasError = true;
      } else if (category === 'Formatação & Modelos') {
        console.warn(`[WARNING] Artigo '${articleId}' usa categoria 'Formatação & Modelos'. Prefira a canônica 'Formatação e legibilidade'.`);
        totalWarnings++;
      }
    }

    // Rules for published articles
    if (status === 'published') {
      const blocks = doc.blocks || [];
      const textOnly = extractBlocksText(blocks);
      const words = countWords(textOnly);
      
      const minLength = type === 'news' ? 450 : 1200;
      if (words < minLength) {
        console.warn(`[WARNING] Artigo publicado '${articleId}' (${type}) muito curto: ${words} palavras (mínimo ${minLength}).`);
        totalWarnings++;
      }

      if (type === 'news') {
        const sources = manifest.sources;
        const hasValidSource = Array.isArray(sources) && sources.some((s) => (s?.title || s?.name || s?.label) && s?.url);
        if (!hasValidSource) {
          console.error(`[ERROR] Notícia publicada '${articleId}' deve possuir ao menos 1 fonte oficial em 'sources' ({ title, url }).`);
          hasError = true;
        }
        if (!manifest.factDate) {
          console.warn(`[WARNING] Notícia publicada '${articleId}' está sem 'factDate'.`);
          totalWarnings++;
        }
        const rawAst = JSON.stringify(blocks);
        if (!/\/(blog|ferramentas)\//.test(rawAst)) {
          console.warn(`[WARNING] Notícia publicada '${articleId}' não contém interlink interno para '/blog/' ou '/ferramentas/'.`);
          totalWarnings++;
        }
      }

      for (const pattern of BANNED_AI_PATTERNS) {
        const match = textOnly.match(pattern);
        if (match) {
          console.warn(`[WARNING] Artigo '${articleId}' contém clichê de IA: "${match[0]}"`);
          totalWarnings++;
        }
      }

      // Table check
      const hasTable = blocks.some(b => b.type === 'table');
      if (!hasTable) {
        console.warn(`[WARNING] Artigo '${articleId}' não possui tabela comparativa, o que reduz score E-E-A-T.`);
        totalWarnings++;
      }

      // Mandatory fields check
      const requiredFields = ['title', 'description', 'excerpt', 'heroAnswer', 'primaryQuestion'];
      for (const field of requiredFields) {
        if (!manifest[field] || typeof manifest[field] !== 'string' || manifest[field].trim().length === 0) {
          console.error(`[ERROR] Artigo publicado '${articleId}' não possui o campo obrigatório '${field}' no manifest.`);
          hasError = true;
        }
      }

      if (!manifest.editorial?.primaryKeyword) {
        console.error(`[ERROR] Artigo publicado '${articleId}' não possui editorial.primaryKeyword no manifest.`);
        hasError = true;
      }

      // CDN Rule 12 Check
      if (coverHorizontal) {
        if (!coverHorizontal.startsWith('https://cdn.applin.com.br/blog/articles/')) {
          console.error(`[ERROR] Artigo publicado '${articleId}' violou Regra 12 de CDN. coverHorizontal: ${coverHorizontal}`);
          hasError = true;
        }
      } else {
        console.warn(`[WARNING] Artigo publicado '${articleId}' não possui capa (coverHorizontal) configurada.`);
        totalWarnings++;
      }
    }

    // Satellite without pillar warning
    if (contentRole === 'satellite') {
      if (!parentPillarId) {
        console.warn(`[WARNING] Artigo '${articleId}' é satellite mas não possui parentPillarId.`);
        totalWarnings++;
      } else if (!allArticleIds.has(parentPillarId)) {
        console.warn(`[WARNING] Artigo '${articleId}' aponta para parentPillarId inexistente: '${parentPillarId}'.`);
        totalWarnings++;
      }
    }
    
    // FAQ
    if (!manifest.faq || !Array.isArray(manifest.faq) || manifest.faq.length === 0) {
      console.warn(`[WARNING] Artigo '${articleId}' não possui FAQ, perdendo Rich Snippets.`);
      totalWarnings++;
    }
  }

  console.log(`Validação concluída: ${totalArticles} artigos verificados.`);
  if (totalWarnings > 0) {
    console.log(`Avisos detectados: ${totalWarnings}`);
  }

  if (hasError) {
    console.error('❌ Falha na validação do blog. Corrija os erros acima.');
    process.exit(1);
  } else {
    console.log('✅ Validação do blog passou com sucesso!');
    process.exit(0);
  }
}

main();

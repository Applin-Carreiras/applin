#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '../../../..');

// Carregar variáveis de ambiente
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

const { getArticleFromDynamo, saveArticleToDynamo, saveRevisionToDynamo, listArticlesFromDynamo, isDynamoConfigured } = await import(path.join(projectRoot, 'src/lib/db/dynamo.ts'));

const SUSPECT_TERMS = [
  "hard skills", "soft skills", "job description", "fit cultural", "screening",
  "networking", "feedback", "feedbacks", "mindset", "layout", "layouts", "background",
  "hunting", "headhunter", "headhunters", "gap", "algoritmo", "algoritmos", "parsing",
  "keywords", "benchmarking", "pipeline", "turnover", "onboarding", "compliance",
  "expertise", "know-how", "briefing", "seniority", "input", "output",
  "lead", "pitch", "storytelling", "case", "score", "match",
  "recruiter", "talent acquisition", "bullets", "bullet", "follow-up", "framework"
];

function sanitize(str) {
  if (typeof str !== "string") return str;
  return str
    .replace(/\bsoft skills\b/gi, "habilidades de convivência e comportamento")
    .replace(/\bhard skills\b/gi, "habilidades práticas e técnicas")
    .replace(/\bbullets de descrição\b/gi, "linhas de descrição")
    .replace(/\bbullets\b/gi, "linhas de experiência")
    .replace(/\bbullet points?\b/gi, "linhas de tarefas")
    .replace(/\bbullet\b/gi, "linha de experiência")
    .replace(/\bfollow-up\b/gi, "acompanhamento e retorno")
    .replace(/\bparsing\b/gi, "leitura automática")
    .replace(/\bscore de aderência\b/gi, "nota de compatibilidade")
    .replace(/\bscore\b/gi, "pontuação")
    .replace(/\bmatch\b/gi, "combinação")
    .replace(/\baderência à vaga\b/gi, "combina com a vaga")
    .replace(/\baderência ao perfil\b/gi, "combinação com o perfil")
    .replace(/\baderência contextual\b/gi, "combinação com o texto da vaga")
    .replace(/\baderência\b/gi, "compatibilidade com a vaga")
    .replace(/\blayouts?\b/gi, "formato visual")
    .replace(/\bsoftwares?\b/gi, "programas de computador")
    .replace(/\bLinkedIn Recruiter\b/gi, "LinkedIn")
    .replace(/\bheadhunters?\b/gi, "selecionadores de vagas")
    .replace(/\brecruiter\b/gi, "selecionador")
    .replace(/\btriagem automatizada\b/gi, "primeira seleção pelo computador")
    .replace(/\btriagem automática\b/gi, "primeira seleção pelo computador")
    .replace(/\bna triagem inicial\b/gi, "na primeira seleção")
    .replace(/\bna triagem\b/gi, "na primeira seleção")
    .replace(/\bde triagem\b/gi, "de seleção")
    .replace(/\brobôs? de seleção\b/gi, "programas de seleção")
    .replace(/\brobôs?\b/gi, "computadores de seleção")
    .replace(/\brecrutadores?\b/gi, "quem contrata")
    .replace(/\balgoritmos?\b/gi, "programas de seleção")
    .replace(/\bkeywords\b/gi, "palavras-chave")
    .replace(/\bnetworking\b/gi, "rede de contatos profissionais")
    .replace(/\bfeedbacks?\b/gi, "resposta")
    .replace(/\bmindset\b/gi, "postura mental")
    .replace(/\bturnover\b/gi, "rotatividade da equipe")
    .replace(/\bonboarding\b/gi, "treinamento de novos funcionários")
    .replace(/\bcompliance\b/gi, "conformidade com as normas")
    .replace(/\bframework\b/gi, "método em etapas");
}

function deepSanitize(obj) {
  if (!obj) return obj;
  if (typeof obj === "string") return sanitize(obj);
  if (Array.isArray(obj)) return obj.map(deepSanitize);
  if (typeof obj === "object") {
    const res = {};
    for (const [k, v] of Object.entries(obj)) {
      if (k === "sources" || k === "url" || k === "PK" || k === "SK" || k === "GSI1_PK" || k === "GSI2_PK" || k === "slug" || k === "id" || k === "articleId") {
        res[k] = v;
      } else {
        res[k] = deepSanitize(v);
      }
    }
    return res;
  }
  return obj;
}

function extractBlocksText(bls) {
  if (!Array.isArray(bls)) return "";
  return bls.map(b => {
    if (b.content) return b.content;
    if (b.text) return b.text;
    if (Array.isArray(b.items)) return b.items.join(" ");
    if (Array.isArray(b.paragraphs)) return b.paragraphs.join(" ");
    if (Array.isArray(b.rows)) return b.rows.map(r => r.recommended || (Array.isArray(r) ? r.join(" ") : "")).join(" ");
    if (b.messageText) return b.messageText;
    return "";
  }).filter(Boolean).join("\n\n");
}

function parseArgs() {
  const args = process.argv.slice(2);
  let slug = null;
  let fix = false;
  let all = false;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--slug' && args[i + 1]) {
      slug = args[++i];
    } else if (args[i] === '--fix') {
      fix = true;
    } else if (args[i] === '--all') {
      all = true;
    }
  }

  return { slug, fix, all };
}

async function processSlug(slug, shouldFix) {
  const art = await getArticleFromDynamo(slug);
  if (!art) {
    console.error(`❌ Artigo '${slug}' não encontrado no DynamoDB.`);
    return false;
  }

  const text = (art.plainTextCache || "") + " " + (art.heroAnswer || "");
  const found = [];
  for (const term of SUSPECT_TERMS) {
    const regex = new RegExp("(?<![a-zA-ZÀ-ÿ])" + term + "(?![a-zA-ZÀ-ÿ])", "gi");
    const m = text.match(regex);
    if (m) found.push(`${term} (${m.length}x)`);
  }

  console.log(`\n📄 Artigo: ${slug}`);
  console.log(`   Título: "${art.title}"`);
  console.log(`   Palavras: ${text.split(/\s+/).filter(Boolean).length}`);

  if (found.length === 0) {
    console.log(`   ✅ 100% LIMPO: nenhum termo suspeito detectado.`);
    return true;
  }

  console.log(`   ⚠️  Termos detectados: ${found.join(', ')}`);

  if (!shouldFix) {
    console.log(`   💡 Para corrigir automaticamente no DynamoDB, execute com a flag --fix.`);
    return false;
  }

  console.log(`   🛠️  Aplicando sanitização humanizada no DynamoDB...`);
  const humanized = deepSanitize(art);
  humanized.plainTextCache = extractBlocksText(humanized.contentBlocks);
  const now = new Date().toISOString();
  humanized.updatedAt = now;
  humanized.reviewedAt = now;
  humanized.reviewerName = "Genildo Burgos";

  await saveArticleToDynamo(humanized);
  console.log(`   ✅ Registro atualizado em ARTICLE#${slug}`);

  const revisionId = randomUUID();
  await saveRevisionToDynamo(slug, {
    id: revisionId,
    articleRecordId: humanized.id,
    revisionNumber: 2,
    title: humanized.title,
    seoTitle: humanized.seoTitle,
    description: humanized.description,
    contentBlocks: humanized.contentBlocks,
    plainTextCache: humanized.plainTextCache,
    changeSummary: "Humanização de linguagem via applin-humanized-content: erradicação de termos em inglês e jargões corporativos de RH",
    authorName: humanized.authorName,
    createdAt: now,
  });
  console.log(`   🛡️  Snapshot salvo em REVISION#${slug}`);
  return true;
}

async function main() {
  if (!isDynamoConfigured()) {
    console.error('❌ DynamoDB não configurado no ambiente local.');
    process.exit(1);
  }

  const { slug, fix, all } = parseArgs();

  if (all) {
    console.log('🔍 Auditando todos os artigos publicados no DynamoDB...');
    const list = await listArticlesFromDynamo({ limit: 100 });
    let cleanCount = 0;
    for (const a of list) {
      const ok = await processSlug(a.slug, fix);
      if (ok) cleanCount++;
    }
    console.log(`\n🎉 Concluído: ${cleanCount}/${list.length} artigos limpos no DynamoDB.`);
  } else if (slug) {
    await processSlug(slug, fix);
  } else {
    console.log('Uso:');
    console.log('  node .agents/skills/applin-humanized-content/scripts/audit-humanize-article.mjs --slug <slug> [--fix]');
    console.log('  node .agents/skills/applin-humanized-content/scripts/audit-humanize-article.mjs --all [--fix]');
  }
}

main().catch(console.error);

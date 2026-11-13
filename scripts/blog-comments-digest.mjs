#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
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

const { fetchAllCommentsFromDynamo, isDynamoConfigured } = await import('../src/lib/db/dynamo.ts');

function parseArgs() {
  const args = process.argv.slice(2);
  let limit = 50;
  let status = undefined;
  let json = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--limit' && args[i + 1]) {
      limit = Number(args[++i]) || 50;
    } else if (arg === '--pending') {
      status = 'pending';
    } else if (arg === '--approved') {
      status = 'approved';
    } else if (arg === '--json') {
      json = true;
    }
  }

  return { limit, status, json };
}

function extractPautaSuggestions(comments) {
  const suggestions = [];
  const keywordMap = [
    {
      term: 'gupy',
      topic: 'Testes e Filtros da Gupy',
      title: 'Como passar no teste da Gupy sem ser reprovado pelo robô: Guia Completo',
    },
    {
      term: 'whatsapp',
      topic: 'Candidaturas por WhatsApp',
      title: 'Mensagem para enviar currículo por WhatsApp: 5 Modelos Prontos para Vagas',
    },
    {
      term: '50 anos',
      topic: 'Recolocação e Etarismo',
      title: 'Como formatar currículo após os 50 anos para driblar o filtro de idade',
    },
    {
      term: 'bico',
      topic: 'Trabalho Autônomo e Informal',
      title: 'Como colocar bico e trabalho informal no currículo com termos profissionais',
    },
    {
      term: 'primeiro emprego',
      topic: 'Jovem Aprendiz e Início de Carreira',
      title: 'Modelo de currículo para primeiro emprego: o que colocar sem experiência',
    },
    {
      term: 'transição',
      topic: 'Mudança de Área',
      title: 'Como mudar de carreira aos 40+: Passo a passo para adaptar seu currículo',
    },
  ];

  const allText = comments.map((c) => (c.text || '').toLowerCase()).join(' ');

  for (const item of keywordMap) {
    if (allText.includes(item.term)) {
      suggestions.push({
        topic: item.topic,
        title: item.title,
        triggerTerm: item.term,
      });
    }
  }

  return suggestions;
}

async function run() {
  const { limit, status, json } = parseArgs();

  if (!isDynamoConfigured()) {
    if (json) {
      console.log(JSON.stringify({ error: 'AWS DynamoDB não configurado localmente.', comments: [] }));
    } else {
      console.log('\n⚠️  Aviso: AWS DynamoDB não configurado no ambiente local.');
      console.log('    Defina AWS_ACCESS_KEY_ID e AWS_SECRET_ACCESS_KEY em .env.local para consultar os comentários ao vivo.\n');
    }
    return;
  }

  const comments = await fetchAllCommentsFromDynamo({ limit, status });

  if (json) {
    console.log(JSON.stringify({ total: comments.length, comments }, null, 2));
    return;
  }

  console.log('\n===============================================================');
  console.log(' 💬 APPLIN — RADAR DE COMENTÁRIOS E MINERAÇÃO DE DÚVIDAS (SEO)');
  console.log('===============================================================\n');

  if (comments.length === 0) {
    console.log('Nenhum comentário encontrado no DynamoDB com os filtros informados.\n');
    return;
  }

  console.log(`Total de comentários listados: ${comments.length}`);
  const approvedCount = comments.filter((c) => c.status === 'approved').length;
  const pendingCount = comments.filter((c) => c.status === 'pending').length;
  console.log(`- Aprovados: ${approvedCount}`);
  console.log(`- Pendentes de moderação: ${pendingCount}\n`);

  // Agrupamento por Artigo
  const bySlug = new Map();
  for (const c of comments) {
    const slug = c.articleSlug || 'geral';
    if (!bySlug.has(slug)) bySlug.set(slug, []);
    bySlug.get(slug).push(c);
  }

  console.log('---------------------------------------------------------------');
  console.log(' 📌 DÚVIDAS DOS LEITORES POR ARTIGO');
  console.log('---------------------------------------------------------------');

  for (const [slug, list] of bySlug.entries()) {
    console.log(`\n📄 Artigo: /blog/${slug} (${list.length} comentário${list.length > 1 ? 's' : ''})`);
    for (const item of list.slice(0, 5)) {
      const author = item.authorName || 'Leitor Anônimo';
      const date = item.createdAt ? item.createdAt.slice(0, 10) : 'Data N/D';
      const statusBadge = item.status === 'pending' ? '⏳ PENDENTE' : '✅ APROVADO';
      console.log(`   [${date}] ${statusBadge} - ${author}:`);
      console.log(`   "${item.text.replace(/\n+/g, ' ').slice(0, 140)}${item.text.length > 140 ? '...' : ''}"`);
    }
  }

  // Sugestões de Novas Pautas para o Notion Editorial Database
  const suggestions = extractPautaSuggestions(comments);
  if (suggestions.length > 0) {
    console.log('\n---------------------------------------------------------------');
    console.log(' 💡 SUGESTÕES DE NOVAS PAUTAS PARA O NOTION (LOOP DE SEO)');
    console.log('---------------------------------------------------------------');
    for (const s of suggestions) {
      console.log(`\n• Cluster/Tópico: ${s.topic} (Gatilho: "${s.triggerTerm}")`);
      console.log(`  Sugestão de Título: "${s.title}"`);
      console.log(`  Ação: Cadastrar no Notion Database cc159d98-f5a4-4980-854d-3649297a3c04`);
    }
  }

  console.log('\n===============================================================\n');
}

run().catch((err) => {
  console.error('[blog-comments-digest] Erro fatal:', err);
  process.exit(1);
});

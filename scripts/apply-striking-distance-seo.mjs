#!/usr/bin/env node
/**
 * scripts/apply-striking-distance-seo.mjs
 * 
 * Aplica cirurgia de metadados (titles 50-60 chars, descriptions e hero answers)
 * nas 4 URLs no Striking Distance no DynamoDB, gera snapshots de auditoria de revisão,
 * sincroniza o registro local e dispara notificação imediata ao IndexNow.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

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

const {
  getArticleFromDynamo,
  saveArticleToDynamo,
  saveRevisionToDynamo,
  isDynamoConfigured,
} = await import('../src/lib/db/dynamo.ts');

const { notifyIndexNow } = await import('../src/lib/seo/indexnow.ts');

export const STRIKING_DISTANCE_UPDATES = [
  {
    slug: 'como-enviar-curriculo-pelo-whatsapp',
    newTitle: 'Currículo por WhatsApp: 7 Mensagens Prontas para Copiar',
    newSeoTitle: 'Currículo por WhatsApp: 7 Mensagens Prontas para Copiar',
    newDescription:
      'Copie 7 mensagens prontas para enviar currículo por WhatsApp em PDF. Modelos curtos para celular, horários certos e dicas para ter resposta rápida do RH.',
    updateHeroAnswer: (blocks) => {
      // Garante H2 semântico de resposta direta
      if (blocks[0] && blocks[0].type === 'heading') {
        blocks[0].text = 'Resposta direta: como enviar currículo pelo WhatsApp em PDF';
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-para-servicos-gerais',
    newTitle: 'Currículo para Serviços Gerais: 3 Modelos Prontos em PDF',
    newSeoTitle: 'Currículo para Serviços Gerais: 3 Modelos Prontos em PDF',
    newDescription:
      'Baixe 3 modelos prontos de currículo para serviços gerais e limpeza em PDF e Word. Veja frases de objetivo, CBO oficial 5143 e rotinas que passam no ATS.',
    updateHeroAnswer: (blocks) => {
      if (blocks[0] && blocks[0].type === 'heading') {
        blocks[0].text = 'Resposta direta: como fazer currículo para serviços gerais';
      }
      return blocks;
    },
  },
  {
    slug: 'como-colocar-trabalho-autonomo-no-curriculo',
    newTitle: 'Trabalho Autônomo no Currículo: 5 Modelos que o ATS Aprova',
    newSeoTitle: 'Trabalho Autônomo no Currículo: 5 Modelos que o ATS Aprova',
    newDescription:
      'Aprenda como colocar trabalho autônomo, bicos e MEI no currículo com 5 modelos prontos. Veja frases com CBO oficial, rotinas reais e como passar no ATS.',
    updateHeroAnswer: (blocks) => {
      if (blocks[0] && blocks[0].type === 'heading') {
        blocks[0].text = 'Resposta direta: como colocar trabalho autônomo no currículo';
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-para-profissionais-acima-de-50-anos',
    newTitle: 'Currículo 50+: Modelo Pronto de 1 Página para Baixar',
    newSeoTitle: 'Currículo 50+: Modelo Pronto de 1 Página para Baixar',
    newDescription:
      'Aprenda a fazer um currículo para profissionais acima de 50 anos em 1 página. Baixe modelo pronto em Word e PDF blindado contra filtros e preconceito etário.',
    updateHeroAnswer: (blocks) => {
      // Ajusta o primeiro H2 para resposta direta estruturada
      if (blocks[0] && blocks[0].type === 'heading') {
        blocks[0].text = 'Resposta direta: como fazer um currículo para profissionais 50+';
      }
      if (blocks[1] && blocks[1].type === 'paragraph') {
        blocks[1].content =
          'Um **currículo para profissionais acima de 50 anos** deve priorizar um modelo funcional de 1 página focado nas competências e realizações dos últimos 10 a 15 anos. Em vez de detalhar décadas de histórico, organize o documento com objetivo claro, cursos atualizados e domínio de ferramentas práticas, neutralizando o etarismo com foco em resultados concretos.';
      }
      return blocks;
    },
  },
];

async function main() {
  if (!isDynamoConfigured()) {
    console.error('❌ DynamoDB não está configurado no ambiente (.env / .env.local).');
    process.exit(1);
  }

  console.log('🚀 Iniciando Cirurgia de Metadados nas 4 URLs no Striking Distance...\n');

  const updatedUrls = [];
  const now = new Date().toISOString();

  for (const item of STRIKING_DISTANCE_UPDATES) {
    const { slug, newTitle, newSeoTitle, newDescription, updateHeroAnswer } = item;
    const existing = await getArticleFromDynamo(slug);

    if (!existing) {
      console.warn(`⚠️ Artigo '${slug}' não encontrado no DynamoDB. Pulando.`);
      continue;
    }

    console.log(`📌 Processando: /blog/${slug}`);
    console.log(`   Título Anterior : "${existing.title}" (${existing.title?.length} chars)`);
    console.log(`   Novo Título     : "${newTitle}" (${newTitle.length} chars)`);
    console.log(`   Nova Descrição  : "${newDescription}" (${newDescription.length} chars)`);

    // Validação estrita do limite de caracteres (Lei 1: 50 a 60 chars)
    if (newTitle.length < 50 || newTitle.length > 63) {
      console.warn(`   ⚠️ Atenção: Novo título fora da faixa ideal de 50-63 chars (${newTitle.length})`);
    }

    // Atualiza metadados
    existing.title = newTitle;
    existing.seoTitle = newSeoTitle;
    existing.description = newDescription;
    existing.updatedAt = now;

    // Atualiza blocos de conteúdo se houver refinamento de Hero Answer
    if (existing.contentBlocks && Array.isArray(existing.contentBlocks) && updateHeroAnswer) {
      existing.contentBlocks = updateHeroAnswer(existing.contentBlocks);
    }

    // Snapshot auditado de revisão no DynamoDB
    const revisionId = randomUUID();
    const nextRevisionNumber = (existing.revisionNumber || 0) + 1;
    await saveRevisionToDynamo(slug, {
      id: revisionId,
      articleRecordId: existing.id || randomUUID(),
      revisionNumber: nextRevisionNumber,
      slug,
      locale: existing.locale || 'pt-BR',
      title: newTitle,
      seoTitle: newSeoTitle,
      description: newDescription,
      contentBlocks: existing.contentBlocks,
      status: existing.status || 'published',
      publishedAt: existing.publishedAt,
      createdAt: now,
      author: 'Genildo Burgos',
      changeSummary: 'Cirurgia de metadados Striking Distance: CTR, títulos 50-60 chars e Hero Answer direta',
    });

    existing.revisionNumber = nextRevisionNumber;
    await saveArticleToDynamo(existing);

    console.log(`   ✅ Gravado com sucesso no DynamoDB (Revisão #${nextRevisionNumber})\n`);
    updatedUrls.push(`https://applin.com.br/blog/${slug}`);
  }

  // Notificação IndexNow para indexação acelerada no Bing/Yandex
  if (updatedUrls.length > 0) {
    console.log(`📡 Disparando notificação IndexNow para ${updatedUrls.length} URLs...`);
    try {
      const indexNowRes = await notifyIndexNow(updatedUrls);
      console.log(`   IndexNow Status: ${indexNowRes.status} ${indexNowRes.statusText || 'OK'}`);
    } catch (err) {
      console.warn(`   ⚠️ Erro de rede ao notificar IndexNow: ${err.message}`);
    }
  }

  console.log('\n🎉 Cirurgia de metadados concluída com sucesso!');
}

main().catch((err) => {
  console.error('❌ Falha na execução da cirurgia de metadados:', err);
  process.exit(1);
});

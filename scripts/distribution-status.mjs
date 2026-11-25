#!/usr/bin/env node

/**
 * scripts/distribution-status.mjs
 *
 * Exibe o dashboard e status consolidado de sindicação canônica (Medium DR 95),
 * clusters multicanal (DR 50-98), Digital PR e Authority Flywheel do Applin Carreiras.
 *
 * Uso:
 *   node scripts/distribution-status.mjs
 *   node scripts/distribution-status.mjs --medium
 *   node scripts/distribution-status.mjs --clusters
 *   node scripts/distribution-status.mjs --digital-pr
 *   node scripts/distribution-status.mjs --check
 *   node scripts/distribution-status.mjs --json
 */

import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const registryPath = path.join(projectRoot, '.agents', 'distribuicao', 'registry.json');

if (!existsSync(registryPath)) {
  console.error(`❌ Erro: Arquivo de registro não encontrado em ${registryPath}`);
  process.exit(1);
}

let registry;
try {
  registry = JSON.parse(readFileSync(registryPath, 'utf8'));
} catch (err) {
  console.error(`❌ Erro ao analisar ${registryPath}:`, err.message);
  process.exit(1);
}

const args = process.argv.slice(2);
const isJson = args.includes('--json');
const isMediumOnly = args.includes('--medium');
const isClustersOnly = args.includes('--clusters');
const isDigitalPrOnly = args.includes('--digital-pr');
const isCheckMode = args.includes('--check');

if (isJson) {
  console.log(JSON.stringify(registry, null, 2));
  process.exit(0);
}

console.log('\n========================================================================');
console.log(' 🌐 APPLIN CARREIRAS — DASHBOARD DE SINDICAÇÃO & DISTRIBUIÇÃO EXTERNA');
console.log('========================================================================');
console.log(` Atualizado em: ${registry.updatedAt}`);
console.log(` Total de artigos no acervo canônico: ${registry.totalCanonicalArticles}`);
console.log(` Domínio canônico: ${registry.canonicalHost}`);
if (registry.ontologyWikidata) {
  console.log(` Entidade Wikidata: ${registry.ontologyWikidata.entityId} (${registry.ontologyWikidata.url})`);
}
console.log('------------------------------------------------------------------------\n');

// 1. Medium
if (!isClustersOnly && !isDigitalPrOnly) {
  console.log('📖 1. SINDICAÇÃO NO MEDIUM (DR 95 — Perfil @genildob)');
  console.log('------------------------------------------------------------------------');
  const mediumList = registry.syndicationMedium || [];
  console.log(`Total sindicado/publicado: ${mediumList.length} artigos com URLs públicas ativas\n`);

  for (const [idx, item] of mediumList.entries()) {
    const statusIcon = item.status === 'published' ? '✅' : '⏳';
    const typeTag = item.type === 'canonical_syndication' ? '[CANONICAL]' : '[ENSAIO]';
    console.log(`  ${statusIcon} #${idx + 1} ${typeTag} ${item.title}`);
    console.log(`     Slug: ${item.slug}`);
    console.log(`     Canônico Applin: ${item.canonicalUrl}`);
    if (item.publicUrl) console.log(`     Medium Público:  ${item.publicUrl}`);
    if (item.storyId) console.log(`     Story ID:        ${item.storyId}`);
    if (item.notes) console.log(`     Obs:             ${item.notes}`);
    console.log('');
  }

  if (registry.candidatePrioritiesForMedium?.length) {
    console.log('  🎯 Próximos Candidatos Prioritários para o Medium:');
    for (const cand of registry.candidatePrioritiesForMedium) {
      console.log(`     • ${cand.slug} (${cand.reason})`);
    }
    console.log('');
  }
}

// 2. Clusters de Distribuição
if (!isMediumOnly && !isDigitalPrOnly) {
  console.log('🚀 2. CLUSTERS DE DISTRIBUIÇÃO MULTICANAL (DR 50–98)');
  console.log('------------------------------------------------------------------------');
  const clusters = registry.distributionClusters || {};
  const clusterKeys = Object.keys(clusters);

  console.log(`Total de clusters estratégicos: ${clusterKeys.length}\n`);

  let checkFailures = 0;

  for (const slug of clusterKeys) {
    const cl = clusters[slug];
    console.log(`📁 CLUSTER: ${cl.clusterTitle.toUpperCase()}`);
    console.log(`   Slug Canônico: ${cl.canonicalSlug}`);
    console.log(`   URL Original:  ${cl.canonicalUrl}`);
    console.log(`   Prioridade:    ${cl.gscPriority}`);
    console.log(`   Diretório:     ${cl.directory}`);
    if (cl.videoFlywheel) {
      console.log(`   YouTube 16:9:  ${cl.videoFlywheel.title} (${cl.videoFlywheel.url})`);
    }
    console.log('   Canais Mapeados:');

    const channelKeys = Object.keys(cl.channels || {});
    for (const ch of channelKeys) {
      const data = cl.channels[ch];
      let icon = '⚪';
      if (data.status === 'published') icon = '✅';
      else if (data.status === 'pending_review') icon = '⏳';
      else if (data.status === 'ready') icon = '📝';

      console.log(`     ${icon} [${ch.toUpperCase()}]: ${data.status.toUpperCase()}`);
      console.log(`        Título: ${data.title}`);
      if (data.publicUrl) console.log(`        Link Público: ${data.publicUrl}`);
      if (data.file) {
        const filePath = path.join(projectRoot, cl.directory, data.file);
        const exists = existsSync(filePath);
        console.log(`        Arquivo: ${data.file} ${exists ? '(existe)' : '❌ (NÃO ENCONTRADO)'}`);
        if (!exists && isCheckMode) checkFailures++;
      }
      if (data.notes) console.log(`        Obs: ${data.notes}`);
    }
    console.log('');
  }

  if (isCheckMode) {
    if (checkFailures > 0) {
      console.error(`❌ Falha na checagem: ${checkFailures} arquivos de distribuição não foram encontrados no disco.`);
      process.exit(1);
    } else {
      console.log('✅ Checagem de integridade concluída: todos os arquivos locais existem.');
    }
  }
}

// 3. Digital PR & Co-citações
if (!isMediumOnly && !isClustersOnly) {
  if (registry.digitalPrAndExternalCitations?.length) {
    console.log('🏆 3. DIGITAL PR & CO-CITAÇÕES DE AUTORIDADE EXTERNA');
    console.log('------------------------------------------------------------------------');
    for (const item of registry.digitalPrAndExternalCitations) {
      console.log(`  ✅ [${item.platform} — ${item.authority}] ${item.title}`);
      console.log(`     Link Público: ${item.publicUrl}`);
      if (item.targetSlug) console.log(`     Artigo Alvo:  https://applin.com.br/blog/${item.targetSlug}`);
      if (item.notes) console.log(`     Contexto:     ${item.notes}`);
      console.log('');
    }
  }

  if (registry.audioFlywheelApplinLe) {
    console.log('🎙️ 4. AUDIO FLYWHEEL — APPLIN LÊ (DISTRIBUIÇÃO UNIVERSAL RSS)');
    console.log('------------------------------------------------------------------------');
    console.log(`  • Spotify Show:      ${registry.audioFlywheelApplinLe.spotifyShow}`);
    console.log(`  • Amazon Music:      ${registry.audioFlywheelApplinLe.amazonMusicShow}`);
    console.log(`  • YouTube Music:     ${registry.audioFlywheelApplinLe.youtubeMusicPodcasts}`);
    console.log(`  • Feed RSS:          ${registry.audioFlywheelApplinLe.rssFeed}\n`);
  }
}

console.log('========================================================================\n');

#!/usr/bin/env node
/**
 * scripts/apply-audited-titles.mjs
 * Aplica os 44 novos títulos estratégicos para alto CTR no DynamoDB,
 * cria snapshot de revisão auditada, invalida cache ISR e notifica IndexNow.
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

export const AUDITED_TITLES = [
  {
    slug: 'como-enviar-curriculo-pelo-whatsapp',
    newTitle: 'Currículo pelo WhatsApp: 7 Mensagens Prontas para Enviar',
  },
  {
    slug: 'curriculo-para-servicos-gerais',
    newTitle: 'Currículo para Serviços Gerais: Modelo Pronto para Copiar',
  },
  {
    slug: 'como-colocar-trabalho-autonomo-no-curriculo',
    newTitle: 'Trabalho Autônomo no Currículo: 5 Modelos que o ATS Aprova',
  },
  {
    slug: 'como-preencher-perfil-na-gupy-para-passar-nos-testes',
    newTitle: 'Perfil na Gupy: 3 Modelos Prontos para Passar nos Testes',
  },
  {
    slug: 'curriculo-para-profissionais-acima-de-50-anos',
    newTitle: 'Currículo 50+: Modelo Pronto para Vencer o Preconceito',
  },
  {
    slug: 'curriculo-para-porteiro',
    newTitle: 'Currículo para Porteiro: Guia em 5 Passos e Modelo Pronto',
  },
  {
    slug: 'curriculo-com-ia',
    newTitle: 'Criar Currículo com IA: 5 Prompts Prontos para o ATS',
  },
  {
    slug: 'curriculo-para-eletricista',
    newTitle: 'Currículo para Eletricista: 3 Modelos Prontos com NR-10',
  },
  {
    slug: 'curriculo-auxiliar-administrativo',
    newTitle: 'Currículo Auxiliar Administrativo: 3 Modelos Prontos em PDF',
  },
  {
    slug: 'curriculo-para-motorista',
    newTitle: 'Currículo para Motorista com CNH e EAR: 3 Modelos Prontos',
  },
  {
    slug: 'curriculo-operador-de-caixa',
    newTitle: 'Currículo de Operador de Caixa: Modelo Pronto em 5 Passos',
  },
  {
    slug: 'curriculo-cuidador-de-idosos',
    newTitle: 'Currículo para Cuidador de Idosos: Modelo Pronto e Termos ATS',
  },
  {
    slug: 'alternativa-ao-canva-para-curriculo-ats',
    newTitle: 'Currículo no Canva: 4 Erros que Fazem a Gupy Reprovar seu PDF',
  },
  {
    slug: 'como-explicar-lacuna-no-curriculo',
    newTitle: 'Lacuna no Currículo: 3 Formas de Justificar sem se Expor',
  },
  {
    slug: 'curriculo-para-vigilante-seguranca-patrimonial',
    newTitle: 'Currículo para Vigilante: Modelo Pronto e Reciclagem em Dia',
  },
  {
    slug: 'curriculo-para-recepcionista',
    newTitle: 'Currículo para Recepcionista: Modelo Pronto em 5 Passos',
  },
  {
    slug: 'curriculo-auxiliar-de-producao',
    newTitle: 'Currículo Auxiliar de Produção: Modelo Pronto em 5 Passos',
  },
  {
    slug: 'curriculo-vendedor-de-loja',
    newTitle: 'Currículo para Vendedor de Loja: Modelo Pronto em 5 Passos',
  },
  {
    slug: 'curriculo-para-zelador-predial',
    newTitle: 'Currículo para Zelador Predial: Modelo Pronto e Rotinas NR',
  },
  {
    slug: 'curriculo-para-voltar-ao-mercado-de-trabalho',
    newTitle: 'Currículo para Voltar ao Mercado: Modelo após Anos Parado',
  },
  {
    slug: 'curriculo-ats-o-que-e',
    newTitle: 'Currículo ATS: 3 Modelos Prontos para Vencer a Triagem',
  },
  {
    slug: 'como-colocar-cnh-no-curriculo',
    newTitle: 'Como Colocar CNH no Currículo: 3 Posições Certas e EAR',
  },
  {
    slug: 'curriculo-auxiliar-logistica-estoque',
    newTitle: 'Currículo para Logística e Estoque: Modelos Prontos com WMS',
  },
  {
    slug: 'curriculo-recepcionista-hospitalar-clinica',
    newTitle: 'Currículo Recepcionista Hospitalar: Modelos Prontos e TISS',
  },
  {
    slug: 'curriculo-motorista-de-caminhao',
    newTitle: 'Currículo para Motorista de Caminhão: Modelo em 5 Passos',
  },
  {
    slug: 'perguntas-comportamentais-entrevista-metodo-star',
    newTitle: 'Perguntas Comportamentais: 5 Respostas com o Método STAR',
  },
  {
    slug: 'como-usar-o-linkedin-para-ser-encontrado-por-recrutadores-e-headhunters',
    newTitle: 'Perfil no LinkedIn: 3 Modelos para Ser Encontrado por RH',
  },
  {
    slug: 'resultados-no-curriculo-sem-numeros',
    newTitle: 'Resultados no Currículo sem Números: 5 Exemplos Prontos',
  },
  {
    slug: 'curriculo-auxiliar-manutencao-predial',
    newTitle: 'Currículo para Manutenção Predial: 4 Eixos e Modelo Pronto',
  },
  {
    slug: 'curriculo-mecanico-tecnico-manutencao',
    newTitle: 'Currículo Técnico de Manutenção: Modelo Pronto em 5 Passos',
  },
  {
    slug: 'transicao-de-carreira-aos-40-anos-passo-a-passo',
    newTitle: 'Transição de Carreira aos 40 Anos: 7 Passos e Modelo Pronto',
  },
  {
    slug: 'como-estruturar-a-secao-de-habilidades-no-curriculo-para-passar-no-ats',
    newTitle: 'Habilidades no Currículo ATS: Modelo Pronto com 8 Itens',
  },
  {
    slug: 'palavras-chave-mais-buscadas-para-curriculo-administrativo',
    newTitle: 'Currículo Administrativo: 7 Grupos de Palavras-Chave ATS',
  },
  {
    slug: 'como-resumir-muita-experiencia-no-curriculo',
    newTitle: 'Resumir Muita Experiência no Currículo: 3 Regras Práticas',
  },
  {
    slug: 'como-encontrar-emprego-rapido-5-estrategias-para-acelerar-sua-busca',
    newTitle: 'Como Encontrar Emprego Rápido: 5 Estratégias para 2026',
  },
  {
    slug: 'como-passar-na-gupy-dicas-curriculo',
    newTitle: 'Como Passar na Gupy: 5 Dicas para Aumentar sua Aderência',
  },
  {
    slug: 'guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt',
    newTitle: 'Cálculo de Rescisão Trabalhista: Direitos e Prazos CLT 2026',
  },
  {
    slug: 'como-descrever-atividades-no-curriculo',
    newTitle: 'Como Descrever Atividades no Currículo: Guia em 5 Passos',
  },
  {
    slug: 'curriculo-para-transicao-de-carreira',
    newTitle: 'Currículo para Transição de Carreira: 3 Modelos de Objetivo',
  },
  {
    slug: 'como-escolher-palavras-chave-da-vaga',
    newTitle: 'Palavras-Chave da Vaga no Currículo: Método em 5 Passos',
  },
  {
    slug: 'entrevistas-video-ia-processos-seletivos',
    newTitle: 'Entrevista em Vídeo por IA: Como Pontuar Alto na Gravação',
  },
  {
    slug: '6-frases-que-parecem-educadas-mas-podem-prejudicar-sua-imagem-no-trabalho',
    newTitle: '6 Frases Educadas que Prejudicam sua Imagem no Trabalho',
  },
  {
    slug: 'profissao-que-mais-cresceu-com-ia-eletricistas',
    newTitle: 'A Profissão que Mais Cresceu com IA: Por Que Eletricistas?',
  },
  {
    slug: 'ia-vai-substituir-empregos-o-que-os-dados-mostram-e-como-se-preparar-para-o-futuro-do-trabalho',
    newTitle: 'IA Vai Substituir Empregos? O que os Dados Revelam para 2026',
  },
];

async function main() {
  if (!isDynamoConfigured()) {
    console.error('❌ DynamoDB não está configurado no ambiente (.env / .env.local).');
    process.exit(1);
  }

  console.log(`🚀 Iniciando aplicação de ${AUDITED_TITLES.length} novos títulos estratégicos no DynamoDB...\n`);

  const updatedUrls = [];
  const now = new Date().toISOString();
  let successCount = 0;
  let skipCount = 0;

  for (const item of AUDITED_TITLES) {
    const { slug, newTitle } = item;
    const existing = await getArticleFromDynamo(slug);

    if (!existing) {
      console.warn(`⚠️ Artigo '${slug}' não encontrado no DynamoDB. Pulando.`);
      skipCount++;
      continue;
    }

    const previousTitle = existing.title;
    const previousSeoTitle = existing.seoTitle;

    // Atualiza os campos de título
    existing.title = newTitle;
    existing.seoTitle = newTitle;
    existing.updatedAt = now;

    // Snapshot auditado de revisão
    const revisionId = randomUUID();
    await saveRevisionToDynamo(slug, {
      id: revisionId,
      articleRecordId: existing.id || randomUUID(),
      revisionNumber: (existing.revisionNumber || 0) + 1,
      title: newTitle,
      seoTitle: newTitle,
      description: existing.description,
      contentBlocks: existing.contentBlocks || [],
      plainTextCache: existing.plainTextCache || '',
      changeSummary: 'Otimização estratégica de CTR para SERP (Auditoria 44 Títulos)',
      authorName: existing.authorName || 'Genildo Burgos',
      createdAt: now,
    });

    // Salva o artigo atualizado no DynamoDB
    await saveArticleToDynamo(existing);

    console.log(`✅ [${++successCount}/${AUDITED_TITLES.length}] ${slug}`);
    console.log(`   De:   "${previousTitle}" (SEO: "${previousSeoTitle}")`);
    console.log(`   Para: "${newTitle}" (${newTitle.length} chars)\n`);

    updatedUrls.push(`https://applin.com.br/blog/${slug}`);
  }

  console.log(`\n🎉 Total atualizados com sucesso: ${successCount}`);
  if (skipCount > 0) console.log(`⚠️ Total ignorados/não encontrados: ${skipCount}`);

  // Disparo de revalidação de cache ISR na Vercel
  console.log(`\n🔄 Disparando purga On-Demand de cache ISR na Vercel...`);
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://applin.com.br').replace(/\/+$/, '');
  const revalSecret = process.env.REVALIDATION_SECRET || 'applin-editorial-revalidate-secret';

  try {
    const revalRes = await fetch(`${baseUrl}/api/revalidate?secret=${revalSecret}&path=/blog`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tags: ['blog-feed', ...AUDITED_TITLES.map((t) => `blog-post-${t.slug}`)],
        path: '/blog',
      }),
    });
    if (revalRes.ok) {
      console.log(`   ✅ Cache ISR global e de feeds purgados com sucesso.`);
    } else {
      console.log(`   ⚠️ Resposta do endpoint de revalidação: HTTP ${revalRes.status}`);
    }
  } catch (err) {
    console.log(`   ⚠️ Falha ao contactar endpoint de revalidação: ${err.message}`);
  }

  // Notificação IndexNow em lote
  console.log(`\n📡 Notificando motores de busca via IndexNow (Bing / Yandex / Seznam)...`);
  try {
    const indexNowRes = await notifyIndexNow(['/blog', ...AUDITED_TITLES.map((t) => `/blog/${t.slug}`)]);
    if (indexNowRes?.success) {
      console.log(`   ✅ IndexNow notificado com sucesso para ${indexNowRes.urls.length} URLs.`);
    } else {
      console.log(`   ⚠️ IndexNow retornou status ${indexNowRes?.status}: ${indexNowRes?.error}`);
    }
  } catch (err) {
    console.log(`   ⚠️ Falha ao notificar IndexNow: ${err.message}`);
  }

  console.log(`\n✨ Concluída gravação no banco de dados e disparo de purga!`);
}

main().catch((err) => {
  console.error('\n❌ Erro fatal durante a execução:', err);
  process.exit(1);
});

#!/usr/bin/env node
/**
 * scripts/apply-cross-internal-links.mjs
 * 
 * Injeta links internos cruzados (cross-linking) contextuais e semânticos:
 * 1. Mútuos entre as 4 URLs no Striking Distance:
 *    - como-enviar-curriculo-pelo-whatsapp
 *    - curriculo-para-servicos-gerais
 *    - como-colocar-trabalho-autonomo-no-curriculo
 *    - curriculo-para-profissionais-acima-de-50-anos
 * 2. Nos 8 artigos satélites que anteriormente tinham 0 links para as 4 líderes.
 * 
 * Grava no DynamoDB com incremento auditado de revisão,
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
  listRevisionsFromDynamo,
  isDynamoConfigured,
} = await import('../src/lib/db/dynamo.ts');

const { notifyIndexNow } = await import('../src/lib/seo/indexnow.ts');

/**
 * Mapeamento das injeções de links internos por slug.
 */
export const INTERNAL_LINK_UPDATES = [
  // ==========================================
  // 1. AS 4 URLs LÍDERES NO STRIKING DISTANCE
  // ==========================================
  {
    slug: 'como-enviar-curriculo-pelo-whatsapp',
    additionalRelatedIds: ['older-worker-resume', 'self-employed-resume', 'general-services-resume'],
    applyLinks: (blocks) => {
      // Injeta link para trabalho autônomo no bloco 17 (modelos curtos)
      const b17 = blocks[17];
      if (b17 && !JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        blocks.splice(18, 0, {
          type: 'paragraph',
          content: 'Se você atua como prestador de serviços ou autônomo, confira também nosso guia prático sobre [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) para comprovar sua experiência antes de mandar a mensagem.',
        });
      }
      // Injeta link para profissionais 50+ na seção de modelo de currículo (bloco 27)
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-profissionais-acima-de-50-anos')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Modelo de Currículo Simples Pronto'));
        const insertAt = idx !== -1 ? idx + 2 : blocks.length - 2;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Para quem tem mais de duas décadas de carreira ou tem mais de 50 anos, veja o passo a passo de [currículo para profissionais acima de 50 anos](/blog/curriculo-para-profissionais-acima-de-50-anos) com modelo de 1 página que cabe perfeitamente no celular.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-para-servicos-gerais',
    additionalRelatedIds: ['send-resume-by-whatsapp', 'older-worker-resume', 'self-employed-resume', 'ats-resume-basics'],
    applyLinks: (blocks) => {
      // Injeta link para trabalho autônomo
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Serviços gerais não é uma frase vazia'));
        const insertAt = idx !== -1 ? idx + 2 : 4;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Muitos profissionais de serviços gerais prestaram serviços informais ou por conta própria como diarista, pintor ou ajudante. Veja exatamente [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) para valorizar cada trabalho feito sem deixar buracos na linha do tempo.',
        });
      }
      // Injeta link para 50+
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-profissionais-acima-de-50-anos')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Resumo profissional'));
        const insertAt = idx !== -1 ? idx + 2 : 12;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Trabalhadores experientes que estão retornando ao mercado em funções operacionais podem consultar nosso roteiro de [currículo para profissionais acima de 50 anos](/blog/curriculo-para-profissionais-acima-de-50-anos) com dicas para destacar confiabilidade e pontualidade.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'como-colocar-trabalho-autonomo-no-curriculo',
    additionalRelatedIds: ['older-worker-resume', 'general-services-resume', 'send-resume-by-whatsapp'],
    applyLinks: (blocks) => {
      // Injeta link para 50+
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-profissionais-acima-de-50-anos')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Como colocar no currículo que trabalhei por conta própria'));
        const insertAt = idx !== -1 ? idx + 2 : 15;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Se você já tem uma carreira longa e atuou como autônomo nos últimos anos, consulte também nosso guia de [currículo para profissionais acima de 50 anos](/blog/curriculo-para-profissionais-acima-de-50-anos) para estruturar um histórico direto de 1 página.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-para-profissionais-acima-de-50-anos',
    additionalRelatedIds: ['send-resume-by-whatsapp', 'self-employed-resume', 'general-services-resume'],
    applyLinks: (blocks) => {
      // Link para WhatsApp
      if (!JSON.stringify(blocks).includes('/blog/como-enviar-curriculo-pelo-whatsapp')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Como formatar o currículo'));
        const insertAt = idx !== -1 ? idx + 2 : 19;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Depois de salvar o documento no celular, veja [como enviar currículo pelo WhatsApp](/blog/como-enviar-curriculo-pelo-whatsapp) com modelos curtos de mensagem que os recrutadores respondem sem enrolação.',
        });
      }
      // Link para serviços gerais
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-servicos-gerais')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Modelo de Currículo Funcional'));
        const insertAt = idx !== -1 ? idx + 2 : 16;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Se o seu objetivo são vagas de apoio operacional ou zeladoria, acesse nosso modelo dedicado de [currículo para serviços gerais](/blog/curriculo-para-servicos-gerais) focado em rotinas práticas e zelo.',
        });
      }
      // Link para trabalho autônomo
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Experiência antiga pode virar'));
        const insertAt = idx !== -1 ? idx + 2 : blocks.length - 2;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Caso tenha passado períodos recentes prestando serviços por conta própria ou em atividades autônomas, aprenda [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) para validar essas competências sem parecer tempo parado.',
        });
      }
      return blocks;
    },
  },

  // ==========================================
  // 2. OS 8 ARTIGOS SATÉLITES SEM LINKS
  // ==========================================
  {
    slug: 'transicao-de-carreira-aos-40-anos-passo-a-passo',
    additionalRelatedIds: ['older-worker-resume', 'self-employed-resume'],
    applyLinks: (blocks) => {
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-profissionais-acima-de-50-anos')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Por que 40 anos'));
        const insertAt = idx !== -1 ? idx + 2 : 3;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Para quem já ultrapassou os 45 ou 50 anos e busca condensar uma trajetória consolidada sem sofrer com preconceito etário, vale conferir também o nosso guia de [currículo para profissionais acima de 50 anos](/blog/curriculo-para-profissionais-acima-de-50-anos).',
        });
      }
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Passo 1'));
        const insertAt = idx !== -1 ? idx + 2 : 6;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Se a sua transição envolve projetos paralelos ou trabalhos pontuais, veja o método de [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) para comprovar resultados aos novos contratantes.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-para-recepcionista',
    additionalRelatedIds: ['send-resume-by-whatsapp', 'general-services-resume'],
    applyLinks: (blocks) => {
      if (!JSON.stringify(blocks).includes('/blog/como-enviar-curriculo-pelo-whatsapp')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && (b.text?.includes('Contato') || b.text?.includes('Envio') || b.text?.includes('Modelo')));
        const insertAt = idx !== -1 ? idx + 2 : 6;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Como clínicas, consultórios e lojas frequentemente recebem candidaturas direto no aplicativo, confira as mensagens prontas de [como enviar currículo pelo WhatsApp](/blog/como-enviar-curriculo-pelo-whatsapp) para causar boa impressão logo no primeiro contato.',
        });
      }
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-servicos-gerais')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && (b.text?.includes('Habilidades') || b.text?.includes('Experiência')));
        const insertAt = idx !== -1 ? idx + 2 : 12;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Se na sua rotina você também apoia a organização de materiais e suporte operacional de atendimento, veja os padrões do [currículo para serviços gerais](/blog/curriculo-para-servicos-gerais) para destacar versatilidade.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'profissao-que-mais-cresceu-com-ia-eletricistas',
    additionalRelatedIds: ['self-employed-resume', 'send-resume-by-whatsapp'],
    applyLinks: (blocks) => {
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading');
        const insertAt = idx !== -1 ? idx + 2 : 3;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Muitos eletricistas atuam como instaladores autônomos ou prestadores de manutenção residencial; confira nosso passo a passo de [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) para documentar obras e manutenções com clareza.',
        });
      }
      if (!JSON.stringify(blocks).includes('/blog/como-enviar-curriculo-pelo-whatsapp')) {
        blocks.push({
          type: 'paragraph',
          content: 'Para se candidatar rapidamente em empreiteiras e prestadoras de serviço direto pelo celular, adote os modelos de [como enviar currículo pelo WhatsApp](/blog/como-enviar-curriculo-pelo-whatsapp).',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'como-preencher-perfil-na-gupy-para-passar-nos-testes',
    additionalRelatedIds: ['self-employed-resume', 'send-resume-by-whatsapp'],
    applyLinks: (blocks) => {
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Experiências'));
        const insertAt = idx !== -1 ? idx + 2 : 14;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Ao registrar serviços prestados por conta própria nos campos de experiência da plataforma, siga as orientações de [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) para que o sistema reconheça suas atribuições.',
        });
      }
      if (!JSON.stringify(blocks).includes('/blog/como-enviar-curriculo-pelo-whatsapp')) {
        blocks.push({
          type: 'paragraph',
          content: 'Muitos recrutadores iniciam o contato preliminar pelo aplicativo de mensagens; veja as boas práticas de [como enviar currículo pelo WhatsApp](/blog/como-enviar-curriculo-pelo-whatsapp) para manter um diálogo profissional desde o primeiro contato.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'como-passar-na-gupy-dicas-curriculo',
    additionalRelatedIds: ['self-employed-resume', 'older-worker-resume'],
    applyLinks: (blocks) => {
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Arquivo'));
        const insertAt = idx !== -1 ? idx + 2 : 8;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Se o seu histórico inclui projetos como MEI ou prestador autônomo, confira o guia de [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) para organizar datas e clientes sem confundir a triagem automática.',
        });
      }
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-profissionais-acima-de-50-anos')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Erros'));
        const insertAt = idx !== -1 ? idx + 2 : 17;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Candidatos maduros com mais de 15 anos de mercado devem ter atenção redobrada para não alongar demais o texto: confira nosso guia de [currículo para profissionais acima de 50 anos](/blog/curriculo-para-profissionais-acima-de-50-anos) com modelo focado no essencial.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-com-ia',
    additionalRelatedIds: ['older-worker-resume', 'self-employed-resume'],
    applyLinks: (blocks) => {
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-profissionais-acima-de-50-anos')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Profissionais seniores (50+)'));
        const insertAt = idx !== -1 ? idx + 2 : 15;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Para conferir a estrutura recomendada sem depender de ferramentas automáticas, consulte nosso guia completo de [currículo para profissionais acima de 50 anos](/blog/curriculo-para-profissionais-acima-de-50-anos) com modelo de 1 página pronto para baixar.',
        });
      }
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Instruções práticas'));
        const insertAt = idx !== -1 ? idx + 2 : 26;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Ao descrever bicos, contratos MEI ou serviços esporádicos, use como referência os exemplos práticos de [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo).',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'perguntas-comportamentais-entrevista-metodo-star',
    additionalRelatedIds: ['self-employed-resume', 'send-resume-by-whatsapp'],
    applyLinks: (blocks) => {
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Banco de histórias'));
        const insertAt = idx !== -1 ? idx + 2 : 13;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Profissionais que trabalharam por conta própria podem estruturar histórias STAR baseadas em atendimentos reais a clientes, exatamente como ensinamos em [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo).',
        });
      }
      if (!JSON.stringify(blocks).includes('/blog/como-enviar-curriculo-pelo-whatsapp')) {
        blocks.push({
          type: 'paragraph',
          content: 'Antes mesmo da etapa de entrevistas, a primeira impressão muitas vezes acontece no celular; confira os modelos de mensagens de [como enviar currículo pelo WhatsApp](/blog/como-enviar-curriculo-pelo-whatsapp) para garantir que sua candidatura chegue até o recrutador.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'ia-vai-substituir-empregos-o-que-os-dados-mostram-e-como-se-preparar-para-o-futuro-do-trabalho',
    additionalRelatedIds: ['older-worker-resume', 'general-services-resume'],
    applyLinks: (blocks) => {
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-profissionais-acima-de-50-anos')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('O futuro do trabalho no Brasil'));
        const insertAt = idx !== -1 ? idx + 2 : 12;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'A longevidade no trabalho exige atualização contínua e destaque para julgamento crítico e experiência prática; leia também nossas recomendações de [currículo para profissionais acima de 50 anos](/blog/curriculo-para-profissionais-acima-de-50-anos).',
        });
      }
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-servicos-gerais')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Matriz comparativa'));
        const insertAt = idx !== -1 ? idx + 2 : 18;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Setores que exigem destreza física, manutenção e atendimento presencial continuam com alta demanda humana; veja nosso modelo de [currículo para serviços gerais](/blog/curriculo-para-servicos-gerais) para valorizar essas rotinas essenciais.',
        });
      }
      return blocks;
    },
  },
];

async function main() {
  console.log('🚀 Iniciando Etapa 4: Injeção de Links Internos Cruzados...');

  if (!isDynamoConfigured()) {
    console.error('❌ DynamoDB não está configurado localmente.');
    process.exit(1);
  }

  const updatedUrls = [];

  for (const update of INTERNAL_LINK_UPDATES) {
    const { slug, additionalRelatedIds, applyLinks } = update;
    console.log(`\n📄 Processando: /blog/${slug}`);

    const existing = await getArticleFromDynamo(slug);
    if (!existing) {
      console.error(`   ⚠️ Artigo não encontrado no DynamoDB: ${slug}`);
      continue;
    }

    let blocks = Array.isArray(existing.contentBlocks) ? [...existing.contentBlocks] : [];
    if (applyLinks) {
      blocks = applyLinks(blocks);
    }

    const currentRelated = Array.isArray(existing.relatedArticleIds) ? existing.relatedArticleIds : [];
    const mergedRelated = Array.from(new Set([...currentRelated, ...(additionalRelatedIds || [])]));

    const plainText = blocks
      .map((b) => (b.type === 'heading' ? b.text : b.type === 'paragraph' ? b.content : ''))
      .filter(Boolean)
      .join('\n\n');

    const now = new Date().toISOString();

    const updatedRecord = {
      ...existing,
      contentBlocks: blocks,
      relatedArticleIds: mergedRelated,
      plainTextCache: plainText,
      updatedAt: now,
    };

    // 1. Gravar artigo atualizado no DynamoDB
    await saveArticleToDynamo(updatedRecord);
    console.log(`   ✅ Artigo atualizado no DynamoDB com ${blocks.length} blocos e ${mergedRelated.length} related IDs.`);

    // 2. Gravar snapshot de auditoria de revisão
    const revisions = await listRevisionsFromDynamo(slug, 10);
    const nextRevisionNumber = revisions.length + 1;
    await saveRevisionToDynamo(slug, {
      id: randomUUID(),
      articleRecordId: existing.id || randomUUID(),
      slug,
      revisionNumber: nextRevisionNumber,
      title: updatedRecord.title,
      seoTitle: updatedRecord.seoTitle,
      description: updatedRecord.description,
      contentBlocks: blocks,
      plainTextCache: plainText,
      authorName: 'Genildo Burgos',
      createdAt: now,
      changeSummary: `Etapa 4: Injeção de links internos cruzados contextuais e atualização de relatedArticleIds para otimização de teia de link juice.`,
    });
    console.log(`   ✅ Revisão auditada #${nextRevisionNumber} gravada com sucesso.`);

    updatedUrls.push(`https://applin.com.br/blog/${slug}`);
  }

  // 3. Notificar IndexNow para as URLs atualizadas
  console.log(`\n📡 Notificando IndexNow com as ${updatedUrls.length} URLs atualizadas...`);
  try {
    const indexNowRes = await notifyIndexNow(updatedUrls);
    console.log(`   ${indexNowRes.success ? '✅' : '⚠️'} IndexNow: ${indexNowRes.message} (status: ${indexNowRes.status})`);
  } catch (err) {
    console.error(`   ⚠️ Erro ao notificar IndexNow:`, err.message);
  }

  console.log('\n🎉 Etapa 4 concluída no DynamoDB!');
  console.log('Lembre-se de rodar `npm run blog:sync` para atualizar o registro local.');
}

main().catch((err) => {
  console.error('❌ Falha fatal ao executar script:', err);
  process.exit(1);
});

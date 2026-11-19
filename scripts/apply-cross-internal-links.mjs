#!/usr/bin/env node
/**
 * scripts/apply-cross-internal-links.mjs
 * 
 * Implementação da Frente 1: Linkagem Interna "Escada" (Hub-and-Spoke):
 * 1. Canaliza PageRank interno dos artigos satélites diretamente para os 5 Campeões:
 *    - curriculo-para-servicos-gerais
 *    - como-enviar-curriculo-pelo-whatsapp
 *    - como-colocar-trabalho-autonomo-no-curriculo
 *    - curriculo-para-motorista
 *    - curriculo-para-profissionais-acima-de-50-anos
 * 2. Cross-linking mútuo de autoridade entre os 5 Campeões.
 * 3. Atualização segura de relatedArticleIds para reforço duplo.
 * 4. Gravação atômica no DynamoDB com histórico de revisão auditado (REVISION#slug).
 * 5. Notificação instantânea ao IndexNow.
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
 * Mapeamento completo das injeções de links internos por slug.
 */
export const INTERNAL_LINK_UPDATES = [
  // ==========================================
  // 1. OS 5 ARTIGOS CAMPEÕES (PILAR / STRIKING DISTANCE)
  // ==========================================
  {
    slug: 'curriculo-para-servicos-gerais',
    additionalRelatedIds: ['driver-resume', 'send-resume-by-whatsapp', 'older-worker-resume', 'self-employed-resume'],
    applyLinks: (blocks) => {
      // Cross-link para motorista
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-motorista')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Apoio operacional também pode ser experiência'));
        const insertAt = idx !== -1 ? idx + 2 : blocks.length - 3;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Profissionais que realizam transporte de materiais, pequenas entregas ou apoio com veículo próprio encontram em nosso guia de [currículo para motorista com CNH e EAR](/blog/curriculo-para-motorista) a formatação recomendada para destacar sua habilitação.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'como-enviar-curriculo-pelo-whatsapp',
    additionalRelatedIds: ['general-services-resume', 'older-worker-resume', 'self-employed-resume'],
    applyLinks: (blocks) => {
      // Cross-link para serviços gerais
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-servicos-gerais')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Modelos para copiar e adaptar a vagas operacionais e comércio'));
        const insertAt = idx !== -1 ? idx + 2 : 8;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Para quem busca oportunidades operacionais em condomínios, comércio e empresas de facilities, consulte também nosso [modelo de currículo para serviços gerais pronto](/blog/curriculo-para-servicos-gerais) com formatos que cabem em 1 página no celular.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-para-motorista',
    additionalRelatedIds: ['self-employed-resume', 'older-worker-resume', 'general-services-resume', 'send-resume-by-whatsapp'],
    applyLinks: (blocks) => {
      // Link para trabalho autônomo (fretes / aplicativos)
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && (b.text?.includes('Entregas') || b.text?.includes('Experiência') || b.text?.includes('Modelos')));
        const insertAt = idx !== -1 ? idx + 2 : 12;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Caso tenha trabalhado com fretes particulares, transporte de passageiros em aplicativos ou entregas autônomas, aprenda [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) para converter viagens e rotas em comprovação sólida de experiência.',
        });
      }
      // Link para 50+
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-profissionais-acima-de-50-anos')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && (b.text?.includes('Erros') || b.text?.includes('Checklist') || b.text?.includes('Resumo')));
        const insertAt = idx !== -1 ? idx : blocks.length - 2;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Condutores experientes com mais de 50 anos podem acessar nosso guia de [currículo para profissionais acima de 50 anos](/blog/curriculo-para-profissionais-acima-de-50-anos) com orientações para sintetizar uma longa trajetória ao volante.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-para-profissionais-acima-de-50-anos',
    additionalRelatedIds: ['driver-resume', 'send-resume-by-whatsapp', 'self-employed-resume', 'general-services-resume'],
    applyLinks: (blocks) => {
      // Link para motorista
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-motorista')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Mitos sobre Profissionais 50+'));
        const insertAt = idx !== -1 ? idx + 2 : blocks.length - 4;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Motoristas rodoviários, de aplicativo e operadores de transporte com décadas de volante podem conferir nosso [currículo para motorista com CNH e EAR](/blog/curriculo-para-motorista) com modelo que destaca prontuário limpo e cursos de transporte coletivo ou de cargas perigosas.',
        });
      }
      return blocks;
    },
  },

  // ==========================================
  // 2. ARTIGOS SATÉLITES DOADORES
  // ==========================================
  {
    slug: 'curriculo-auxiliar-logistica-estoque',
    additionalRelatedIds: ['general-services-resume', 'driver-resume', 'send-resume-by-whatsapp'],
    applyLinks: (blocks) => {
      // Injeta link para Serviços Gerais
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-servicos-gerais')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('O Método dos 4 Fluxos de Logística'));
        const insertAt = idx !== -1 ? idx + 2 : 12;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Em muitas operações de armazém e depósito, tarefas de conservação física, movimentação e organização de espaços andam juntas; se a sua rotina também inclui essas atribuições de apoio predial, confira nosso [modelo de currículo para serviços gerais pronto](/blog/curriculo-para-servicos-gerais) com exemplos de rotinas organizadas por tópicos.',
        });
      }
      // Injeta link para Motorista
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-motorista')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Tabela Oficial de CBO'));
        const insertAt = idx !== -1 ? idx + 2 : 9;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Se a sua rotina no armazém inclui manobras de veículos pesados, transferências de carga entre filiais ou entregas urbanas, veja nosso [modelo de currículo para motorista com CNH e EAR](/blog/curriculo-para-motorista) com requisitos de pontuação na carteira e cursos obrigatórios.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-cuidador-de-idosos',
    additionalRelatedIds: ['general-services-resume', 'send-resume-by-whatsapp', 'self-employed-resume'],
    applyLinks: (blocks) => {
      // Injeta link para Serviços Gerais
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-servicos-gerais')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Quatro áreas essenciais para organizar suas tarefas de cuidador'));
        const insertAt = idx !== -1 ? idx + 2 : 10;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Se além dos cuidados diretos você também foi responsável pela manutenção e organização geral da residência ou ambiente do assistido, consulte as orientações de [currículo para serviços gerais](/blog/curriculo-para-servicos-gerais) para valorizar tarefas de conservação e apoio diário.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-auxiliar-administrativo',
    additionalRelatedIds: ['general-services-resume', 'send-resume-by-whatsapp'],
    applyLinks: (blocks) => {
      // Injeta link para Serviços Gerais
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-servicos-gerais')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Como transformar tarefa genérica em experiência'));
        const insertAt = idx !== -1 ? idx + 2 : 15;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Para quem divide o atendimento de escritório com rotinas de organização física de almoxarifado ou apoio predial, veja nosso modelo de [currículo para serviços gerais](/blog/curriculo-para-servicos-gerais) focado em versatilidade prática.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-operador-de-caixa',
    additionalRelatedIds: ['general-services-resume', 'send-resume-by-whatsapp'],
    applyLinks: (blocks) => {
      // Injeta link para Serviços Gerais
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-servicos-gerais')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Supermercado, farmácia ou comércio'));
        const insertAt = idx !== -1 ? idx + 2 : 4;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Em mercados e comércios de bairro onde o operador também ajuda na organização do salão ou conservação do ponto de venda, consulte nosso guia de [currículo para serviços gerais](/blog/curriculo-para-servicos-gerais) para estruturar essas funções de apoio.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'como-passar-na-gupy-dicas-curriculo',
    additionalRelatedIds: ['send-resume-by-whatsapp', 'self-employed-resume', 'older-worker-resume'],
    applyLinks: (blocks) => {
      // Injeta link para WhatsApp
      if (!JSON.stringify(blocks).includes('/blog/como-enviar-curriculo-pelo-whatsapp')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Como alinhar termos da vaga'));
        const insertAt = idx !== -1 ? idx + 2 : 13;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Mesmo em processos que começam em plataformas automatizadas, muitos recrutadores entram em contato direto pelo celular; confira [como enviar currículo pelo WhatsApp](/blog/como-enviar-curriculo-pelo-whatsapp) com modelos curtos de mensagem para responder de forma profissional.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-para-eletricista',
    additionalRelatedIds: ['self-employed-resume', 'send-resume-by-whatsapp', 'general-services-resume'],
    applyLinks: (blocks) => {
      // Injeta link para Trabalho Autônomo
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Trabalho autônomo, obras e terceirizadas'));
        const insertAt = idx !== -1 ? idx + 2 : 46;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Para eletricistas que atuam com reformas particulares, instalações residenciais ou contratos pontuais sem vínculo CLT, veja nosso método completo de [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) para comprovar a carteira de clientes com total clareza.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-mecanico-tecnico-manutencao',
    additionalRelatedIds: ['self-employed-resume', 'driver-resume', 'send-resume-by-whatsapp'],
    applyLinks: (blocks) => {
      // Injeta link para Trabalho Autônomo
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Exemplos de experiência: mecânica industrial, automotiva e predial'));
        const insertAt = idx !== -1 ? idx + 2 : 19;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Mecânicos e técnicos que atenderam chamados por conta própria ou fizeram socorro veicular particular encontram em [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) o formato certo para comprovar clientes sem complicação.',
        });
      }
      // Injeta link para Motorista
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-motorista')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Como estruturar o currículo de manutenção'));
        const insertAt = idx !== -1 ? idx + 2 : 8;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Para técnicos e mecânicos de frotas comerciais que também realizam testes de rodagem e condução de veículos de carga, confira nosso [modelo de currículo para motorista](/blog/curriculo-para-motorista) com diretrizes para comprovar CNH profissional.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'resultados-no-curriculo-sem-numeros',
    additionalRelatedIds: ['self-employed-resume', 'general-services-resume'],
    applyLinks: (blocks) => {
      // Injeta link para Trabalho Autônomo
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Moeda 4: A Moeda da Autonomia e Confiança da Liderança'));
        const insertAt = idx !== -1 ? idx + 2 : 28;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Se os resultados qualitativos que você acumulou vieram de prestações de serviço informais ou projetos particulares, confira o guia de [bicos e trabalhos por conta própria no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) para apresentar seu histórico com valor de mercado.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-para-transicao-de-carreira',
    additionalRelatedIds: ['self-employed-resume', 'older-worker-resume', 'send-resume-by-whatsapp'],
    applyLinks: (blocks) => {
      // Injeta link para Trabalho Autônomo
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('O que são habilidades transferíveis e como destacá-las'));
        const insertAt = idx !== -1 ? idx + 2 : 6;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Quem usou períodos de transição para prestar consultorias pontuais ou iniciar um negócio próprio deve conferir o guia de [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) para validar as novas competências.',
        });
      }
      // Injeta link para 50+
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-profissionais-acima-de-50-anos')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Como estruturar o Objetivo Profissional na transição'));
        const insertAt = idx !== -1 ? idx + 2 : 9;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Profissionais com mais de 20 anos de bagagem que decidem mudar de área encontram no modelo de [currículo para profissionais acima de 50 anos](/blog/curriculo-para-profissionais-acima-de-50-anos) uma estrutura enxuta de 1 página focada nas competências mais relevantes.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'como-escolher-palavras-chave-da-vaga',
    additionalRelatedIds: ['self-employed-resume', 'send-resume-by-whatsapp'],
    applyLinks: (blocks) => {
      // Injeta link para Trabalho Autônomo
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Tabela prática de substituição'));
        const insertAt = idx !== -1 ? idx + 2 : 12;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Para quem desempenhou atividades como MEI ou prestador terceirizado, veja as palavras certas de [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) para passar na triagem inicial.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'como-usar-o-linkedin-para-ser-encontrado-por-recrutadores-e-headhunters',
    additionalRelatedIds: ['self-employed-resume', 'older-worker-resume'],
    applyLinks: (blocks) => {
      // Injeta link para Trabalho Autônomo
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('O algoritmo de busca do LinkedIn'));
        const insertAt = idx !== -1 ? idx + 2 : 6;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Se o seu perfil profissional é construído sobre projetos freelance ou consultorias independentes, aprenda [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) e espelhe essas entregas no seu resumo.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'como-encontrar-emprego-rapido-5-estrategias-para-acelerar-sua-busca',
    additionalRelatedIds: ['self-employed-resume', 'older-worker-resume', 'general-services-resume', 'send-resume-by-whatsapp'],
    applyLinks: (blocks) => {
      // Injeta link para Trabalho Autônomo
      if (!JSON.stringify(blocks).includes('/blog/como-colocar-trabalho-autonomo-no-curriculo')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Estratégia 1: Prepare um currículo claro'));
        const insertAt = idx !== -1 ? idx + 2 : 8;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Enquanto busca uma colocação formal, serviços pontuais e bicos geram renda e mantêm seu histórico aquecido; veja [como colocar trabalho autônomo no currículo](/blog/como-colocar-trabalho-autonomo-no-curriculo) sem desvalorizar sua experiência.',
        });
      }
      // Injeta link para 50+
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-profissionais-acima-de-50-anos')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Estratégia 2: Diversifique os canais'));
        const insertAt = idx !== -1 ? idx + 2 : 14;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Candidatos maduros com vasta bagagem devem adotar um formato objetivo: confira nosso guia de [currículo para profissionais acima de 50 anos](/blog/curriculo-para-profissionais-acima-de-50-anos) com técnicas para acelerar o retorno ao mercado.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'como-explicar-lacuna-no-curriculo',
    additionalRelatedIds: ['older-worker-resume', 'self-employed-resume'],
    applyLinks: (blocks) => {
      // Injeta link para 50+
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-profissionais-acima-de-50-anos')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('5 situações reais da vida e como falar sobre elas'));
        const insertAt = idx !== -1 ? idx + 2 : 8;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Trabalhadores maduros que passaram por períodos de pausa prolongada ou retorno após aposentadoria ativa podem seguir o roteiro de [currículo para profissionais acima de 50 anos](/blog/curriculo-para-profissionais-acima-de-50-anos) com técnicas para valorizar a maturidade profissional.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'curriculo-para-voltar-ao-mercado-de-trabalho',
    additionalRelatedIds: ['older-worker-resume', 'send-resume-by-whatsapp', 'self-employed-resume'],
    applyLinks: (blocks) => {
      // Injeta link para 50+
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-profissionais-acima-de-50-anos')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Experiência anterior ainda importa'));
        const insertAt = idx !== -1 ? idx + 2 : 16;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Se você tem mais de cinco décadas de vida e busca uma recolocação segura, consulte nosso [modelo de currículo 50+](/blog/curriculo-para-profissionais-acima-de-50-anos) com diagramação moderna que passa com facilidade nos filtros de triagem.',
        });
      }
      return blocks;
    },
  },
  {
    slug: 'guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt',
    additionalRelatedIds: ['older-worker-resume', 'self-employed-resume'],
    applyLinks: (blocks) => {
      // Injeta link para 50+
      if (!JSON.stringify(blocks).includes('/blog/curriculo-para-profissionais-acima-de-50-anos')) {
        const idx = blocks.findIndex(b => b.type === 'heading' && b.text?.includes('Tabela consolidada'));
        const insertAt = idx !== -1 ? idx + 2 : blocks.length - 3;
        blocks.splice(insertAt, 0, {
          type: 'paragraph',
          content: 'Ao encerrar um longo ciclo de mais de dez ou quinze anos na mesma empresa, veja como atualizar seu documento com o guia de [currículo para profissionais acima de 50 anos](/blog/curriculo-para-profissionais-acima-de-50-anos).',
        });
      }
      return blocks;
    },
  },
];

async function main() {
  console.log('🚀 Iniciando Execução da Frente 1: Linkagem Interna "Escada" no DynamoDB...\n');

  if (!isDynamoConfigured()) {
    console.error('❌ DynamoDB não está configurado localmente.');
    process.exit(1);
  }

  const updatedUrls = [];
  let updatedCount = 0;

  for (const update of INTERNAL_LINK_UPDATES) {
    const { slug, additionalRelatedIds, applyLinks } = update;
    console.log(`📄 Analisando: /blog/${slug}`);

    const existing = await getArticleFromDynamo(slug);
    if (!existing) {
      console.error(`   ⚠️ Artigo não encontrado no DynamoDB: ${slug}`);
      continue;
    }

    const originalBlocksJson = JSON.stringify(existing.contentBlocks || []);
    let blocks = Array.isArray(existing.contentBlocks) ? JSON.parse(originalBlocksJson) : [];
    
    if (applyLinks) {
      blocks = applyLinks(blocks);
    }

    const newBlocksJson = JSON.stringify(blocks);
    const currentRelated = Array.isArray(existing.relatedArticleIds) ? existing.relatedArticleIds : [];
    const mergedRelated = Array.from(new Set([...currentRelated, ...(additionalRelatedIds || [])]));

    const hasBlockChanges = originalBlocksJson !== newBlocksJson;
    const hasRelatedChanges = currentRelated.length !== mergedRelated.length ||
      mergedRelated.some((id, i) => currentRelated[i] !== id);

    if (!hasBlockChanges && !hasRelatedChanges) {
      console.log(`   ℹ️ Nenhuma alteração necessária (links e related IDs já aplicados).`);
      continue;
    }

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
    console.log(`   ✅ Artigo atualizado no DynamoDB (${blocks.length} blocos, ${mergedRelated.length} related IDs).`);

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
      changeSummary: `Frente 1: Injeção de linkagem interna "Escada" contextual e sincronização de relatedArticleIds para canalização de PageRank aos 5 Campeões.`,
    });
    console.log(`   ✅ Revisão auditada #${nextRevisionNumber} gravada no DynamoDB.`);

    updatedUrls.push(`https://applin.com.br/blog/${slug}`);
    updatedCount++;
  }

  console.log(`\n======================================================`);
  console.log(`🎉 Sucesso! ${updatedCount} artigos foram atualizados com a Linkagem Escada.`);
  console.log(`======================================================\n`);

  if (updatedUrls.length > 0) {
    // 3. Notificar IndexNow para as URLs atualizadas
    console.log(`📡 Notificando IndexNow com as ${updatedUrls.length} URLs atualizadas...`);
    try {
      const indexNowRes = await notifyIndexNow(updatedUrls);
      console.log(`   ${indexNowRes.success ? '✅' : '⚠️'} IndexNow: ${indexNowRes.message} (status: ${indexNowRes.status})`);
    } catch (err) {
      console.error(`   ⚠️ Erro ao notificar IndexNow:`, err.message);
    }
  }
}

main().catch((err) => {
  console.error('❌ Falha fatal ao executar script:', err);
  process.exit(1);
});

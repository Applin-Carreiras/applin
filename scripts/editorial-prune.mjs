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

const {
  getArticleFromDynamo,
  saveArticleToDynamo,
  listArticlesFromDynamo,
  isDynamoConfigured
} = await import('../src/lib/db/dynamo.ts');
const { isS3Configured } = await import('../src/lib/aws/s3.ts');
const {
  publishArticleToCdn,
  removeArticleFromCdn,
} = await import('../src/lib/editorial/cdnStore.ts');

export const PRUNED_SLUGS = [
  "curriculo-para-programador-junior",
  "curriculo-estagio-tecnologia",
  "curriculo-para-estagio-como-fazer",
  "como-fazer-curriculo-para-jovem-aprendiz-sem-experiencia",
  "curriculo-primeiro-emprego-sem-experiencia",
  "como-fazer-curriculo-em-ingles",
  "jovens-profissionais-carreiras-ia-prova",
  "inteligencia-de-ensaio-como-gemeos-digitais-e-ia-estao-redefinindo-a-resiliencia",
  "vagas-ia-disparam-contratacao",
  "ilusao-de-competencia-ia-erosao-de-habilidades",
  "gerentes-nivel-medio-cortados-ia-dados",
  "fatores-criticos-de-sucesso-fcs-o-que-sao-e-como-definir",
  "gestores-saude-mental-equipe-52-por-cento",
  "felicidade-no-trabalho-nao-e-premio-e-combustivel-o-que-a-ciencia-diz-sobre-bem-estar-gestores-e-desempenho-na-sua-carreira",
  "fim-da-geracao-workaholic",
  "confianca-no-trabalho-menor-nivel-historia",
  "alcolumbre-inicia-discussao-pec-fim-escala-6x1-senado",
  "trabalhar-feriado-12-de-outubro-direitos-emenda",
  "superou-a-carreira-ou-precisa-de-ajustes",
  "golpe-do-falso-recrutador-fraudes-caras-envolvendo-curriculo-miram-profissionais",
  "como-negociar-aumento-de-salario-usando-o-chatgpt-veja-dicas-e-estrategias",
  "como-usar-inteligencia-artificial-para-treinar-entrevistas-de-emprego",
  "candidatos-ia-fraudam-processos-seletivos-saiba-identificar",
  "guerra-algoritmos-ia-recrutamento",
  "linkedin-atualiza-bot-contratacao-ia",
  "skills-first-contratacao-habilidades",
  "nova-lei-de-afastamento-do-trabalho-mudancas-e-como-adequar-sua-empresa",
  "inss-vai-pagar-afastamento-para-vitimas-de-violencia-domestica-veja-quem-tem-direito-e-como-pedir"
];

const PRUNED_SET = new Set(PRUNED_SLUGS);

const LINK_REPLACEMENTS = [
  {
    regex: /\[([^\]]*?)(?:tecnologia|estágio|júnior)[^\]]*?\]\(\/blog\/curriculo-(?:estagio-tecnologia|para-programador-junior)\)/gi,
    replacement: "[guia completo de currículo ATS](/blog/curriculo-ats-o-que-e)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/curriculo-estagio-tecnologia\)/g,
    replacement: "[guia completo de currículo simples pronto](/blog/curriculo-simples-pronto)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/curriculo-para-programador-junior\)/g,
    replacement: "[guia para porteiro](/blog/curriculo-para-porteiro)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/como-usar-inteligencia-artificial-para-treinar-entrevistas-de-emprego\)/g,
    replacement: "[como responder perguntas na entrevista com método STAR](/blog/perguntas-comportamentais-entrevista-metodo-star)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/linkedin-atualiza-bot-contratacao-ia\)/g,
    replacement: "[estratégias práticas para ser encontrado no LinkedIn](/blog/como-usar-o-linkedin-para-ser-encontrado-por-recrutadores-e-headhunters)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/nova-lei-de-afastamento-do-trabalho-mudancas-e-como-adequar-sua-empresa\)/g,
    replacement: "[guia de direitos e cálculo de rescisão CLT](/blog/guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/inss-vai-pagar-afastamento-para-vitimas-de-violencia-domestica-veja-quem-tem-direito-e-como-pedir\)/g,
    replacement: "[direitos trabalhistas e rescisão CLT](/blog/guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/trabalhar-feriado-12-de-outubro-direitos-emenda\)/g,
    replacement: "[direitos trabalhistas e prazos da CLT](/blog/guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/vagas-ia-disparam-contratacao\)/g,
    replacement: "[profissão que mais cresceu com a IA](/blog/profissao-que-mais-cresceu-com-ia-eletricistas)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/skills-first-contratacao-habilidades\)/g,
    replacement: "[como estruturar a seção de habilidades no currículo](/blog/como-estruturar-a-secao-de-habilidades-no-curriculo-para-passar-no-ats)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/candidatos-ia-fraudam-processos-seletivos-saiba-identificar\)/g,
    replacement: "[entrevistas em vídeo por inteligência artificial](/blog/entrevistas-video-ia-processos-seletivos)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/jovens-profissionais-carreiras-ia-prova\)/g,
    replacement: "[o que os dados mostram sobre o futuro do trabalho](/blog/ia-vai-substituir-empregos-o-que-os-dados-mostram-e-como-se-preparar-para-o-futuro-do-trabalho)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/como-negociar-aumento-de-salario-usando-o-chatgpt-veja-dicas-e-estrategias\)/g,
    replacement: "[como usar inteligência artificial para currículo](/blog/curriculo-com-ia)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/superou-a-carreira-ou-precisa-de-ajustes\)/g,
    replacement: "[currículo para transição de carreira](/blog/curriculo-para-transicao-de-carreira)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/como-fazer-curriculo-em-ingles\)/g,
    replacement: "[modelo de currículo simples pronto](/blog/curriculo-simples-pronto)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/golpe-do-falso-recrutador-fraudes-caras-envolvendo-curriculo-miram-profissionais\)/g,
    replacement: "[cuidados essenciais ao enviar currículo pelo WhatsApp](/blog/como-enviar-curriculo-pelo-whatsapp)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/guerra-algoritmos-ia-recrutamento\)/g,
    replacement: "[como passar na Gupy com mais aderência](/blog/como-passar-na-gupy-dicas-curriculo)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/fatores-criticos-de-sucesso-fcs-o-que-sao-e-como-definir\)/g,
    replacement: "[como passar na triagem da Gupy](/blog/como-passar-na-gupy-dicas-curriculo)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/curriculo-para-estagio-como-fazer\)/g,
    replacement: "[currículo para voltar ao mercado de trabalho](/blog/curriculo-para-voltar-ao-mercado-de-trabalho)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/como-fazer-curriculo-para-jovem-aprendiz-sem-experiencia\)/g,
    replacement: "[currículo simples pronto para preencher](/blog/curriculo-simples-pronto)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/curriculo-primeiro-emprego-sem-experiencia\)/g,
    replacement: "[currículo simples pronto para preencher](/blog/curriculo-simples-pronto)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/inteligencia-de-ensaio-como-gemeos-digitais-e-ia-estao-redefinindo-a-resiliencia\)/g,
    replacement: "[currículo com inteligência artificial](/blog/curriculo-com-ia)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/ilusao-de-competencia-ia-erosao-de-habilidades\)/g,
    replacement: "[uso de IA para currículo sem inventar dados](/blog/curriculo-com-ia)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/gerentes-nivel-medio-cortados-ia-dados\)/g,
    replacement: "[impacto da IA no futuro do trabalho](/blog/ia-vai-substituir-empregos-o-que-os-dados-mostram-e-como-se-preparar-para-o-futuro-do-trabalho)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/gestores-saude-mental-equipe-52-por-cento\)/g,
    replacement: "[cuidados com comunicação no ambiente de trabalho](/blog/6-frases-que-parecem-educadas-mas-podem-prejudicar-sua-imagem-no-trabalho)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/felicidade-no-trabalho-nao-e-premio-e-combustivel-o-que-a-ciencia-diz-sobre-bem-estar-gestores-e-desempenho-na-sua-carreira\)/g,
    replacement: "[estratégias de postura profissional](/blog/6-frases-que-parecem-educadas-mas-podem-prejudicar-sua-imagem-no-trabalho)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/fim-da-geracao-workaholic\)/g,
    replacement: "[direitos trabalhistas e rescisão](/blog/guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/confianca-no-trabalho-menor-nivel-historia\)/g,
    replacement: "[estratégias para acelerar a recolocação](/blog/como-encontrar-emprego-rapido-5-estrategias-para-acelerar-sua-busca)"
  },
  {
    regex: /\[([^\]]+)\]\(\/blog\/alcolumbre-inicia-discussao-pec-fim-escala-6x1-senado\)/g,
    replacement: "[legislação trabalhista e rescisão CLT](/blog/guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt)"
  }
];

function sanitizeString(str) {
  if (typeof str !== 'string') return str;
  let res = str;
  for (const { regex, replacement } of LINK_REPLACEMENTS) {
    res = res.replace(regex, replacement);
  }
  return res;
}

function sanitizeBlock(block) {
  if (!block || typeof block !== 'object') return block;
  const clone = { ...block };
  if (typeof clone.content === 'string') {
    clone.content = sanitizeString(clone.content);
  }
  if (typeof clone.text === 'string') {
    clone.text = sanitizeString(clone.text);
  }
  if (Array.isArray(clone.items)) {
    clone.items = clone.items.map(sanitizeString);
  }
  if (Array.isArray(clone.rows)) {
    clone.rows = clone.rows.map((row) => Array.isArray(row) ? row.map(sanitizeString) : row);
  }
  return clone;
}

async function main() {
  if (!isDynamoConfigured()) {
    console.error('DynamoDB não está configurado.');
    process.exit(1);
  }

  console.log(`\n✂️  Iniciando Poda Editorial de 28 Artigos (Issue #147)...`);
  const now = new Date().toISOString();

  // 1. Arquivar os 28 artigos no DynamoDB
  console.log(`\n📦 1. Arquivando 28 artigos no DynamoDB (status: archived)...`);
  let archivedCount = 0;
  for (const slug of PRUNED_SLUGS) {
    const art = await getArticleFromDynamo(slug);
    if (!art) {
      console.warn(`   ⚠️ Artigo '${slug}' não encontrado no DynamoDB.`);
      continue;
    }
    art.status = 'archived';
    art.updatedAt = now;
    await saveArticleToDynamo(art);
    if (isS3Configured()) {
      await removeArticleFromCdn(slug, { purgeCloudflare: false }).catch(() => {});
    }
    archivedCount++;
    console.log(`   ✅ [${archivedCount}/28] Arquivado: ${slug}`);
  }

  // 2. Higienizar os artigos restantes (45 artigos)
  console.log(`\n🧹 2. Higienizando artigos restantes (removendo links e related para artigos podados)...`);
  const allArticles = await listArticlesFromDynamo({ limit: 100 });
  const remaining = allArticles.filter((a) => !PRUNED_SET.has(a.slug));

  let sanitizedCount = 0;
  for (const art of remaining) {
    let modified = false;

    // Higienizar relatedArticleIds
    if (Array.isArray(art.relatedArticleIds)) {
      const filtered = art.relatedArticleIds.filter((id) => !PRUNED_SET.has(id));
      if (filtered.length !== art.relatedArticleIds.length) {
        art.relatedArticleIds = filtered;
        modified = true;
      }
    }

    // Higienizar contentBlocks
    if (Array.isArray(art.contentBlocks)) {
      const originalStr = JSON.stringify(art.contentBlocks);
      const sanitizedBlocks = art.contentBlocks.map(sanitizeBlock);
      const newStr = JSON.stringify(sanitizedBlocks);
      if (originalStr !== newStr) {
        art.contentBlocks = sanitizedBlocks;
        modified = true;
      }
    }

    if (modified) {
      art.updatedAt = now;
      await saveArticleToDynamo(art);
      if (isS3Configured() && art.status === 'published') {
        await publishArticleToCdn(art, { saveRevision: true, purgeCloudflare: false }).catch(() => {});
      }
      sanitizedCount++;
      console.log(`   ✨ Artigo higienizado no DynamoDB: ${art.slug}`);
    }
  }

  console.log(`\n🎉 Concluído com sucesso!`);
  console.log(`   - Artigos arquivados: ${archivedCount}`);
  console.log(`   - Artigos restantes higienizados: ${sanitizedCount}`);
}

main().catch((err) => {
  console.error('Erro na execução do script:', err);
  process.exit(1);
});

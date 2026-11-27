#!/usr/bin/env node
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

function parseArgs() {
  const args = process.argv.slice(2);
  let slug = '';
  let title = '';
  let cluster = 'carreira';
  let category = 'Carreira & Nichos';
  let outPath = '';

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--title' && args[i + 1]) {
      title = args[++i];
    } else if (arg === '--cluster' && args[i + 1]) {
      cluster = args[++i];
    } else if (arg === '--category' && args[i + 1]) {
      category = args[++i];
    } else if (arg === '--out' && args[i + 1]) {
      outPath = args[++i];
    } else if (!arg.startsWith('-') && !slug) {
      slug = arg;
    }
  }

  return {
    slug: slug.trim().toLowerCase(),
    title: title.trim(),
    cluster: cluster.trim(),
    category: category.trim(),
    outPath: outPath.trim(),
  };
}

function buildNewsTemplate({ slug, title, cluster, category }) {
  const now = new Date().toISOString();
  const factDate = now.slice(0, 10);
  const resolvedTitle = title || `Atualização prática: ${slug.replace(/-/g, ' ')}`;
  const seoTitle = resolvedTitle.slice(0, 60);

  return {
    slug,
    type: 'news',
    status: 'draft',
    locale: 'pt-BR',
    title: resolvedTitle,
    seoTitle,
    description: `${resolvedTitle}. Entenda o que muda na prática para trabalhadores, salários, direitos e prazos oficiais no Brasil.`.slice(0, 155),
    excerpt: `${resolvedTitle}. Confira os novos valores, quem tem direito, prazos oficiais e como calcular o impacto no seu orçamento mensal.`,
    heroAnswer:
      `${resolvedTitle} traz mudanças diretas para trabalhadores com carteira assinada, autônomos e segurados no Brasil. ` +
      `Nesta reportagem objetiva você confere os novos valores oficiais, os critérios de elegibilidade, as datas de vigência divulgadas pelos órgãos competentes e como acompanhar os próximos passos sem complicação.`,
    primaryQuestion: `O que muda com ${resolvedTitle.toLowerCase()}?`,
    category,
    cluster,
    searchIntent: 'informational',
    contentRole: 'satellite',
    readingTime: '3 min',
    authorName: 'Genildo Burgos',
    factDate,
    publishedAt: now,
    primaryKeyword: slug.replace(/-/g, ' '),
    secondaryKeywords: ['direitos trabalhistas', 'mercado de trabalho', 'regras oficiais'],
    tags: [cluster, 'clt', 'mercado-de-trabalho', 'direitos-trabalhistas'],
    media: {
      coverAlt: `Ilustração editorial sobre ${resolvedTitle}`,
      photographer: 'Agência Brasil',
      provider: 'Agência Brasil',
      sourcePageUrl: 'https://agenciabrasil.ebc.com.br/',
    },
    sources: [
      {
        title: 'Ministério do Trabalho e Emprego (MTE)',
        publisher: 'Governo Federal',
        url: 'https://www.gov.br/trabalho-e-emprego/pt-br',
        isPrimary: true,
      },
    ],
    contentBlocks: [
      {
        type: 'paragraph',
        content:
          `${resolvedTitle} passa a valer com novas regras divulgadas oficialmente pelos órgãos públicos responsáveis pelo acompanhamento do mercado de trabalho e dos benefícios sociais no Brasil. ` +
          `A medida afeta diretamente trabalhadores formais sob o regime da Consolidação das Leis do Trabalho (CLT), profissionais autônomos que contribuem regularmente e candidatos que buscam recolocação em processos seletivos em todo o país. ` +
          `Compreender exatamente o que entra em vigor evita erros no planejamento financeiro familiar e garante que nenhum prazo importante seja perdido ao longo do calendário oficial de pagamentos e atualizações.`,
      },
      {
        type: 'heading',
        level: 2,
        text: 'O que muda na prática para o trabalhador',
      },
      {
        type: 'paragraph',
        content:
          `Na prática, a atualização define novos parâmetros para cálculo de benefícios, descontos em folha de pagamento e critérios de acesso a programas vinculados ao Ministério do Trabalho e Emprego e à Previdência Social. ` +
          `Empresas e departamentos de recursos humanos precisam adequar sistemas de folha e registros cadastrais para refletir os novos percentuais e valores de referência divulgados em nota técnica oficial. ` +
          `Para o trabalhador, a principal recomendação é conferir o demonstrativo de pagamento mensal, conhecido como holerite, e validar se os valores depositados e recolhidos acompanham a tabela vigente.`,
      },
      {
        type: 'list',
        style: 'bullet',
        items: [
          'Confira o demonstrativo mensal de pagamento para validar descontos e depósitos obrigatórios.',
          'Verifique as datas oficiais de vigência e o calendário de liberação nos canais do governo federal.',
          'Mantenha os dados cadastrais atualizados na Carteira de Trabalho Digital e no portal Gov.br.',
          'Guarde comprovantes de pagamento e comunicados da empresa para eventual conferência futura.',
        ],
      },
      {
        type: 'heading',
        level: 2,
        text: 'Quem tem direito e quais são os prazos oficiais',
      },
      {
        type: 'paragraph',
        content:
          `Os critérios de atendimento seguem as normas publicadas no Diário Oficial da União e nos portais institucionais responsáveis pela operacionalização dos benefícios trabalhistas. ` +
          `Trabalhadores com vínculo ativo, segurados que mantêm contribuições em dia e profissionais que atendem aos requisitos mínimos de tempo de serviço ou faixa de renda devem acompanhar as atualizações diretamente pelos aplicativos oficiais, evitando intermediários ou links não verificados enviados por mensagens. ` +
          `Em caso de divergência nos valores apresentados ou atraso no processamento, o primeiro passo é solicitar esclarecimento ao setor de recursos humanos da empresa ou registrar atendimento nos canais oficiais do governo federal, como o aplicativo Meu INSS, o portal Emprega Brasil ou a central telefônica Alô Trabalho pelo número 158.`,
      },
      {
        type: 'heading',
        level: 2,
        text: 'Como calcular seu cenário e atualizar seu currículo',
      },
      {
        type: 'paragraph',
        content:
          `Além de acompanhar as mudanças na legislação e nos benefícios, quem está avaliando novas oportunidades ou comparando propostas de emprego pode simular os valores líquidos diretamente na nossa [Calculadora de Salário Líquido CLT](/ferramentas/calculadora-salario-liquido-clt) para visualizar descontos e ganhos reais antes de aceitar uma vaga. ` +
          `Caso esteja se preparando para voltar ao mercado de trabalho ou buscar uma posição com melhor remuneração, vale revisar também o nosso guia completo sobre [como fazer um currículo adaptado aos sistemas de triagem](/blog/guia-completo-curriculo-ats) para aumentar suas chances nas entrevistas de seleção.`,
      },
    ],
  };
}

function main() {
  const { slug, title, cluster, category, outPath } = parseArgs();

  if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    console.error('❌ Informe um slug válido em kebab-case.');
    console.log('Uso: npm run news:new -- <slug-da-noticia> [--title "Título da notícia"] [--cluster carreira]');
    process.exit(1);
  }

  const targetPath = outPath
    ? path.isAbsolute(outPath)
      ? outPath
      : path.resolve(projectRoot, outPath)
    : path.join(projectRoot, '.tmp', 'noticias', `${slug}.json`);

  if (existsSync(targetPath)) {
    console.error(`❌ Arquivo já existe: ${targetPath}`);
    process.exit(1);
  }

  mkdirSync(path.dirname(targetPath), { recursive: true });
  const payload = buildNewsTemplate({ slug, title, cluster, category });
  writeFileSync(targetPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');

  console.log(`\n📰 Rascunho de notícia criado: ${targetPath}`);
  console.log('Próximos passos:');
  console.log(`  1. Edite o JSON com os dados factuais da notícia (450–750 palavras)`);
  console.log(`  2. Valide localmente: npm run news:validate -- ${path.relative(projectRoot, targetPath)}`);
  console.log(`  3. Suba a capa:       npm run blog:upload-cover -- --slug ${slug} --url "<url>" --alt "..." --photographer "..." --provider "..." --source-url "..."`);
  console.log(`  4. Salve/publique:    npm run news:save -- ${path.relative(projectRoot, targetPath)} --publish\n`);
}

main();

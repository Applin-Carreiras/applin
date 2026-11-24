import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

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

const { getArticleFromDynamo } = await import('../src/lib/db/dynamo.ts');

function renderBlocksToMarkdown(blocks) {
  if (!blocks || !Array.isArray(blocks)) return '';
  return blocks.map(b => {
    switch (b.type) {
      case 'heading':
        return `\n${'#'.repeat(b.level || 2)} ${b.text}\n`;
      case 'paragraph':
        return `\n${b.content || b.text || ''}\n`;
      case 'list':
      case 'checklist':
        return `\n${b.items ? b.items.map((i, idx) => b.ordered ? `${idx + 1}. ${i}` : `- ${i}`).join('\n') : ''}\n`;
      case 'callout':
        return `\n> **${b.variant === 'warning' ? 'Atenção' : 'Importante'}:** ${b.text || b.content || ''}\n`;
      case 'example_box':
        const exTitle = b.title ? `### Exemplo: ${b.title}\n\n` : '';
        const exParas = b.paragraphs ? b.paragraphs.map(p => `> ${p}`).join('\n>\n') : '';
        return `\n${exTitle}${exParas}\n`;
      case 'comparison_table':
        if (!b.rows || b.rows.length === 0) return '';
        const header = `| Critério | Recomendado | A Evitar |\n| :--- | :--- | :--- |\n`;
        const rows = b.rows.map(r => `| **${r.label}** | ${r.recommended} | ${r.avoid} |`).join('\n');
        return `\n${header}${rows}\n`;
      case 'faq':
        return `\n### ${b.question}\n${b.answer}\n`;
      default:
        return b.content || b.text ? `\n${b.content || b.text}\n` : '';
    }
  }).join('\n');
}

const targets = [
  {
    slug: 'curriculo-com-ia',
    title: 'Currículo com Inteligência Artificial: Como Usar com Segurança e Sem Erros',
    num: '01'
  },
  {
    slug: 'como-usar-o-linkedin-para-ser-encontrado-por-recrutadores-e-headhunters',
    title: 'Perfil no LinkedIn: 3 Modelos para Ser Encontrado por Recrutadores',
    num: '02'
  },
  {
    slug: 'transicao-de-carreira-aos-40-anos-passo-a-passo',
    title: 'Transição de Carreira aos 40 Anos: Guia Prático em 7 Passos',
    num: '03'
  }
];

mkdirSync(path.join(projectRoot, 'documents', 'medium-batch'), { recursive: true });

for (const target of targets) {
  console.log(`Buscando ${target.slug} no DynamoDB...`);
  const record = await getArticleFromDynamo(target.slug);
  if (!record) {
    console.log(`Artigo ${target.slug} não encontrado no DynamoDB`);
    continue;
  }
  
  const blocks = record.contentBlocks || [];
  const md = renderBlocksToMarkdown(blocks);
  
  const header = `# ${target.title}\n\n` +
    `> **Canonical URL (Obrigatório no Medium):** \`https://applin.com.br/blog/${target.slug}\`  \n` +
    `> **Autor:** Genildo Burgos (@genildob • https://medium.com/@genildob)  \n` +
    `> **Publicação Oficial:** Applin Carreiras (https://applin.com.br)  \n\n` +
    `---\n\n`;

  const footer = `\n\n---\n\n` +
    `*Artigo publicado originalmente no [Applin Carreiras](https://applin.com.br/blog/${target.slug}). Para acessar o acervo completo de guias práticos, modelos de currículo abertos e análises de mercado, visite [applin.com.br](https://applin.com.br).*`;

  const finalContent = header + md + footer;
  const outPath = path.join(projectRoot, 'documents', 'medium-batch', `artigo-${target.num}-${target.slug}.md`);
  writeFileSync(outPath, finalContent, 'utf8');
  console.log(`✅ Salvo com sucesso: ${outPath} (${blocks.length} blocos, ${finalContent.length} caracteres)`);
}

import fs from 'fs';
import { execSync } from 'child_process';

const CRM_FILE_ID = '1sQijAbgxVEurWrLGzRpppxFKnOJ8Jm1IIaeE3mHkBpI';

const headers = [
  'Data Mapeada',
  'Domínio Alvo',
  'Tipo de Alvo',
  'Autoridade (DR)',
  'URL da Página Alvo',
  'URL Quebrada / Referência',
  'Texto Âncora / Contexto',
  'Artigo Sugerido do Applin',
  'Contato / E-mail Responsável',
  'Status',
  'Data do Último Contato',
  'Follow-up Previsto',
  'Notas & Resumo'
];

const rows = [
  [
    '2026-11-06',
    'rhportal.com.br',
    'Broken Link (404)',
    '50',
    'https://rhportal.com.br/noticias/carreira/experiencia-internacional/',
    'onlinecurriculo.com/resumo-profissional-do-curriculo/',
    'resumo profissional',
    'https://applin.com.br/blog/como-resumir-muita-experiencia-no-curriculo',
    'contato@rhportal.com.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'E-mail de outreach enviado via Gmail (gnldburgos@gmail.com). Proposta de substituição do link quebrado pelo guia do Applin. Aguardando retorno da redação.'
  ],
  [
    '2026-11-06',
    'portoenoticias.com.br',
    'Broken Link (404)',
    '37',
    'https://portoenoticias.com.br/curriculo-em-word/',
    'onlinecurriculo.com/curriculo-em-word/',
    'E não custa nada manter uma versão do currículo em Word',
    'https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp',
    'contato@portoenoticias.com.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'E-mail de outreach enviado via Gmail (gnldburgos@gmail.com). Sugestão de atualização do link inativo para o guia de formatos e WhatsApp do Applin.'
  ],
  [
    '2026-11-06',
    'novaesperanca.pr.gov.br',
    'Agência do Trabalhador (.gov.br)',
    '45',
    'https://novaesperanca.pr.gov.br/agencia_do_trabalhador',
    'Links comerciais pagos',
    'orientação para elaboração de currículo',
    'https://applin.com.br/blog/curriculo-para-voltar-ao-mercado-de-trabalho',
    'ouvidoria@novaesperanca.pr.gov.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'E-mail institucional enviado via Gmail (gnldburgos@gmail.com). Apresentação do Applin como recurso 100% gratuito de apoio aos munícipes e trabalhadores desempregados.'
  ],
  [
    '2026-11-06',
    'quintana.sp.gov.br',
    'Órgão Público (.gov.br)',
    '42',
    'https://quintana.sp.gov.br',
    'geradordecurriculo.com.br',
    'modelos de currículo',
    'https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp',
    'atendimento@quintana.sp.gov.br',
    'Identificado',
    '',
    '',
    'Prefeitura com dezenas de links para geradores comerciais. Próximo alvo da esteira de prospecção.'
  ],
  [
    '2026-11-06',
    'napratica.org.br',
    'Portal de Educação/Carreira',
    '51',
    'https://napratica.org.br/noticias/curriculo-online',
    'Curadoria de ferramentas',
    'curadoria e tutoriais',
    'https://applin.com.br/blog/curriculo-com-ia',
    'contato@napratica.org.br',
    'Identificado',
    '',
    '',
    'Fundação Estudar (Na Prática): sugestão de inclusão do Applin na curadoria de ferramentas e guias gratuitos.'
  ]
];

function escapeCsv(val) {
  if (val.includes(',') || val.includes('"') || val.includes('\n')) {
    return '"' + val.replace(/"/g, '""') + '"';
  }
  return val;
}

const csvContent = '\uFEFF' + [
  headers.map(escapeCsv).join(','),
  ...rows.map(r => r.map(escapeCsv).join(','))
].join('\r\n');

const tempPath = './Applin - Backlinks & Outreach CRM.csv';
fs.writeFileSync(tempPath, csvContent, 'utf8');

console.log('Sincronizando planilha no Google Drive...');
try {
  execSync(`gdrive mutate update ${CRM_FILE_ID} "${tempPath}"`, { stdio: 'inherit' });
  console.log('✅ Google Sheets CRM atualizado com sucesso no Google Drive!');
} catch (e) {
  console.error('Erro ao atualizar no Drive:', e.message);
} finally {
  if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
}

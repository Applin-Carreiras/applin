import fs from 'fs';
import { execSync } from 'child_process';

const CRM_FILE_ID = '1sQijAbgxVEurWrLGzRpppxFKnOJ8Jm1IIaeE3mHkBpI';

const headers = [
  'Data Mapeada',
  'Lote',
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
  // LOTE 1 (DISPARADOS EM 06/11/2026)
  [
    '2026-11-06',
    'Lote 1',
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
    'E-mail de outreach enviado via Gmail (gnldburgos@gmail.com). Proposta de substituição do 404 pelo guia do Applin. Aguardando retorno da redação.'
  ],
  [
    '2026-11-06',
    'Lote 1',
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
    'Lote 1',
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

  // LOTE 2 (DISPARADOS EM 06/11/2026)
  [
    '2026-11-06',
    'Lote 2',
    'quintana.sp.gov.br',
    'Órgão Público (.gov.br)',
    '42',
    'https://quintana.sp.gov.br',
    'geradordecurriculo.com.br',
    'modelos de currículo para munícipes',
    'https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp',
    'ouvidoria@quintana.sp.gov.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b234a3a7ee9be). Apresentação do Applin como ferramenta gratuita para os cidadãos de Quintana/SP.'
  ],
  [
    '2026-11-06',
    'Lote 2',
    'kultivi.com',
    'Portal de Educação Gratuita',
    '44',
    'https://kultivi.com/blog/como-montar-um-curriculo-atraente-para-os-recrutadores',
    'Sugestão de inclusão editorial',
    'como montar um currículo atraente',
    'https://applin.com.br/blog/curriculo-ats-o-que-e',
    'contato@kultivi.com',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b234a52338f26). Sugestão de apoio editorial para os alunos dos cursos profissionalizantes.'
  ],
  [
    '2026-11-06',
    'Lote 2',
    'estagioonline.com',
    'Portal de Estágio e Primeiro Emprego',
    '46',
    'https://estagioonline.com/curiosidades/app-para-curriculo-ele-pode-ajuda-lo',
    'Sugestão de recurso gratuito para estudantes',
    'aplicativos e ferramentas para currículo',
    'https://applin.com.br/blog/curriculo-com-ia',
    'contato@estagioonline.com',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b234a7f04a969). Sugestão de inserção na lista de ferramentas gratuitas para estagiários.'
  ],
  [
    '2026-11-06',
    'Lote 2',
    'napratica.org.br',
    'Fundação Educacional / Carreira',
    '51',
    'https://napratica.org.br/noticias/curriculo-online',
    'Curadoria de ferramentas gratuitas',
    'curadoria de currículo online',
    'https://applin.com.br/blog/curriculo-ats-o-que-e',
    'contato@institutobtg.org',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b234ab36f0a6a). Sugestão de citação editorial como material complementar sobre sistemas ATS.'
  ],

  // LOTE 3 (DISPARADOS EM 06/11/2026)
  [
    '2026-11-06',
    'Lote 3',
    'campinas.sp.gov.br',
    'Órgão Público (.gov.br)',
    '58',
    'https://cpat.campinas.sp.gov.br',
    'Sugestão de material de utilidade pública',
    'apoio ao trabalhador e recolocação profissional',
    'https://applin.com.br/blog/curriculo-para-voltar-ao-mercado-de-trabalho',
    'secretaria.trabalhoerenda@campinas.sp.gov.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b236fc1e91813). Apresentação do Applin à Secretaria de Trabalho e Renda de Campinas / CPAT.'
  ],
  [
    '2026-11-06',
    'Lote 3',
    'londrina.pr.gov.br',
    'Órgão Público (.gov.br)',
    '49',
    'https://portal.londrina.pr.gov.br/trabalho-emprego-e-renda',
    'Sugestão de guia gratuito para trabalhadores',
    'orientação para elaboração de currículo e SINE',
    'https://applin.com.br/blog/curriculo-para-voltar-ao-mercado-de-trabalho',
    'secretaria.trabalho@londrina.pr.gov.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b236fe6169426). Apresentação do Applin à Secretaria Municipal do Trabalho de Londrina / SINE.'
  ],
  [
    '2026-11-06',
    'Lote 3',
    'maringa.pr.gov.br',
    'Órgão Público (.gov.br)',
    '48',
    'https://www.maringa.pr.gov.br/trabalho',
    'Sugestão de conteúdo informativo gratuito',
    'orientação para busca de emprego e vagas',
    'https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp',
    'agenciadotrabalhador@maringa.pr.gov.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b237007fba047). Modelos de currículo e envio por WhatsApp para a Agência do Trabalhador de Maringá.'
  ],
  [
    '2026-11-06',
    'Lote 3',
    'rhpravoce.com.br',
    'Portal de RH & Carreira (Grupo TopRH)',
    '48',
    'https://rhpravoce.com.br',
    'Sugestão de artigo colaborativo / citação',
    'triagem com IA e sistemas ATS',
    'https://applin.com.br/blog/curriculo-ats-o-que-e',
    'comunidade@rhpravoce.com.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b23703ecf6624). Proposta de pauta editorial sobre os 4 erros de formatação que reprovam candidatos no ATS.'
  ],

  // LOTE 4 (DISPARADOS EM 06/11/2026)
  [
    '2026-11-06',
    'Lote 4',
    'pucpr.br',
    'Universidade Privada de Ponta (.br)',
    '70',
    'https://carreiras.pucpr.br',
    'Sugestão de material de apoio para estudantes',
    'elaboração de currículo e processos seletivos',
    'https://applin.com.br/blog/curriculo-ats-o-que-e',
    'puc.carreiras@pucpr.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b23c5da75c576). Sugestão de recurso complementar gratuito sobre triagens ATS para os estudantes da PUCPR Carreiras.'
  ],
  [
    '2026-11-06',
    'Lote 4',
    'santoandre.sp.gov.br',
    'Órgão Público (.gov.br)',
    '57',
    'https://www.santoandre.sp.gov.br/cpetr',
    'Sugestão de material de utilidade pública',
    'apoio ao trabalhador andreense e currículo',
    'https://applin.com.br/blog/curriculo-para-voltar-ao-mercado-de-trabalho',
    'cpetr@santoandre.sp.gov.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b23c5fac6ce07). Sugestão de conteúdo gratuito de apoio ao trabalhador de Santo André (CPETR / Casa do Trabalhador).'
  ],
  [
    '2026-11-06',
    'Lote 4',
    'sjc.sp.gov.br',
    'Órgão Público (.gov.br)',
    '59',
    'https://servicos.sjc.sp.gov.br/servico/posto-de-atendimento-ao-trabalhador-pat',
    'Sugestão de recurso gratuito para o munícipe',
    'orientação para busca de emprego e Banco de Profissionais',
    'https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp',
    'prefeitura@sjc.sp.gov.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b23c61b14c3c9). Apresentação do Applin para apoio aos munícipes do PAT de São José dos Campos.'
  ],
  [
    '2026-11-06',
    'Lote 4',
    'sorocaba.sp.gov.br',
    'Órgão Público (.gov.br)',
    '56',
    'https://www.sorocaba.sp.gov.br/trabalho',
    'Sugestão de material para trabalhadores atendidos',
    'apoio ao trabalhador e recolocação no mercado',
    'https://applin.com.br/blog/curriculo-para-voltar-ao-mercado-de-trabalho',
    'captacao.vagas@sorocaba.sp.gov.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b23c624ff7fb2). Sugestão de recurso gratuito de apoio ao trabalhador atendido pelo PAT Central de Sorocaba.'
  ],

  // LOTE 5 (DISPARADOS EM 06/11/2026)
  [
    '2026-11-06',
    'Lote 5',
    'santos.sp.gov.br',
    'Órgão Público (.gov.br)',
    '56',
    'https://www.santos.sp.gov.br/?q=servico/centro-publico-de-emprego-e-trabalho-cpet',
    'Sugestão de material de apoio para munícipes',
    'auxílio na elaboração e cadastro de currículos',
    'https://applin.com.br/blog/curriculo-para-voltar-ao-mercado-de-trabalho',
    'cpetvagas@santos.sp.gov.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b2406f237c709). Apresentação do Applin ao CPET Santos (Resolve Aqui / Poupatempo).'
  ],
  [
    '2026-11-06',
    'Lote 5',
    'jundiai.sp.gov.br',
    'Órgão Público (.gov.br)',
    '58',
    'https://jundiai.sp.gov.br/trabalho-e-renda',
    'Sugestão de material educativo para trabalhadores',
    'apoio ao trabalhador e recolocação profissional',
    'https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp',
    'pat@jundiai.sp.gov.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b24070424acbf). Modelos de currículo e envio por WhatsApp para o PAT Jundiaí.'
  ],
  [
    '2026-11-06',
    'Lote 5',
    'joinville.sc.gov.br',
    'Órgão Público (.gov.br)',
    '55',
    'https://www.joinville.sc.gov.br/servico/consultar-vagas-de-emprego-no-cepat',
    'Sugestão de recurso de utilidade pública',
    'orientação para busca de emprego e vagas',
    'https://applin.com.br/blog/curriculo-para-voltar-ao-mercado-de-trabalho',
    'cepat.imo@joinville.sc.gov.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b24072a635963). Apresentação do Applin para apoio ao trabalhador atendido pelo CEPAT Joinville / SINE.'
  ],
  [
    '2026-11-06',
    'Lote 5',
    'unicesumar.edu.br',
    'Rede Universitária Nacional (.edu.br)',
    '66',
    'https://carreiras.unicesumar.edu.br',
    'Sugestão de conteúdo técnico para estudantes e estagiários',
    'triagens automáticas e formatação de currículo',
    'https://applin.com.br/blog/curriculo-ats-o-que-e',
    'convenios.ead@unicesumar.edu.br',
    'Enviado',
    '2026-11-06',
    '2026-11-13',
    'Enviado via API do Gmail (Msg ID: 1a1b24077cf6520b). Sugestão de material técnico sobre triagens ATS para os estudantes da UniCesumar Carreiras.'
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

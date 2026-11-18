/**
 * Slugs marcados com diretiva noindex até revisão editorial aprofundada.
 * Identificados na auditoria técnica (docs/editorial/applin-auditoria-conteudo.xlsx - Issue #283)
 * por estarem fora do ICP (gestão corporativa, legislação internacional, notícias de produto sem ângulo de carreira)
 * ou serem notícias redundantes sobre IA sem consolidação.
 */
export const NOINDEX_SLUGS: ReadonlySet<string> = new Set([
  // 1. Legislações e casos estrangeiros / Slugs em inglês
  "california-revamps-ai-protections-workers-bill-signings",
  "california-reformula-protecoes-ia-trabalhadores-leis",
  "christian-worker-fired-religious-social-media-posts-20k",
  "trabalhador-cristao-demitido-posts-religiosos-indenizacao",
  "ghost-jobs-fake-applicants-hiring-trust-gap",
  "vagas-fantasmas-candidatos-falsos-crise-confianca-recrutamento",
  "responsible-ai-means-knowing-the-limits-of-agent-autonomy",
  "ia-responsavel-limites-da-autonomia-dos-agentes",
  "amazon-anuncia-novos-cortes-de-empregos-varejo-2026",
  "principais-conferencias-rh-2027-hr-dive",

  // 2. Alta liderança, governança e temas corporativos fora do ICP de candidatos
  "abp-w-celebra-10-anos-preparando-executivas-para-conselhos",
  "diretora-suzano-escola-caos-board",
  "ceo-sap-empresa-autonoma-caminho-sem-volta",
  "calouros-analistas-tese-ex-eletrobras-desafio-investimentos",
  "educacao-corporativa-nao-vira-pratica-71-por-cento",
  "lideres-rh-despreparados-mudancas-ia-trabalho",
  "lideres-renunciam-cultura-organizacional-metas",
  "executivos-usam-mais-ia-que-funcionarios",
  "por-que-voce-nao-deve-usar-ia-na-avaliacao-de-um-colaborador",
  "coach-de-ia-da-corporate-america-diz-a-ia-nao-tem-visao-lideres-tem-voce-esta-pr",
  "nr-1-capacitacao-liderancas-maior-desafio-aplicacao-norma",
  "40-pcds-neurodivergentes-relacao-lideranca-regular-ruim",

  // 3. Notícias pontuais / Notícias de produto sem foco em empregabilidade
  "enamed-candidatos-checar-reaplicacao-aprovada",
  "ibge-reune-corporacoes-tecnologia-servicos",
  "narrador-demitido-horas-apos-contratacao-posts-ofensivos",
  "google-limita-gemini-gratuito-a-partir-de-sexta",
  "dois-tercos-trabalhadores-hacks-improvisados-escritorio",
  "confianca-trabalho-despenca-patamares-historicos",

  // 4. Notícias redundantes sobre IA (consolidadas no artigo pilar de IA e Trabalho)
  "empresas-cortam-bonus-salarios-empregos-para-investir-em-ia",
  "adocao-de-ia-pode-travar-crescimento-e-redefinir-carreiras",
  "ia-fim-do-ingles-barreira-mercado-global",
  "ferramentas-de-ia-mais-adotadas-times-alta-performance",
  "82-das-empresas-usam-ia-sem-aprovacao-somente-18-integram",

  // 5. Poda de 28 artigos fora do nicho 45+ (HTTP 410 Gone - Issue #147)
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
  "inss-vai-pagar-afastamento-para-vitimas-de-violencia-domestica-veja-quem-tem-direito-e-como-pedir",

  // 6. Poda Estratégica Fase 1 (Redução 46 -> 34 Artigos - Exclusão de Sitemap e Noindex)
  "perguntas-comportamentais-entrevista-metodo-star",
  "curriculo-auxiliar-manutencao-predial",
  "curriculo-para-zelador-predial",
  "curriculo-recepcionista-hospitalar-clinica",
  "entrevistas-video-ia-processos-seletivos",
  "palavras-chave-mais-buscadas-para-curriculo-administrativo",
  "curriculo-auxiliar-de-producao",
  "curriculo-vendedor-de-loja",
  "curriculo-para-vigilante-seguranca-patrimonial",
]);

/**
 * Retorna true se o slug estiver na lista de artigos/notícias com diretiva noindex até revisão.
 */
export function isNoindexSlug(slug: string): boolean {
  if (!slug) return false;
  const cleanSlug = slug.replace(/^\/?(blog|noticias)\//, "").replace(/\/+$/, "").trim();
  return NOINDEX_SLUGS.has(cleanSlug);
}

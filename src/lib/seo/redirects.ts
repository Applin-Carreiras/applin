export interface SeoRedirect {
  source: string;
  destination: string;
  statusCode: 301;
  basePath?: false;
}

const STATIC_SEO_REDIRECTS: readonly SeoRedirect[] = [
  { source: "/es/blog/curriculum-auxiliar-administrativo", destination: "/blog/curriculo-auxiliar-administrativo", statusCode: 301 },
  { source: "/en/blog/how-to-use-ai-to-write-a-resume", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/es/blog/como-usar-ia-para-crear-un-curriculum", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/en/blog/what-is-an-ats-resume", destination: "/blog/curriculo-ats-o-que-e", statusCode: 301 },
  { source: "/es/blog/que-es-un-curriculum-ats", destination: "/blog/curriculo-ats-o-que-e", statusCode: 301 },
  { source: "/en/blog/employment-gaps-on-resume", destination: "/blog/como-explicar-lacuna-no-curriculo", statusCode: 301 },
  { source: "/es/blog/laguna-laboral-curriculum", destination: "/blog/como-explicar-lacuna-no-curriculo", statusCode: 301 },
  { source: "/en/blog/electrician-resume", destination: "/blog/curriculo-para-eletricista", statusCode: 301 },
  { source: "/es/blog/curriculum-electricista", destination: "/blog/curriculo-para-eletricista", statusCode: 301 },
  { source: "/en/blog/resume-for-older-workers", destination: "/blog/curriculo-para-profissionais-acima-de-50-anos", statusCode: 301 },
  { source: "/es/blog/curriculum-mayores-de-50", destination: "/blog/curriculo-para-profissionais-acima-de-50-anos", statusCode: 301 },
  { source: "/es/blog/curriculum-volver-al-mercado-laboral", destination: "/blog/curriculo-para-voltar-ao-mercado-de-trabalho", statusCode: 301 },
  { source: "/en/blog/how-to-list-self-employment-on-resume", destination: "/blog/como-colocar-trabalho-autonomo-no-curriculo", statusCode: 301 },
  { source: "/es/blog/trabajo-autonomo-en-curriculum", destination: "/blog/como-colocar-trabalho-autonomo-no-curriculo", statusCode: 301 },
  { source: "/en/blog/how-to-write-a-simple-professional-resume", destination: "/blog/curriculo-simples-pronto", statusCode: 301 },
  { source: "/es/blog/como-hacer-un-curriculum-simple-y-profesional", destination: "/blog/curriculo-simples-pronto", statusCode: 301 },
  { source: "/precos", destination: "/", statusCode: 301, basePath: false },
  { source: "/servicos", destination: "/", statusCode: 301, basePath: false },
  { source: "/servicos/retorno", destination: "/", statusCode: 301, basePath: false },
  { source: "/reembolso", destination: "/termos", statusCode: 301, basePath: false },
  { source: "/recursos-gratuitos", destination: "/blog", statusCode: 301 },
  // Hubs unificados para /blog?categoria=... (Issues #137 e #140)
  { source: "/blog/curriculo", destination: "/blog?categoria=curriculo", statusCode: 301 },
  { source: "/blog/carreira", destination: "/blog?categoria=carreira", statusCode: 301 },
  { source: "/blog/emprego", destination: "/blog?categoria=emprego", statusCode: 301 },
  { source: "/blog/profissoes", destination: "/blog?categoria=profissoes", statusCode: 301 },
  { source: "/blog/mercado-de-trabalho", destination: "/blog?categoria=mercado-de-trabalho", statusCode: 301 },
  { source: "/autor/genildo-burgos", destination: "/autor/applin-editorial", statusCode: 301 },
  { source: "/curriculo-com-ia", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/modelos", destination: "/blog/curriculo-simples-pronto", statusCode: 301 },
  { source: "/lp/template-gratis", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/lp/template-gratis-obrigado", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/blog/como-usar-ia-para-fazer-curriculo", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/blog/como-fazer-curriculo-simples-e-profissional", destination: "/blog/curriculo-simples-pronto", statusCode: 301 },
  // Consolidação de canibalização (Issue #280)
  { source: "/blog/como-passar-na-triagem-de-curriculo-por-inteligencia-artificial-gupy", destination: "/blog/como-passar-na-gupy-dicas-curriculo", statusCode: 301 },
  { source: "/blog/curriculo-para-profissional-com-mais-de-50-anos-mercado-de-trabalho", destination: "/blog/curriculo-para-profissionais-acima-de-50-anos", statusCode: 301 },
  { source: "/blog/como-explicar-periodo-de-desemprego-e-retorno-ao-mercado", destination: "/blog/como-explicar-lacuna-no-curriculo", statusCode: 301 },
  { source: "/blog/curriculo-para-quem-quer-mudar-de-area-profissional", destination: "/blog/curriculo-para-transicao-de-carreira", statusCode: 301 },
  { source: "/noticias/empregos-prova-ia-jovens-profissionais", destination: "/blog/jovens-profissionais-carreiras-ia-prova", statusCode: 301 },
  // Correção de slugs truncados e em inglês (Issue #281)
  { source: "/blog/coach-de-ia-da-corporate-america-diz-a-ia-nao-tem-visao-lideres-tem-voce-esta-pr", destination: "/blog/habilidades-humanas-que-ia-nao-substitui", statusCode: 301 },
  { source: "/blog/ilusao-de-competencia-como-a-ia-pode-esconder-que-suas-habilidades-estao-erodind", destination: "/blog/ilusao-de-competencia-ia-erosao-de-habilidades", statusCode: 301 },
  { source: "/blog/perguntas-comportamentais-mais-dificeis-na-entrevista-e-como-responder-com-metod", destination: "/blog/perguntas-comportamentais-entrevista-metodo-star", statusCode: 301 },
  { source: "/blog/voce-superou-a-sua-carreira-ou-so-precisa-de-uma-pequena-mudanca-5-passos-para-d", destination: "/blog/superou-a-carreira-ou-precisa-de-ajustes", statusCode: 301 },
  { source: "/blog/responsible-ai-means-knowing-the-limits-of-agent-autonomy", destination: "/blog/ia-responsavel-limites-da-autonomia-dos-agentes", statusCode: 301 },
  { source: "/noticias/ghost-jobs-fake-applicants-hiring-trust-gap", destination: "/blog/vagas-fantasmas-candidatos-falsos-crise-confianca-recrutamento", statusCode: 301 },
  { source: "/noticias/christian-worker-fired-religious-social-media-posts-20k", destination: "/blog/trabalhador-demitido-posts-religiosos-acordo-indenizacao", statusCode: 301 },
  { source: "/noticias/california-revamps-ai-protections-workers-bill-signings", destination: "/blog/california-aprova-leis-protecao-trabalhadores-contra-ia", statusCode: 301 },
  // Limpeza de 404s identificados na auditoria OpenSEO (Issue #76 e novas descobertas)
  { source: "/topico/cnh-no-curriculo", destination: "/blog/como-colocar-cnh-no-curriculo", statusCode: 301 },
  { source: "/topico/categoria-cnh", destination: "/blog/como-colocar-cnh-no-curriculo", statusCode: 301 },
  { source: "/topico/ear-no-curriculo", destination: "/blog/como-colocar-cnh-no-curriculo", statusCode: 301 },
  { source: "/topico/curriculo-motorista", destination: "/blog/como-colocar-cnh-no-curriculo", statusCode: 301 },
  { source: "/topico/habilitacao-curriculo", destination: "/blog/como-colocar-cnh-no-curriculo", statusCode: 301 },
  { source: "/topico/curriculo-canva-passa-no-ats", destination: "/blog/alternativa-ao-canva-para-curriculo-ats", statusCode: 301 },
  { source: "/topico/canva-curriculo-reprova-gupy", destination: "/blog/alternativa-ao-canva-para-curriculo-ats", statusCode: 301 },
  { source: "/topico/canva-vs-applin-ats", destination: "/blog/alternativa-ao-canva-para-curriculo-ats", statusCode: 301 },
  { source: "/topico/modelo-de-curriculo-compativel-com-ats", destination: "/blog/curriculo-simples-pronto", statusCode: 301 },
  { source: "/topico/ats-fundamentos", destination: "/blog/como-formatar-curriculo-para-leitura-de-robo-ats", statusCode: 301 },
  { source: "/topico/afastamento-do-trabalho", destination: "/blog/nova-lei-de-afastamento-do-trabalho-mudancas-e-como-adequar-sua-empresa", statusCode: 301 },
  { source: "/topico/legislacao-trabalhista", destination: "/blog/nova-lei-de-afastamento-do-trabalho-mudancas-e-como-adequar-sua-empresa", statusCode: 301 },
  { source: "/topico/esocial", destination: "/blog/nova-lei-de-afastamento-do-trabalho-mudancas-e-como-adequar-sua-empresa", statusCode: 301 },
  { source: "/topico/saude-ocupacional", destination: "/blog/nova-lei-de-afastamento-do-trabalho-mudancas-e-como-adequar-sua-empresa", statusCode: 301 },
  { source: "/topico/tema-125-tst", destination: "/blog/nova-lei-de-afastamento-do-trabalho-mudancas-e-como-adequar-sua-empresa", statusCode: 301 },
  { source: "/topico/gestao-de-pessoas", destination: "/blog", statusCode: 301 },
  { source: "/topico/inss", destination: "/blog/inss-vai-pagar-afastamento-para-vitimas-de-violencia-domestica-veja-quem-tem-direito-e-como-pedir", statusCode: 301 },
  { source: "/topico/afastamento", destination: "/blog/nova-lei-de-afastamento-do-trabalho-mudancas-e-como-adequar-sua-empresa", statusCode: 301 },
  { source: "/topico/direitos-trabalhistas", destination: "/blog/guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt", statusCode: 301 },
  { source: "/topico/lei-maria-da-penha", destination: "/blog/inss-vai-pagar-afastamento-para-vitimas-de-violencia-domestica-veja-quem-tem-direito-e-como-pedir", statusCode: 301 },
  { source: "/topico/violencia-domestica", destination: "/blog/inss-vai-pagar-afastamento-para-vitimas-de-violencia-domestica-veja-quem-tem-direito-e-como-pedir", statusCode: 301 },
  // Consolidação de tópicos sinônimos/duplicados para seus pilares (Issue #93)
  { source: "/topico/curriculo-pdf-ats", destination: "/blog/curriculo-pdf-ou-word", statusCode: 301 },
  { source: "/topico/ia-curriculo", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/topico/fcs", destination: "/blog", statusCode: 301 },
  // Poda semântica de artigos fora da persona (Issue #141)
  { source: "/blog/curriculo-para-programador-junior", destination: "/blog/curriculo-ats-o-que-e", statusCode: 301 },
  { source: "/blog/curriculo-estagio-tecnologia", destination: "/blog/curriculo-ats-o-que-e", statusCode: 301 },
  { source: "/blog/como-fazer-curriculo-em-ingles", destination: "/blog/curriculo-simples-pronto", statusCode: 301 },
  { source: "/blog/curriculo-para-estagio-como-fazer", destination: "/blog/curriculo-primeiro-emprego-sem-experiencia", statusCode: 301 },
  { source: "/blog/como-fazer-curriculo-para-jovem-aprendiz-sem-experiencia", destination: "/blog/curriculo-primeiro-emprego-sem-experiencia", statusCode: 301 },
  { source: "/blog/fatores-criticos-de-sucesso-fcs-o-que-sao-e-como-definir", destination: "/blog", statusCode: 301 },
  { source: "/blog/inteligencia-de-ensaio-como-gemeos-digitais-e-ia-estao-redefinindo-a-resiliencia", destination: "/blog/curriculo-com-ia", statusCode: 301 },
  { source: "/blog/gestores-saude-mental-equipe-52-por-cento", destination: "/blog", statusCode: 301 },
  { source: "/blog/alcolumbre-inicia-discussao-pec-fim-escala-6x1-senado", destination: "/blog", statusCode: 301 },
];

export function getSeoRedirects(): SeoRedirect[] {
  return [...STATIC_SEO_REDIRECTS];
}

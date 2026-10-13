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
  { source: "/precos", destination: "/servicos", statusCode: 301, basePath: false },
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
  { source: "/noticias/empregos-prova-ia-jovens-profissionais", destination: "/noticias/jovens-profissionais-carreiras-ia-prova", statusCode: 301 },
];

export function getSeoRedirects(): SeoRedirect[] {
  return [...STATIC_SEO_REDIRECTS];
}

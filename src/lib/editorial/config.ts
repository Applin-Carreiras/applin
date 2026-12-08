export const BLOG_LOCALE_CONFIG = {
  "pt-BR": {
    routePrefix: "",
    hubPath: "/blog",
    hreflang: "pt-BR",
    openGraphLocale: "pt_BR",
    uiLocale: "pt",
    isDefault: true,
  },
} as const;

export type BlogLocale = "pt-BR";

export type BlogArticleStatus = "draft" | "published" | "archived";
export type BlogContentType = "article" | "news" | "guide";
export const DEFAULT_BLOG_CONTENT_TYPE: BlogContentType = "article";
export type BlogSearchIntent =
  | "informational"
  | "commercial-investigation"
  | "commercial"
  | "transactional"
  | "navigational"
  | "practical";
export type BlogCluster =
  | "ats-fundamentos"
  | "formatacao-legibilidade"
  | "palavras-chave"
  | "plataformas-recrutamento"
  | "processos-seletivos"
  | "carreira"
  | "primeiro-emprego-estagio"
  | "transicao-de-carreira"
  | "profissoes-oficios"
  | "servicos-atendimento"
  | "operacional-tecnico"
  | "profissionais-50-plus"
  | "experiencia-informal-autonomo"
  | "retorno-mercado"
  | "direitos-clt-rescisao"
  | "salario-beneficios-tabelas"
  | "fgts-credito-trabalhador"
  | "mei-regras-obrigacoes"
  | "financas-autonomos"
  | "mercado-dados-indicadores";
export type BlogCommercialTarget = "/" | null;
export type BlogTargetMarket = "BR";
export type BlogEditorialSource = "internal" | "legacy";
export type BlogEditorialPriority = "A" | "B" | "C";
export type BlogContentRole = "pillar" | "satellite";

import { BLOG_HUBS } from "./hubs";
import { BLOG_CATEGORY_FILTERS } from "./categories";
import { EDITORIAL_TOOLS } from "./tools";

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
  description?: string;
  subItems?: readonly NavItem[];
}

export const HEADER_CLUSTER_LINKS: readonly NavItem[] = BLOG_CATEGORY_FILTERS
  .filter((c) => c.id !== "todos")
  .map((c) => ({
    label: c.label,
    href: `/?categoria=${c.queryValue}`,
    description: c.description,
  }));

export const MAIN_NAV_LINKS: readonly NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Notícias", href: "/noticias" },
  { label: "Vídeos", href: "/videos" },
  { label: "Web Stories", href: "/web-stories" },
  {
    label: "Guias & Artigos",
    href: "/#feed-artigos",
    subItems: [
      { label: "Todos os Guias", href: "/#feed-artigos", description: "Acervo completo de carreira e currículo" },
      ...HEADER_CLUSTER_LINKS,
    ],
  },
  {
    label: "Ferramentas",
    href: "/ferramentas",
    subItems: [
      ...EDITORIAL_TOOLS.map((tool) => ({
        label: tool.name,
        href: `/ferramentas/${tool.slug}`,
        description: tool.shortDescription,
      })),
      {
        label: "Ver todas as ferramentas →",
        href: "/ferramentas",
        description: "Catálogo completo de calculadoras e geradores",
      },
    ],
  },
  { label: "Salvos", href: "/salvos" },
  {
    label: "Applin Lê",
    href: "/podcasts",
    subItems: [
      {
        label: "Todos os episódios →",
        href: "/podcasts",
        description: "Ouça todos os episódios direto no portal",
      },
      {
        label: "Podcast no Spotify",
        href: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
        external: true,
        description: "Episódios narrados para ouvir no caminho",
      },
      {
        label: "Canal no YouTube",
        href: "https://www.youtube.com/@ApplinCarreiras",
        external: true,
        description: "Análises e guias em vídeo",
      },
      {
        label: "Amazon Music",
        href: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
        external: true,
        description: "Ouça também pela Alexa e Amazon Music",
      },
    ],
  },
];

export const MOBILE_DRAWER_LINKS: readonly NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Últimas Notícias", href: "/noticias" },
  { label: "Vagas de Emprego", href: "/vagas" },
  { label: "Indicadores", href: "/indicadores" },
  { label: "Carreira", href: "/categoria/carreira" },
  { label: "Mercado & Dados", href: "/categoria/mercado-e-dados" },
  { label: "Ofícios & Currículo", href: "/categoria/oficios-e-curriculo" },
  { label: "Maturidade 50+", href: "/categoria/maturidade-50" },
  { label: "Negócios & MEI", href: "/categoria/negocios-e-mei" },
  { label: "Direitos & Dinheiro", href: "/categoria/direitos-e-dinheiro" },
  { label: "Guias & Artigos", href: "/#feed-artigos" },
  { label: "Ferramentas Gratuitas", href: "/ferramentas" },
  { label: "Podcasts", href: "/podcasts" },
  { label: "Vídeos", href: "/videos" },
  { label: "Web Stories", href: "/web-stories" },
  { label: "Artigos Salvos", href: "/salvos" },
];

export const EDITORIAL_SUBNAV_LINKS: readonly NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Últimas Notícias", href: "/noticias" },
  { label: "Vagas", href: "/vagas" },
  { label: "Carreira", href: "/categoria/carreira" },
  { label: "Mercado & Dados", href: "/categoria/mercado-e-dados" },
  { label: "Ofícios & Currículo", href: "/categoria/oficios-e-curriculo" },
  { label: "Maturidade 50+", href: "/categoria/maturidade-50" },
  { label: "Negócios & MEI", href: "/categoria/negocios-e-mei" },
  { label: "Direitos & Dinheiro", href: "/categoria/direitos-e-dinheiro" },
  { label: "Podcasts", href: "/podcasts" },
  { label: "Vídeos", href: "/videos" },
  { label: "Web Stories", href: "/web-stories" },
];

export interface BlogNavigationSection {
  label: string;
  href: string;
}

export const BLOG_NAVIGATION: readonly BlogNavigationSection[] = BLOG_HUBS.map((hub) => ({
  label: hub.label,
  href: hub.path,
}));

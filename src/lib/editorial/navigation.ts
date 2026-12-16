import { EDITORIAL_TOOLS } from "./tools";
import { EDITORIAL_SECTIONS, getEditorialSectionPath } from "./taxonomy";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
  description?: string;
  subItems?: readonly NavItem[];
}

const FUNNEL_NAV_ITEMS: readonly NavItem[] = isFunnelEnabled()
  ? [
      {
        label: "Analisar Currículo",
        href: "/analise",
        description: "Diagnóstico ATS gratuito com opção de revisão humana",
      },
    ]
  : [];

export const HEADER_CLUSTER_LINKS: readonly NavItem[] = EDITORIAL_SECTIONS.map((section) => ({
  label: section.label,
  href: getEditorialSectionPath(section.slug),
  description: section.description,
}));

export const MAIN_NAV_LINKS: readonly NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Notícias", href: "/noticias" },
  { label: "Profissões", href: "/profissoes" },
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
      ...FUNNEL_NAV_ITEMS,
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
  { label: "Profissões & Salários", href: "/profissoes" },
  { label: "Indicadores", href: "/indicadores" },
  ...EDITORIAL_SECTIONS.map((section) => ({ label: section.label, href: getEditorialSectionPath(section.slug) })),
  { label: "Guias & Artigos", href: "/#feed-artigos" },
  ...FUNNEL_NAV_ITEMS,
  { label: "Ferramentas Gratuitas", href: "/ferramentas" },
  { label: "Podcasts", href: "/podcasts" },
  { label: "Vídeos", href: "/videos" },
  { label: "Web Stories", href: "/web-stories" },
  { label: "Artigos Salvos", href: "/salvos" },
];

export const EDITORIAL_SUBNAV_EDITORIAL_LINKS: readonly NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Últimas Notícias", href: "/noticias" },
  ...EDITORIAL_SECTIONS.map((section) => ({ label: section.label, href: getEditorialSectionPath(section.slug) })),
];

export const EDITORIAL_SUBNAV_UTILITY_LINKS: readonly NavItem[] = [
  { label: "Profissões", href: "/profissoes" },
  { label: "Ferramentas", href: "/ferramentas" },
  { label: "Vídeos", href: "/videos" },
];

export const EDITORIAL_SUBNAV_LINKS: readonly NavItem[] = [
  ...EDITORIAL_SUBNAV_EDITORIAL_LINKS,
  ...EDITORIAL_SUBNAV_UTILITY_LINKS,
];

export interface BlogNavigationSection {
  label: string;
  href: string;
}

export const BLOG_NAVIGATION: readonly BlogNavigationSection[] = EDITORIAL_SECTIONS.map((section) => ({
  label: section.label,
  href: getEditorialSectionPath(section.slug),
}));

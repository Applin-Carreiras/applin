import { EDITORIAL_TOOLS } from "./tools";
import {
  EDITORIAL_SECTIONS,
  EDITORIAL_SECTION_BY_SLUG,
  getEditorialSectionPath,
  type EditorialSection,
} from "./taxonomy";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  external?: boolean;
  description?: string;
  group?: "primary" | "archive" | "service";
  subItems?: readonly NavItem[];
}

/**
 * Ordem prioritária das editorias no menu Guias baseada na demanda orgânica:
 * Ofícios & Currículo e Direitos & Dinheiro aparecem primeiro.
 */
export const HEADER_GUIDE_SECTION_ORDER: readonly EditorialSection[] = [
  "oficios-e-curriculo",
  "direitos-e-dinheiro",
  "carreira",
  "maturidade-50",
  "negocios-e-mei",
  "mercado-e-dados",
] as const;

export const FUNNEL_ANALISE_NAV_ITEM: NavItem = {
  id: "analisar-curriculo",
  label: "Analisar currículo",
  href: "/servicos/analisar-curriculo",
  description: "Prévia grátis e análise completa paga",
  group: "service",
};

/**
 * Catálogo de serviços reais disponíveis no portal.
 * A opção "Ver todos os serviços →" só é exibida quando houver mais de 1 oferta real.
 */
export const AVAILABLE_SERVICES: readonly NavItem[] = [
  FUNNEL_ANALISE_NAV_ITEM,
];

export const HEADER_CLUSTER_LINKS: readonly NavItem[] = HEADER_GUIDE_SECTION_ORDER.map(
  (slug) => {
    const section = EDITORIAL_SECTION_BY_SLUG[slug];
    return {
      id: `section-${section.slug}`,
      label: section.label,
      href: getEditorialSectionPath(section.slug),
      description: section.description,
      group: "primary" as const,
    };
  },
);

const GUIAS_ARCHIVE_ITEMS: readonly NavItem[] = [
  {
    id: "todos-os-guias",
    label: "Todos os guias",
    href: "/blog/recentes",
    description: "Acervo completo de carreira e currículo",
    group: "archive",
  },
  {
    id: "videos",
    label: "Vídeos",
    href: "/videos",
    description: "Análises e guias em vídeo",
    group: "archive",
  },
  {
    id: "podcasts",
    label: "Podcasts",
    href: "/podcasts",
    description: "Ouça os episódios do Applin Lê",
    group: "archive",
  },
  {
    id: "web-stories",
    label: "Web Stories",
    href: "/web-stories",
    description: "Resumos visuais rápidos para celular",
    group: "archive",
  },
];

const PROFISSOES_SUBITEMS: readonly NavItem[] = [
  {
    id: "profissoes-hub",
    label: "Profissões e salários",
    href: "/profissoes",
    description: "Salários de admissão CLT e contratações 45+",
    group: "primary",
  },
  {
    id: "consulta-cbo",
    label: "Consulta CBO",
    href: "/ferramentas/consulta-cbo",
    description: "Busque códigos e atividades oficiais da CBO 2002",
    group: "primary",
  },
  {
    id: "comparador-profissoes",
    label: "Comparador de profissões",
    href: "/ferramentas/comparador-profissoes",
    description: "Compare salários e demanda entre dois cargos",
    group: "primary",
  },
  {
    id: "indicadores",
    label: "Indicadores do trabalho",
    href: "/indicadores",
    description: "Desemprego, Novo Caged, salário mínimo e IPCA",
    group: "primary",
  },
];

export const PRIMARY_NAV_BASE: readonly NavItem[] = [
  {
    id: "guias",
    label: "Guias",
    href: "/blog/recentes",
    subItems: [...HEADER_CLUSTER_LINKS, ...GUIAS_ARCHIVE_ITEMS],
  },
  {
    id: "noticias",
    label: "Notícias",
    href: "/noticias",
  },
  {
    id: "profissoes-e-salarios",
    label: "Profissões e salários",
    href: "/profissoes",
    subItems: PROFISSOES_SUBITEMS,
  },
];

/**
 * Fonte única de verdade para a barra desktop e para o menu lateral mobile.
 * O grupo "Serviços" só entra quando a divulgação pública estiver habilitada
 * (controlada por `isServicesPromotionEnabled()` no Server Component).
 */
export function getPrimaryNavigation(
  servicesPromotionEnabled: boolean,
): readonly NavItem[] {
  if (!servicesPromotionEnabled || AVAILABLE_SERVICES.length === 0) {
    return PRIMARY_NAV_BASE;
  }

  const servicesSubItems: NavItem[] = [...AVAILABLE_SERVICES];
  if (AVAILABLE_SERVICES.length > 1) {
    servicesSubItems.push({
      id: "todos-os-servicos",
      label: "Ver todos os serviços →",
      href: "/servicos",
      group: "archive",
    });
  }

  return [
    ...PRIMARY_NAV_BASE,
    {
      id: "servicos",
      label: "Serviços",
      href: "/servicos/analisar-curriculo",
      subItems: servicesSubItems,
    },
  ];
}

/**
 * Mantido para compatibilidade com consumidores secundários e testes existentes.
 */
export const MAIN_NAV_LINKS: readonly NavItem[] = [
  { id: "inicio", label: "Início", href: "/" },
  ...PRIMARY_NAV_BASE,
  {
    id: "ferramentas",
    label: "Ferramentas grátis",
    href: "/ferramentas",
    subItems: [
      ...EDITORIAL_TOOLS.map((tool) => ({
        id: `tool-${tool.slug}`,
        label: tool.name,
        href: `/ferramentas/${tool.slug}`,
        description: tool.shortDescription,
      })),
      {
        id: "todas-as-ferramentas",
        label: "Ver todas as ferramentas →",
        href: "/ferramentas",
        description: "Catálogo completo de calculadoras e geradores",
      },
    ],
  },
  { id: "salvos", label: "Artigos salvos", href: "/salvos" },
];

export const MOBILE_DRAWER_LINKS: readonly NavItem[] = PRIMARY_NAV_BASE;

/**
 * Compatibilidade: retorna a árvore principal usada no Drawer mobile.
 */
export function getMobileDrawerLinks(
  servicesPromotionEnabled: boolean,
): readonly NavItem[] {
  return getPrimaryNavigation(servicesPromotionEnabled);
}

export interface BlogNavigationSection {
  label: string;
  href: string;
}

export const BLOG_NAVIGATION: readonly BlogNavigationSection[] = EDITORIAL_SECTIONS.map(
  (section) => ({
    label: section.label,
    href: getEditorialSectionPath(section.slug),
  }),
);

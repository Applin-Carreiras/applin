import { BLOG_HUBS } from "./hubs";

export interface NavItem {
  label: string;
  href: string;
}

export const MAIN_NAV_LINKS: readonly NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Blog", href: "/blog" },
  { label: "Recursos Gratuitos", href: "/recursos-gratuitos" },
  { label: "Contato", href: "/contato-redacao" },
];

export const MOBILE_DRAWER_LINKS: readonly NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Blog", href: "/blog" },
  { label: "Recursos Gratuitos", href: "/recursos-gratuitos" },
  { label: "Contato da Redação", href: "/contato-redacao" },
  { label: "Central de Ajuda", href: "/ajuda" },
  { label: "Política Editorial", href: "/politica-editorial" },
];

export interface BlogNavigationSection {
  label: string;
  href: string;
}

export const BLOG_NAVIGATION: readonly BlogNavigationSection[] = BLOG_HUBS.map((hub) => ({
  label: hub.label,
  href: hub.path,
}));

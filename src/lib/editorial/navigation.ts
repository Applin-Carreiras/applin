import { BLOG_HUBS } from "./hubs";

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export const MAIN_NAV_LINKS: readonly NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Guias & Artigos", href: "/#feed-artigos" },
  { label: "Salvos", href: "/salvos" },
  { label: "Podcast", href: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR", external: true },
];

export const MOBILE_DRAWER_LINKS: readonly NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Guias & Artigos", href: "/#feed-artigos" },
  { label: "Artigos Salvos", href: "/salvos" },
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

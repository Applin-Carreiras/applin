"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Search, ChevronRight } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getInstitutionalRoutePath } from "@/lib/seo/institutional-routes";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";
import dynamic from "next/dynamic";
import BlogMegaMenu from "@/components/layout/BlogMegaMenu";
import { BLOG_NAVIGATION } from "@/lib/editorial/navigation";
import { getBlogBreadcrumb, getBlogPostBySlug } from "@/lib/seo/blog";

const SearchOverlay = dynamic(() => import("@/components/editorial/SearchOverlay"), { ssr: false });

/* ─── Color Tokens (Editorial palette for Applin) ─── */
const COLORS = {
  headerBg: "var(--header-bg)",
  headerText: "var(--header-text)",
  ctaBg: "var(--cta-bg)",
  ctaText: "var(--cta-text)",
  footerBg: "var(--footer-bg)",
  footerText: "var(--footer-text)",
} as const;

/* ─── Nav Links ─── */
interface NavLink {
  href: string;
  label: string;
}

export interface RootHeaderProps {
  /** Optional variant preserved for API compatibility across routes. */
  variant?: "landing" | "blog";
}

export default function RootHeader({ variant: _variant }: RootHeaderProps = {}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { t } = useSafeTranslation();
  const pathname = usePathname();
  const routeLocale: RouteUiLanguage = "pt";

  const homeHref = getInstitutionalRoutePath("home", routeLocale);
  const normalizedPath = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  const currentBlogPost = normalizedPath.startsWith("/blog/")
    ? getBlogPostBySlug("pt-BR", normalizedPath.slice("/blog/".length))
    : undefined;
  const isBlogRoot = normalizedPath === "/blog";
  const isPortalHome = normalizedPath === "/";

  const activeBlogHref = isPortalHome
    ? "/"
    : isBlogRoot
      ? "/blog"
      : normalizedPath.startsWith("/blog/")
        ? currentBlogPost
          ? getBlogBreadcrumb(currentBlogPost).href
          : normalizedPath
        : normalizedPath;

  const quickLinks: NavLink[] = [
    { href: "/blog", label: "Blog" },
    { href: getInstitutionalRoutePath("ajuda", routeLocale), label: "Ajuda" },
    { href: "/contato-redacao", label: "Contato" },
  ];

  /* Drawer sections for mobile (Editorial sidebar) */
  const drawerSections: { title?: string; links: NavLink[] }[] = [
    {
      title: "Categorias Editoriais",
      links: [
        { href: "/", label: "Início" },
        { href: "/blog", label: "Blog" },
        ...BLOG_NAVIGATION.map(({ href, label }) => ({ href, label })),
      ],
    },
    {
      title: "Institucional & Redação",
      links: [
        { href: getInstitutionalRoutePath("ajuda", routeLocale), label: "Ajuda" },
        { href: "/contato-redacao", label: "Contato da Redação" },
        { href: "/politica-editorial", label: "Política Editorial" },
        { href: "/politica-de-correcoes", label: "Política de Correções" },
        { href: getInstitutionalRoutePath("termos", routeLocale), label: "Termos de Uso" },
        { href: getInstitutionalRoutePath("privacidade", routeLocale), label: "Privacidade" },
      ],
    },
  ];

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  return (
    <>
      {/* ─── Top Header Bar ─── */}
      <header
        className="sticky top-0 z-50 w-full shadow-md"
        style={{ backgroundColor: COLORS.headerBg }}
      >
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Mobile Drawer Trigger + Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(!drawerOpen)}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded p-2 transition-colors hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 md:hidden"
              aria-label={drawerOpen ? t("header.closeMenu") : t("header.openMenu")}
              aria-expanded={drawerOpen}
              style={{ color: COLORS.headerText }}
            >
              {drawerOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            <Link href={homeHref} aria-label={t("header.homeLabel")} className="flex shrink-0 items-center">
              <Logo
                variant="applin"
                locale={routeLocale}
                className="h-8 w-auto sm:h-9"
                style={{ color: COLORS.headerText }}
              />
            </Link>
          </div>

          {/* Center / Right-Center: Search trigger */}
          <div className="flex flex-1 items-center justify-end md:justify-center px-4">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-9 w-40 sm:w-60 md:w-80 cursor-pointer items-center justify-between rounded-full border border-white/20 bg-white/10 px-3.5 text-left text-xs sm:text-[13px] text-white/80 transition-all hover:border-white/35 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              style={{ color: COLORS.headerText }}
              aria-label="Buscar artigos, guias e tópicos"
            >
              <span className="truncate opacity-80">Buscar artigos e guias...</span>
              <Search className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
            </button>
          </div>

          {/* Right: Quick Links */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegação rápida">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded px-3 py-1.5 text-[13px] font-medium transition-colors hover:bg-white/10"
                style={{ color: COLORS.headerText }}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Categories Bar (Ubiquitous 5 Hubs) */}
        <BlogMegaMenu sections={BLOG_NAVIGATION} activeHref={activeBlogHref} />
      </header>

      {/* ─── Mobile Drawer Overlay ─── */}
      <div
        className={`fixed inset-0 z-60 bg-black/60 transition-opacity duration-200 md:hidden ${drawerOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
        aria-hidden="true"
        onClick={closeDrawer}
      />

      {/* ─── Mobile Drawer ─── */}
      <aside
        className={`fixed left-0 top-0 z-70 flex h-full w-[82%] max-w-xs flex-col overflow-y-auto transition-transform duration-300 ease-out md:hidden ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{ backgroundColor: COLORS.headerBg }}
        aria-label="Menu lateral"
      >
        {/* Drawer Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <Logo variant="applin" locale={routeLocale} className="h-7 w-auto" style={{ color: COLORS.headerText }} />
          <button
            onClick={closeDrawer}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded p-2 transition-colors hover:bg-white/10"
            aria-label={t("header.closeMenu")}
            style={{ color: COLORS.headerText }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Search */}
        <div className="border-b border-white/10 px-4 py-3">
          <button
            type="button"
            onClick={() => {
              closeDrawer();
              setSearchOpen(true);
            }}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-full bg-white/10 px-3 py-2 text-left transition-colors hover:bg-white/15"
            style={{ color: COLORS.headerText }}
          >
            <Search className="h-4 w-4 opacity-70" aria-hidden="true" />
            <span className="text-sm opacity-80">Buscar artigos e guias...</span>
          </button>
        </div>

        {/* Drawer Sections */}
        <nav className="flex-1 space-y-6 px-4 py-4">
          {drawerSections.map((section, i) => (
            <div key={i}>
              {section.title && (
                <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-white/40">
                  {section.title}
                </h3>
              )}
              <ul className="space-y-1">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={closeDrawer}
                      aria-current={activeBlogHref === link.href ? "page" : undefined}
                      className={`flex min-h-[44px] items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-white/10 ${activeBlogHref === link.href ? "bg-white/10" : ""}`}
                      style={{ color: COLORS.headerText }}
                    >
                      {link.label}
                      <ChevronRight className="h-4 w-4 text-white/30" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

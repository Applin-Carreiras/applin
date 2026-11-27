"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Search, ChevronRight, ChevronDown, User, Headphones, Bookmark } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getInstitutionalRoutePath } from "@/lib/seo/institutional-routes";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";
import dynamic from "next/dynamic";
import { MAIN_NAV_LINKS, MOBILE_DRAWER_LINKS, HEADER_CLUSTER_LINKS } from "@/lib/editorial/navigation";
import UserMenuButton from "@/components/auth/UserMenuButton";
import AuthModal from "@/components/auth/AuthModal";
import HeaderSavedBadge from "@/components/layout/HeaderSavedBadge";
import { useCurrentUser, logout } from "@/lib/auth/authStore";

const SearchOverlay = dynamic(() => import("@/components/editorial/SearchOverlay"), { ssr: false });

/* ─── Social / Platform Icons ─── */
const SpotifyIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.496 17.306c-.216.353-.674.466-1.026.25-2.812-1.718-6.353-2.106-10.523-1.153-.404.092-.81-.16-.902-.564-.092-.404.16-.81.564-.902 4.568-1.044 8.487-.604 11.637 1.343.353.216.466.674.25 1.026zm1.468-3.262c-.272.443-.85.584-1.293.312-3.22-1.979-8.129-2.551-11.938-1.394-.499.151-1.03-.135-1.182-.634-.151-.499.135-1.03.634-1.182 4.356-1.322 9.774-.683 13.467 1.587.443.272.584.85.312 1.311zm.126-3.41c-3.86-2.292-10.228-2.503-13.896-1.39-.59.179-1.218-.16-1.398-.75-.179-.59.16-1.218.75-1.398 4.218-1.28 11.253-1.037 15.688 1.595.53.315.702 1.002.387 1.532-.315.53-1.002.702-1.531.387z" />
  </svg>
);

const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z" />
    <polygon points="10 15 15 12 10 9" />
  </svg>
);

/* ─── Color Tokens (Editorial palette for Applin) ─── */
const COLORS = {
  headerBg: "var(--header-bg)",
  headerText: "var(--header-text)",
  ctaBg: "var(--cta-bg)",
  ctaText: "var(--cta-text)",
  footerBg: "var(--footer-bg)",
  footerText: "var(--footer-text)",
} as const;

export interface RootHeaderProps {
  /** Optional variant preserved for API compatibility across routes. */
  variant?: "landing" | "blog";
}

export default function RootHeader({ variant: _variant }: RootHeaderProps = {}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const user = useCurrentUser();
  const { t } = useSafeTranslation();
  const pathname = usePathname();
  const routeLocale: RouteUiLanguage = "pt";

  const homeHref = getInstitutionalRoutePath("home", routeLocale);
  const normalizedPath = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (href.includes("#feed-artigos") && (normalizedPath === "/" || normalizedPath === "")) {
        const target = document.getElementById("feed-artigos");
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth" });
          if (typeof window !== "undefined" && window.location.hash !== "#feed-artigos") {
            window.history.pushState(null, "", "/#feed-artigos");
          }
        }
      }
    },
    [normalizedPath]
  );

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
          {/* Mobile Left: Menu Hambúrguer com Rótulo Textual (IHC anti-ícone misterioso) */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setDrawerOpen(!drawerOpen)}
              className="flex min-h-[48px] min-w-[48px] flex-col items-center justify-center rounded-lg p-1.5 transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              aria-label={drawerOpen ? t("header.closeMenu") : t("header.openMenu")}
              aria-expanded={drawerOpen}
              style={{ color: COLORS.headerText }}
            >
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              <span className="text-[10px] font-bold uppercase tracking-wider leading-none mt-0.5 opacity-90">
                Menu
              </span>
            </button>
          </div>

          {/* Desktop Left / Mobile Center: Brand Logo */}
          <div className="flex items-center">
            <Link href={homeHref} aria-label={t("header.homeLabel")} className="flex shrink-0 items-center">
              <Logo
                variant="stacked"
                theme="dark"
                locale={routeLocale}
                className="h-10 w-auto sm:h-11"
                style={{ color: COLORS.headerText }}
              />
            </Link>
          </div>

          {/* Center: Direct Navigation Links with Hover/Focus Submenus (Desktop) */}
          <nav className="hidden items-center gap-1 lg:gap-2 md:flex" aria-label="Navegação principal">
            {MAIN_NAV_LINKS.filter((link) => link.href !== "/" && link.href !== "/salvos").map((link) => {
              const hasSubItems = Boolean(link.subItems && link.subItems.length > 0);
              const isActive = !link.external && (
                link.href === "/"
                  ? normalizedPath === "/"
                  : normalizedPath.startsWith(link.href)
              );

              const linkClasses = `flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 lg:px-3.5 py-2 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                isActive
                  ? "text-white"
                  : "text-white/85 hover:text-white hover:bg-white/10"
              }`;

              const isDropdownOpen = hasSubItems && openDropdown === link.href;

              const triggerContent = (
                <>
                  <span className="flex items-center gap-2">
                    <span>{link.label}</span>
                    {link.href === "/salvos" && <HeaderSavedBadge />}
                  </span>
                  {hasSubItems ? (
                    <ChevronDown
                      className={`h-4 w-4 opacity-75 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  ) : link.external ? (
                    <span className="text-xs opacity-70" aria-hidden="true">↗</span>
                  ) : null}
                </>
              );

              return (
                <div
                  key={link.href}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(hasSubItems ? link.href : null)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClasses}
                      style={{ color: COLORS.headerText }}
                      aria-haspopup={hasSubItems ? "true" : undefined}
                    >
                      {triggerContent}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      rel={link.href === "/salvos" ? "nofollow" : undefined}
                      onClick={(e) => handleNavClick(e, link.href)}
                      aria-current={isActive ? "page" : undefined}
                      aria-haspopup={hasSubItems ? "true" : undefined}
                      className={linkClasses}
                      style={{ color: COLORS.headerText }}
                    >
                      {triggerContent}
                    </Link>
                  )}

                  {hasSubItems && link.subItems && (
                    <div
                      role="menu"
                      aria-label={`Submenu ${link.label}`}
                      onClick={() => setOpenDropdown(null)}
                      className={`absolute left-0 top-full pt-2 transition-all duration-150 z-60 ${
                        isDropdownOpen
                          ? "pointer-events-auto visible opacity-100"
                          : "pointer-events-none invisible opacity-0"
                      }`}
                    >
                      <div className="w-72 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2 shadow-2xl">
                        {link.subItems.map((sub) =>
                          sub.external ? (
                            <a
                              key={sub.href}
                              href={sub.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              role="menuitem"
                              className="flex min-h-[44px] flex-col justify-center rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]"
                            >
                              <span className="flex items-center justify-between text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                <span>{sub.label}</span>
                                <span className="text-xs text-zinc-400" aria-hidden="true">↗</span>
                              </span>
                              {sub.description && (
                                <span className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
                                  {sub.description}
                                </span>
                              )}
                            </a>
                          ) : (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              role="menuitem"
                              className="flex min-h-[44px] flex-col justify-center rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]"
                            >
                              <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                {sub.label}
                              </span>
                              {sub.description && (
                                <span className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
                                  {sub.description}
                                </span>
                              )}
                            </Link>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right: Search trigger (Mobile icon + Desktop pill) & User Account */}
          <div className="flex items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex md:hidden min-h-[48px] min-w-[48px] flex-col items-center justify-center rounded-lg p-1.5 transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 cursor-pointer"
              style={{ color: COLORS.headerText }}
              aria-label="Buscar artigos, guias e tópicos"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
              <span className="text-[10px] font-bold uppercase tracking-wider leading-none mt-0.5 opacity-90">
                Buscar
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden md:inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 lg:px-3.5 text-sm font-medium text-white/90 transition-all hover:border-white/40 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              style={{ color: COLORS.headerText }}
              aria-label="Buscar artigos, guias e tópicos"
              title="Buscar artigos, guias e temas"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden lg:inline">Buscar</span>
            </button>

            <Link
              href="/salvos"
              rel="nofollow"
              onClick={(e) => handleNavClick(e, "/salvos")}
              aria-current={normalizedPath.startsWith("/salvos") ? "page" : undefined}
              aria-label="Artigos salvos"
              title="Artigos salvos"
              className={`relative hidden md:inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-3 lg:px-3.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${
                normalizedPath.startsWith("/salvos")
                  ? "border-white/45 bg-white/20 text-white"
                  : "border-white/20 bg-white/10 text-white/90 hover:border-white/40 hover:bg-white/15"
              }`}
              style={{ color: COLORS.headerText }}
            >
              <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden lg:inline">Salvos</span>
              <HeaderSavedBadge />
            </Link>

            <UserMenuButton onOpenAuthModal={() => setAuthModalOpen(true)} />
          </div>
        </div>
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
          <Logo variant="stacked" theme="dark" locale={routeLocale} className="h-9 w-auto" style={{ color: COLORS.headerText }} />
          <button
            onClick={closeDrawer}
            className="flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg p-2 transition-colors hover:bg-white/10"
            aria-label={t("header.closeMenu")}
            style={{ color: COLORS.headerText }}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer User Account Section */}
        <div className="border-b border-white/10 px-4 py-3">
          {!user ? (
            <button
              type="button"
              onClick={() => {
                closeDrawer();
                setAuthModalOpen(true);
              }}
              className="flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-white/15 px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-white/20 cursor-pointer"
            >
              <User className="h-5 w-5" aria-hidden="true" />
              <span>Entrar com o Google</span>
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white/10 p-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-bold text-white text-xs">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">{user.name}</p>
                  <p className="text-xs text-white/70 truncate" data-clarity-mask="true">
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => logout()}
                className="rounded-lg p-2 text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Sair da conta"
              >
                Sair
              </button>
            </div>
          )}
        </div>

        {/* Drawer Search */}
        <div className="border-b border-white/10 px-4 py-3">
          <button
            type="button"
            onClick={() => {
              closeDrawer();
              setSearchOpen(true);
            }}
            className="flex min-h-[48px] w-full items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2.5 text-left transition-colors hover:bg-white/15"
            style={{ color: COLORS.headerText }}
          >
            <Search className="h-4 w-4 opacity-70" aria-hidden="true" />
            <span className="text-sm sm:text-base opacity-80">Buscar artigos e guias...</span>
          </button>
        </div>

        {/* Drawer Direct Links */}
        <nav className="flex-1 space-y-1 px-4 py-4" aria-label="Navegação móvel">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-white/50 px-2">
            Navegação
          </h3>
          <ul className="space-y-1">
            {MOBILE_DRAWER_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? normalizedPath === "/"
                  : normalizedPath.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    rel={link.href === "/salvos" ? "nofollow" : undefined}
                    onClick={(e) => {
                      closeDrawer();
                      handleNavClick(e, link.href);
                    }}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex min-h-[48px] items-center justify-between rounded-xl px-3.5 py-3 text-base font-medium transition-colors hover:bg-white/10 ${
                      isActive ? "bg-white/15 font-semibold text-white" : "text-white/85"
                    }`}
                    style={{ color: COLORS.headerText }}
                  >
                    <span className="flex items-center gap-2">
                      <span>{link.label}</span>
                      {link.href === "/salvos" && <HeaderSavedBadge />}
                    </span>
                    <ChevronRight className="h-4 w-4 text-white/40" />
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Drawer Clusters & Guias */}
          <div className="mt-5 border-t border-white/10 pt-4">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-white/50 px-2">
              Guias &amp; Clusters
            </h3>
            <ul className="space-y-1">
              {HEADER_CLUSTER_LINKS.map((cluster) => (
                <li key={cluster.href}>
                  <Link
                    href={cluster.href}
                    onClick={closeDrawer}
                    className="flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                    style={{ color: COLORS.headerText }}
                  >
                    <span>{cluster.label}</span>
                    <ChevronRight className="h-4 w-4 text-white/40" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Card Acolhedor: Applin Lê (Áudio & Vídeo) */}
          <div className="mt-6 rounded-xl border border-white/15 bg-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2 text-white">
              <Headphones className="h-4 w-4 text-[#BA2221]" aria-hidden="true" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-white/90">
                Applin Lê (Áudio &amp; Vídeo)
              </h4>
            </div>
            <p className="text-xs text-white/70 leading-relaxed">
              Ouça ensaios narrados por Dora Ramos ou assista às análises completas.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <a
                href="https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR"
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] items-center justify-between rounded-lg bg-white/10 hover:bg-white/20 px-3.5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <SpotifyIcon className="h-4 w-4 text-[#1DB954]" />
                  <span>Ouvir no Spotify</span>
                </span>
                <span className="text-xs text-white/60">↗</span>
              </a>
              <a
                href="https://www.youtube.com/@ApplinCarreiras"
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] items-center justify-between rounded-lg bg-white/10 hover:bg-white/20 px-3.5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <YoutubeIcon className="h-4 w-4 text-[#FF0000]" />
                  <span>Assistir no YouTube</span>
                </span>
                <span className="text-xs text-white/60">↗</span>
              </a>
            </div>
          </div>
        </nav>
      </aside>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
}

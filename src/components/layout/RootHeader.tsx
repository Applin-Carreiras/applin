"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Search, ChevronRight, User } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getInstitutionalRoutePath } from "@/lib/seo/institutional-routes";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";
import dynamic from "next/dynamic";
import { MAIN_NAV_LINKS, MOBILE_DRAWER_LINKS } from "@/lib/editorial/navigation";
import UserMenuButton from "@/components/auth/UserMenuButton";
import AuthModal from "@/components/auth/AuthModal";
import HeaderSavedBadge from "@/components/layout/HeaderSavedBadge";
import { useCurrentUser, logout } from "@/lib/auth/authStore";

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

export interface RootHeaderProps {
  /** Optional variant preserved for API compatibility across routes. */
  variant?: "landing" | "blog";
}

export default function RootHeader({ variant: _variant }: RootHeaderProps = {}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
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

          {/* Center: Direct Navigation Links (Desktop) */}
          <nav className="hidden items-center gap-1.5 lg:gap-3 md:flex" aria-label="Navegação principal">
            {MAIN_NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? normalizedPath === "/"
                  : normalizedPath.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  rel={link.href === "/salvos" ? "nofollow" : undefined}
                  onClick={(e) => handleNavClick(e, link.href)}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-[44px] items-center rounded-lg px-3.5 lg:px-4 py-2 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                    isActive
                      ? "text-white font-semibold bg-white/15 shadow-xs"
                      : "text-white/85 hover:text-white hover:bg-white/10"
                  }`}
                  style={{ color: COLORS.headerText }}
                >
                  <span className="flex items-center gap-2">
                    <span>{link.label}</span>
                    {link.href === "/salvos" && <HeaderSavedBadge />}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Search trigger (Desktop) & User Account */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden md:flex min-h-[44px] h-11 w-64 lg:w-80 cursor-pointer items-center justify-between rounded-full border border-white/25 bg-white/10 px-4 text-left text-sm text-white/85 transition-all hover:border-white/40 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              style={{ color: COLORS.headerText }}
              aria-label="Buscar artigos, guias e tópicos"
            >
              <span className="truncate opacity-80">Buscar artigos, guias e temas...</span>
              <Search className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
            </button>

            <UserMenuButton onOpenAuthModal={() => setAuthModalOpen(true)} />
          </div>
        </div>

        {/* ─── Mobile Line 2: Dedicated Search Bar (Quick Win 45+) ─── */}
        <div className="px-4 pb-3 pt-0.5 md:hidden">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex min-h-[46px] w-full cursor-pointer items-center justify-between rounded-xl border border-white/20 bg-white/10 px-4 text-left text-sm text-white/85 transition-all hover:border-white/35 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            style={{ color: COLORS.headerText }}
            aria-label="Buscar artigos, guias e tópicos"
          >
            <span className="truncate opacity-80">Buscar artigos, guias e temas...</span>
            <Search className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
          </button>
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
        </nav>
      </aside>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </>
  );
}

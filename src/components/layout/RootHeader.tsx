"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { Bookmark, ChevronDown, LogOut, Menu, Search, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getInstitutionalRoutePath } from "@/lib/seo/institutional-routes";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";
import { getPrimaryNavigation, type NavItem } from "@/lib/editorial/navigation";
import HeaderSavedBadge from "@/components/layout/HeaderSavedBadge";
import DesktopNavDropdown from "@/components/layout/header/DesktopNavDropdown";
import MobileNavDrawer from "@/components/layout/header/MobileNavDrawer";
import { useCurrentUser, logout } from "@/lib/auth/authStore";
import { getEditorialSectionFromPath } from "@/lib/editorial/taxonomy";
import { useActiveEditorialSection } from "@/components/layout/EditorialSectionContext";
import {
  classifyNavPageType,
  trackNavOpen,
  trackNavSelect,
  trackNavView,
  type NavPageType,
} from "@/lib/analytics/navigation";
import type { SourcePageType } from "@/lib/funnel/leadService";

const SearchOverlay = dynamic(
  () => import("@/components/editorial/SearchOverlay"),
  { ssr: false },
);
const AuthModal = dynamic(() => import("@/components/auth/AuthModal"), {
  ssr: false,
});
const NewsletterModal = dynamic(
  () => import("@/components/layout/header/NewsletterModal"),
  { ssr: false },
);

const COLORS = {
  headerBg: "var(--header-bg)",
  headerText: "var(--header-text)",
} as const;

export interface RootHeaderProps {
  /** Optional variant preserved for API compatibility across routes. */
  variant?: "landing" | "blog";
}

export function isEditorialNavItemActive(
  href: string,
  normalizedPath: string,
  activeEditorialSection?: string,
): boolean {
  if (href === "/") return normalizedPath === "/";
  if (href === "/noticias") return normalizedPath === "/noticias";
  if (href === "/blog/recentes") {
    return normalizedPath === "/blog" || normalizedPath === "/blog/recentes";
  }
  return (
    normalizedPath.startsWith(href) ||
    activeEditorialSection === href.slice(1)
  );
}

function mapNavPageTypeToLeadSource(pageType: NavPageType): SourcePageType {
  if (pageType === "home") return "blog_home";
  if (pageType === "article") return "blog_article";
  if (pageType === "section") return "blog_hub";
  return "resource_modal";
}

export default function RootHeader({
  variant: _variant,
}: RootHeaderProps = {}) {
  const [drawerOpenPath, setDrawerOpenPath] = useState<string | null>(null);
  const [openDesktopGroup, setOpenDesktopGroup] = useState<{
    id: string;
    path: string;
  } | null>(null);
  const [accountMenuPath, setAccountMenuPath] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [hiddenOnPath, setHiddenOnPath] = useState<string | null>(null);
  const [headerFocusWithin, setHeaderFocusWithin] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const trackedPageViewRef = useRef<string | null>(null);
  const lastScrollYRef = useRef(0);

  const user = useCurrentUser();
  const { t } = useSafeTranslation();
  const pathname = usePathname() || "/";
  const routeLocale: RouteUiLanguage = "pt";

  const homeHref = getInstitutionalRoutePath("home", routeLocale);
  const normalizedPath =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  const contextEditorialSection = useActiveEditorialSection();
  const activeEditorialSection =
    getEditorialSectionFromPath(normalizedPath) ?? contextEditorialSection;

  const navItems = useMemo(() => getPrimaryNavigation(), []);
  const pageType = useMemo(
    () => classifyNavPageType(normalizedPath),
    [normalizedPath],
  );

  const drawerOpen = drawerOpenPath === normalizedPath;
  const openDesktopGroupId =
    openDesktopGroup?.path === normalizedPath ? openDesktopGroup.id : null;
  const accountMenuOpen = accountMenuPath === normalizedPath;
  const keepHeaderVisible =
    drawerOpen ||
    Boolean(openDesktopGroupId) ||
    accountMenuOpen ||
    searchOpen ||
    authModalOpen ||
    newsletterOpen ||
    headerFocusWithin;
  const isMobileHeaderHidden =
    hiddenOnPath === normalizedPath && !keepHeaderVisible;

  const closeDrawer = useCallback(() => setDrawerOpenPath(null), []);
  const closeDesktopDropdown = useCallback(() => setOpenDesktopGroup(null), []);

  // Smart Sticky (mobile-only): oculta ao rolar para baixo (>80px) e reaparece ao rolar para cima
  useEffect(() => {
    if (typeof window === "undefined") return;
    lastScrollYRef.current = Math.max(0, window.scrollY || 0);
    let rafId = 0;

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const isDesktop =
          window.matchMedia?.("(min-width: 1024px)")?.matches ?? false;
        if (isDesktop || keepHeaderVisible) {
          setHiddenOnPath(null);
          lastScrollYRef.current = Math.max(0, window.scrollY || 0);
          return;
        }

        const currentY = Math.max(0, window.scrollY || 0);
        const delta = currentY - lastScrollYRef.current;

        if (currentY <= 80) {
          setHiddenOnPath(null);
          lastScrollYRef.current = currentY;
        } else if (delta > 8) {
          setHiddenOnPath(normalizedPath);
          lastScrollYRef.current = currentY;
        } else if (delta < -8) {
          setHiddenOnPath(null);
          lastScrollYRef.current = currentY;
        }
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [keepHeaderVisible, normalizedPath]);

  // Fecha popover de conta ao clicar fora ou pressionar Escape
  useEffect(() => {
    if (!accountMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuPath(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAccountMenuPath(null);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [accountMenuOpen]);

  // Registra nav_view uma vez por pageType/surface (sem duplicação)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const isDesktop = window.matchMedia?.("(min-width: 1024px)")?.matches ?? true;
    const surface = isDesktop ? "desktop_bar" : "mobile_bar";
    const key = `${surface}:${pageType}`;
    if (trackedPageViewRef.current === key) return;
    trackedPageViewRef.current = key;
    trackNavView({ surface, pageType, servicesVisible: true });
  }, [pageType]);

  const checkItemActive = useCallback(
    (href: string) =>
      isEditorialNavItemActive(href, normalizedPath, activeEditorialSection),
    [normalizedPath, activeEditorialSection],
  );

  const checkGroupActive = useCallback(
    (item: NavItem) => {
      if (!item.subItems) return checkItemActive(item.href);
      return item.subItems.some((sub) => checkItemActive(sub.href));
    },
    [checkItemActive],
  );

  const handleToggleDesktopGroup = (groupId: string) => {
    setAccountMenuPath(null);
    setOpenDesktopGroup((prev) => {
      const isCurrentlyOpen =
        prev?.id === groupId && prev?.path === normalizedPath;
      if (isCurrentlyOpen) return null;
      trackNavOpen({ surface: "desktop_dropdown", groupId, pageType });
      return { id: groupId, path: normalizedPath };
    });
  };

  const handleToggleDrawer = () => {
    setDrawerOpenPath((prev) => {
      const nextOpen = prev !== normalizedPath;
      if (nextOpen) {
        trackNavOpen({ surface: "mobile_drawer", groupId: "drawer", pageType });
        return normalizedPath;
      }
      return null;
    });
  };

  return (
    <>
      <header
        data-mobile-hidden={isMobileHeaderHidden ? "true" : "false"}
        onFocusCapture={() => setHeaderFocusWithin(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setHeaderFocusWithin(false);
          }
        }}
        className={`sticky top-0 z-50 w-full shadow-md transition-transform duration-200 ease-out motion-reduce:transition-none lg:translate-y-0 ${
          isMobileHeaderHidden ? "-translate-y-full" : "translate-y-0"
        }`}
        style={{ backgroundColor: COLORS.headerBg }}
      >
        <div className="relative mx-auto flex h-16 lg:h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Esquerda: Botão Menu (mobile/tablet) + Logo + Navegação Desktop */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3 lg:gap-6">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={handleToggleDrawer}
              className="flex lg:hidden min-h-[48px] min-w-[48px] cursor-pointer items-center justify-center rounded-lg p-2 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              aria-label={
                drawerOpen ? t("header.closeMenu") : t("header.openMenu")
              }
              aria-expanded={drawerOpen}
              style={{ color: COLORS.headerText }}
            >
              {drawerOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <Link
              href={homeHref}
              aria-label={t("header.homeLabel")}
              onClick={() =>
                trackNavSelect({
                  surface: "desktop_bar",
                  groupId: "brand",
                  destinationId: "home",
                  destinationPath: homeHref,
                  pageType,
                })
              }
              className="flex shrink-0 items-center rounded-md max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              <Logo
                variant="stacked"
                theme="dark"
                locale={routeLocale}
                className="h-9 w-auto sm:h-10 lg:h-11"
                style={{ color: COLORS.headerText }}
              />
            </Link>

            {/* Navegação Principal Desktop (barra única >= 1024px) */}
            <nav
              aria-label="Navegação principal"
              className="hidden lg:flex items-center gap-1"
            >
              {navItems.map((item) => {
                const hasSubItems = Boolean(
                  item.subItems && item.subItems.length > 0,
                );

                if (!hasSubItems) {
                  const isActive = checkItemActive(item.href);
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() =>
                        trackNavSelect({
                          surface: "desktop_bar",
                          groupId: "direct",
                          destinationId: item.id,
                          destinationPath: item.href,
                          pageType,
                        })
                      }
                      className={`relative inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                        isActive
                          ? "text-white after:absolute after:bottom-1 after:left-3 after:right-3 after:h-0.5 after:bg-[#BA2221]"
                          : "text-white/85 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                }

                return (
                  <DesktopNavDropdown
                    key={item.id}
                    item={item}
                    isOpen={openDesktopGroupId === item.id}
                    isActive={checkGroupActive(item)}
                    isChildActive={checkItemActive}
                    onToggle={() => handleToggleDesktopGroup(item.id)}
                    onClose={closeDesktopDropdown}
                    onSelectLink={(destinationId, href) =>
                      trackNavSelect({
                        surface: "desktop_dropdown",
                        groupId: item.id,
                        destinationId,
                        destinationPath: href,
                        pageType,
                      })
                    }
                  />
                );
              })}
            </nav>
          </div>

          {/* Direita: Ações Mobile (< lg) e Desktop (lg+) */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:gap-3">
            {/* Mobile/Tablet: Busca simétrica à direita */}

            <button
              type="button"
              onClick={() => {
                trackNavSelect({
                  surface: "mobile_bar",
                  groupId: "utility",
                  destinationId: "search",
                  destinationPath: "/busca",
                  pageType,
                });
                setSearchOpen(true);
              }}
              className="flex lg:hidden min-h-[48px] min-w-[48px] cursor-pointer items-center justify-center rounded-lg p-2 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              style={{ color: COLORS.headerText }}
              aria-label="Buscar artigos, guias e tópicos"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* Desktop: Busca + Divisor + Entrar/Conta + CTA Ferramentas grátis */}
            <button
              type="button"
              onClick={() => {
                trackNavSelect({
                  surface: "desktop_bar",
                  groupId: "utility",
                  destinationId: "search",
                  destinationPath: "/busca",
                  pageType,
                });
                setSearchOpen(true);
              }}
              className="hidden lg:inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              aria-label="Buscar notícias, guias e temas"
              title="Buscar notícias, guias e temas"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>

            <span
              aria-hidden="true"
              className="hidden lg:block h-5 w-px bg-white/20"
            />

            {!user ? (
              <button
                type="button"
                onClick={() => {
                  trackNavSelect({
                    surface: "desktop_bar",
                    groupId: "relacionamento",
                    destinationId: "entrar",
                    destinationPath: "/auth",
                    pageType,
                  });
                  setAuthModalOpen(true);
                }}
                className="hidden lg:inline-flex min-h-[44px] cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                Entrar
              </button>
            ) : (
              <div ref={accountMenuRef} className="relative hidden lg:block">
                <button
                  type="button"
                  onClick={() => {
                    setOpenDesktopGroup(null);
                    setAccountMenuPath((prev) =>
                      prev === normalizedPath ? null : normalizedPath,
                    );
                  }}
                  aria-expanded={accountMenuOpen}
                  aria-label="Menu da conta"
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg px-2.5 text-sm font-semibold text-white/90 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                    {user.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="max-w-[110px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown className="h-4 w-4 text-white/70" aria-hidden="true" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-slate-200/90 bg-white p-2 text-[#0A2540] shadow-xl">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-sm font-bold text-[#0A2540]">
                        {user.name}
                      </p>
                      <p
                        className="truncate text-xs text-slate-500"
                        data-clarity-mask="true"
                      >
                        {user.email}
                      </p>
                    </div>
                    <div className="pt-1.5 space-y-0.5">
                      <Link
                        href="/salvos"
                        rel="nofollow"
                        onClick={() => {
                          trackNavSelect({
                            surface: "desktop_dropdown",
                            groupId: "relacionamento",
                            destinationId: "salvos",
                            destinationPath: "/salvos",
                            pageType,
                          });
                          setAccountMenuPath(null);
                        }}
                        className="flex min-h-[40px] items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-[#0A2540] transition-colors hover:bg-slate-100"
                      >
                        <span className="flex items-center gap-2">
                          <Bookmark className="h-4 w-4 text-slate-600" aria-hidden="true" />
                          <span>Artigos salvos</span>
                        </span>
                        <HeaderSavedBadge />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          trackNavSelect({
                            surface: "desktop_dropdown",
                            groupId: "relacionamento",
                            destinationId: "sair",
                            destinationPath: "/auth",
                            pageType,
                          });
                          setAccountMenuPath(null);
                          logout();
                        }}
                        className="flex min-h-[40px] w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0A2540]"
                      >
                        <LogOut className="h-4 w-4 text-slate-500" aria-hidden="true" />
                        <span>Sair da conta</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <Link
              href="/ferramentas"
              onClick={() =>
                trackNavSelect({
                  surface: "desktop_bar",
                  groupId: "cta",
                  destinationId: "ferramentas-cta",
                  destinationPath: "/ferramentas",
                  pageType,
                })
              }
              className="hidden lg:inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#BA2221] px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#9d1a19] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              Ferramentas grátis
            </Link>
          </div>
        </div>
      </header>

      <MobileNavDrawer
        open={drawerOpen}
        items={navItems}
        routeLocale={routeLocale}
        user={user}
        closeMenuLabel={t("header.closeMenu")}
        isItemActive={checkItemActive}
        isGroupActive={checkGroupActive}
        onClose={closeDrawer}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenNewsletter={() => setNewsletterOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={() => logout()}
        onToggleGroup={(groupId, nextOpen) => {
          if (nextOpen) {
            trackNavOpen({ surface: "mobile_drawer", groupId, pageType });
          }
        }}
        onSelectLink={(groupId, destinationId, href) =>
          trackNavSelect({
            surface: "mobile_drawer",
            groupId,
            destinationId,
            destinationPath: href,
            pageType,
          })
        }
        returnFocusRef={menuButtonRef}
      />

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      {authModalOpen && (
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
        />
      )}

      {newsletterOpen && (
        <NewsletterModal
          open={newsletterOpen}
          onClose={() => setNewsletterOpen(false)}
          sourcePageType={mapNavPageTypeToLeadSource(pageType)}
        />
      )}
    </>
  );
}

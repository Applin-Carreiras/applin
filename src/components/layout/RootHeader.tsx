"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Search, ChevronRight, User } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getInstitutionalRoutePath } from "@/lib/seo/institutional-routes";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";
import dynamic from "next/dynamic";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";
import {
  MOBILE_DRAWER_LINKS,
  EDITORIAL_SUBNAV_EDITORIAL_LINKS,
  EDITORIAL_SUBNAV_UTILITY_LINKS,
} from "@/lib/editorial/navigation";
import HeaderSavedBadge from "@/components/layout/HeaderSavedBadge";
import { useCurrentUser, logout } from "@/lib/auth/authStore";
import { getEditorialSectionFromPath } from "@/lib/editorial/taxonomy";
import { useActiveEditorialSection } from "@/components/layout/EditorialSectionContext";

const SearchOverlay = dynamic(() => import("@/components/editorial/SearchOverlay"), { ssr: false });
const AuthModal = dynamic(() => import("@/components/auth/AuthModal"), { ssr: false });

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

export function isEditorialNavItemActive(
  href: string,
  normalizedPath: string,
  activeEditorialSection?: string,
): boolean {
  if (href === "/") return normalizedPath === "/";
  if (href === "/noticias") return normalizedPath === "/noticias";
  return normalizedPath.startsWith(href) || activeEditorialSection === href.slice(1);
}

export interface EditorialNavScrollState {
  isFloating: boolean;
  isVisible: boolean;
  accumulatedScrollUp: number;
  accumulatedScrollDown: number;
}

const SUBNAV_FLOAT_ENTER_Y = 96;
const SUBNAV_TOP_RESET_Y = 2;
const SUBNAV_REVEAL_UP_DELTA = 10;
const SUBNAV_HIDE_DOWN_DELTA = 8;

export function computeNextEditorialNavState(
  prev: EditorialNavScrollState,
  currentScrollY: number,
  lastScrollY: number,
): EditorialNavScrollState {
  const scrollDelta = currentScrollY - lastScrollY;

  if (currentScrollY <= SUBNAV_TOP_RESET_Y) {
    return {
      isFloating: false,
      isVisible: true,
      accumulatedScrollUp: 0,
      accumulatedScrollDown: 0,
    };
  }

  if (!prev.isFloating) {
    if (currentScrollY >= SUBNAV_FLOAT_ENTER_Y && scrollDelta > 0) {
      return {
        isFloating: true,
        isVisible: false,
        accumulatedScrollUp: 0,
        accumulatedScrollDown: 0,
      };
    }
    return prev;
  }

  if (scrollDelta > 0) {
    const nextDown = prev.accumulatedScrollDown + scrollDelta;
    const shouldHide = prev.isVisible ? nextDown >= SUBNAV_HIDE_DOWN_DELTA : true;
    return {
      isFloating: true,
      isVisible: !shouldHide,
      accumulatedScrollUp: 0,
      accumulatedScrollDown: shouldHide ? 0 : nextDown,
    };
  }

  if (scrollDelta < 0) {
    const nextUp = prev.accumulatedScrollUp + Math.abs(scrollDelta);
    const shouldShow = prev.isVisible ? true : nextUp >= SUBNAV_REVEAL_UP_DELTA;
    return {
      isFloating: true,
      isVisible: shouldShow,
      accumulatedScrollUp: shouldShow ? 0 : nextUp,
      accumulatedScrollDown: 0,
    };
  }

  return prev;
}

export default function RootHeader({ variant: _variant }: RootHeaderProps = {}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [isSubnavFloating, setIsSubnavFloating] = useState(false);
  const [isSubnavVisible, setIsSubnavVisible] = useState(true);
  const [subnavHeight, setSubnavHeight] = useState(45);
  const subnavRef = useRef<HTMLDivElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerCloseButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasDrawerOpenRef = useRef(false);
  const lastScrollY = useRef(0);
  const navScrollStateRef = useRef<EditorialNavScrollState>({
    isFloating: false,
    isVisible: true,
    accumulatedScrollUp: 0,
    accumulatedScrollDown: 0,
  });
  const user = useCurrentUser();
  const { t } = useSafeTranslation();
  const pathname = usePathname();
  const routeLocale: RouteUiLanguage = "pt";

  const homeHref = getInstitutionalRoutePath("home", routeLocale);
  const normalizedPath = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  const contextEditorialSection = useActiveEditorialSection();
  const activeEditorialSection = getEditorialSectionFromPath(normalizedPath) ?? contextEditorialSection;

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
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
  };

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    if (drawerOpen) {
      wasDrawerOpenRef.current = true;
      drawerCloseButtonRef.current?.focus({ preventScroll: true });
      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setDrawerOpen(false);
        }
      };
      document.addEventListener("keydown", handleEscape);
      return () => {
        document.body.style.overflow = "";
        document.removeEventListener("keydown", handleEscape);
      };
    }

    if (wasDrawerOpenRef.current) {
      wasDrawerOpenRef.current = false;
      menuButtonRef.current?.focus({ preventScroll: true });
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  useEffect(() => {
    const subnavEl = subnavRef.current;
    const syncSubnavHeight = () => {
      if (!subnavEl) return;
      const height = Math.round(subnavEl.getBoundingClientRect().height);
      if (height > 0) {
        setSubnavHeight(height);
        document.documentElement.style.setProperty("--editorial-subnav-height", `${height}px`);
      }
    };

    syncSubnavHeight();
    let resizeObserver: ResizeObserver | null = null;
    if (subnavEl && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(syncSubnavHeight);
      resizeObserver.observe(subnavEl);
    }

    const onScroll = () => {
      const maxScrollY = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        0,
      );
      const currentScrollY = Math.min(Math.max(window.scrollY, 0), maxScrollY);
      const next = computeNextEditorialNavState(
        navScrollStateRef.current,
        currentScrollY,
        lastScrollY.current,
      );

      navScrollStateRef.current = next;
      setIsSubnavFloating(next.isFloating);
      setIsSubnavVisible(next.isVisible);
      lastScrollY.current = currentScrollY;
    };

    lastScrollY.current = Math.max(window.scrollY, 0);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      resizeObserver?.disconnect();
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.editorialNavState = !isSubnavFloating
      ? "top"
      : isSubnavVisible
        ? "floating"
        : "hidden";
  }, [isSubnavFloating, isSubnavVisible]);

  return (
    <>
      {/* ─── Top Header Bar (Estilo InfoMoney: Menu + Busca à esquerda, Logo centralizada, CTA à direita) ─── */}
      <header
        className="sticky top-0 z-50 w-full shadow-md"
        style={{ backgroundColor: COLORS.headerBg }}
      >
        <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 md:grid md:grid-cols-3">
          {/* Left: Hamburger Menu (Mobile + Desktop) + Desktop Search Pill */}
          <div className="flex items-center gap-2 sm:gap-3 md:justify-self-start">
            <button
              ref={menuButtonRef}
              onClick={() => setDrawerOpen(!drawerOpen)}
              className="flex min-h-[48px] min-w-[48px] flex-col items-center justify-center rounded-lg p-1.5 transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 cursor-pointer"
              aria-label={drawerOpen ? t("header.closeMenu") : t("header.openMenu")}
              aria-expanded={drawerOpen}
              style={{ color: COLORS.headerText }}
            >
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              <span className="text-[10px] font-bold uppercase tracking-wider leading-none mt-0.5 opacity-90 md:sr-only">
                Menu
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden md:inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full border border-white/25 bg-white/5 px-4 text-sm font-medium text-white/85 transition-all hover:border-white/45 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              style={{ color: COLORS.headerText }}
              aria-label="Buscar artigos, guias e tópicos"
              title="Buscar notícias, guias e temas"
            >
              <Search className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
              <span className="hidden lg:inline">Buscar notícias, guias e temas</span>
              <span className="lg:hidden">Buscar</span>
            </button>
          </div>

          {/* Center: Brand Logo (Centered on Mobile & Desktop) */}
          <div className="flex items-center justify-center md:justify-self-center">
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

          {/* Right: Mobile Search Icon & Desktop Primary CTA */}
          <div className="flex items-center justify-end gap-1 sm:gap-3 md:justify-self-end">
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

            <Link
              href="/ferramentas"
              className="hidden md:inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#BA2221] hover:bg-[#9d1a19] px-5 text-sm font-bold text-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              Ferramentas Grátis
            </Link>
          </div>
        </div>
      </header>

      {/* ─── Sub-barra Editorial Centralizada (Esconde ao descer, retorna ao subir sem CLS) ─── */}
      <div
        className="relative"
        style={isSubnavFloating ? { height: `${subnavHeight}px` } : undefined}
      >
        <div
          ref={subnavRef}
          className={`border-t border-white/10 bg-[#061526] transition-transform duration-200 ease-out will-change-transform ${
            isSubnavFloating
              ? `fixed inset-x-0 top-16 z-[45] shadow-md ${isSubnavVisible ? "translate-y-0" : "-translate-y-full pointer-events-none"}`
              : "relative translate-y-0"
          }`}
          aria-hidden={isSubnavFloating && !isSubnavVisible}
          inert={isSubnavFloating && !isSubnavVisible ? true : undefined}
        >
          <nav
            aria-label="Navegação principal"
            className="mx-auto flex max-w-7xl items-center xl:justify-center gap-0.5 lg:gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8 no-scrollbar"
          >
            {EDITORIAL_SUBNAV_EDITORIAL_LINKS.map((item) => {
              const isSubActive = item.href.startsWith("/?")
                ? false
                : isEditorialNavItemActive(item.href, normalizedPath, activeEditorialSection);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isSubActive ? "page" : undefined}
                  className={`relative shrink-0 whitespace-nowrap px-2 lg:px-2.5 py-2.5 text-[13px] font-semibold transition-colors min-h-[44px] inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                    isSubActive
                      ? "text-white after:absolute after:bottom-0 after:left-2.5 after:right-2.5 after:h-0.5 after:bg-[#BA2221]"
                      : "text-white/80 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <span
              aria-hidden="true"
              className="mx-1.5 h-4 w-px shrink-0 bg-white/25"
            />
            {EDITORIAL_SUBNAV_UTILITY_LINKS.map((item) => {
              const isSubActive = item.href.startsWith("/?")
                ? false
                : isEditorialNavItemActive(item.href, normalizedPath, activeEditorialSection);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isSubActive ? "page" : undefined}
                  className={`relative shrink-0 whitespace-nowrap px-2 lg:px-2.5 py-2.5 text-[13px] font-semibold transition-colors min-h-[44px] inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                    isSubActive
                      ? "text-white after:absolute after:bottom-0 after:left-2.5 after:right-2.5 after:h-0.5 after:bg-[#BA2221]"
                      : "text-white/75 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* ─── Drawer Overlay (Mobile + Desktop) ─── */}
      <div
        className={`fixed inset-0 z-60 bg-black/60 transition-opacity duration-200 ${drawerOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"}`}
        aria-hidden="true"
        onClick={closeDrawer}
      />

      {/* ─── Side Drawer (Conta, Salvos, Busca e Navegação) ─── */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-hidden={!drawerOpen}
        inert={!drawerOpen ? true : undefined}
        className={`fixed left-0 top-0 z-70 flex h-full w-[82%] max-w-xs flex-col overflow-y-auto transition-transform duration-300 ease-out ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{ backgroundColor: COLORS.headerBg }}
        aria-label="Menu lateral"
      >
        {/* Drawer Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <Logo variant="stacked" theme="dark" locale={routeLocale} className="h-9 w-auto" style={{ color: COLORS.headerText }} />
          <button
            ref={drawerCloseButtonRef}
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
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-white/50 px-2">
            Navegação
          </p>
          <ul className="space-y-1">
            {MOBILE_DRAWER_LINKS.map((link) => {
              const isActive = isEditorialNavItemActive(
                link.href,
                normalizedPath,
                activeEditorialSection,
              );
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
            {isFunnelEnabled() && (
              <li>
                <Link
                  href="/analise"
                  onClick={closeDrawer}
                  aria-current={normalizedPath === "/analise" ? "page" : undefined}
                  className={`flex min-h-[48px] items-center justify-between rounded-xl px-3.5 py-3 text-base font-medium transition-colors hover:bg-white/10 ${
                    normalizedPath === "/analise"
                      ? "bg-white/15 font-semibold text-white"
                      : "text-white/85"
                  }`}
                  style={{ color: COLORS.headerText }}
                >
                  <span>Raio-X de Currículo ATS</span>
                  <ChevronRight className="h-4 w-4 text-white/40" />
                </Link>
              </li>
            )}
          </ul>
        </nav>
      </aside>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      {authModalOpen && (
        <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      )}
    </>
  );
}

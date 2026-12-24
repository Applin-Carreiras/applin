"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  ChevronDown,
  Mail,
  Search,
  User,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import HeaderSavedBadge from "@/components/layout/HeaderSavedBadge";
import type { NavItem } from "@/lib/editorial/navigation";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";

export interface DrawerUserSummary {
  name: string;
  email: string;
}

export interface MobileNavDrawerProps {
  open: boolean;
  items: readonly NavItem[];
  routeLocale: RouteUiLanguage;
  user: DrawerUserSummary | null;
  closeMenuLabel: string;
  isItemActive: (href: string) => boolean;
  isGroupActive: (item: NavItem) => boolean;
  onClose: () => void;
  onOpenSearch: () => void;
  onOpenNewsletter: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onToggleGroup: (groupId: string, nextOpen: boolean) => void;
  onSelectLink: (groupId: string, destinationId: string, href: string) => void;
  returnFocusRef: React.RefObject<HTMLButtonElement | null>;
}

export default function MobileNavDrawer({
  open,
  items,
  routeLocale,
  user,
  closeMenuLabel,
  isItemActive,
  isGroupActive,
  onClose,
  onOpenSearch,
  onOpenNewsletter,
  onOpenAuth,
  onLogout,
  onToggleGroup,
  onSelectLink,
  returnFocusRef,
}: MobileNavDrawerProps) {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  // Sempre recolhe os grupos ao abrir a gaveta para manter escaneabilidade
  useEffect(() => {
    if (open) {
      setExpandedGroups({});
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      closeButtonRef.current?.focus({ preventScroll: true });

      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          onClose();
        }
      };

      document.addEventListener("keydown", handleEscape);
      return () => {
        document.body.style.overflow = previousOverflow;
        document.removeEventListener("keydown", handleEscape);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef.current?.focus({ preventScroll: true });
    }
  }, [open, onClose, returnFocusRef]);

  const handleGroupToggle = (groupId: string) => {
    setExpandedGroups((prev) => {
      const nextOpen = !prev[groupId];
      onToggleGroup(groupId, nextOpen);
      return { ...prev, [groupId]: nextOpen };
    });
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-60 bg-black/60 transition-opacity duration-200 ${
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        aria-hidden="true"
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        inert={!open ? true : undefined}
        aria-label="Menu lateral"
        className={`fixed left-0 top-0 z-70 flex h-full w-[90vw] max-w-[360px] flex-col overflow-y-auto bg-[var(--header-bg)] text-[var(--header-text)] shadow-2xl transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Cabeçalho da gaveta */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
          <Logo
            variant="stacked"
            theme="dark"
            locale={routeLocale}
            className="h-9 w-auto text-[var(--header-text)]"
          />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="flex min-h-[48px] min-w-[48px] cursor-pointer items-center justify-center rounded-lg p-2 text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            aria-label={closeMenuLabel}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Prioridade 1: Busca + CTA Ferramentas grátis */}
        <div className="space-y-3 border-b border-white/10 px-4 py-4">
          <button
            type="button"
            onClick={() => {
              onSelectLink("drawer_actions", "search", "/busca");
              onClose();
              onOpenSearch();
            }}
            className="flex min-h-[48px] w-full cursor-pointer items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-left text-base text-white/90 transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <Search className="h-4 w-4 shrink-0 text-white/75" aria-hidden="true" />
            <span>Buscar no Applin</span>
          </button>

          <Link
            href="/ferramentas"
            onClick={() => {
              onSelectLink("drawer_actions", "ferramentas-cta", "/ferramentas");
              onClose();
            }}
            className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#BA2221] px-4 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#9d1a19] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            Ferramentas grátis
          </Link>
        </div>

        {/* Prioridade 2: Árvore única de navegação */}
        <nav className="flex-1 px-4 py-3" aria-label="Navegação móvel">
          <ul className="divide-y divide-white/10">
            {items.map((item) => {
              const hasSubItems = Boolean(item.subItems && item.subItems.length > 0);
              const isDirectActive = !hasSubItems && isItemActive(item.href);
              const groupActive = hasSubItems && isGroupActive(item);
              const isExpanded = Boolean(expandedGroups[item.id]);
              const panelId = `mobile-nav-group-${item.id}`;

              if (!hasSubItems) {
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      aria-current={isDirectActive ? "page" : undefined}
                      onClick={() => {
                        onSelectLink("direct", item.id, item.href);
                        onClose();
                      }}
                      className={`flex min-h-[48px] items-center justify-between px-1 py-3 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                        isDirectActive
                          ? "text-white"
                          : "text-white/90 hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {isDirectActive && (
                          <span
                            className="h-2 w-2 rounded-full bg-[#BA2221]"
                            aria-hidden="true"
                          />
                        )}
                        <span>{item.label}</span>
                      </span>
                    </Link>
                  </li>
                );
              }

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleGroupToggle(item.id)}
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    className="flex min-h-[48px] w-full cursor-pointer items-center justify-between px-1 py-3 text-left text-base font-semibold text-white/95 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    <span className="flex items-center gap-2">
                      {groupActive && (
                        <span
                          className="h-2 w-2 rounded-full bg-[#BA2221]"
                          aria-hidden="true"
                        />
                      )}
                      <span>{item.label}</span>
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-white/70 transition-transform duration-150 ${
                        isExpanded ? "rotate-180 text-white" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {/* Links permanecem no HTML mesmo recolhidos para SEO/crawlers */}
                  <div
                    id={panelId}
                    aria-hidden={!isExpanded}
                    inert={!isExpanded ? true : undefined}
                    className={isExpanded ? "pb-3" : "hidden"}
                  >
                    <ul className="space-y-1">
                      {item.subItems!.map((sub) => {
                        const subActive = isItemActive(sub.href);
                        return (
                          <li key={sub.id}>
                            <Link
                              href={sub.href}
                              aria-current={subActive ? "page" : undefined}
                              onClick={() => {
                                onSelectLink(item.id, sub.id, sub.href);
                                onClose();
                              }}
                              className={`block min-h-[48px] rounded-xl px-3 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
                                subActive
                                  ? "bg-white/15 text-white"
                                  : "bg-white/[0.06] text-white/90 hover:bg-white/10"
                              }`}
                            >
                              <span className="block text-[15px] font-semibold leading-snug text-white">
                                {sub.label}
                              </span>
                              {sub.description && (
                                <span className="mt-0.5 block text-xs leading-snug text-white/70">
                                  {sub.description}
                                </span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Prioridade 3: Relacionamento (Newsletter, Salvos, Conta) */}
        <div className="border-t border-white/10 px-4 py-4 space-y-1">
          <button
            type="button"
            onClick={() => {
              onSelectLink("relacionamento", "newsletter", "/newsletter");
              onClose();
              onOpenNewsletter();
            }}
            className="flex min-h-[48px] w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-2.5 text-left text-base font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <Mail className="h-5 w-5 shrink-0 text-white/75" aria-hidden="true" />
            <span>Receber novidades por e-mail</span>
          </button>

          <Link
            href="/salvos"
            rel="nofollow"
            aria-current={isItemActive("/salvos") ? "page" : undefined}
            onClick={() => {
              onSelectLink("relacionamento", "salvos", "/salvos");
              onClose();
            }}
            className={`flex min-h-[48px] items-center justify-between rounded-xl px-2 py-2.5 text-base font-medium transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
              isItemActive("/salvos")
                ? "bg-white/15 font-semibold text-white"
                : "text-white/90 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-3">
              <Bookmark className="h-5 w-5 shrink-0 text-white/75" aria-hidden="true" />
              <span>Artigos salvos</span>
            </span>
            <HeaderSavedBadge />
          </Link>

          {!user ? (
            <button
              type="button"
              onClick={() => {
                onSelectLink("relacionamento", "entrar", "/auth");
                onClose();
                onOpenAuth();
              }}
              className="flex min-h-[48px] w-full cursor-pointer items-center gap-3 rounded-xl px-2 py-2.5 text-left text-base font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              <User className="h-5 w-5 shrink-0 text-white/75" aria-hidden="true" />
              <span>Entrar</span>
            </button>
          ) : (
            <div className="mt-2 flex items-center justify-between gap-2 rounded-xl bg-white/10 p-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-white">
                    {user.name}
                  </p>
                  <p
                    className="truncate text-xs text-white/70"
                    data-clarity-mask="true"
                  >
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectLink("relacionamento", "sair", "/auth");
                  onLogout();
                }}
                className="min-h-[44px] cursor-pointer rounded-lg px-2.5 text-xs font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Sair da conta"
              >
                Sair
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

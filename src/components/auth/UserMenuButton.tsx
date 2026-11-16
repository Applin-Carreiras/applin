"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { User, Bookmark, LogOut, ChevronDown, MapPin, Settings } from "lucide-react";
import { useCurrentUser, logout } from "@/lib/auth/authStore";
import ProfileEditModal from "./ProfileEditModal";

interface UserMenuButtonProps {
  onOpenAuthModal: () => void;
  className?: string;
}

export default function UserMenuButton({
  onOpenAuthModal,
  className = "",
}: UserMenuButtonProps) {
  const user = useCurrentUser();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleClose = useCallback(() => {
    setDropdownOpen(false);
  }, []);

  // Fechar dropdown ao clicar fora ou pressionar Escape
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        handleClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    if (dropdownOpen) {
      window.addEventListener("click", handleOutsideClick);
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("click", handleOutsideClick);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen, handleClose]);

  if (!user) {
    return (
      <button
        type="button"
        onClick={onOpenAuthModal}
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border border-amber-400/80 bg-amber-400/10 px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition-all hover:bg-amber-400/20 hover:border-amber-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${className}`}
        aria-label="Entrar ou criar conta no Applin Carreiras"
      >
        <User className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
        <span className="hidden sm:inline">Entrar ou Cadastrar</span>
        <span className="sm:hidden font-semibold">Entrar</span>
      </button>
    );
  }

  // Gera as iniciais do nome do usuário (ex.: "Genildo Burgos" -> "GB")
  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <div ref={containerRef} className={`relative inline-block text-left ${className}`}>
      <button
        type="button"
        onClick={() => setDropdownOpen((prev) => !prev)}
        aria-expanded={dropdownOpen}
        aria-haspopup="true"
        aria-label={`Menu da conta de ${user.name}`}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 bg-white/10 py-1 pl-1.5 pr-3 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-white/20 hover:border-white/40 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
      >
        {/* Avatar Circular com Iniciais */}
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 font-bold text-white text-xs shadow-xs">
          {initials || "U"}
        </div>
        <span className="hidden sm:inline-block max-w-[120px] truncate">{user.name.split(" ")[0]}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-white/70 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {/* Dropdown Popover */}
      {dropdownOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2 shadow-2xl z-90 animate-fade-in"
        >
          {/* Cabeçalho do Usuário */}
          <div className="border-b border-zinc-100 dark:border-zinc-800/80 px-3 py-2.5">
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
              {user.name}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate" data-clarity-mask="true">
              {user.email}
            </p>
            {user.city || user.state ? (
              <div className="flex items-center gap-1.5 mt-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {[user.city, user.state].filter(Boolean).join(", ")}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setProfileModalOpen(true);
                  handleClose();
                }}
                className="flex items-center gap-1.5 mt-1.5 text-xs text-zinc-500 hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-400 transition-colors cursor-pointer"
              >
                <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Adicionar localização</span>
              </button>
            )}
          </div>

          {/* Links do Menu */}
          <div className="py-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setProfileModalOpen(true);
                handleClose();
              }}
              className="w-full flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer text-left"
            >
              <Settings className="h-4 w-4 text-zinc-500 dark:text-zinc-400 shrink-0" aria-hidden="true" />
              <span>Meu Perfil</span>
            </button>

            <Link
              href="/salvos"
              rel="nofollow"
              role="menuitem"
              onClick={handleClose}
              className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Bookmark className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Meus Artigos Salvos</span>
            </Link>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                logout();
                handleClose();
              }}
              className="w-full flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer text-left"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Sair da conta</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal de Edição de Perfil */}
      <ProfileEditModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />
    </div>
  );
}

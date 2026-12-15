"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { X, User, MapPin, Loader2, Check, ChevronDown } from "lucide-react";
import { useCurrentUser, updateUserProfile } from "@/lib/auth/authStore";
import { BRAZIL_STATES } from "@/lib/geo/brazilStates";
import { showApplinToast } from "@/lib/ui/toast";

interface ProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProfileEditModal({ isOpen, onClose }: ProfileEditModalProps) {
  const user = useCurrentUser();
  const modalRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState(user?.name || "");
  const [state, setState] = useState(user?.state || "");
  const [city, setCity] = useState(user?.city || "");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Sincroniza campos quando o modal abre com os dados do usuário
  useEffect(() => {
    if (!isOpen || !user) return;
    const timer = window.setTimeout(() => {
      setName(user.name || "");
      setState(user.state || "");
      setCity(user.city || "");
      setErrorMessage("");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isOpen, user]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen || !user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanCity = city.trim();

    if (!cleanName || cleanName.length < 2) {
      setErrorMessage("Por favor, digite seu nome completo.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          name: cleanName,
          state: state || undefined,
          city: cleanCity || undefined,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        updateUserProfile({
          name: cleanName,
          state: state || undefined,
          city: cleanCity || undefined,
        });
        showApplinToast("✓ Perfil atualizado com sucesso!", "success");
        onClose();
      } else {
        setErrorMessage(data.error || "Não foi possível atualizar o perfil.");
      }
    } catch (err) {
      console.error("[ProfileEditModal] Erro ao salvar alterações:", err);
      setErrorMessage("Erro de conexão. Verifique sua internet e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-90 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-edit-title"
    >
      <div className="fixed inset-0 -z-10" aria-hidden="true" onClick={onClose} />

      <div
        ref={modalRef}
        className="relative w-full max-w-md my-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-2xl space-y-5 animate-scale-up"
      >
        {/* Botão de Fechar */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar edição de perfil"
          className="absolute right-4 top-4 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Cabeçalho */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
            <User className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="profile-edit-title"
              className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
            >
              Meu Perfil
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              Gerencie seus dados e preferências regionais
            </p>
          </div>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {/* E-mail (Somente leitura para integridade da conta) */}
          <div>
            <label
              htmlFor="profile-email-readonly"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
            >
              E-mail de acesso
            </label>
            <input
              id="profile-email-readonly"
              type="text"
              readOnly
              disabled
              value={user.email}
              className="w-full min-h-[46px] rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 px-3.5 py-2.5 text-sm text-zinc-500 dark:text-zinc-400 cursor-not-allowed select-none"
            />
            <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
              O e-mail é o identificador único da sua conta.
            </p>
          </div>

          {/* Nome */}
          <div>
            <label
              htmlFor="profile-name"
              className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
            >
              Nome completo <span className="text-rose-600">*</span>
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMessage) setErrorMessage("");
              }}
              className="w-full min-h-[46px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:border-zinc-900 dark:focus:border-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-colors"
            />
          </div>

          {/* Grid Estado (UF) e Cidade */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-1">
              <label
                htmlFor="profile-state"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
              >
                Estado (UF)
              </label>
              <div className="relative">
                <select
                  id="profile-state"
                  value={state}
                  onChange={(e) => {
                    setState(e.target.value);
                    if (errorMessage) setErrorMessage("");
                  }}
                  className="w-full min-h-[46px] appearance-none rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2.5 text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:border-zinc-900 dark:focus:border-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 cursor-pointer"
                >
                  <option value="">UF</option>
                  {BRAZIL_STATES.map((st) => (
                    <option key={st.uf} value={st.uf}>
                      {st.uf}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="profile-city"
                className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
              >
                Cidade
              </label>
              <input
                id="profile-city"
                type="text"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  if (errorMessage) setErrorMessage("");
                }}
                placeholder="Ex: Rio de Janeiro"
                className="w-full min-h-[46px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:border-zinc-900 dark:focus:border-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-colors"
              />
            </div>
          </div>

          <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 p-3 border border-zinc-200/80 dark:border-zinc-800 flex items-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-400">
            <MapPin className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Sua localização ajuda o Applin Carreiras a destacar tabelas salariais de convenções coletivas e oportunidades do seu estado.
            </span>
          </div>

          {errorMessage && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{errorMessage}</p>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 px-5 py-3 text-sm font-semibold text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-60 transition-colors shadow-2xs cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Salvando alterações...</span>
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Salvar Alterações</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-5 py-3 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

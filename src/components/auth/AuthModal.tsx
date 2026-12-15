"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import {
  X,
  ShieldCheck,
  Bookmark,
  Mail,
  Loader2,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  Sparkles,
  User,
} from "lucide-react";
import {
  type UserProfile,
  loginWithGoogleMock,
  loginWithGoogleCredential,
  loginWithFullProfile,
  updateUserProfile,
} from "@/lib/auth/authStore";
import { getGoogleClientId, isGoogleAuthAvailable } from "@/lib/auth/googleAuth";
import { BRAZIL_STATES } from "@/lib/geo/brazilStates";
import { showApplinToast } from "@/lib/ui/toast";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  initialTab?: "register" | "login";
}

type ModalStep = "form" | "verify_code" | "complete_profile";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
              shape?: "rectangular" | "pill" | "circle" | "square";
              width?: number | string;
              locale?: string;
            }
          ) => void;
          prompt: () => void;
        };
      };
    };
  }
}

export default function AuthModal({
  isOpen,
  onClose,
  title: customTitle,
  description: customDescription,
  initialTab = "register",
}: AuthModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  // Estados de navegação interna do modal
  const [modalStep, setModalStep] = useState<ModalStep>("form");
  const [activeTab, setActiveTab] = useState<"register" | "login">(initialTab);
  const [isGsiLoaded, setIsGsiLoaded] = useState(false);

  // Campos do fluxo progressivo em etapas
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [otpCode, setOtpCode] = useState("");

  // Estados de carregamento e mensagens
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  // Usuário autenticado para onboarding de perfil no passo final
  const [authenticatedUser, setAuthenticatedUser] = useState<UserProfile | null>(null);

  const isAvailable = isGoogleAuthAvailable();
  const clientId = getGoogleClientId();

  // Reset de estados ao fechar ou reabrir
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      setModalStep("form");
      setActiveTab(initialTab);
      setErrorMessage("");
      setOtpCode("");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isOpen, initialTab]);

  // Contagem regressiva do botão de reenvio do OTP
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const handleTabSwitch = (tab: "register" | "login") => {
    setActiveTab(tab);
    setErrorMessage("");
    setModalStep("form");
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    },
    [onClose]
  );

  // Trava scroll da página e gerencia acessibilidade ESC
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

  // Carrega e inicializa o script oficial do Google Identity Services (GSI)
  useEffect(() => {
    if (!isOpen || !isAvailable || modalStep !== "form") {
      return;
    }

    const setupGoogleGsi = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response: { credential: string }) => {
          setLoading(true);
          setErrorMessage("");
          try {
            const apiRes = await fetch("/api/auth/google", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ credential: response.credential }),
            });
            const data = await apiRes.json();
            if (apiRes.ok && data.success && data.user) {
              loginWithFullProfile(data.user, data.savedSlugs);

              // Se o usuário ainda não tiver estado ou cidade cadastrados, avança para onboarding amigável
              if (!data.user.state || !data.user.city) {
                setAuthenticatedUser(data.user);
                setName(data.user.name || "");
                setState(data.user.state || "");
                setCity(data.user.city || "");
                setModalStep("complete_profile");
              } else {
                showApplinToast(`✓ Bem-vindo(a) de volta, ${data.user.name}!`, "success");
                onClose();
              }
            } else {
              setErrorMessage(data.error || "Não foi possível autenticar com o Google.");
            }
          } catch (err) {
            console.error("[AuthModal] Erro ao sincronizar com Google:", err);
            const user = loginWithGoogleCredential(response.credential);
            if (user) {
              if (!user.state || !user.city) {
                setAuthenticatedUser(user);
                setName(user.name || "");
                setState(user.state || "");
                setCity(user.city || "");
                setModalStep("complete_profile");
              } else {
                showApplinToast(`Bem-vindo(a), ${user.name}! Seus artigos estão salvos.`, "success");
                onClose();
              }
            }
          } finally {
            setLoading(false);
          }
        },
      });

      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        text: activeTab === "register" ? "signup_with" : "signin_with",
        shape: "rectangular",
        width: 320,
        locale: "pt-BR",
      });

      setIsGsiLoaded(true);
    };

    if (window.google?.accounts?.id) {
      setupGoogleGsi();
      return;
    }

    const scriptId = "google-gsi-script";
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = () => setupGoogleGsi();
      document.body.appendChild(script);
    } else {
      script.addEventListener("load", setupGoogleGsi);
    }
  }, [isOpen, isAvailable, clientId, activeTab, modalStep, onClose]);

  if (!isOpen) return null;

  // Fallback seguro para ambiente de desenvolvimento sem chave do Google
  const handleFallbackSignIn = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const mock = {
        id: "google-user-1029384756",
        name: "Genildo Burgos",
        email: "genildinho12@gmail.com",
      };
      const apiRes = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mockProfile: mock }),
      });
      const data = await apiRes.json();
      if (apiRes.ok && data.success && data.user) {
        loginWithFullProfile(data.user, data.savedSlugs);
        if (!data.user.state || !data.user.city) {
          setAuthenticatedUser(data.user);
          setName(data.user.name || "");
          setState(data.user.state || "");
          setCity(data.user.city || "");
          setModalStep("complete_profile");
        } else {
          showApplinToast(`Modo demonstração: Conectado como ${data.user.name}.`, "info");
          onClose();
        }
      } else {
        const user = loginWithGoogleMock();
        if (!user.state || !user.city) {
          setAuthenticatedUser(user);
          setName(user.name || "");
          setState(user.state || "");
          setCity(user.city || "");
          setModalStep("complete_profile");
        } else {
          showApplinToast(`Modo demonstração: Conectado como ${user.name}.`, "info");
          onClose();
        }
      }
    } catch {
      const user = loginWithGoogleMock();
      if (!user.state || !user.city) {
        setAuthenticatedUser(user);
        setName(user.name || "");
        setState(user.state || "");
        setCity(user.city || "");
        setModalStep("complete_profile");
      } else {
        showApplinToast(`Modo demonstração: Conectado como ${user.name}.`, "info");
        onClose();
      }
    } finally {
      setLoading(false);
    }
  };

  // Etapa 1: Envio do código de acesso por e-mail (apenas e-mail necessário)
  const handleSubmitEmailFlow = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes("@") || !cleanEmail.includes(".")) {
      setErrorMessage("Por favor, digite um e-mail válido.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          redirectUrl: typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setModalStep("verify_code");
        setResendCooldown(60);
        showApplinToast("✓ Código de acesso enviado para sua caixa de entrada!", "success");
      } else {
        setErrorMessage(data.error || "Não foi possível enviar o código. Tente novamente.");
      }
    } catch (err) {
      console.error("[AuthModal] Erro ao disparar e-mail de acesso:", err);
      setErrorMessage("Erro de conexão. Verifique sua internet e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  // Etapa 2: Validação do código OTP de 6 dígitos
  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanDigits = otpCode.replace(/\D/g, "");
    if (cleanDigits.length < 6) {
      setErrorMessage("Por favor, digite os 6 números do código de acesso.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: cleanDigits,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success && data.user) {
        loginWithFullProfile(data.user, data.savedSlugs);

        // Se o usuário ainda não tiver nome ou região definidos, avança para onboarding amigável
        const isProfileIncomplete =
          !data.user.name ||
          data.user.name === "Leitor" ||
          !data.user.state ||
          !data.user.city;

        if (isProfileIncomplete) {
          setAuthenticatedUser(data.user);
          setName(data.user.name && data.user.name !== "Leitor" ? data.user.name : "");
          setState(data.user.state || "");
          setCity(data.user.city || "");
          setModalStep("complete_profile");
        } else {
          showApplinToast(`✓ Bem-vindo(a), ${data.user.name}! Acesso liberado.`, "success");
          onClose();
        }
      } else {
        setErrorMessage(data.error || "Código incorreto ou expirado. Tente novamente.");
      }
    } catch (err) {
      console.error("[AuthModal] Erro ao validar código OTP:", err);
      setErrorMessage("Erro de conexão. Verifique sua internet e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  // Etapa 3: Personalização e Boas-Vindas Pós-Validação (Nome + Região)
  const handleCompleteProfile = async (e: React.FormEvent) => {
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
      if (authenticatedUser?.id) {
        await fetch("/api/user/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: authenticatedUser.id,
            name: cleanName,
            state: state || undefined,
            city: cleanCity || undefined,
          }),
        });
      }

      updateUserProfile({
        name: cleanName,
        state: state || undefined,
        city: cleanCity || undefined,
      });

      showApplinToast(
        `✓ Perfil configurado com sucesso! Bem-vindo(a), ${cleanName}.`,
        "success"
      );
      onClose();
    } catch (err) {
      console.error("[AuthModal] Erro ao sincronizar perfil:", err);
      // Salva localmente para não bloquear a experiência do leitor
      updateUserProfile({
        name: cleanName,
        state: state || undefined,
        city: cleanCity || undefined,
      });
      showApplinToast(`Bem-vindo(a), ${cleanName}!`, "success");
      onClose();
    } finally {
      setLoading(false);
    }
  };

  // Pular o passo de personalização
  const handleSkipProfileCompletion = () => {
    const displayName = authenticatedUser?.name || "Leitor";
    showApplinToast(`Bem-vindo(a), ${displayName}!`, "success");
    onClose();
  };

  const title =
    customTitle ??
    (activeTab === "register" ? "Crie sua conta no Applin Carreiras" : "Acesse sua conta no Applin Carreiras");

  const description =
    customDescription ??
    (activeTab === "register"
      ? "Cadastre-se gratuitamente para salvar modelos de currículo, guias salariais e sincronizar seus artigos."
      : "Bem-vindo(a) de volta! Entre para acessar seus modelos salvos e histórico de leituras.");

  return (
    <div
      className="fixed inset-0 z-80 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      {/* Backdrop */}
      <div className="fixed inset-0 -z-10" aria-hidden="true" onClick={onClose} />

      <div
        ref={modalRef}
        className="relative w-full max-w-md my-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-2xl space-y-5 animate-scale-up"
      >
        {/* Botão de Fechar Acessível (WCAG AAA - 44x44px) */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela de login"
          className="absolute right-4 top-4 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* ─── ETAPA 3: PERSONALIZAÇÃO E BOAS-VINDAS PÓS-VALIDAÇÃO ──────────── */}
        {modalStep === "complete_profile" && (
          <div className="space-y-4 pt-1 animate-fade-in">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <h2
                id="auth-modal-title"
                className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                Complete seu perfil no Applin Carreiras
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Personalizamos tabelas salariais (CBO/MTE) e oportunidades de carreira de acordo com seu estado.
              </p>
            </div>

            <form onSubmit={handleCompleteProfile} className="space-y-3.5 pt-1">
              {/* Campo: Nome Completo */}
              <div>
                <label
                  htmlFor="auth-complete-name"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                >
                  Como podemos te chamar? <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <input
                    id="auth-complete-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="Ex: Ana Souza ou Carlos Lima"
                    className="w-full min-h-[46px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 pl-10 pr-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:border-zinc-900 dark:focus:border-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-colors"
                  />
                  <User
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Grid: Estado (UF) e Cidade */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label
                    htmlFor="auth-complete-state"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                  >
                    Estado (UF)
                  </label>
                  <div className="relative">
                    <select
                      id="auth-complete-state"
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
                          {st.uf} - {st.name}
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
                    htmlFor="auth-complete-city"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                  >
                    Sua Cidade
                  </label>
                  <input
                    id="auth-complete-city"
                    type="text"
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="Ex: Salvador, Curitiba"
                    className="w-full min-h-[46px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:border-zinc-900 dark:focus:border-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-colors"
                  />
                </div>
              </div>

              {errorMessage && (
                <p className="text-xs text-rose-600 dark:text-rose-400" role="alert">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 px-5 py-3 text-sm sm:text-base font-semibold text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-60 transition-colors shadow-2xs cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Salvando...</span>
                  </>
                ) : (
                  <>
                    <span>Concluir e Acessar o Portal</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={handleSkipProfileCompletion}
                  className="text-xs text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 underline cursor-pointer"
                >
                  Pular por enquanto e continuar navegando
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ─── ETAPA 2: VERIFICAÇÃO DO CÓDIGO OTP DE 6 DÍGITOS ─────────────────── */}
        {modalStep === "verify_code" && (
          <div className="space-y-4 pt-1 animate-fade-in text-center">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 mx-auto">
              <Mail className="h-7 w-7" aria-hidden="true" />
            </div>

            <div className="space-y-1.5">
              <h2
                id="auth-modal-title"
                className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                Verifique seu e-mail
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm mx-auto">
                Enviamos um código de acesso e link direto para{" "}
                <strong className="text-zinc-900 dark:text-zinc-100">{email}</strong>.
              </p>
            </div>

            {/* Caixa Informativa Dual-Mode */}
            <div className="rounded-xl bg-zinc-50 dark:bg-zinc-950/60 p-4 border border-zinc-200 dark:border-zinc-800 space-y-3 text-left">
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>No celular:</strong> Você pode tocar no botão direto dentro do e-mail para entrar sem precisar de senha.
                </span>
              </div>
              <div className="flex items-start gap-2.5 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                <Sparkles className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Ou digite o código de 6 dígitos:</strong> enviado para sua caixa de entrada.
                </span>
              </div>
            </div>

            {/* Input de Código Formatado (Acessível para Mobile & 45+) */}
            <form onSubmit={handleVerifyOtp} className="space-y-3 pt-1">
              <div>
                <label
                  htmlFor="auth-otp-code"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5 text-center"
                >
                  Código de 6 dígitos recebido:
                </label>
                <input
                  id="auth-otp-code"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                    setOtpCode(digits);
                    if (errorMessage) setErrorMessage("");
                  }}
                  placeholder="000 000"
                  className="w-full max-w-[240px] mx-auto min-h-[50px] text-center font-mono text-2xl font-bold tracking-[0.3em] rounded-xl border-2 border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:border-zinc-900 dark:focus:border-zinc-100 focus:outline-none transition-colors"
                />
              </div>

              {errorMessage && (
                <p className="text-xs text-rose-600 dark:text-rose-400" role="alert">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={otpCode.length < 6 || loading}
                className="w-full inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 px-5 py-3 text-sm sm:text-base font-semibold text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors shadow-2xs cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Verificando código...</span>
                  </>
                ) : (
                  <span>Confirmar Código e Entrar</span>
                )}
              </button>
            </form>

            {/* Ações Secundárias */}
            <div className="pt-2 flex items-center justify-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
              <button
                type="button"
                onClick={() => {
                  setModalStep("form");
                  setErrorMessage("");
                }}
                className="underline hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                Corrigir e-mail
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => handleSubmitEmailFlow()}
                disabled={resendCooldown > 0 || loading}
                className="underline hover:text-zinc-900 dark:hover:text-zinc-100 disabled:opacity-50 cursor-pointer"
              >
                {resendCooldown > 0 ? `Reenviar em ${resendCooldown}s` : "Reenviar código"}
              </button>
            </div>
          </div>
        )}

        {/* ─── ETAPA 1: ENTRADA MÍNIMA (GOOGLE 1-CLIQUE OU APENAS E-MAIL) ────── */}
        {modalStep === "form" && (
          <>
            {/* Abas Alternáveis: Criar Conta vs Já tenho conta */}
            <div className="flex border-b border-zinc-200 dark:border-zinc-800 pr-8">
              <button
                type="button"
                onClick={() => handleTabSwitch("register")}
                className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer mr-6 ${
                  activeTab === "register"
                    ? "border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
                    : "border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                Criar conta grátis
              </button>
              <button
                type="button"
                onClick={() => handleTabSwitch("login")}
                className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  activeTab === "login"
                    ? "border-zinc-900 text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
                    : "border-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                }`}
              >
                Já tenho conta
              </button>
            </div>

            {/* Cabeçalho */}
            <div className="space-y-1.5">
              <h2
                id="auth-modal-title"
                className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                {title}
              </h2>
              <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {description}
              </p>
            </div>

            {/* Benefícios Claros & Compactos (IHC / Ergonomia Cognitiva Sênior) */}
            <div className="space-y-2 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 p-3.5 border border-zinc-200/80 dark:border-zinc-800 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>Guarde modelos de currículo e acesse em qualquer celular</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>Consulte tabelas salariais oficiais da sua região</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>100% gratuito, sem senhas complicadas e sem spam</span>
              </div>
            </div>

            {/* Conexão com Google (1 clique rápido) */}
            <div className="space-y-3 pt-1">
              {isAvailable ? (
                <div className="flex flex-col items-center justify-center w-full min-h-[48px]">
                  <div ref={googleBtnRef} className="flex justify-center w-full" />
                  {!isGsiLoaded && (
                    <div className="text-xs text-zinc-500 animate-pulse py-2">
                      Carregando conexão segura com Google...
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleFallbackSignIn}
                  aria-label={
                    activeTab === "register"
                      ? "Cadastrar com o Google no Applin Carreiras"
                      : "Entrar com o Google no Applin Carreiras"
                  }
                  className="w-full inline-flex min-h-[48px] items-center justify-center gap-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-5 py-3 text-base font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-750 transition-colors shadow-2xs cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                >
                  <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.15 0 9.99 0 12s.45 3.85 1.24 5.42l4.04-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                  <span>
                    {activeTab === "register" ? "Cadastrar com o Google" : "Continuar com o Google"}
                  </span>
                </button>
              )}

              {/* Divisor Elegante de Acesso por E-mail */}
              <div className="relative my-3 flex items-center justify-center">
                <span className="absolute inset-x-0 h-px bg-zinc-200 dark:bg-zinc-800" />
                <span className="relative bg-white dark:bg-zinc-900 px-3 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  ou continue com seu e-mail
                </span>
              </div>

              {/* Formulário de Etapa 1: Apenas o campo de e-mail (Zero atrito) */}
              <form onSubmit={handleSubmitEmailFlow} className="space-y-3">
                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                  >
                    Seu e-mail de acesso <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="exemplo: seuemail@gmail.com"
                    className="w-full min-h-[48px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:border-zinc-900 dark:focus:border-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-colors"
                  />
                  {errorMessage && (
                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400" role="alert">
                      {errorMessage}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 px-5 py-3 text-sm sm:text-base font-semibold text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-60 transition-colors shadow-2xs cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Enviando código de acesso...</span>
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {activeTab === "register"
                          ? "Continuar e receber código de acesso"
                          : "Entrar com e-mail"}
                      </span>
                    </>
                  )}
                </button>
              </form>

              {/* Alternância Rápida de Rodapé */}
              <div className="pt-1 text-center text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                {activeTab === "register" ? (
                  <p>
                    Já possui uma conta?{" "}
                    <button
                      type="button"
                      onClick={() => handleTabSwitch("login")}
                      className="font-bold text-zinc-900 dark:text-zinc-100 underline underline-offset-2 hover:text-zinc-700 cursor-pointer"
                    >
                      Entrar agora
                    </button>
                  </p>
                ) : (
                  <p>
                    Ainda não tem conta?{" "}
                    <button
                      type="button"
                      onClick={() => handleTabSwitch("register")}
                      className="font-bold text-zinc-900 dark:text-zinc-100 underline underline-offset-2 hover:text-zinc-700 cursor-pointer"
                    >
                      Criar conta gratuita
                    </button>
                  </p>
                )}
              </div>

              <p className="text-center text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed px-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                Ao continuar, você concorda com os Termos de Uso e Política de Privacidade do Applin Carreiras.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

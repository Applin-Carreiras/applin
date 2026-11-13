"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { X, ShieldCheck, Bookmark, MessageSquare, Mail, Loader2, ArrowRight } from "lucide-react";
import { loginWithGoogleMock, loginWithGoogleCredential } from "@/lib/auth/authStore";
import { getGoogleClientId, isGoogleAuthAvailable } from "@/lib/auth/googleAuth";
import { showApplinToast } from "@/lib/ui/toast";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  initialTab?: "register" | "login";
}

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
  const [activeTab, setActiveTab] = useState<"register" | "login">(initialTab);
  const [isGsiLoaded, setIsGsiLoaded] = useState(false);
  const [email, setEmail] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [simulatedPreviewUrl, setSimulatedPreviewUrl] = useState<string | null>(null);
  const [emailError, setEmailError] = useState("");
  const isAvailable = isGoogleAuthAvailable();
  const clientId = getGoogleClientId();

  const handleTabSwitch = (tab: "register" | "login") => {
    setActiveTab(tab);
    setEmailSent(false);
    setSimulatedPreviewUrl(null);
    setEmailError("");
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    },
    [onClose]
  );

  // Trava scroll e gerencia acessibilidade ESC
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
    if (!isOpen || !isAvailable) {
      if (isOpen && !isAvailable && typeof window !== "undefined") {
        console.info("[AuthModal] Modo demonstração/homologação ativo: NEXT_PUBLIC_GOOGLE_CLIENT_ID não configurado.");
      }
      return;
    }

    const setupGoogleGsi = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response: { credential: string }) => {
          const user = loginWithGoogleCredential(response.credential);
          if (user) {
            showApplinToast(`Bem-vindo(a), ${user.name}! Seus artigos estão salvos.`, "success");
            onClose();
          }
        },
      });

      // Renderiza o botão nativo seguro do Google adequado para o modo ativo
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
  }, [isOpen, isAvailable, clientId, activeTab, onClose]);

  if (!isOpen) return null;

  // Fallback para desenvolvimento / ambiente sem Client ID definitivo
  const handleFallbackSignIn = () => {
    const user = loginWithGoogleMock();
    const actionMsg = activeTab === "register" ? "Conta criada e conectada" : "Conectado";
    showApplinToast(`Modo demonstração: ${actionMsg} como ${user.name}.`, "info");
    onClose();
  };

  const handleSendMagicLink = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes("@") || !clean.includes(".")) {
      setEmailError("Por favor, digite um e-mail válido.");
      return;
    }

    setEmailLoading(true);
    setEmailError("");

    try {
      const response = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: clean,
          redirectUrl: typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setEmailSent(true);
        if (data.previewUrl) {
          setSimulatedPreviewUrl(data.previewUrl);
        }
        showApplinToast("✓ Link de acesso enviado para seu e-mail!", "success");
      } else {
        setEmailError(data.error || "Não foi possível enviar o link. Tente novamente.");
      }
    } catch (err) {
      console.error("[AuthModal] Erro ao disparar magic link:", err);
      setEmailError("Erro de conexão. Verifique sua internet e tente novamente.");
    } finally {
      setEmailLoading(false);
    }
  };

  const title =
    customTitle ??
    (activeTab === "register" ? "Crie sua conta no Applin" : "Acesse sua conta no Applin");

  const description =
    customDescription ??
    (activeTab === "register"
      ? "Cadastre-se gratuitamente em 1 clique para salvar modelos de currículo, sincronizar seus artigos e tirar dúvidas com nossa equipe."
      : "Bem-vindo(a) de volta! Entre para acessar seus modelos salvos e histórico de perguntas.");

  return (
    <div
      className="fixed inset-0 z-80 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      {/* Backdrop click to close */}
      <div
        className="fixed inset-0 -z-10"
        aria-hidden="true"
        onClick={onClose}
      />

      <div
        ref={modalRef}
        className="relative w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-2xl space-y-5 animate-scale-up"
      >
        {/* Botão de Fechar Acessível */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela de login"
          className="absolute right-4 top-4 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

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

        {/* Benefícios Claros (IHC / Ergonomia Cognitiva Sênior) */}
        <div className="space-y-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 p-3.5 border border-zinc-200/80 dark:border-zinc-800 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>Guarde modelos de currículo e acesse em qualquer celular</span>
          </div>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>Tire dúvidas diretamente com nossa equipe editorial</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>100% gratuito, sem senhas complicadas e sem spam</span>
          </div>
        </div>

        {/* Área de Autenticação */}
        {emailSent ? (
          <div className="space-y-4 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/30 p-5 text-center animate-fade-in">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-400 mx-auto">
              <Mail className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                Verifique sua caixa de entrada
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Enviamos um link de acesso seguro para <strong className="text-zinc-900 dark:text-zinc-100">{email}</strong>. Basta tocar no link para entrar sem precisar de senha.
              </p>
            </div>

            {simulatedPreviewUrl && (
              <div className="pt-2">
                <a
                  href={simulatedPreviewUrl}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-xs sm:text-sm transition-colors cursor-pointer shadow-xs"
                >
                  <span>Entrar agora (Modo Demonstração)</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            )}

            <div className="pt-2 flex items-center justify-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
              <button
                type="button"
                onClick={() => {
                  setEmailSent(false);
                  setSimulatedPreviewUrl(null);
                }}
                className="underline hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                Usar outro e-mail
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => handleSendMagicLink()}
                disabled={emailLoading}
                className="underline hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
              >
                Reenviar link
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {isAvailable ? (
              <div className="flex flex-col items-center justify-center w-full min-h-[48px]">
                {/* Contêiner onde o SDK do Google renderiza o botão oficial */}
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
                aria-label={activeTab === "register" ? "Cadastrar com o Google no Applin" : "Entrar com o Google no Applin"}
                className="w-full inline-flex min-h-[48px] items-center justify-center gap-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-5 py-3 text-base font-semibold text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-750 transition-colors shadow-2xs cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
              >
                {/* SVG Oficial Google */}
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
                <span>{activeTab === "register" ? "Cadastrar com o Google" : "Continuar com o Google"}</span>
              </button>
            )}

            {/* Divisor Elegante de Acesso por E-mail */}
            <div className="relative my-3 flex items-center justify-center">
              <span className="absolute inset-x-0 h-px bg-zinc-200 dark:bg-zinc-800" />
              <span className="relative bg-white dark:bg-zinc-900 px-3 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                ou receba um link de acesso por e-mail
              </span>
            </div>

            {/* Formulário de Envio de Link Mágico sem Senha */}
            <form onSubmit={handleSendMagicLink} className="space-y-2.5">
              <div>
                <label
                  htmlFor="auth-magic-email"
                  className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1"
                >
                  Seu e-mail
                </label>
                <input
                  id="auth-magic-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError("");
                  }}
                  placeholder="exemplo: seuemail@gmail.com"
                  className="w-full min-h-[46px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:border-zinc-900 dark:focus:border-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-900 dark:focus:ring-zinc-100 transition-colors"
                />
                {emailError && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {emailError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={emailLoading}
                className="w-full inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 px-5 py-3 text-sm sm:text-base font-semibold text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-60 transition-colors shadow-2xs cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100"
              >
                {emailLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Enviando link seguro...</span>
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4" />
                    <span>
                      {activeTab === "register" ? "Cadastrar com e-mail (Sem senha)" : "Entrar com e-mail (Sem senha)"}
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
              Ao continuar, você concorda com os Termos de Uso e Política de Privacidade do Applin.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

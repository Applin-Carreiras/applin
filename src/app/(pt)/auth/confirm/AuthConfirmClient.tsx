"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, AlertCircle, Loader2, ArrowRight } from "lucide-react";
import { loginWithEmailProfile, type UserProfile } from "@/lib/auth/authStore";
import { showApplinToast } from "@/lib/ui/toast";

type ConfirmStatus = "loading" | "success" | "error";

export default function AuthConfirmClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";
  const redirectTarget = searchParams.get("redirect") || "/";

  const [status, setStatus] = useState<ConfirmStatus>(token ? "loading" : "error");
  const [errorMessage, setErrorMessage] = useState(token ? "" : "Link incompleto ou token de acesso ausente.");
  const [user, setUser] = useState<UserProfile | null>(null);
  const hasAttemptedRef = useRef(false);

  useEffect(() => {
    if (!token || hasAttemptedRef.current) return;
    hasAttemptedRef.current = true;

    async function verifyToken() {
      try {
        const response = await fetch("/api/auth/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });

        const data = await response.json();

        if (response.ok && data.success && data.user) {
          loginWithEmailProfile(data.user, data.savedSlugs);
          setUser(data.user);
          setStatus("success");
          showApplinToast(`✓ Acesso liberado! Bem-vindo(a), ${data.user.name}.`, "success");

          // Redireciona suavemente após 1.5s
          setTimeout(() => {
            router.push(redirectTarget);
          }, 1500);
        } else {
          setStatus("error");
          setErrorMessage(
            data.error || "O link de acesso expirou ou é inválido. Por favor, solicite outro."
          );
        }
      } catch (err) {
        console.error("[AuthConfirm] Falha de rede ao verificar token:", err);
        setStatus("error");
        setErrorMessage("Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.");
      }
    }

    verifyToken();
  }, [token, redirectTarget, router]);

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center space-y-6 shadow-xl animate-fade-in">
      {status === "loading" && (
        <div className="space-y-4 py-4">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            Confirmando seu acesso...
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-sm mx-auto leading-relaxed">
            Estamos validando seu link com segurança. Em instantes você entrará no portal.
          </p>
        </div>
      )}

      {status === "success" && (
        <div className="space-y-5 py-2">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Acesso confirmado com sucesso!
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Bem-vindo(a), <span className="font-semibold text-zinc-900 dark:text-zinc-100">{user?.name}</span>!
              Você já está conectado.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href={redirectTarget}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 px-6 py-3 text-base font-semibold text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-sm"
            >
              <span>Continuar navegando</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="space-y-5 py-2">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400">
            <AlertCircle className="h-9 w-9" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Link de acesso inválido ou expirado
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm mx-auto">
              {errorMessage}
            </p>
          </div>
          <div className="pt-3 flex flex-col gap-3">
            <Link
              href="/"
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-zinc-900 dark:bg-zinc-100 px-6 py-3 text-base font-semibold text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-sm"
            >
              Voltar para a página inicial
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

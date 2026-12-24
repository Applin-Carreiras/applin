"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { extractTextFromUpload } from "@/lib/editorial/curriculo-ats/parser";
import {
  buildLocalTechnicalPreview,
  type LocalTechnicalPreview,
} from "@/lib/funnel/localResumePreview";
import { createDocxFileFromPastedText } from "@/lib/funnel/textToDocxFile";
import {
  captureFunnelEmail,
  createFunnelPixCheckout,
  FUNNEL_PRIVACY_POLICY_VERSION,
  FunnelApiError,
  getFunnelSession,
  markFunnelNotificationsRead,
  recordScannedPdfEvent,
  requestFunnelRecovery,
  requestResumeUploadUrl,
  resetFunnelSession,
  startFunnelSession,
  submitResumeForAnalysis,
  uploadResumeToPresignedUrl,
  type FunnelSessionDto,
  type TargetJobInput,
} from "@/lib/funnel/apiClient";
import { RESUME_ANALYSIS_OFFER } from "@/lib/funnel/catalog";
import { bucketizeAtsScore, trackFunnelEvent } from "@/lib/funnel/telemetry";
import {
  isPixExpired,
  readUtmsFromWindow,
  STAGE_LABELS,
} from "./funnelChatHelpers";
import { FunnelDiagnosticResultCard } from "./FunnelCheckoutAndResult";
import AnalisePreviewPanel from "./AnalisePreviewPanel";
import AnaliseInlineCheckout from "./AnaliseInlineCheckout";
import AnaliseLandingHero from "./AnaliseLandingHero";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const PIX_STORAGE_KEY = "applin:funnel:active_pix";

export type HeroFlowStage =
  | "selecao"
  | "leitura"
  | "previa"
  | "checkout"
  | "pix"
  | "processamento"
  | "resultado";

type InputSource = "pdf" | "docx" | "pasted_text" | "scanned_fallback";

interface StagedResume {
  file: File;
  extension: "pdf" | "docx";
  extractedText: string;
  inputSource: InputSource;
}

export interface AnaliseHeroExperienceProps {
  onStageChange?: (stage: HeroFlowStage) => void;
}

function saveActivePixMarker(funnelId: string, pixGeneratedAtMs: number) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      PIX_STORAGE_KEY,
      JSON.stringify({ funnelId, pixGeneratedAtMs })
    );
  } catch {
    // ignora storage indisponível
  }
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.get("pedido") !== funnelId) {
      url.searchParams.set("pedido", funnelId);
      window.history.replaceState({}, "", url.toString());
    }
  } catch {
    // ignora ambientes sem history API completa
  }
}

function clearActivePixMarker() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PIX_STORAGE_KEY);
  } catch {
    // ignora
  }
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has("pedido")) {
      url.searchParams.delete("pedido");
      window.history.replaceState({}, "", url.toString());
    }
  } catch {
    // ignora
  }
}

function readActivePixMarker(): {
  funnelId?: string;
  pixGeneratedAtMs?: number;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PIX_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as { funnelId?: string; pixGeneratedAtMs?: number };
  } catch {
    return null;
  }
}

export default function AnaliseHeroExperience({
  onStageChange,
}: AnaliseHeroExperienceProps = {}) {
  const [stage, setStage] = useState<HeroFlowStage>("selecao");
  const [session, setSession] = useState<FunnelSessionDto | null>(null);
  const [pendingResumeSession, setPendingResumeSession] =
    useState<FunnelSessionDto | null>(null);
  const [staged, setStaged] = useState<StagedResume | null>(null);
  const [preview, setPreview] = useState<LocalTechnicalPreview | null>(null);
  const [readingFilename, setReadingFilename] = useState("");

  // Seleção & Colar texto
  const [showPasteMode, setShowPasteMode] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const [cameFromScannedPdf, setCameFromScannedPdf] = useState(false);

  // Vaga opcional (recolhida na Etapa 2)
  const [targetJob, setTargetJob] = useState<TargetJobInput>({ mode: "skip" });

  // Checkout integrado (Etapa 3)
  const [email, setEmail] = useState("");
  const [analysisConsent, setAnalysisConsent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>(
    undefined
  );
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Recuperação por e-mail (Tela 1)
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryStatus, setRecoveryStatus] = useState<string | null>(null);
  const [isRecovering, setIsRecovering] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const trackedPaidRef = useRef(false);
  const trackedDeliveredRef = useRef(false);
  const pixGeneratedAtRef = useRef<number | null>(null);

  useEffect(() => {
    onStageChange?.(stage);
  }, [stage, onStageChange]);

  const syncPaidTransition = useCallback((updated: FunnelSessionDto) => {
    setSession(updated);
    const isPaid = Boolean(
      updated.isCustomer ||
        updated.status === "pago" ||
        updated.status === "entregue"
    );
    if (!isPaid) return false;

    clearActivePixMarker();

    if (!trackedPaidRef.current) {
      trackedPaidRef.current = true;
      const storedMarker = readActivePixMarker();
      const startedAt =
        pixGeneratedAtRef.current ?? storedMarker?.pixGeneratedAtMs ?? null;
      const secondsToPayment =
        startedAt && Date.now() >= startedAt
          ? Math.round((Date.now() - startedAt) / 1000)
          : undefined;
      trackFunnelEvent("funil_pago", {
        funnel_step: "pago",
        amount_brl: RESUME_ANALYSIS_OFFER.priceBrl,
        payment_method: "pix",
        ...(secondsToPayment !== undefined
          ? { seconds_to_payment: secondsToPayment }
          : {}),
      });
    }

    if (updated.analysisPreview) {
      if (!trackedDeliveredRef.current) {
        trackedDeliveredRef.current = true;
        trackFunnelEvent("funil_entregue", {
          funnel_step: "entregue",
          ats_score_bucket: bucketizeAtsScore(updated.analysisPreview.score),
        });
      }
      setStage("resultado");
    } else {
      setStage("processamento");
    }
    return true;
  }, []);

  // Hidrata sessão existente (retorno do app do banco via ?pedido= / localStorage ou link mágico ?retomada=1)
  useEffect(() => {
    let active = true;
    const params =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : null;
    const isResumed = params?.get("retomada") === "1";
    const pedidoParam = params?.get("pedido")?.trim() || null;
    const storedPix = readActivePixMarker();
    if (storedPix?.pixGeneratedAtMs) {
      pixGeneratedAtRef.current = storedPix.pixGeneratedAtMs;
    }

    trackFunnelEvent("funil_visita", {
      funnel_step: "inicio",
      is_resumed_session: isResumed || Boolean(pedidoParam),
    });

    getFunnelSession()
      .then((serverSession) => {
        if (!active || !serverSession) return;
        setSession(serverSession);
        if (serverSession.email) setEmail(serverSession.email);
        if (serverSession.unreadNotificationsCount) {
          void markFunnelNotificationsRead();
        }

        const isPaid = Boolean(
          serverSession.isCustomer ||
            serverSession.status === "pago" ||
            serverSession.status === "entregue"
        );

        if (isPaid && serverSession.analysisPreview) {
          clearActivePixMarker();
          setStage("resultado");
        } else if (isPaid) {
          clearActivePixMarker();
          setStage("processamento");
        } else if (
          serverSession.status === "aguardando_pix" ||
          serverSession.status === "cv_recebido"
        ) {
          const shouldAutoRestorePix =
            isResumed ||
            Boolean(pedidoParam && pedidoParam === serverSession.funnelId) ||
            Boolean(
              storedPix?.funnelId &&
                storedPix.funnelId === serverSession.funnelId
            );

          if (shouldAutoRestorePix) {
            if (serverSession.pixPayment) {
              setStage("pix");
            } else {
              setStage("checkout");
            }
          } else {
            setPendingResumeSession(serverSession);
          }
        }
      })
      .catch(() => {
        // segue no modo selecao
      });

    return () => {
      active = false;
    };
  }, []);

  // Polling automático na etapa Pix (a cada 3s) + checagem imediata ao voltar do app do banco (visibilitychange)
  useEffect(() => {
    if (stage !== "pix" || !session?.pixPayment) return;

    const checkPayment = async () => {
      try {
        const updated = await getFunnelSession();
        if (!updated) return;
        syncPaidTransition(updated);
      } catch {
        // tenta no próximo ciclo
      }
    };

    const timer = window.setInterval(() => {
      void checkPayment();
    }, 3000);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkPayment();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [stage, session?.pixPayment, syncPaidTransition]);

  // Polling durante processamento assíncrono na Cloudflare Queue pós-Pix (a cada 2.5s)
  useEffect(() => {
    if (stage !== "processamento") return;
    if (session?.analysisStage === "failed") return;

    const timer = window.setInterval(async () => {
      try {
        const updated = await getFunnelSession();
        if (!updated) return;
        setSession(updated);
        if (updated.status === "entregue" || updated.analysisPreview) {
          if (updated.analysisPreview && !trackedDeliveredRef.current) {
            trackedDeliveredRef.current = true;
            trackFunnelEvent("funil_entregue", {
              funnel_step: "entregue",
              ats_score_bucket: bucketizeAtsScore(
                updated.analysisPreview.score
              ),
            });
          }
          setStage("resultado");
        }
      } catch {
        // tenta no próximo ciclo
      }
    }, 2500);

    return () => window.clearInterval(timer);
  }, [stage, session?.analysisStage]);

  const processFile = useCallback(
    async (file: File) => {
      setErrorMsg(null);
      if (pendingResumeSession) {
        setPendingResumeSession(null);
        setSession(null);
        clearActivePixMarker();
        void resetFunnelSession();
      }
      const lower = file.name.toLowerCase();
      const extension: "pdf" | "docx" | null = lower.endsWith(".pdf")
        ? "pdf"
        : lower.endsWith(".docx")
          ? "docx"
          : null;

      if (!extension) {
        setErrorMsg("Envie apenas arquivos em PDF (.pdf) ou Word (.docx).");
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        setErrorMsg("O arquivo excede o limite de 5 MB.");
        return;
      }

      setReadingFilename(file.name);
      setStage("leitura");

      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const extractedText = await extractTextFromUpload(file.name, bytes);
        const inputSource: InputSource = extension;
        setStaged({ file, extension, extractedText, inputSource });
        setTargetJob({ mode: "skip" });
        const localResult = buildLocalTechnicalPreview(
          extractedText,
          file.name
        );
        setPreview(localResult);
        trackFunnelEvent("funil_previa_local", {
          funnel_step: "previa",
          file_extension: extension,
          input_source: inputSource,
        });
        setStage("previa");
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Não conseguimos ler esse arquivo. Tente outro PDF ou cole o texto abaixo.";
        const isScanned = message.toLowerCase().includes("escanead");
        if (isScanned) {
          void recordScannedPdfEvent();
          setCameFromScannedPdf(true);
          setShowPasteMode(true);
        }
        setErrorMsg(
          isScanned
            ? "Esse PDF parece ser uma imagem digitalizada (escaneada). Você pode copiar e colar o texto do seu currículo abaixo para fazer a verificação gratuita."
            : message
        );
        setStage("selecao");
      }
    },
    [pendingResumeSession]
  );

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pastedText.trim();
    if (cleaned.length < 60) {
      setErrorMsg(
        "Cole o conteúdo principal do seu currículo (pelo menos 60 caracteres)."
      );
      return;
    }
    setErrorMsg(null);
    if (pendingResumeSession) {
      setPendingResumeSession(null);
      setSession(null);
      clearActivePixMarker();
      void resetFunnelSession();
    }

    setReadingFilename("texto_colado.docx");
    setStage("leitura");

    try {
      const docxFile = await createDocxFileFromPastedText(cleaned);
      const inputSource: InputSource = cameFromScannedPdf
        ? "scanned_fallback"
        : "pasted_text";
      setStaged({
        file: docxFile,
        extension: "docx",
        extractedText: cleaned,
        inputSource,
      });
      setTargetJob({ mode: "skip" });
      const localResult = buildLocalTechnicalPreview(
        cleaned,
        "Texto colado do currículo"
      );
      setPreview(localResult);
      trackFunnelEvent("funil_previa_local", {
        funnel_step: "previa",
        file_extension: "docx",
        input_source: inputSource,
      });
      setStage("previa");
    } catch {
      setErrorMsg(
        "Não conseguimos processar o texto colado. Tente novamente."
      );
      setStage("selecao");
    }
  };

  const handleGoToCheckout = () => {
    setErrorMsg(null);
    const hasTargetJob =
      (targetJob.mode === "role" && Boolean(targetJob.role?.trim())) ||
      (targetJob.mode === "description" &&
        Boolean(targetJob.description?.trim()));
    trackFunnelEvent("funil_oferta_clique", {
      funnel_step: "previa",
      has_target_job: hasTargetJob,
      target_job_mode: targetJob.mode,
    });
    trackFunnelEvent("funil_checkout_inicio", {
      funnel_step: "checkout",
      has_target_job: hasTargetJob,
    });
    setStage("checkout");
  };

  const handleGeneratePixCheckout = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    const needsEmail =
      !session || session.status === "iniciado" || !session.email;
    const cleanedEmail = email.trim().toLowerCase();

    if (needsEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanedEmail)) {
        setErrorMsg("Digite um endereço de e-mail válido.");
        return;
      }
      if (!analysisConsent) {
        setErrorMsg(
          "Confirme a autorização de privacidade para gerar o código Pix."
        );
        return;
      }
    }

    setIsSubmittingCheckout(true);
    let current = session;
    try {
      if (!current) {
        current = await startFunnelSession({
          ...(targetJob.mode === "role" && targetJob.role?.trim()
            ? { area: targetJob.role.trim() }
            : {}),
          ...(turnstileToken ? { turnstileToken } : {}),
          utms: readUtmsFromWindow(),
        });
        setSession(current);
      }

      if (current.status === "iniciado") {
        current = await captureFunnelEmail({
          email: cleanedEmail,
          analysisAccepted: true,
          analysisPolicyVersion: FUNNEL_PRIVACY_POLICY_VERSION,
          marketingOptIn: false,
        });
        setSession(current);
        trackFunnelEvent("funil_email", { funnel_step: "checkout" });
      }

      if (current.status === "email_capturado") {
        if (!staged) {
          setStage("selecao");
          return;
        }
        const normalizedTargetJob: TargetJobInput =
          targetJob.mode === "role" && targetJob.role?.trim()
            ? { mode: "role", role: targetJob.role.trim() }
            : targetJob.mode === "description" && targetJob.description?.trim()
              ? {
                  mode: "description",
                  description: targetJob.description.trim(),
                }
              : { mode: "skip" };

        const presigned = await requestResumeUploadUrl({
          extension: staged.extension,
          contentLength: staged.file.size,
        });
        await uploadResumeToPresignedUrl(presigned, staged.file);
        current = await submitResumeForAnalysis({
          resumeFileKey: presigned.key,
          resumeFilename: staged.file.name,
          resumeText: staged.extractedText,
          targetJob: normalizedTargetJob,
        });
        setSession(current);
        trackFunnelEvent("funil_curriculo", {
          funnel_step: "checkout",
          file_extension: staged.extension,
          input_source: staged.inputSource,
          target_job_mode: normalizedTargetJob.mode,
        });
      }

      if (!current.pixPayment || isPixExpired(current.pixPayment.expiresAt)) {
        const pixRes = await createFunnelPixCheckout();
        current = pixRes.session;
        setSession(current);
        const nowMs = Date.now();
        pixGeneratedAtRef.current = nowMs;
        saveActivePixMarker(current.funnelId, nowMs);
        trackFunnelEvent("funil_pix_gerado", {
          funnel_step: "pix",
          amount_brl: pixRes.pix?.amountBrl ?? RESUME_ANALYSIS_OFFER.priceBrl,
          payment_method: "pix",
        });
      } else {
        const nowMs = pixGeneratedAtRef.current ?? Date.now();
        pixGeneratedAtRef.current = nowMs;
        saveActivePixMarker(current.funnelId, nowMs);
      }

      if (
        current.isCustomer ||
        current.status === "pago" ||
        current.status === "entregue"
      ) {
        clearActivePixMarker();
        setStage(current.analysisPreview ? "resultado" : "processamento");
      } else {
        setStage("pix");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof FunnelApiError
          ? err.message
          : "Não conseguimos gerar o Pix agora. Tente novamente."
      );
    } finally {
      setIsSubmittingCheckout(false);
    }
  };

  const handleCopyPix = async () => {
    const code = session?.pixPayment?.qrCode;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = code;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedPix(true);
    window.setTimeout(() => setCopiedPix(false), 2600);
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = recoveryEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned)) {
      setRecoveryStatus("Informe um e-mail válido.");
      return;
    }
    setIsRecovering(true);
    setRecoveryStatus(null);
    try {
      const res = await requestFunnelRecovery(cleaned);
      setRecoveryStatus(res.message);
    } catch (err) {
      setRecoveryStatus(
        err instanceof FunnelApiError
          ? err.message
          : "Não foi possível enviar o link agora. Tente novamente."
      );
    } finally {
      setIsRecovering(false);
    }
  };

  const handleReset = () => {
    clearActivePixMarker();
    void resetFunnelSession();
    setStage("selecao");
    setStaged(null);
    setPreview(null);
    setSession(null);
    setPendingResumeSession(null);
    setTargetJob({ mode: "skip" });
    setShowPasteMode(false);
    setPastedText("");
    setCameFromScannedPdf(false);
    setAnalysisConsent(false);
    setErrorMsg(null);
    pixGeneratedAtRef.current = null;
    trackedPaidRef.current = false;
    trackedDeliveredRef.current = false;
  };

  const pixExpired = isPixExpired(session?.pixPayment?.expiresAt);
  const stageLabel =
    STAGE_LABELS[session?.analysisStage ?? "queued"] || STAGE_LABELS.queued;

  return (
    <div id="upload-box" className="scroll-mt-20">
      {/* =======================================================
          ETAPA 1: LANDING HERO EDITORIAL (SELEÇÃO DO CURRÍCULO)
          ======================================================= */}
      {stage === "selecao" && (
        <AnaliseLandingHero
          pendingResumeSession={pendingResumeSession}
          fileInputRef={fileInputRef}
          onFileInputChange={handleFileInputChange}
          onResumePendingSession={(pending) => {
            setSession(pending);
            setPendingResumeSession(null);
            setStage(pending.pixPayment ? "pix" : "checkout");
          }}
          onReset={handleReset}
          showPasteMode={showPasteMode}
          onTogglePasteMode={() => {
            setErrorMsg(null);
            setShowPasteMode((prev) => !prev);
          }}
          pastedText={pastedText}
          onPastedTextChange={setPastedText}
          onPasteSubmit={(e) => void handlePasteSubmit(e)}
          recoveryOpen={recoveryOpen}
          onToggleRecovery={() => {
            setRecoveryOpen((prev) => !prev);
            setRecoveryStatus(null);
          }}
          recoveryEmail={recoveryEmail}
          onRecoveryEmailChange={setRecoveryEmail}
          onRecoverySubmit={(e) => void handleRecoverySubmit(e)}
          isRecovering={isRecovering}
          recoveryStatus={recoveryStatus}
          errorMsg={errorMsg}
        />
      )}

      {/* =======================================================
          LEITURA REAL NO NAVEGADOR (SEM ESPERA ARTIFICIAL)
          ======================================================= */}
      {stage === "leitura" && (
        <section
          role="status"
          aria-live="polite"
          className="bg-white py-20 sm:py-28"
        >
          <div className="mx-auto max-w-xl px-4 text-center sm:px-6">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#DCE3EC] bg-[#F4F7FA]">
              <Loader2
                className="h-6 w-6 animate-spin text-[#0A2540]"
                aria-hidden="true"
              />
            </div>
            <h1 className="mb-2 font-serif text-2xl font-bold text-[#0A2540] sm:text-3xl">
              Estamos conferindo seu currículo
            </h1>
            <p className="mb-4 text-base text-[#526277]">
              Extraindo o texto e identificando as seções no seu navegador.
            </p>
            {readingFilename && (
              <p className="text-xs text-[#526277]">{readingFilename}</p>
            )}
          </div>
        </section>
      )}

      {/* =======================================================
          ETAPA 2: PRÉVIA GRATUITA + OFERTA COMERCIAL
          ======================================================= */}
      {stage === "previa" && preview && (
        <AnalisePreviewPanel
          preview={preview}
          targetJob={targetJob}
          onTargetJobChange={setTargetJob}
          onUnlockClick={handleGoToCheckout}
          onResetFile={handleReset}
        />
      )}

      {/* =======================================================
          ETAPA 3: CHECKOUT INTEGRADO & PAGAMENTO PIX (SEM MODAL)
          ======================================================= */}
      {(stage === "checkout" || stage === "pix") && (
        <AnaliseInlineCheckout
          mode={stage}
          session={session}
          targetJob={targetJob}
          email={email}
          onEmailChange={setEmail}
          analysisConsent={analysisConsent}
          onAnalysisConsentChange={setAnalysisConsent}
          isSubmitting={isSubmittingCheckout}
          pixExpired={pixExpired}
          copiedPix={copiedPix}
          errorMsg={errorMsg}
          onBackToPreview={() => {
            setErrorMsg(null);
            setStage(preview ? "previa" : "selecao");
          }}
          onTurnstileTokenChange={setTurnstileToken}
          onSubmitAuthAndGeneratePix={(e) => void handleGeneratePixCheckout(e)}
          onRegeneratePix={() => void handleGeneratePixCheckout()}
          onCopyPix={() => void handleCopyPix()}
        />
      )}

      {/* =======================================================
          PROCESSAMENTO REAL PÓS-PIX (CLOUDFLARE QUEUE + DEEPSEEK)
          ======================================================= */}
      {stage === "processamento" && (
        <section
          role="status"
          aria-live="polite"
          className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6 sm:py-24"
        >
          {session?.analysisStage === "failed" ? (
            <div className="space-y-4 rounded-xl border border-[#DCE3EC] bg-white p-8">
              <p className="font-serif text-xl font-bold text-[#BA2221]">
                {session.analysisError ||
                  "Não conseguimos concluir seu relatório agora."}
              </p>
              <p className="text-sm text-[#526277]">
                Seu pagamento está confirmado. Você pode tentar recarregar ou
                escrever para{" "}
                <a
                  href="mailto:contato@applin.com.br"
                  className="font-semibold text-[#0A2540] underline"
                >
                  contato@applin.com.br
                </a>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  void getFunnelSession().then((updated) => {
                    if (updated) syncPaidTransition(updated);
                  });
                }}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0A2540] px-6 text-sm font-semibold text-white hover:bg-[#16385C]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Verificar novamente</span>
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-[#DCE3EC] bg-white p-8">
              <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4]">
                <Loader2
                  className="h-6 w-6 animate-spin text-[#15803D]"
                  aria-hidden="true"
                />
              </div>
              <h1 className="font-serif text-2xl font-bold text-[#0A2540]">
                {stageLabel}
              </h1>
              <p className="mt-2 text-sm text-[#526277] sm:text-base">
                Pagamento Pix confirmado! Estamos preparando seu relatório
                completo com as sugestões práticas.
              </p>
            </div>
          )}
        </section>
      )}

      {/* =======================================================
          ETAPA 4: ENTREGA DO RELATÓRIO E RETENÇÃO
          ======================================================= */}
      {stage === "resultado" && session?.analysisPreview && (
        <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <FunnelDiagnosticResultCard
            session={session}
            fallbackEmail={email}
            onResetFlow={handleReset}
          />
        </section>
      )}
    </div>
  );
}

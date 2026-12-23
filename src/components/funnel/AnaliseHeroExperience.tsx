"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Upload,
} from "lucide-react";
import Link from "next/link";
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
import { bucketizeAtsScore, trackFunnelEvent } from "@/lib/funnel/telemetry";
import {
  formatFirstName,
  isPixExpired,
  readUtmsFromWindow,
  STAGE_LABELS,
} from "./funnelChatHelpers";
import { FunnelDiagnosticResultCard } from "./FunnelCheckoutAndResult";
import AnalisePreviewPanel from "./AnalisePreviewPanel";
import AnaliseCheckoutModal from "./AnaliseCheckoutModal";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const LOADING_STEPS = [
  {
    title: "Lendo a estrutura do arquivo...",
    detail: "verificando colunas, tabelas e cabeçalhos para sistemas de triagem",
  },
  {
    title: "Extraindo suas experiências e datas...",
    detail: "simulando a leitura automática dos robôs de triagem",
  },
  {
    title: "Avaliando palavras-chave e clareza de impacto...",
    detail: "comparando com o que recrutadores procuram",
  },
  {
    title: "Calculando sua pontuação ATS e preparando seu diagnóstico...",
    detail: "organizando seus pilares e ajustes prioritários",
  },
] as const;

type HeroFlowStage =
  | "idle"
  | "loading"
  | "context"
  | "preview"
  | "processing"
  | "result";

interface StagedResume {
  file: File;
  extension: "pdf" | "docx";
  extractedText: string;
}

export interface AnaliseHeroExperienceProps {
  onStageChange?: (stage: HeroFlowStage) => void;
}

export default function AnaliseHeroExperience({
  onStageChange,
}: AnaliseHeroExperienceProps = {}) {
  const [stage, setStage] = useState<HeroFlowStage>("idle");
  const [session, setSession] = useState<FunnelSessionDto | null>(null);
  const [pendingResumeSession, setPendingResumeSession] =
    useState<FunnelSessionDto | null>(null);
  const [staged, setStaged] = useState<StagedResume | null>(null);
  const [preview, setPreview] = useState<LocalTechnicalPreview | null>(null);

  // Dropzone & Paste states
  const [isDragging, setIsDragging] = useState(false);
  const [showPasteMode, setShowPasteMode] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);

  // Contexto opcional (Etapa 2)
  const [firstName, setFirstName] = useState("");
  const [targetJobRaw, setTargetJobRaw] = useState("");
  const [targetJob, setTargetJob] = useState<TargetJobInput>({ mode: "skip" });

  // Modal de Checkout Pix (Etapa 4)
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [analysisConsent, setAnalysisConsent] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryStatus, setRecoveryStatus] = useState<string | null>(null);
  const [isRecovering, setIsRecovering] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const trackedPaidRef = useRef(false);
  const trackedDeliveredRef = useRef(false);

  useEffect(() => {
    onStageChange?.(stage);
  }, [stage, onStageChange]);

  // Hidrata sessão existente (ex.: retorno via Link Mágico ?retomada=1 ou cookie ativo)
  useEffect(() => {
    let active = true;
    const isResumed =
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("retomada") === "1";

    trackFunnelEvent("funil_visita", {
      funnel_step: "inicio",
      is_resumed_session: isResumed,
    });

    getFunnelSession()
      .then((serverSession) => {
        if (!active || !serverSession) return;
        setSession(serverSession);
        if (serverSession.nome) setFirstName(serverSession.nome);
        if (serverSession.email) setEmail(serverSession.email);
        if (serverSession.unreadNotificationsCount) {
          void markFunnelNotificationsRead();
        }

        if (
          serverSession.analysisPreview &&
          (serverSession.status === "entregue" ||
            serverSession.status === "analisado" ||
            serverSession.isCustomer)
        ) {
          setStage("result");
        } else if (serverSession.status === "pago") {
          setStage("processing");
        } else if (
          serverSession.status === "cv_recebido" ||
          serverSession.status === "aguardando_pix"
        ) {
          if (isResumed) {
            setCheckoutOpen(true);
          } else {
            setPendingResumeSession(serverSession);
          }
        }
      })
      .catch(() => {
        // segue no modo idle
      });

    return () => {
      active = false;
    };
  }, []);

  // Animação progressiva das 4 etapas de loading (Etapa 1)
  useEffect(() => {
    if (stage !== "loading") return;
    const t1 = window.setTimeout(() => setLoadingStepIdx(1), 700);
    const t2 = window.setTimeout(() => setLoadingStepIdx(2), 1400);
    const t3 = window.setTimeout(() => setLoadingStepIdx(3), 2100);
    const tDone = window.setTimeout(() => setStage("context"), 2800);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(tDone);
    };
  }, [stage]);

  // Polling automático enquanto Modal Pix está aberto com Pix gerado (a cada 3s)
  useEffect(() => {
    if (!checkoutOpen || !session?.pixPayment) return;

    const timer = window.setInterval(async () => {
      try {
        const updated = await getFunnelSession();
        if (!updated) return;
        setSession(updated);

        const isPaid = Boolean(
          updated.isCustomer ||
            updated.status === "pago" ||
            updated.status === "analisado" ||
            updated.status === "entregue"
        );
        if (isPaid) {
          if (!trackedPaidRef.current) {
            trackedPaidRef.current = true;
            trackFunnelEvent("funil_pago", {
              funnel_step: "pago",
              amount_brl: 9.9,
              payment_method: "pix",
            });
          }
          setCheckoutOpen(false);
          if (updated.analysisPreview) {
            if (!trackedDeliveredRef.current) {
              trackedDeliveredRef.current = true;
              trackFunnelEvent("funil_entregue", {
                funnel_step: "entregue",
                ats_score_bucket: bucketizeAtsScore(
                  updated.analysisPreview.score
                ),
              });
            }
            setStage("result");
          } else {
            setStage("processing");
          }
        }
      } catch {
        // tenta no próximo ciclo
      }
    }, 3000);

    return () => window.clearInterval(timer);
  }, [checkoutOpen, session?.pixPayment]);

  // Polling durante processamento assíncrono na Cloudflare Queue pós-Pix (a cada 2.5s)
  useEffect(() => {
    if (stage !== "processing") return;
    if (session?.analysisStage === "failed") return;

    const timer = window.setInterval(async () => {
      try {
        const updated = await getFunnelSession();
        if (!updated) return;
        setSession(updated);
        if (
          updated.status === "entregue" ||
          updated.status === "analisado" ||
          updated.analysisPreview
        ) {
          if (updated.analysisPreview && !trackedDeliveredRef.current) {
            trackedDeliveredRef.current = true;
            trackFunnelEvent("funil_entregue", {
              funnel_step: "entregue",
              ats_score_bucket: bucketizeAtsScore(
                updated.analysisPreview.score
              ),
            });
          }
          setStage("result");
        }
      } catch {
        // tenta no próximo ciclo
      }
    }, 2500);

    return () => window.clearInterval(timer);
  }, [stage, session?.analysisStage]);

  const processFile = useCallback(async (file: File) => {
    setErrorMsg(null);
    if (pendingResumeSession) {
      setPendingResumeSession(null);
      setSession(null);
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

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const extractedText = await extractTextFromUpload(file.name, bytes);
      setStaged({ file, extension, extractedText });
      trackFunnelEvent("funil_previa_local", {
        funnel_step: "upload",
        file_extension: extension,
      });
      setLoadingStepIdx(0);
      setStage("loading");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Não conseguimos ler esse arquivo. Tente outro PDF ou DOCX.";
      if (message.toLowerCase().includes("escaneada")) {
        void recordScannedPdfEvent();
      }
      setErrorMsg(message);
    }
  }, [pendingResumeSession]);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void processFile(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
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
      void resetFunnelSession();
    }
    try {
      const docxFile = await createDocxFileFromPastedText(cleaned);
      setStaged({
        file: docxFile,
        extension: "docx",
        extractedText: cleaned,
      });
      trackFunnelEvent("funil_previa_local", {
        funnel_step: "upload",
        file_extension: "docx",
      });
      setLoadingStepIdx(0);
      setStage("loading");
    } catch {
      setErrorMsg("Não conseguimos processar o texto colado. Tente novamente.");
    }
  };

  const handleFinalizeContext = (skipJob: boolean) => {
    if (!staged) {
      setStage("idle");
      return;
    }
    const raw = skipJob ? "" : targetJobRaw.trim();
    let nextTarget: TargetJobInput = { mode: "skip" };
    if (raw.length >= 2) {
      nextTarget =
        raw.length > 60
          ? { mode: "description", description: raw }
          : { mode: "role", role: raw };
    }
    setTargetJob(nextTarget);
    const localResult = buildLocalTechnicalPreview(
      staged.extractedText,
      staged.file.name,
      raw || undefined
    );
    setPreview(localResult);
    setStage("preview");
  };

  const handleGeneratePixCheckout = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg(null);

    const needsEmail =
      !session || session.status === "iniciado" || !session.email;
    const cleanedEmail = email.trim().toLowerCase();

    if (needsEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanedEmail)) {
        setErrorMsg("Informe um e-mail válido para enviarmos seu relatório.");
        return;
      }
      if (!analysisConsent) {
        setErrorMsg(
          "Confirme a autorização de privacidade para gerar seu Raio-X."
        );
        return;
      }
    }

    setIsSubmittingCheckout(true);
    let current = session;
    try {
      if (!current) {
        const resolvedName =
          formatFirstName(firstName) ||
          formatFirstName(cleanedEmail.split("@")[0] || "Candidato") ||
          "Candidato";
        const resolvedArea =
          targetJob.mode === "role" && targetJob.role
            ? targetJob.role
            : "Geral";

        current = await startFunnelSession({
          nome: resolvedName,
          area: resolvedArea,
          cidade: "Brasil",
          utms: readUtmsFromWindow(),
        });
        setSession(current);
      }

      if (current.status === "iniciado") {
        current = await captureFunnelEmail({
          email: cleanedEmail,
          analysisAccepted: true,
          analysisPolicyVersion: FUNNEL_PRIVACY_POLICY_VERSION,
          marketingOptIn,
        });
        setSession(current);
        trackFunnelEvent("funil_email", { funnel_step: "email" });
      }

      if (current.status === "email_capturado") {
        if (!staged) {
          setCheckoutOpen(false);
          setStage("idle");
          return;
        }
        const presigned = await requestResumeUploadUrl({
          extension: staged.extension,
          contentLength: staged.file.size,
        });
        await uploadResumeToPresignedUrl(presigned, staged.file);
        current = await submitResumeForAnalysis({
          resumeFileKey: presigned.key,
          resumeFilename: staged.file.name,
          resumeText: staged.extractedText,
          targetJob,
        });
        setSession(current);
        trackFunnelEvent("funil_curriculo", {
          funnel_step: "cv",
          file_extension: staged.extension,
          target_job_mode: targetJob.mode,
        });
      }

      if (!current.pixPayment || isPixExpired(current.pixPayment.expiresAt)) {
        const pixRes = await createFunnelPixCheckout();
        current = pixRes.session;
        setSession(current);
        trackFunnelEvent("funil_pix_gerado", {
          funnel_step: "checkout",
          amount_brl: pixRes.pix?.amountBrl ?? 9.9,
          payment_method: "pix",
        });
      }

      if (
        current.isCustomer ||
        current.status === "pago" ||
        current.status === "entregue"
      ) {
        setCheckoutOpen(false);
        setStage(current.analysisPreview ? "result" : "processing");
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
    window.setTimeout(() => setCopiedPix(false), 3000);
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
    void resetFunnelSession();
    setStage("idle");
    setStaged(null);
    setPreview(null);
    setSession(null);
    setPendingResumeSession(null);
    setTargetJobRaw("");
    setTargetJob({ mode: "skip" });
    setShowPasteMode(false);
    setPastedText("");
    setCheckoutOpen(false);
    setErrorMsg(null);
  };

  const pixActive =
    Boolean(session?.pixPayment) &&
    !isPixExpired(session?.pixPayment?.expiresAt);
  const stageLabel =
    STAGE_LABELS[session?.analysisStage ?? "queued"] || STAGE_LABELS.queued;

  return (
    <div id="upload-box" className="scroll-mt-20">
      {/* ESTADO 0: DROPZONE DIRETO NO HERO */}
      {stage === "idle" && (
        <div className="rounded-3xl border border-white/15 bg-white/10 p-5 shadow-2xl backdrop-blur-md sm:p-7">
          {pendingResumeSession && (
            <div
              role="status"
              className="mb-4 rounded-2xl border border-amber-300/40 bg-amber-500/15 p-3.5 text-left text-xs text-amber-100"
            >
              <p className="font-semibold text-white">
                Você tem uma análise pendente de pagamento
                {pendingResumeSession.resumeFilename
                  ? ` (${pendingResumeSession.resumeFilename})`
                  : ""}
                .
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSession(pendingResumeSession);
                    setPendingResumeSession(null);
                    setCheckoutOpen(true);
                  }}
                  className="cursor-pointer rounded-lg bg-emerald-400 px-3 py-1.5 font-bold text-slate-950 transition hover:bg-emerald-300"
                >
                  Continuar pagamento Pix
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="cursor-pointer rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 font-semibold text-white transition hover:bg-white/20"
                >
                  Descartar e fazer nova análise
                </button>
              </div>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={handleFileInputChange}
            className="sr-only"
            aria-label="Selecionar currículo em PDF ou Word"
          />

          {!showPasteMode ? (
            <>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition sm:py-10 ${
                  isDragging
                    ? "border-emerald-400 bg-emerald-500/15"
                    : "border-cyan-300/45 bg-[#071A2F]/55 hover:border-emerald-400/80 hover:bg-[#071A2F]/75"
                }`}
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30">
                  <Upload className="h-7 w-7" aria-hidden="true" />
                </div>

                <p className="mt-4 font-sans text-lg font-extrabold text-white sm:text-xl">
                  Arraste seu currículo aqui ou clique para enviar
                </p>
                <p className="mt-1 text-xs font-medium text-slate-300 sm:text-sm">
                  PDF ou Word (.docx) • Máx. 5 MB
                </p>

                <span className="mt-5 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-7 text-base font-extrabold text-slate-950 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400">
                  <span>Verificar meu currículo grátis</span>
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>

              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setShowPasteMode(true);
                  }}
                  className="cursor-pointer text-xs font-semibold text-cyan-200 underline underline-offset-4 hover:text-white sm:text-sm"
                >
                  Prefere colar o texto do currículo? Clique aqui
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handlePasteSubmit} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="paste-resume-textarea"
                  className="text-sm font-bold text-white"
                >
                  Cole o texto do seu currículo abaixo:
                </label>
                <button
                  type="button"
                  onClick={() => setShowPasteMode(false)}
                  className="cursor-pointer text-xs font-semibold text-cyan-200 underline hover:text-white"
                >
                  Enviar arquivo PDF/Word
                </button>
              </div>
              <textarea
                id="paste-resume-textarea"
                rows={6}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Cole aqui seu nome, contato, experiências, formação e habilidades..."
                className="w-full rounded-xl border border-white/20 bg-[#071A2F]/80 p-3.5 text-sm text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 text-base font-extrabold text-slate-950 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400"
              >
                <span>Verificar meu currículo grátis</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-amber-400/50 bg-amber-500/20 px-4 py-3 text-sm font-semibold text-amber-100"
            >
              {errorMsg}
            </div>
          )}

          <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-slate-200">
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-emerald-400"
              aria-hidden="true"
            />
            <span>
              A checagem gratuita roda no seu navegador. No relatório pago, o
              texto é enviado à DeepSeek (provedor de IA) e armazenado em
              servidor privado AWS para análise.{" "}
              <Link
                href="/privacidade#analise-curriculo"
                className="underline hover:text-white"
              >
                Veja a Política de Privacidade
              </Link>
              .
            </span>
          </p>
        </div>
      )}

      {stage === "idle" && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setRecoveryOpen((prev) => !prev);
              setRecoveryStatus(null);
            }}
            className="cursor-pointer text-xs font-semibold text-cyan-200 underline underline-offset-4 hover:text-white"
          >
            Já paguei e perdi o acesso? Recuperar meu relatório por e-mail
          </button>

          {recoveryOpen && (
            <form
              onSubmit={handleRecoverySubmit}
              className="mx-auto mt-3 max-w-md rounded-xl border border-white/15 bg-[#071A2F]/80 p-3 text-left"
            >
              <label
                htmlFor="recovery-email-input"
                className="block text-xs font-bold text-slate-200"
              >
                E-mail usado na compra:
              </label>
              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                <input
                  id="recovery-email-input"
                  type="email"
                  required
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  placeholder="seuemail@exemplo.com"
                  className="min-h-[48px] flex-1 rounded-lg border border-white/20 bg-white px-3 text-sm text-[#0A2540] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isRecovering}
                  className="min-h-[48px] cursor-pointer rounded-lg bg-[#BA2221] px-4 text-xs font-extrabold text-white hover:bg-[#9E1C1B] disabled:opacity-60"
                >
                  {isRecovering ? "Enviando..." : "Enviar link"}
                </button>
              </div>
              {recoveryStatus && (
                <p className="mt-2 text-xs font-semibold text-emerald-300">
                  {recoveryStatus}
                </p>
              )}
            </form>
          )}
        </div>
      )}

      {/* ETAPA 1: LOADING INTELIGENTE PROGRESSIVO */}
      {stage === "loading" && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-3xl border border-white/15 bg-white p-6 text-[#0A2540] shadow-2xl sm:p-8"
        >
          <div className="flex items-center gap-3">
            <Loader2
              className="h-6 w-6 animate-spin text-emerald-600"
              aria-hidden="true"
            />
            <div>
              <p className="font-sans text-lg font-extrabold text-[#0A2540]">
                Analisando seu currículo como um robô de RH...
              </p>
              <p className="text-xs font-semibold text-slate-500">
                Arquivo: {staged?.file.name}
              </p>
            </div>
          </div>

          <ul className="mt-6 space-y-3">
            {LOADING_STEPS.map((item, idx) => {
              const done = idx < loadingStepIdx;
              const current = idx === loadingStepIdx;
              return (
                <li
                  key={item.title}
                  className={`flex items-start gap-3 rounded-xl border p-3.5 transition ${
                    done
                      ? "border-emerald-200 bg-emerald-50/70"
                      : current
                        ? "border-cyan-300 bg-cyan-50/70"
                        : "border-slate-200 bg-slate-50 opacity-55"
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  ) : current ? (
                    <Loader2 className="mt-0.5 h-5 w-5 shrink-0 animate-spin text-cyan-700" />
                  ) : (
                    <span className="mt-1 h-4 w-4 shrink-0 rounded-full border-2 border-slate-300" />
                  )}
                  <div>
                    <p className="text-sm font-bold text-[#0A2540]">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-600">{item.detail}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* ETAPA 2: CAPTURA OPCIONAL DA VAGA-ALVO */}
      {stage === "context" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 text-[#0A2540] shadow-2xl sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              {staged?.file.name} lido com sucesso
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer text-xs font-semibold text-slate-500 underline hover:text-[#0A2540]"
            >
              Trocar arquivo
            </button>
          </div>

          <h2 className="mt-4 font-sans text-2xl font-extrabold tracking-tight text-[#0A2540]">
            Quer comparar seu currículo com uma vaga específica?{" "}
            <span className="text-base font-semibold text-slate-500">
              (Opcional)
            </span>
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Cole o título do cargo ou a descrição da vaga para verificarmos
            quais palavras-chave estão faltando.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleFinalizeContext(false);
            }}
            className="mt-5 space-y-4"
          >
            <div>
              <label
                htmlFor="hero-target-job"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600"
              >
                Cargo ou descrição da vaga (opcional)
              </label>
              <textarea
                id="hero-target-job"
                rows={3}
                value={targetJobRaw}
                onChange={(e) => setTargetJobRaw(e.target.value)}
                placeholder="Ex: Analista Administrativo, Vendedor Interno, Desenvolvedor Júnior... ou cole aqui o texto da vaga."
                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 p-3.5 text-sm text-[#0A2540] focus:border-[#0A2540] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="hero-first-name"
                className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600"
              >
                Seu primeiro nome (opcional)
              </label>
              <input
                id="hero-first-name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Ex.: Maria"
                autoComplete="given-name"
                className="min-h-[48px] w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 text-sm text-[#0A2540] focus:border-[#0A2540] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="submit"
                className="inline-flex min-h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 text-base font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
              >
                <span>Gerar minha nota agora</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleFinalizeContext(true)}
                className="min-h-[44px] cursor-pointer rounded-xl px-4 text-sm font-bold text-slate-600 underline hover:text-[#0A2540]"
              >
                Pular e analisar currículo geral
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ETAPA 3: TELA DE TRANSIÇÃO (PRÉ-ANÁLISE GRATUITA + PAYWALL) */}
      {stage === "preview" && preview && (
        <AnalisePreviewPanel
          preview={preview}
          onUnlockClick={() => {
            setErrorMsg(null);
            setCheckoutOpen(true);
          }}
          onResetFile={handleReset}
        />
      )}

      {/* ETAPA 5A: PROCESSAMENTO REAL PÓS-PIX */}
      {stage === "processing" && (
        <div
          role="status"
          className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-[#0A2540] shadow-2xl"
        >
          {session?.analysisStage === "failed" ? (
            <div className="space-y-4">
              <p className="text-lg font-extrabold text-[#BA2221]">
                {session.analysisError ||
                  "Não conseguimos concluir seu Raio-X agora."}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#BA2221] px-6 text-sm font-bold text-white"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Enviar novamente</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <Loader2
                className="h-10 w-10 animate-spin text-emerald-600"
                aria-hidden="true"
              />
              <p className="mt-4 font-sans text-xl font-extrabold text-[#0A2540]">
                {stageLabel}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Pagamento Pix confirmado! Estamos montando seu Raio-X completo
                com os ajustes personalizados.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ETAPA 5B: RAIO-X COMPLETO LIBERADO */}
      {stage === "result" && session?.analysisPreview && (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 text-[#0A2540] shadow-2xl sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
            <div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                Raio-X Completo Liberado
              </span>
              <h2 className="mt-2 font-sans text-2xl font-extrabold text-[#0A2540]">
                Seu diagnóstico completo está pronto
              </h2>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="cursor-pointer text-xs font-bold text-slate-500 underline hover:text-[#0A2540]"
            >
              Analisar outro currículo
            </button>
          </div>
          <FunnelDiagnosticResultCard session={session} fallbackEmail={email} />
        </div>
      )}

      {/* ETAPA 4: MODAL DE CHECKOUT PIX (R$ 9,90) */}
      {checkoutOpen && (
        <AnaliseCheckoutModal
          session={session}
          pixActive={pixActive}
          email={email}
          onEmailChange={setEmail}
          analysisConsent={analysisConsent}
          onAnalysisConsentChange={setAnalysisConsent}
          marketingOptIn={marketingOptIn}
          onMarketingOptInChange={setMarketingOptIn}
          isSubmitting={isSubmittingCheckout}
          copiedPix={copiedPix}
          errorMsg={errorMsg}
          onSubmit={(e) => void handleGeneratePixCheckout(e)}
          onCopyPix={() => void handleCopyPix()}
          onClose={() => setCheckoutOpen(false)}
        />
      )}
    </div>
  );
}

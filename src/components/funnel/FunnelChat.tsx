"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  MoreHorizontal,
  RefreshCw,
  X,
} from "lucide-react";
import {
  FunnelDiagnosticResultCard,
  FunnelPixCheckoutCard,
} from "./FunnelCheckoutAndResult";
import FunnelChatControls, { type StagedResumeFile } from "./FunnelChatControls";
import FunnelChatMenuOverlay from "./FunnelChatMenuOverlay";
import FunnelChatOpener, { type OpenerIntent } from "./FunnelChatOpener";
import { extractTextFromUpload } from "@/lib/editorial/curriculo-ats/parser";
import {
  buildLocalTechnicalPreview,
  type LocalTechnicalPreview,
} from "@/lib/funnel/localResumePreview";
import {
  captureFunnelEmail,
  createFunnelPixCheckout,
  FUNNEL_PRIVACY_POLICY_VERSION,
  FunnelApiError,
  getFunnelSession,
  markFunnelNotificationsRead,
  recordScannedPdfEvent,
  requestResumeUploadUrl,
  startFunnelSession,
  submitResumeForAnalysis,
  uploadResumeToPresignedUrl,
  type FunnelSessionDto,
  type TargetJobInput,
} from "@/lib/funnel/apiClient";
import { bucketizeAtsScore, trackFunnelEvent } from "@/lib/funnel/telemetry";
import {
  deriveStepFromSession,
  formatFirstName,
  isPixExpired,
  playSoftTone,
  readUtmsFromWindow,
  STEP_INDEX,
  type DraftState,
  type OnboardingStep,
} from "./funnelChatHelpers";
import {
  getAreaMicroDividend,
  getStageLabelForUser,
  SCANNED_PDF_HELP_TIP,
} from "./funnelChatCopy";

const STORAGE_KEY = "applin:funnel:onboarding-draft";
const SOUND_STORAGE_KEY = "applin:funnel:sound-enabled";
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export interface FunnelChatProps {
  /** Modo compacto para widget flutuante. */
  compact?: boolean;
  /** Callback para minimizar o drawer no modo flutuante. */
  onMinimize?: () => void;
  /** Área pré-selecionada via contexto editorial (ex.: página de artigo). */
  suggestedArea?: string;
}

export default function FunnelChat({
  compact = false,
  onMinimize,
  suggestedArea,
}: FunnelChatProps) {
  const [session, setSession] = useState<FunnelSessionDto | null>(null);
  const [draft, setDraft] = useState<DraftState>({
    nome: "",
    area: suggestedArea || "",
    cidade: "",
    email: "",
  });
  const [step, setStep] = useState<OnboardingStep>("nome");
  const [inputValue, setInputValue] = useState("");
  const [showCustomArea, setShowCustomArea] = useState(false);
  const [analysisConsent, setAnalysisConsent] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isResumedBanner, setIsResumedBanner] = useState(false);
  const [openerIntent, setOpenerIntent] = useState<OpenerIntent>("none");

  const [stagedFile, setStagedFile] = useState<StagedResumeFile | null>(null);
  const [localPreview, setLocalPreview] =
    useState<LocalTechnicalPreview | null>(null);
  const [scannedPdfDetected, setScannedPdfDetected] = useState(false);
  const [showScannedHelp, setShowScannedHelp] = useState(false);
  const [jobMode, setJobMode] = useState<TargetJobInput["mode"] | null>(null);
  const [jobInput, setJobInput] = useState("");

  const [isBusy, setIsBusy] = useState(false);
  const [isGeneratingPix, setIsGeneratingPix] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);
  const [isHydrating, setIsHydrating] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const trackedPaidRef = useRef(false);
  const trackedDeliveredRef = useRef(false);

  // Rola suavemente para a última mensagem a cada mudança de etapa
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [
    step,
    openerIntent,
    localPreview,
    scannedPdfDetected,
    showScannedHelp,
    session?.analysisStage,
    session?.status,
    session?.pixPayment?.paymentId,
    errorMsg,
  ]);

  // Hidrata rascunho local + preferência de som + sessão do servidor ao montar
  useEffect(() => {
    let active = true;
    let localDraft: DraftState = {
      nome: "",
      area: suggestedArea || "",
      cidade: "",
      email: "",
    };
    let savedSound = true;

    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DraftState>;
        localDraft = {
          nome: parsed.nome || "",
          area: parsed.area || suggestedArea || "",
          cidade: parsed.cidade || "",
          email: parsed.email || "",
        };
      }
      const rawSound = localStorage.getItem(SOUND_STORAGE_KEY);
      if (rawSound === "false") savedSound = false;
    } catch {
      // ignora erro de storage
    }

    const isResumed =
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("retomada") === "1";

    trackFunnelEvent("funil_visita", {
      funnel_step: "inicio",
      is_resumed_session: isResumed,
    });

    getFunnelSession()
      .then((serverSession) => {
        if (!active) return;
        setSoundEnabled(savedSound);
        setDraft(localDraft);
        setSession(serverSession);
        setStep(deriveStepFromSession(serverSession, localDraft));
        if (serverSession && isResumed) {
          setIsResumedBanner(true);
        }
        if (serverSession?.unreadNotificationsCount) {
          void markFunnelNotificationsRead();
        }
      })
      .catch(() => {
        if (!active) return;
        setSoundEnabled(savedSound);
        setDraft(localDraft);
        setStep(deriveStepFromSession(null, localDraft));
      })
      .finally(() => {
        if (active) setIsHydrating(false);
      });

    return () => {
      active = false;
    };
  }, [suggestedArea]);

  // Salva rascunho de onboarding no sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignora
    }
  }, [draft]);

  const handleGeneratePix = useCallback(async () => {
    setErrorMsg(null);
    setIsGeneratingPix(true);
    try {
      const res = await createFunnelPixCheckout();
      setSession(res.session);
      playSoftTone(soundEnabled);
      trackFunnelEvent("funil_pix_gerado", {
        funnel_step: "checkout",
        amount_brl: res.pix?.amountBrl ?? 9.9,
        payment_method: "pix",
      });
      if (
        res.session.isCustomer ||
        res.session.status === "pago" ||
        res.session.status === "entregue"
      ) {
        setStep(res.session.analysisPreview ? "result" : "processing");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof FunnelApiError
          ? err.message
          : "Não conseguimos gerar o código Pix agora. Tente novamente."
      );
    } finally {
      setIsGeneratingPix(false);
    }
  }, [soundEnabled]);

  // Polling automático na etapa de checkout Pix (a cada 3s)
  useEffect(() => {
    if (step !== "checkout") return;
    if (!session?.pixPayment) return;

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
            playSoftTone(soundEnabled);
            trackFunnelEvent("funil_pago", {
              funnel_step: "pago",
              amount_brl: 9.9,
              payment_method: "pix",
            });
          }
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
            setStep("result");
          } else {
            setStep("processing");
          }
        }
      } catch {
        // tenta novamente no próximo ciclo
      }
    }, 3000);

    return () => window.clearInterval(timer);
  }, [step, session?.pixPayment, soundEnabled]);

  // Polling enquanto o Worker processa o Diagnóstico pós-Pix (a cada 2.5s)
  useEffect(() => {
    if (step !== "processing") return;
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
            playSoftTone(soundEnabled);
            trackFunnelEvent("funil_entregue", {
              funnel_step: "entregue",
              ats_score_bucket: bucketizeAtsScore(
                updated.analysisPreview.score
              ),
            });
          }
          setStep("result");
        }
      } catch {
        // tenta novamente no próximo ciclo
      }
    }, 2500);

    return () => window.clearInterval(timer);
  }, [step, session?.analysisStage, soundEnabled]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(next));
    } catch {
      // ignora
    }
    if (next) playSoftTone(true);
  };

  const handleResetConversation = () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignora
    }
    setSession(null);
    setDraft({ nome: "", area: suggestedArea || "", cidade: "", email: "" });
    setStagedFile(null);
    setLocalPreview(null);
    setScannedPdfDetected(false);
    setShowScannedHelp(false);
    setJobMode(null);
    setJobInput("");
    setInputValue("");
    setAnalysisConsent(false);
    setMarketingOptIn(false);
    setIsResumedBanner(false);
    setErrorMsg(null);
    setStep("nome");
    setMenuOpen(false);
  };

  const handleBackStep = useCallback(() => {
    setErrorMsg(null);
    if (step === "area") {
      setInputValue(draft.nome);
      setStep("nome");
    } else if (step === "cidade") {
      setInputValue(draft.area);
      setStep("area");
    } else if (step === "vaga") {
      setJobMode(null);
      setJobInput("");
      setStep("upload");
    } else if (step === "processing" && session?.analysisStage === "failed") {
      setStep("upload");
    }
  }, [step, draft.nome, draft.area, session?.analysisStage]);

  const canGoBack =
    step === "area" ||
    step === "cidade" ||
    step === "vaga" ||
    (step === "processing" && session?.analysisStage === "failed");

  const handleNomeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = formatFirstName(inputValue);
    if (cleaned.length < 2) {
      setErrorMsg("Digite seu primeiro nome para continuarmos.");
      return;
    }
    setErrorMsg(null);
    setDraft((prev) => ({ ...prev, nome: cleaned }));
    setInputValue("");
    playSoftTone(soundEnabled);
    setStep(draft.area ? "cidade" : "area");
  };

  const handleAreaSelect = (areaLabel: string) => {
    if (areaLabel === "Outra área") {
      setShowCustomArea(true);
      setErrorMsg(null);
      return;
    }
    setErrorMsg(null);
    setShowCustomArea(false);
    setDraft((prev) => ({ ...prev, area: areaLabel }));
    setInputValue("");
    playSoftTone(soundEnabled);
    setStep("cidade");
  };

  const handleAreaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputValue.trim();
    if (cleaned.length < 2) {
      setErrorMsg("Escolha uma área ou digite a sua área de atuação.");
      return;
    }
    handleAreaSelect(cleaned);
  };

  const handleCidadeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cidade = inputValue.trim();
    if (cidade.length < 2) {
      setErrorMsg("Informe sua cidade e estado (ex.: Campinas, SP).");
      return;
    }
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const nextDraft = { ...draft, cidade };
      setDraft(nextDraft);
      const created = await startFunnelSession({
        nome: formatFirstName(nextDraft.nome) || "Candidato",
        area: nextDraft.area || "Geral",
        cidade,
        utms: readUtmsFromWindow(),
      });
      setSession(created);
      setInputValue(nextDraft.email);
      playSoftTone(soundEnabled);
      setStep("email");
    } catch (err) {
      setErrorMsg(
        err instanceof FunnelApiError
          ? err.message
          : "Não foi possível iniciar sua análise agora. Tente novamente."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = inputValue.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setErrorMsg("Informe um e-mail válido para receber sua análise.");
      return;
    }
    if (!analysisConsent) {
      setErrorMsg(
        "Para analisar seu currículo, confirme o consentimento de análise acima."
      );
      return;
    }
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const updated = await captureFunnelEmail({
        email,
        analysisAccepted: true,
        analysisPolicyVersion: FUNNEL_PRIVACY_POLICY_VERSION,
        marketingOptIn,
      });
      setSession(updated);
      setDraft((prev) => ({ ...prev, email }));
      setInputValue("");
      playSoftTone(soundEnabled);
      trackFunnelEvent("funil_email", {
        funnel_step: "email",
        area_cluster: draft.area || undefined,
      });
      setStep("upload");
    } catch (err) {
      setErrorMsg(
        err instanceof FunnelApiError
          ? err.message
          : "Não conseguimos salvar seu e-mail. Tente novamente."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setScannedPdfDetected(false);
    setShowScannedHelp(false);

    const lower = file.name.toLowerCase();
    const extension: "pdf" | "docx" | null = lower.endsWith(".pdf")
      ? "pdf"
      : lower.endsWith(".docx")
        ? "docx"
        : null;

    if (!extension) {
      setErrorMsg(
        "Por segurança, eu só consigo ler currículos em PDF (.pdf) ou Word (.docx). Se o seu estiver em foto, salve em PDF ou Word antes de enviar."
      );
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setErrorMsg(
        "Esse arquivo ficou um pouco pesado (passou de 5 MB). Tente salvar uma versão mais leve em PDF ou enviar em Word (.docx)."
      );
      return;
    }

    setIsBusy(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const extractedText = await extractTextFromUpload(file.name, bytes);
      const kb = Math.max(15, Math.round(file.size / 1024));
      const sizeLabel =
        kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
      const preview = buildLocalTechnicalPreview(extractedText, file.name);
      setStagedFile({ file, extension, extractedText, sizeLabel });
      setLocalPreview(preview);
      playSoftTone(soundEnabled);
      trackFunnelEvent("funil_previa_local", {
        funnel_step: "upload",
        file_extension: extension,
      });
      setStep("vaga");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Não conseguimos ler esse arquivo. Tente outro PDF ou DOCX.";
      if (message.toLowerCase().includes("escaneada")) {
        setScannedPdfDetected(true);
        void recordScannedPdfEvent();
      } else {
        setErrorMsg(message);
      }
    } finally {
      setIsBusy(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDispatchCv = async (targetJob: TargetJobInput) => {
    if (!stagedFile) {
      setStep("upload");
      return;
    }
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const presigned = await requestResumeUploadUrl({
        extension: stagedFile.extension,
        contentLength: stagedFile.file.size,
      });
      await uploadResumeToPresignedUrl(presigned, stagedFile.file);
      const updated = await submitResumeForAnalysis({
        resumeFileKey: presigned.key,
        resumeFilename: stagedFile.file.name,
        resumeText: stagedFile.extractedText,
        targetJob,
      });
      setSession(updated);
      playSoftTone(soundEnabled);
      trackFunnelEvent("funil_curriculo", {
        funnel_step: "cv",
        file_extension: stagedFile.extension,
        target_job_mode: targetJob.mode,
      });
      setStep("checkout");
    } catch (err) {
      setErrorMsg(
        err instanceof FunnelApiError
          ? err.message
          : "Erro ao salvar seu currículo. Tente novamente."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleTargetJobSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = jobInput.trim();
    if (cleaned.length < 2) {
      setErrorMsg("Digite o nome da vaga ou cole os requisitos dela.");
      return;
    }
    const target: TargetJobInput =
      cleaned.length > 60
        ? { mode: "description", description: cleaned }
        : { mode: "role", role: cleaned };
    void handleDispatchCv(target);
  };

  const handleCopyPixCode = async () => {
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

  const activeName = formatFirstName(session?.nome || draft.nome);
  const activeArea = session?.area || draft.area;
  const activeCidade = session?.cidade || draft.cidade;
  const activeEmail = session?.email || draft.email;
  const activeFilename = session?.resumeFilename || stagedFile?.file.name;
  const stepNum = STEP_INDEX[step];
  const stageLabel = getStageLabelForUser(
    session?.analysisStage,
    activeName,
    activeArea
  );
  const pixExpired = isPixExpired(session?.pixPayment?.expiresAt);

  return (
    <section
      aria-label="Assistente de Raio-X de Currículo Applin"
      className={`relative flex flex-col overflow-hidden bg-white font-sans text-[#0A2540] ${
        compact
          ? "h-full w-full rounded-none border-0 sm:rounded-2xl sm:border sm:border-slate-300 sm:shadow-md"
          : "mx-auto w-full max-w-2xl rounded-2xl border border-slate-300 shadow-md"
      }`}
    >
      {/* A. MENU INTERATIVO OVERLAY (•••) */}
      {menuOpen && (
        <FunnelChatMenuOverlay
          compact={compact}
          canGoBack={canGoBack}
          soundEnabled={soundEnabled}
          onClose={() => setMenuOpen(false)}
          onMinimize={onMinimize}
          onResetConversation={handleResetConversation}
          onBackStep={handleBackStep}
          onToggleSound={handleToggleSound}
        />
      )}

      {/* B. CABEÇALHO DARK GRADIENTE */}
      <header className="flex min-h-[66px] shrink-0 items-center justify-between bg-gradient-to-r from-[#071A2F] via-[#0D2B4E] to-[#1A2456] px-3 text-white">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menu da conversa"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-white/85 transition hover:bg-white/10 hover:text-white"
        >
          <MoreHorizontal className="h-6 w-6" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2.5 px-1">
          <img
            src="/images/assistente-applin.webp"
            alt=""
            aria-hidden="true"
            className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-emerald-400/60"
          />
          <div className="flex flex-col items-start text-left">
            <span className="font-sans text-[15px] font-extrabold tracking-tight text-white">
              Applin · Raio-X de Currículo
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span>Diagnóstico ATS · Pagamento único R$ 9,90 no Pix</span>
            </span>
          </div>
        </div>

        {compact && onMinimize ? (
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimizar janela de análise"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-white/85 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : (
          <div className="w-11" aria-hidden="true" />
        )}
      </header>

      {/* Barra secundária: Voltar + barra de progresso esmeralda */}
      {stepNum > 1 && stepNum < 7 && (
        <div className="shrink-0 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center justify-between px-4 py-1.5">
            {canGoBack ? (
              <button
                type="button"
                onClick={handleBackStep}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-bold text-[#0A2540] hover:bg-slate-200/70"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Voltar uma etapa
              </button>
            ) : (
              <span />
            )}
            <span className="text-xs font-semibold text-slate-600">
              Etapa {stepNum} de 6
            </span>
          </div>
          <div className="h-1 w-full bg-slate-200">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${Math.round((stepNum / 6) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* C. CORPO CONVERSACIONAL (9 ETAPAS COM MICRO-DIVIDENDOS) */}
      <div
        ref={scrollContainerRef}
        role="log"
        aria-live="polite"
        className={`flex-1 space-y-3.5 overflow-y-auto bg-white p-4 sm:p-5 ${
          compact ? "min-h-0" : "min-h-[340px] max-h-[620px]"
        }`}
      >
        {isHydrating ? (
          <div
            role="status"
            className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
          >
            <span>Carregando sua conversa</span>
            <span className="inline-flex gap-1" aria-hidden="true">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0A2540] motion-reduce:animate-none" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0A2540] [animation-delay:150ms] motion-reduce:animate-none" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0A2540] [animation-delay:300ms] motion-reduce:animate-none" />
            </span>
          </div>
        ) : (
          <>
            {isResumedBanner && activeName && (
              <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-emerald-200 bg-emerald-50/70 p-3.5 text-sm leading-relaxed text-emerald-950">
                Que bom te ver de volta, <strong>{activeName}</strong>! Guardei
                o ponto onde você parou para você não precisar preencher tudo de
                novo.
              </div>
            )}

            {/* Etapa 1: Abertura conversacional com opções rápidas (estilo RD Station) */}
            <FunnelChatOpener
              showOptions={step === "nome" && !activeName}
              openerIntent={openerIntent}
              onSelectIntent={setOpenerIntent}
              onMinimize={onMinimize}
            />

            {activeName && stepNum > 1 && (
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0D2B4E] px-4 py-2.5 text-sm font-bold text-white">
                {activeName}
              </div>
            )}

            {/* Etapa 2: Área + Micro-Dividendo */}
            {stepNum >= 2 && (
              <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-[#0A2540]">
                Prazer, <strong>{activeName}</strong>! Para eu ajustar os
                critérios da triagem ao que as empresas realmente procuram no
                seu perfil, <strong>em qual área você quer trabalhar?</strong>
              </div>
            )}

            {activeArea && stepNum > 2 && (
              <>
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0D2B4E] px-4 py-2.5 text-sm font-bold text-white">
                  {activeArea}
                </div>
                <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-emerald-200/80 bg-emerald-50/50 p-3.5 text-sm leading-relaxed text-slate-800">
                  {getAreaMicroDividend(activeArea, activeName)}
                </div>
              </>
            )}

            {/* Etapa 3: Cidade + Micro-Dividendo Local */}
            {stepNum >= 3 && (
              <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-[#0A2540]">
                E em qual <strong>cidade e estado</strong> você está buscando
                vaga? Assim eu calibro a análise para o nível de concorrência da
                sua região.
              </div>
            )}

            {activeCidade && stepNum > 3 && (
              <>
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0D2B4E] px-4 py-2.5 text-sm font-bold text-white">
                  {activeCidade}
                </div>
                <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-emerald-200/80 bg-emerald-50/50 p-3.5 text-sm leading-relaxed text-slate-800">
                  Anotado (<strong>{activeCidade}</strong>). Em mercados como o
                  da sua região, os primeiros segundos de leitura e um cabeçalho
                  bem estruturado definem se você vai para a entrevista ou para
                  a pilha de descartados.
                </div>
              </>
            )}

            {/* Etapa 4: E-mail + LGPD */}
            {stepNum >= 4 && (
              <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-[#0A2540]">
                Perfeito, <strong>{activeName}</strong>. Para onde eu envio uma
                cópia segura do seu diagnóstico para você poder consultar no
                celular ou imprimir quando precisar?
              </div>
            )}

            {activeEmail && stepNum > 4 && (
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0D2B4E] px-4 py-2.5 text-sm font-bold text-white">
                {activeEmail}
              </div>
            )}

            {/* Etapa 5: Upload + Pré-checagem local ou alerta de PDF escaneado */}
            {stepNum >= 5 && (
              <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-[#0A2540]">
                Agora pode anexar seu currículo aqui embaixo (
                <strong>PDF ou Word</strong>, até 5 MB). Vou fazer uma{" "}
                <strong>checagem técnica inicial gratuita</strong> na hora
                para ver se os robôs das empresas conseguem ler o seu arquivo.
              </div>
            )}

            {scannedPdfDetected && step === "upload" && (
              <div className="max-w-[94%] space-y-2 rounded-2xl rounded-tl-sm border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
                <p className="font-bold">
                  {activeName}, achei o motivo de você não estar recebendo
                  respostas!
                </p>
                <p>
                  Esse PDF foi salvo como <strong>imagem (foto ou escaneado)</strong>.
                  Para os robôs de triagem das empresas (como Gupy e Kenoby),
                  esse arquivo aparece como uma folha em branco.
                </p>
                <p>
                  Se você tiver a versão original em <strong>Word (.docx)</strong>{" "}
                  ou um <strong>PDF gerado direto do computador</strong>, envie
                  ela aqui embaixo para eu analisar corretamente:
                </p>
              </div>
            )}

            {showScannedHelp && step === "upload" && (
              <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-cyan-200 bg-cyan-50/70 p-3.5 text-xs leading-relaxed text-slate-800">
                {SCANNED_PDF_HELP_TIP}
              </div>
            )}

            {activeFilename && stepNum > 5 && (
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0D2B4E] px-4 py-2.5 text-sm font-bold text-white">
                Currículo anexado: {activeFilename}
              </div>
            )}

            {/* Variação A: Pré-checagem técnica local gratuita (custo R$ 0 IA) */}
            {localPreview && stepNum >= 6 && (
              <div className="max-w-[94%] space-y-2 rounded-2xl rounded-tl-sm border border-emerald-200 bg-emerald-50/70 p-4 text-sm leading-relaxed text-emerald-950">
                <p>
                  <strong>Boa notícia, {activeName}:</strong> o texto do seu
                  arquivo está legível e consegui extrair{" "}
                  <strong>{localPreview.wordCount} palavras</strong> para a
                  análise.
                </p>
                <p className="text-slate-800">
                  Porém, na leitura estrutural já notei pontos de organização e
                  palavras-chave que costumam derrubar a nota na triagem de{" "}
                  <strong>{activeArea || "sua área"}</strong>. Falta só um
                  detalhe antes de gerar seu Raio-X completo.
                </p>
              </div>
            )}

            {/* Etapa 6: Vaga Alvo */}
            {step === "vaga" && (
              <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-[#0A2540]">
                Último passo antes do seu diagnóstico: você quer comparar seu
                currículo com uma <strong>vaga específica</strong> ou prefere
                uma{" "}
                <strong>
                  avaliação geral para {activeArea || "sua área"}
                </strong>
                ?
              </div>
            )}

            {/* Etapa 7: Transição Emocional -> Racional + Checkout Pix */}
            {step === "checkout" && (
              <>
                <div className="max-w-[94%] space-y-2 rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-[#0A2540]">
                  <p>
                    <strong>{activeName || "Pronto"}</strong>, seu currículo já
                    está pronto para o <strong>Raio-X Completo</strong>. Em
                    menos de 1 minuto após o pagamento, você recebe na tela e no
                    e-mail <strong>{activeEmail}</strong>:
                  </p>
                  <ol className="list-decimal space-y-1 pl-4 text-slate-800">
                    <li>
                      <strong>Sua Nota ATS (0 a 100)</strong> para{" "}
                      {activeArea || "sua área"};
                    </li>
                    <li>
                      <strong>Os 3 erros exatos</strong> que estão travando suas
                      entrevistas hoje;
                    </li>
                    <li>
                      <strong>O que escrever no lugar</strong> (frases prontas e
                      palavras-chave da área).
                    </li>
                  </ol>
                  <p>
                    É <strong>pagamento único de R$ 9,90 no Pix</strong> — sem
                    mensalidade e sem cartão.
                  </p>
                </div>

                <FunnelPixCheckoutCard
                  session={session}
                  fallbackEmail={activeEmail}
                  pixExpired={pixExpired}
                  isGeneratingPix={isGeneratingPix}
                  copiedPix={copiedPix}
                  onGeneratePix={() => void handleGeneratePix()}
                  onCopyPixCode={() => void handleCopyPixCode()}
                />
              </>
            )}

            {/* Etapa 8: Processamento assíncrono pós-Pix */}
            {step === "processing" && (
              <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-[#0A2540]">
                {session?.analysisStage === "failed" ? (
                  <div className="space-y-3">
                    <p className="font-bold text-[#BA2221]">
                      Tivemos uma instabilidade rápida ao ler seu arquivo agora
                      — mas seu pagamento já está garantido. Clique abaixo para
                      tentar novamente sem pagar nada a mais.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep("upload")}
                      className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-extrabold text-slate-950 hover:bg-emerald-400"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      <span>Tentar análise novamente</span>
                    </button>
                  </div>
                ) : (
                  <div role="status" className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex gap-1.5" aria-hidden="true">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-600 motion-reduce:animate-none" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-600 [animation-delay:150ms] motion-reduce:animate-none" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-600 [animation-delay:300ms] motion-reduce:animate-none" />
                      </span>
                      <span className="font-bold text-[#0A2540]">
                        {stageLabel}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Etapa 9: Resultado Completo */}
            {step === "result" && session?.analysisPreview && (
              <>
                <div className="max-w-[94%] space-y-2 rounded-2xl rounded-tl-sm border border-emerald-200 bg-emerald-50/70 p-4 text-sm leading-relaxed text-emerald-950">
                  <p>
                    <strong>Pronto, {activeName || "aqui está"}!</strong> Aqui
                    está o seu <strong>Raio-X Completo</strong>.
                  </p>
                  <p className="text-slate-800">
                    Comece aplicando os <strong>3 ajustes prioritários</strong>{" "}
                    abaixo antes de enviar sua próxima candidatura — você não
                    precisa refazer o currículo do zero, só corrigir o que os
                    filtros estavam bloqueando. Também enviei uma cópia para{" "}
                    <strong>{activeEmail}</strong>.
                  </p>
                </div>

                <FunnelDiagnosticResultCard
                  session={session}
                  fallbackEmail={activeEmail}
                />
              </>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border-2 border-amber-500 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950"
              >
                {errorMsg}
              </div>
            )}
          </>
        )}
      </div>

      {/* D. ÁREA DE INTERAÇÃO FIXA NA BASE (ETAPAS 1 A 6) */}
      {!isHydrating &&
        step !== "checkout" &&
        step !== "processing" &&
        step !== "result" && (
          <FunnelChatControls
            step={step}
            activeArea={activeArea}
            inputValue={inputValue}
            onInputChange={setInputValue}
            showCustomArea={showCustomArea}
            analysisConsent={analysisConsent}
            onAnalysisConsentChange={setAnalysisConsent}
            marketingOptIn={marketingOptIn}
            onMarketingOptInChange={setMarketingOptIn}
            stagedFile={stagedFile}
            scannedPdfDetected={scannedPdfDetected}
            onToggleScannedHelp={() => setShowScannedHelp((prev) => !prev)}
            jobMode={jobMode}
            onSelectJobMode={(mode) => {
              setJobMode(mode);
              setJobInput("");
              setErrorMsg(null);
            }}
            jobInput={jobInput}
            onJobInputChange={setJobInput}
            isBusy={isBusy}
            fileInputRef={fileInputRef}
            onNomeSubmit={handleNomeSubmit}
            onAreaSelect={handleAreaSelect}
            onAreaSubmit={handleAreaSubmit}
            onCidadeSubmit={handleCidadeSubmit}
            onEmailSubmit={handleEmailSubmit}
            onFileSelected={handleFileSelected}
            onChangeFile={() => setStep("upload")}
            onSkipJob={() => void handleDispatchCv({ mode: "skip" })}
            onTargetJobSubmit={handleTargetJobSubmit}
          />
        )}

      {/* E. AVISO DISCRETO LGPD NA BASE DO CHAT */}
      <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-2 text-center text-xs text-slate-600">
        Dados protegidos pela LGPD.{" "}
        <Link
          href="/privacidade#analise-curriculo"
          target="_blank"
          className="font-semibold text-[#0A2540] underline hover:text-[#BA2221]"
        >
          Política de Privacidade
        </Link>
      </div>
    </section>
  );
}
